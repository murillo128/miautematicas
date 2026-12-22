#!/usr/bin/env python3
"""Publish an already signed APK or AAB; never build, sign or replace an asset.

Input manifest: version, tag, filename, size_bytes, sha256, and two or more
ordered parts containing blob_sha, size_bytes and sha256. AABs also require
application_id and target_sdk_version. Optional min_sdk_version defaults to 24;
release_notes adds Markdown to the release. Legacy APK manifests remain valid.
Only Python's standard library is needed.
Git blobs are fetched by immutable object ID, then verified separately and joined.
"""

import argparse
import hashlib
import http.client
import json
import os
from pathlib import Path
import re
import sys
from urllib.parse import urlencode, urlsplit

REPOSITORY = 'murillo128/miautematicas'
API_ROOT = '/repos/' + REPOSITORY
LEGACY_APPLICATION_ID = 'com.miaumaticas.app'
APPLICATION_IDS = (LEGACY_APPLICATION_ID, 'com.murillo.miautematicas')
CONTENT_TYPES = {
    'apk': 'application/vnd.android.package-archive',
    'aab': 'application/octet-stream',
}


class ApiError(RuntimeError):
    def __init__(self, status, method, path):
        self.status = status
        super().__init__('GitHub HTTP {}: {} {}'.format(status, method, path.split('?')[0]))


def require(condition, message):
    if not condition:
        raise RuntimeError(message)


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def download_url(manifest):
    return ('https://github.com/' + REPOSITORY + '/releases/download/'
            + manifest['tag'] + '/' + manifest['filename'])


def artifact_format(manifest):
    return manifest['filename'].rsplit('.', 1)[1]


def release_body(manifest):
    kind = artifact_format(manifest).upper()
    application_id = manifest.get('application_id', LEGACY_APPLICATION_ID)
    minimum = manifest.get('min_sdk_version', 24)
    target = manifest.get('target_sdk_version', 35)
    paragraphs = [kind + ' firmado de Miautemáticas ' + manifest['version'] + '.']
    if kind == 'AAB':
        paragraphs.append('Android App Bundle para publicar en Google Play Console.')
    else:
        paragraphs.append('APK para instalar en Android, con Android System WebView actualizado. '
                          'Actualiza instalaciones con el mismo identificador y certificado de firma.')
    paragraphs.append('Identificador de aplicación: `' + application_id + '`. '
                      'SDK mínimo: ' + str(minimum) + '. SDK objetivo: ' + str(target) + '.')
    notes = manifest.get('release_notes', '').strip()
    if notes:
        paragraphs.append(notes)
    paragraphs.append('SHA-256: `' + manifest['sha256'] + '`.')
    return '\n\n'.join(paragraphs)


class GitHub:
    def __init__(self, token):
        self.token = token

    def request(self, method, path, body=None, accept='application/vnd.github+json',
                content_type='application/json', host='api.github.com', authenticated=True):
        # http.client never follows redirects, so credentials cannot cross hosts.
        require(host in ('api.github.com', 'uploads.github.com') or not authenticated,
                'Refusing to send credentials to a download host')
        headers = {'Accept': accept, 'User-Agent': 'Miautematicas-release',
                   'X-GitHub-Api-Version': '2022-11-28'}
        if authenticated:
            headers['Authorization'] = 'Bearer ' + self.token
        if body is not None:
            headers['Content-Type'] = content_type
            headers['Content-Length'] = str(len(body))
        connection = http.client.HTTPSConnection(host, timeout=90)
        try:
            connection.request(method, path, body=body, headers=headers)
            response = connection.getresponse()
            data = response.read()
            return response.status, dict(response.getheaders()), data
        finally:
            connection.close()

    def json(self, method, path, body=None, allow_missing=False):
        data = None if body is None else json.dumps(body).encode('utf-8')
        status, _, result = self.request(method, path, body=data)
        if allow_missing and status == 404:
            return None
        if status not in (200, 201):
            raise ApiError(status, method, path)
        return json.loads(result)

    def blob(self, blob_sha):
        path = API_ROOT + '/git/blobs/' + blob_sha
        status, _, data = self.request('GET', path, accept='application/vnd.github.raw+json')
        if status != 200:
            raise ApiError(status, 'GET', path)
        return data

    def asset_bytes(self, asset_id):
        # A GitHub asset API response may redirect to its signed CDN URL.
        # The token is sent only to the initial API endpoint, never to the CDN.
        host = 'api.github.com'
        path = API_ROOT + '/releases/assets/' + str(asset_id)
        allowed_download_hosts = {'release-assets.githubusercontent.com',
                                  'objects.githubusercontent.com',
                                  'github-releases.githubusercontent.com'}
        for attempt in range(4):
            status, headers, data = self.request(
                'GET', path, accept='application/octet-stream', host=host,
                authenticated=(attempt == 0))
            if status == 200:
                return data
            if status not in (301, 302, 303, 307, 308):
                raise ApiError(status, 'GET', '/release-asset-download')
            location = next((v for k, v in headers.items() if k.lower() == 'location'), '')
            target = urlsplit(location)
            require(target.scheme == 'https' and target.hostname in allowed_download_hosts
                    and target.port in (None, 443) and not target.username and not target.password,
                    'Unexpected GitHub asset download redirect')
            host = target.hostname
            path = target.path + ('?' + target.query if target.query else '')
        raise RuntimeError('Too many GitHub asset download redirects')


def load_manifest(path):
    manifest = json.loads(Path(path).read_text(encoding='utf-8'))
    require(isinstance(manifest, dict), 'Invalid release manifest')
    version = manifest.get('version')
    require(isinstance(version, str) and re.fullmatch(
        r'(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)', version) is not None,
        'Expected a version in major.minor.patch format')
    require(manifest.get('tag') == 'v' + version, 'Release tag does not match artifact version')
    require(manifest.get('filename') in tuple('Miautematicas-' + version + '.' + ext
                                            for ext in CONTENT_TYPES),
            'Expected an APK or AAB filename matching its version')
    expected_size = manifest.get('size_bytes')
    require(type(expected_size) is int and expected_size > 0, 'Invalid artifact size')
    require(isinstance(manifest.get('sha256'), str)
            and re.fullmatch(r'[0-9a-f]{64}', manifest['sha256']) is not None,
            'Invalid signed artifact SHA-256')
    if artifact_format(manifest) == 'aab':
        require('application_id' in manifest and 'target_sdk_version' in manifest,
                'AAB publication requires an explicit application ID and target SDK')
    application_id = manifest.get('application_id', LEGACY_APPLICATION_ID)
    require(application_id in APPLICATION_IDS, 'Unexpected application ID')
    if application_id != LEGACY_APPLICATION_ID:
        require('target_sdk_version' in manifest, 'A new application ID requires an explicit target SDK')
    minimum = manifest.get('min_sdk_version', 24)
    target = manifest.get('target_sdk_version', 35)
    require(type(minimum) is int and type(target) is int and 0 < minimum <= target,
            'Invalid minimum or target SDK')
    notes = manifest.get('release_notes', '')
    require(isinstance(notes, str) and len(notes) <= 20000, 'Invalid or oversized release notes')
    parts = manifest.get('parts')
    require(isinstance(parts, list) and len(parts) >= 2, 'Expected at least two ordered blob parts')
    for part in parts:
        require(isinstance(part, dict), 'Invalid blob part')
        require(isinstance(part.get('blob_sha'), str)
                and re.fullmatch(r'[0-9a-f]{40}', part['blob_sha']) is not None,
                'Invalid Git blob object ID')
        require(isinstance(part.get('sha256'), str)
                and re.fullmatch(r'[0-9a-f]{64}', part['sha256']) is not None,
                'Invalid blob SHA-256')
        require(type(part.get('size_bytes')) is int and 0 < part['size_bytes'] < expected_size,
                'Invalid blob size')
    require(sum(part['size_bytes'] for part in parts) == expected_size, 'Parts do not add up to artifact size')
    return manifest


def assemble_artifact(client, manifest):
    pieces = []
    for index, part in enumerate(manifest['parts'], start=1):
        data = client.blob(part['blob_sha'])
        require(len(data) == part['size_bytes'], 'Wrong size for blob part ' + str(index))
        require(sha256(data) == part['sha256'], 'Wrong SHA-256 for blob part ' + str(index))
        git_id = hashlib.sha1(b'blob ' + str(len(data)).encode('ascii') + b'\0' + data).hexdigest()
        require(git_id == part['blob_sha'], 'Wrong Git object ID for blob part ' + str(index))
        pieces.append(data)
    artifact = b''.join(pieces)
    require(len(artifact) == manifest['size_bytes'] and sha256(artifact) == manifest['sha256'],
            'Reconstructed artifact differs from the original signed file')
    return artifact


# Keep the entry point used by existing local APK transfer checks.
assemble_apk = assemble_artifact


def find_release(client, tag):
    release = client.json('GET', API_ROOT + '/releases/tags/' + tag, allow_missing=True)
    if release:
        return release
    # Drafts are visible to the write token through the releases list.
    for page in range(1, 11):
        releases = client.json('GET', API_ROOT + '/releases?per_page=100&page=' + str(page))
        for candidate in releases:
            if candidate.get('tag_name') == tag:
                return candidate
        if len(releases) < 100:
            return None
    raise RuntimeError('Release lookup exceeded its bounded page count')


def find_asset(client, release, manifest):
    require(release.get('tag_name') == manifest['tag'], 'Unexpected release tag')
    for page in range(1, 11):
        assets = client.json('GET', API_ROOT + '/releases/' + str(release['id'])
                            + '/assets?per_page=100&page=' + str(page))
        for asset in assets:
            if asset.get('name') == manifest['filename']:
                return asset
        if len(assets) < 100:
            return None
    raise RuntimeError('Asset lookup exceeded its bounded page count')


def verify_asset(client, asset, manifest, *, published=False):
    require(asset.get('name') == manifest['filename'] and asset.get('state') == 'uploaded',
            'Existing asset is incomplete or unexpected; nothing will be deleted or overwritten')
    require(asset.get('size') == manifest['size_bytes'], 'Existing release asset has a different size')
    digest = asset.get('digest')
    if digest:
        require(digest == 'sha256:' + manifest['sha256'], 'Existing release asset has a different SHA-256')
    else:
        data = client.asset_bytes(asset['id'])
        require(len(data) == manifest['size_bytes'] and sha256(data) == manifest['sha256'],
                'Existing release asset has a different SHA-256')
    # GitHub assigns draft assets an untagged-* URL until the release is public.
    # Validate that temporary URL's repository and filename, then require the
    # exact permanent URL after publishing and fetching the asset again.
    download = urlsplit(asset.get('browser_download_url', ''))
    prefix = '/' + REPOSITORY + '/releases/download/'
    require(download.scheme == 'https' and download.netloc == 'github.com'
            and not download.query and not download.fragment
            and download.path.startswith(prefix), 'Unexpected GitHub asset URL')
    tail = download.path[len(prefix):].split('/')
    require(len(tail) == 2 and tail[1] == manifest['filename']
            and (tail[0] == manifest['tag'] or re.fullmatch(r'untagged-[0-9a-f]+', tail[0]) is not None),
            'Unexpected asset tag or filename')
    if published:
        require(asset.get('browser_download_url') == download_url(manifest), 'Unexpected public download URL')


def publish(client, manifest, commit):
    release = find_release(client, manifest['tag'])
    asset = find_asset(client, release, manifest) if release else None
    if asset:
        verify_asset(client, asset, manifest)
    else:
        artifact = assemble_artifact(client, manifest)
        if release is None:
            try:
                release = client.json('POST', API_ROOT + '/releases', {
                    'tag_name': manifest['tag'], 'target_commitish': commit,
                    'name': 'Miautemáticas ' + manifest['version'],
                    'body': release_body(manifest), 'draft': True, 'prerelease': False,
                })
            except ApiError as error:
                if error.status != 422:
                    raise
                release = find_release(client, manifest['tag'])
                require(release is not None, 'Release creation was rejected')
        asset = find_asset(client, release, manifest)
        if asset is None:
            require(not release.get('immutable'), 'Release is immutable and the requested asset is missing')
            upload = urlsplit(release['upload_url'].split('{', 1)[0])
            expected_path = API_ROOT + '/releases/' + str(release['id']) + '/assets'
            require(upload.scheme == 'https' and upload.netloc == 'uploads.github.com'
                    and upload.path == expected_path and not upload.query,
                    'Unexpected GitHub upload endpoint')
            path = expected_path + '?' + urlencode({'name': manifest['filename']})
            status, _, result = client.request(
                'POST', path, body=artifact, host='uploads.github.com',
                content_type=CONTENT_TYPES[artifact_format(manifest)])
            if status == 201:
                asset = json.loads(result)
            elif status == 422:
                asset = find_asset(client, release, manifest)
                require(asset is not None, 'Asset upload was rejected')
            else:
                raise ApiError(status, 'POST', expected_path)
        verify_asset(client, asset, manifest)
    if release.get('draft'):
        release = client.json('PATCH', API_ROOT + '/releases/' + str(release['id']),
                              {'draft': False, 'make_latest': 'true'})
    require(not release.get('draft') and not release.get('prerelease'), 'Release is not publicly published')
    asset = find_asset(client, release, manifest)
    require(asset is not None, 'Published release is missing the requested asset')
    verify_asset(client, asset, manifest, published=True)
    return download_url(manifest)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--manifest', default='.github/apk-release.json')
    args = parser.parse_args()
    manifest = load_manifest(args.manifest)
    require(os.environ.get('GITHUB_REPOSITORY') == REPOSITORY, 'Unexpected workflow repository')
    require(os.environ.get('GITHUB_REF') == 'refs/heads/main', 'Publication is restricted to main')
    commit = os.environ.get('RELEASE_COMMIT', '')
    require(re.fullmatch(r'[0-9a-f]{40}', commit) is not None, 'Missing exact release commit')
    token = os.environ.get('GITHUB_TOKEN', '')
    require(bool(token), 'Missing GitHub Actions token')
    url = publish(GitHub(token), manifest, commit)
    print('Verified signed ' + artifact_format(manifest).upper() + ' published: ' + url)
    print('SHA-256: ' + manifest['sha256'])
    summary = os.environ.get('GITHUB_STEP_SUMMARY')
    if summary:
        with open(summary, 'a', encoding='utf-8') as output:
            output.write('## Miautemáticas ' + manifest['version'] + '\n\n['
                         + manifest['filename'] + '](' + url + ')\n\n')
            output.write('SHA-256: `' + manifest['sha256'] + '`\n\n')
            output.write('Original signed ' + artifact_format(manifest).upper() + ', '
                         + str(manifest['size_bytes']) + ' bytes.\n')


if __name__ == '__main__':
    try:
        main()
    except Exception as error:
        print('Publication stopped: ' + str(error), file=sys.stderr)
        sys.exit(1)
