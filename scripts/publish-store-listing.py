#!/usr/bin/env python3
"""Add a verified Google Play listing ZIP to an existing published release.

The manifest contains version, tag, filename, size_bytes, sha256 and one or more
ordered parts with blob_sha, size_bytes and sha256. This publisher never creates
or edits a release or tag, and never deletes or replaces an existing asset.
The existing Android publisher supplies the shared HTTP and integrity checks.
"""

import argparse
import importlib.util
import io
import json
import os
from pathlib import Path
import re
import sys
from urllib.parse import urlencode, urlsplit
import zipfile


_spec = importlib.util.spec_from_file_location(
    'miautematicas_release', Path(__file__).with_name('publish-apk.py'))
release_api = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(release_api)
require = release_api.require
REPOSITORY = release_api.REPOSITORY
API_ROOT = release_api.API_ROOT


def load_manifest(path):
    manifest = json.loads(Path(path).read_text(encoding='utf-8'))
    require(isinstance(manifest, dict), 'Invalid store listing manifest')
    version = manifest.get('version')
    require(isinstance(version, str) and re.fullmatch(
        r'(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)', version) is not None,
        'Expected a version in major.minor.patch format')
    require(manifest.get('tag') == 'v' + version, 'Release tag does not match listing version')
    require(manifest.get('filename') == 'Miautematicas-' + version + '-Google-Play-es-ES.zip',
            'Expected the Spanish Google Play listing ZIP matching its version')
    expected_size = manifest.get('size_bytes')
    require(type(expected_size) is int and expected_size > 0, 'Invalid ZIP size')
    require(isinstance(manifest.get('sha256'), str)
            and re.fullmatch(r'[0-9a-f]{64}', manifest['sha256']) is not None,
            'Invalid ZIP SHA-256')
    parts = manifest.get('parts')
    require(isinstance(parts, list) and parts, 'Expected one or more ordered blob parts')
    for part in parts:
        require(isinstance(part, dict), 'Invalid blob part')
        require(isinstance(part.get('blob_sha'), str)
                and re.fullmatch(r'[0-9a-f]{40}', part['blob_sha']) is not None,
                'Invalid Git blob object ID')
        require(isinstance(part.get('sha256'), str)
                and re.fullmatch(r'[0-9a-f]{64}', part['sha256']) is not None,
                'Invalid blob SHA-256')
        require(type(part.get('size_bytes')) is int
                and 0 < part['size_bytes'] <= expected_size, 'Invalid blob size')
    require(sum(part['size_bytes'] for part in parts) == expected_size,
            'Parts do not add up to ZIP size')
    return manifest


def published_release(client, manifest):
    release = client.json('GET', API_ROOT + '/releases/tags/' + manifest['tag'],
                          allow_missing=True)
    require(release is not None,
            'Publish the existing app release first; this workflow only adds a listing ZIP')
    require(release.get('tag_name') == manifest['tag'], 'Unexpected release tag')
    require(release.get('draft') is False and release.get('prerelease') is False,
            'The app release must already be publicly published')
    require(type(release.get('id')) is int and release['id'] > 0, 'Invalid release ID')
    return release


def publish(client, manifest):
    release = published_release(client, manifest)
    asset = release_api.find_asset(client, release, manifest)
    if asset is not None:
        release_api.verify_asset(client, asset, manifest, published=True)
        return release_api.download_url(manifest)

    require(not release.get('immutable'),
            'Release is immutable and the requested ZIP is missing')
    artifact = release_api.assemble_artifact(client, manifest)
    require(zipfile.is_zipfile(io.BytesIO(artifact)), 'Verified file is not a ZIP archive')
    upload_url = release.get('upload_url')
    require(isinstance(upload_url, str), 'Missing GitHub upload endpoint')
    upload = urlsplit(upload_url.split('{', 1)[0])
    expected_path = API_ROOT + '/releases/' + str(release['id']) + '/assets'
    require(upload.scheme == 'https' and upload.netloc == 'uploads.github.com'
            and upload.path == expected_path and not upload.query and not upload.fragment,
            'Unexpected GitHub upload endpoint')
    path = expected_path + '?' + urlencode({'name': manifest['filename']})
    # This is the only mutation: add this ZIP to the existing release.
    status, _, result = client.request(
        'POST', path, body=artifact, host='uploads.github.com', content_type='application/zip')
    if status == 201:
        asset = json.loads(result)
    elif status == 422:
        # A concurrent upload may have won. Accept only exactly the same bytes.
        asset = release_api.find_asset(client, release, manifest)
        require(asset is not None, 'ZIP upload was rejected; no existing asset will be replaced')
    else:
        raise release_api.ApiError(status, 'POST', expected_path)
    release_api.verify_asset(client, asset, manifest, published=True)

    current_release = published_release(client, manifest)
    require(current_release['id'] == release['id'], 'Release identity changed during upload')
    asset = release_api.find_asset(client, current_release, manifest)
    require(asset is not None, 'Published release is missing the requested ZIP')
    release_api.verify_asset(client, asset, manifest, published=True)
    return release_api.download_url(manifest)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--manifest', default='.github/store-listing-release.json')
    args = parser.parse_args()
    manifest = load_manifest(args.manifest)
    require(os.environ.get('GITHUB_REPOSITORY') == REPOSITORY, 'Unexpected workflow repository')
    require(os.environ.get('GITHUB_REF') == 'refs/heads/main', 'Publication is restricted to main')
    source_commit = os.environ.get('SOURCE_COMMIT', '')
    require(re.fullmatch(r'[0-9a-f]{40}', source_commit) is not None,
            'Missing exact workflow source commit')
    token = os.environ.get('GITHUB_TOKEN', '')
    require(bool(token), 'Missing GitHub Actions token')
    url = publish(release_api.GitHub(token), manifest)
    print('Verified Google Play listing ZIP published: ' + url)
    print('SHA-256: ' + manifest['sha256'])
    summary = os.environ.get('GITHUB_STEP_SUMMARY')
    if summary:
        with open(summary, 'a', encoding='utf-8') as output:
            output.write('## Google Play es-ES · Miautemáticas ' + manifest['version']
                         + '\n\n[' + manifest['filename'] + '](' + url + ')\n\n')
            output.write('SHA-256: ' + manifest['sha256'] + '\n\n')
            output.write('Verified listing ZIP, ' + str(manifest['size_bytes'])
                         + ' bytes. Existing app release and assets preserved.\n')


if __name__ == '__main__':
    try:
        main()
    except Exception as error:
        print('Listing publication stopped: ' + str(error), file=sys.stderr)
        sys.exit(1)
