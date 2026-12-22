#!/usr/bin/env python3
"""Verify the signed AAB and its generated APK; this does not execute Android UI."""
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import re
import subprocess
import xml.etree.ElementTree as ET
import zipfile

ROOT = Path(__file__).resolve().parent
ANDROID = ROOT / 'android'
NS = '{http://schemas.android.com/apk/res/android}'
CERT = '4d11ca85c374bc9c0b4b882329c3bffddac8a311d7dc7b9051bac90f4a971968'
BUNDLETOOL = ANDROID / 'toolchain/bundletool-all-1.18.3.jar'


def require(condition, message):
    if not condition:
        raise SystemExit('AAB verification failed: ' + message)


def run(*args):
    return subprocess.run(list(map(str, args)), check=True, capture_output=True, text=True).stdout


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


source = ET.parse(ANDROID / 'AndroidManifest.xml').getroot()
version = source.get(NS + 'versionName')
bundle = ROOT / 'dist' / ('Miautematicas-' + version + '.aab')
require(bundle.is_file(), 'signed bundle is missing')
run('java', '-jar', BUNDLETOOL, 'validate', '--bundle=' + str(bundle))
manifest_text = run('java', '-jar', BUNDLETOOL, 'dump', 'manifest', '--bundle=' + str(bundle), '--module=base')
manifest = ET.fromstring(manifest_text)
require(manifest.get('package') == source.get('package') == 'com.murillo.miautematicas', 'application ID mismatch')
require(manifest.get(NS + 'versionName') == version, 'version name mismatch')
require(manifest.get(NS + 'versionCode') == source.get(NS + 'versionCode'), 'version code mismatch')
require(manifest.get(NS + 'compileSdkVersion') == '36', 'compile SDK mismatch')
sdk = manifest.find('uses-sdk')
require(sdk is not None and sdk.get(NS + 'minSdkVersion') == '24' and sdk.get(NS + 'targetSdkVersion') == '36', 'SDK configuration mismatch')
require(not any(e.tag.startswith('uses-permission') for e in manifest), 'unexpected permission')
app = manifest.find('application')
require(app is not None and app.get(NS + 'debuggable', 'false') == 'false', 'debuggable release')
require(app.get(NS + 'testOnly', 'false') == 'false', 'test-only release')
require(app.get(NS + 'label') == 'Miautemáticas', 'application label mismatch')
activity = app.find('activity')
activity_name = activity.get(NS + 'name') if activity is not None else ''
if activity_name.startswith('.'):
    activity_name = manifest.get('package') + activity_name
require(activity_name == 'com.murillo.miautematicas.MainActivity', 'launch activity mismatch')

# Trust precisely our private keystore during strict verification of our self-signed upload certificate.
signature = run('java', '-Duser.language=en', 'sun.security.tools.jarsigner.Main', '-verify', '-strict',
                '-keystore', ANDROID / 'signing/miaumaticas.keystore',
                '-storepass:file', ANDROID / 'signing/password.txt', bundle, 'miaumaticas')
require('jar verified.' in signature, 'JAR signature was not verified')
certificate = run('java', '-Duser.language=en', 'sun.security.tools.keytool.Main', '-printcert', '-jarfile', bundle)
fingerprints = re.findall(r'SHA256:\s*([A-Fa-f0-9:]{95})', certificate)
require([f.replace(':', '').lower() for f in fingerprints] == [CERT], 'upload certificate mismatch')

web = ROOT / 'web'
files = {p.relative_to(web).as_posix(): p for p in web.rglob('*') if p.is_file()}
with zipfile.ZipFile(bundle) as archive:
    names = archive.namelist()
    require(len(names) == len(set(names)), 'duplicate ZIP entry')
    require({'BundleConfig.pb', 'base/manifest/AndroidManifest.xml', 'base/resources.pb', 'base/dex/classes.dex'}.issubset(names), 'missing bundle structure')
    assets = {n.removeprefix('base/assets/') for n in names if n.startswith('base/assets/') and not n.endswith('/')}
    require(assets == set(files), 'web asset set mismatch')
    for name, path in files.items():
        require(archive.read('base/assets/' + name) == path.read_bytes(), 'web asset mismatch: ' + name)
    require(not any(n.startswith('base/lib/') for n in names), 'unexpected native library')
    with zipfile.ZipFile(ANDROID / 'build/verification.apks') as generated:
        apk = ROOT / 'dist' / ('Miautematicas-' + version + '.apk')
        require(generated.read('universal.apk') == apk.read_bytes(), 'verified APK is not the bundle-generated APK')
    with zipfile.ZipFile(apk) as installed:
        require(archive.read('base/dex/classes.dex') == installed.read('classes.dex'), 'bundle and APK DEX mismatch')

apk_receipt = json.loads((ROOT / 'dist/build-info.json').read_text())
require(apk_receipt['sha256'] == digest(apk), 'APK verification receipt is stale')
require(apk_receipt['package'] == manifest.get('package') and apk_receipt['version'] == version, 'APK receipt identity mismatch')
receipt = {
    'app_name': 'Miautemáticas', 'filename': bundle.name, 'version': version,
    'version_code': int(manifest.get(NS + 'versionCode')), 'package': manifest.get('package'),
    'size_bytes': bundle.stat().st_size, 'sha256': digest(bundle),
    'verified_at_utc': datetime.now(timezone.utc).isoformat(),
    'min_sdk': 24, 'target_sdk': 36, 'compile_sdk': 36,
    'bundletool_version': '1.18.3', 'bundletool_validate': True,
    'jarsigner_strict_verification': True, 'upload_certificate_sha256': CERT,
    'original_signing_certificate_preserved': True,
    'web_asset_count': len(files), 'web_assets_byte_match': True,
    'permissions': [], 'native_libraries': [],
    'generated_apk': apk.name, 'generated_apk_sha256': apk_receipt['sha256'],
    'generated_apk_signature_and_launch_activity_verified': True,
    'application_id_change_is_intentional': True,
    'updates_legacy_com_miaumaticas_app_installations': False,
    'android_runtime_tested': False, 'submitted_to_play_console': False,
}
receipt_path = ROOT / 'dist/bundle-info.json'
receipt_path.write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + '\n')
print('Verified:', bundle.name)
print('Package:', receipt['package'], 'version:', version, 'code:', receipt['version_code'])
print('SDK: minimum 24, target/compile 36')
print('Size:', receipt['size_bytes'], 'SHA256:', receipt['sha256'])
print('Bundle structure, original upload certificate, assets and generated APK: OK')
print('Receipt:', receipt_path)
