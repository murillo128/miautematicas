#!/usr/bin/env bash
set -euo pipefail

# Linux/WSL build, without Gradle or online application dependencies.
MIAU_MODE=apk
if [[ "${1:-}" == --bundle ]]; then MIAU_MODE=bundle; shift; fi
if [[ "$#" -ne 0 ]]; then echo "Usage: $0 [--bundle]" >&2; exit 2; fi
MIAU_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MIAU_ANDROID="$MIAU_ROOT/android"
MIAU_TOOLS="$MIAU_ANDROID/toolchain"
MIAU_BUILD="$MIAU_ANDROID/build"
MIAU_DIST="$MIAU_ROOT/dist"
MIAU_KEY="$MIAU_ANDROID/signing/miaumaticas.keystore"
MIAU_PASS="$MIAU_ANDROID/signing/password.txt"
MIAU_VERSION="$(python3 - "$MIAU_ANDROID/AndroidManifest.xml" <<'PY'
import sys, xml.etree.ElementTree as ET
print(ET.parse(sys.argv[1]).getroot().get('{http://schemas.android.com/apk/res/android}versionName'))
PY
)"

if [[ ! -f "$MIAU_ROOT/web/index.html" || ! -f "$MIAU_ROOT/web/app.js" ]]; then
    echo "Restore the complete web/ directory before building." >&2; exit 1
fi
python3 "$MIAU_ROOT/scripts/render-privacy.py" --check
python3 "$MIAU_ROOT/scripts/prepare-dreams.py" --check
if [[ ! -f "$MIAU_KEY" || ! -f "$MIAU_PASS" ]]; then
    echo "Restore the original keystore and password privately in android/signing/. No replacement key will be generated." >&2
    exit 1
fi
MIAU_SIGNER="$(java sun.security.tools.keytool.Main -exportcert -keystore "$MIAU_KEY" \
    -storepass:file "$MIAU_PASS" -alias miaumaticas | python3 -c 'import sys, hashlib; print(hashlib.sha256(sys.stdin.buffer.read()).hexdigest())')"
if [[ "$MIAU_SIGNER" != 4d11ca85c374bc9c0b4b882329c3bffddac8a311d7dc7b9051bac90f4a971968 ]]; then
    echo "The recovered signing certificate is not the original Miautemáticas certificate." >&2; exit 1
fi
source "$MIAU_ROOT/scripts/android-toolchain.sh"

java com.sun.tools.javac.Main -version
rm -rf "$MIAU_BUILD"
mkdir -p "$MIAU_DIST" "$MIAU_BUILD/gen" "$MIAU_BUILD/classes" "$MIAU_BUILD/dex"
MIAU_LINK_FLAGS=()
if [[ "$MIAU_MODE" == bundle ]]; then MIAU_LINK_FLAGS+=(--proto-format); fi
"$MIAU_AAPT2" compile --dir "$MIAU_ANDROID/res" -o "$MIAU_BUILD/resources.zip"
"$MIAU_AAPT2" link -I "$MIAU_JAR" "${MIAU_LINK_FLAGS[@]}" \
    --manifest "$MIAU_ANDROID/AndroidManifest.xml" --java "$MIAU_BUILD/gen" \
    -A "$MIAU_ROOT/web" --min-sdk-version 24 --target-sdk-version 36 \
    -o "$MIAU_BUILD/resources.apk" "$MIAU_BUILD/resources.zip"
java com.sun.tools.javac.Main -source 8 -target 8 -encoding UTF-8 \
    -bootclasspath "$MIAU_JAR" -classpath "$MIAU_JAR" -d "$MIAU_BUILD/classes" \
    "$MIAU_ANDROID/src/com/murillo/miautematicas/MainActivity.java" \
    "$MIAU_BUILD/gen/com/murillo/miautematicas/R.java"
mapfile -d '' MIAU_CLASSES < <(find "$MIAU_BUILD/classes" -name '*.class' -print0)
"$MIAU_BT/d8" --min-api 24 --lib "$MIAU_JAR" --output "$MIAU_BUILD/dex" "${MIAU_CLASSES[@]}"

if [[ "$MIAU_MODE" == apk ]]; then
    python3 - "$MIAU_BUILD" <<'PY'
from pathlib import Path
import shutil, sys, zipfile
build = Path(sys.argv[1])
shutil.copyfile(build / 'resources.apk', build / 'unsigned.apk')
with zipfile.ZipFile(build / 'unsigned.apk', 'a', zipfile.ZIP_DEFLATED) as apk:
    for dex in sorted((build / 'dex').glob('*.dex')):
        info = zipfile.ZipInfo(dex.name, (1980, 1, 1, 0, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        info.external_attr = 0o644 << 16
        apk.writestr(info, dex.read_bytes())
PY
    "$MIAU_BT/zipalign" -f -p 4 "$MIAU_BUILD/unsigned.apk" "$MIAU_BUILD/aligned.apk"
    "$MIAU_BT/apksigner" sign --ks "$MIAU_KEY" --ks-key-alias miaumaticas \
        --ks-pass "file:$MIAU_PASS" \
        --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true \
        --out "$MIAU_DIST/Miautematicas-$MIAU_VERSION.apk" "$MIAU_BUILD/aligned.apk"
    python3 "$MIAU_ROOT/verify-android.py"
else
    python3 - "$MIAU_BUILD" <<'PY'
from pathlib import Path
import sys, zipfile
build = Path(sys.argv[1])
with zipfile.ZipFile(build / 'resources.apk') as resources, zipfile.ZipFile(build / 'base.zip', 'w', zipfile.ZIP_DEFLATED) as module:
    assert 'resources.pb' in resources.namelist(), 'AAPT2 did not produce protobuf resources'
    for name in resources.namelist():
        if name.endswith('/'):
            continue
        assert name == 'AndroidManifest.xml' or name == 'resources.pb' or name.startswith(('res/', 'assets/')), name
        dest = 'manifest/AndroidManifest.xml' if name == 'AndroidManifest.xml' else name
        module.writestr(dest, resources.read(name))
    for dex in sorted((build / 'dex').glob('*.dex')):
        module.write(dex, 'dex/' + dex.name)
PY
    java -jar "$MIAU_BUNDLETOOL" build-bundle --modules="$MIAU_BUILD/base.zip" --output="$MIAU_BUILD/unsigned.aab"
    java sun.security.tools.jarsigner.Main -keystore "$MIAU_KEY" \
        -storepass:file "$MIAU_PASS" -keypass:file "$MIAU_PASS" \
        -sigalg SHA256withRSA -digestalg SHA-256 \
        -signedjar "$MIAU_DIST/Miautematicas-$MIAU_VERSION.aab" "$MIAU_BUILD/unsigned.aab" miaumaticas
    java -jar "$MIAU_BUNDLETOOL" build-apks \
        --bundle="$MIAU_DIST/Miautematicas-$MIAU_VERSION.aab" \
        --output="$MIAU_BUILD/verification.apks" --mode=universal \
        --aapt2="$MIAU_AAPT2" --ks="$MIAU_KEY" --ks-key-alias=miaumaticas \
        --ks-pass="file:$MIAU_PASS" --key-pass="file:$MIAU_PASS"
    python3 - "$MIAU_BUILD/verification.apks" "$MIAU_DIST/Miautematicas-$MIAU_VERSION.apk" <<'PY'
from pathlib import Path
import sys, zipfile
with zipfile.ZipFile(sys.argv[1]) as archive:
    Path(sys.argv[2]).write_bytes(archive.read('universal.apk'))
PY
    python3 "$MIAU_ROOT/verify-android.py"
    python3 "$MIAU_ROOT/verify-bundle.py"
fi
