#!/usr/bin/env bash
set -euo pipefail

# Linux/WSL build, without Gradle or online application dependencies.
MIAU_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MIAU_ANDROID="$MIAU_ROOT/android"
MIAU_TOOLS="$MIAU_ANDROID/toolchain"
MIAU_BUILD="$MIAU_ANDROID/build"
MIAU_DIST="$MIAU_ROOT/dist"
MIAU_VERSION="$(python3 - "$MIAU_ANDROID/AndroidManifest.xml" <<'PY'
import sys, xml.etree.ElementTree as ET
print(ET.parse(sys.argv[1]).getroot().get('{http://schemas.android.com/apk/res/android}versionName'))
PY
)"

if [[ ! -f "$MIAU_ROOT/web/index.html" || ! -f "$MIAU_ROOT/web/app.js" ]]; then
    echo "Missing web/index.html or web/app.js. Restore the complete project before building." >&2
    exit 1
fi

mkdir -p "$MIAU_TOOLS" "$MIAU_DIST" "$MIAU_ANDROID/signing"
if [[ -n "${MIAU_ANDROID_SDK:-}" ]]; then
    MIAU_BT="$MIAU_ANDROID_SDK/build-tools/35.0.0"
    MIAU_JAR="$MIAU_ANDROID_SDK/platforms/android-35/android.jar"
else
    MIAU_BT="$MIAU_TOOLS/unpacked-tools/android-15"
    MIAU_JAR="$MIAU_TOOLS/unpacked-platform/android-35/android.jar"
    if [[ ! -x "$MIAU_BT/aapt2" ]]; then
        curl --fail --location --retry 2 https://dl.google.com/android/repository/build-tools_r35_linux.zip -o "$MIAU_TOOLS/build-tools.zip"
        python3 - "$MIAU_TOOLS/build-tools.zip" <<'PY'
import hashlib, sys
expected = "bd3a4966912eb8b30ed0d00b0cda6b6543b949d5ffe00bea54c04c81e1561d88"
assert hashlib.sha256(open(sys.argv[1], "rb").read()).hexdigest() == expected, "SDK archive checksum mismatch"
PY
        unzip -q -o "$MIAU_TOOLS/build-tools.zip" -d "$MIAU_TOOLS/unpacked-tools"
    fi
    if [[ ! -f "$MIAU_JAR" ]]; then
        curl --fail --location --retry 2 https://dl.google.com/android/repository/platform-35_r02.zip -o "$MIAU_TOOLS/platform.zip"
        python3 - "$MIAU_TOOLS/platform.zip" <<'PY'
import hashlib, sys
expected = "0988cacad01b38a18a47bac14a0695f246bc76c1b06c0eeb8eb0dc825ab0c8e0"
assert hashlib.sha256(open(sys.argv[1], "rb").read()).hexdigest() == expected, "Android platform checksum mismatch"
PY
        unzip -q -o "$MIAU_TOOLS/platform.zip" -d "$MIAU_TOOLS/unpacked-platform"
    fi
fi

java com.sun.tools.javac.Main -version
rm -rf "$MIAU_BUILD"
mkdir -p "$MIAU_BUILD/gen" "$MIAU_BUILD/classes" "$MIAU_BUILD/dex"
"$MIAU_BT/aapt2" compile --dir "$MIAU_ANDROID/res" -o "$MIAU_BUILD/resources.zip"
"$MIAU_BT/aapt2" link -I "$MIAU_JAR" \
    --manifest "$MIAU_ANDROID/AndroidManifest.xml" \
    --java "$MIAU_BUILD/gen" \
    -A "$MIAU_ROOT/web" \
    --min-sdk-version 24 --target-sdk-version 35 \
    -o "$MIAU_BUILD/resources.apk" "$MIAU_BUILD/resources.zip"
java com.sun.tools.javac.Main -source 8 -target 8 -encoding UTF-8 \
    -bootclasspath "$MIAU_JAR" -classpath "$MIAU_JAR" -d "$MIAU_BUILD/classes" \
    "$MIAU_ANDROID/src/com/miaumaticas/app/MainActivity.java" \
    "$MIAU_BUILD/gen/com/miaumaticas/app/R.java"
mapfile -d '' MIAU_CLASSES < <(find "$MIAU_BUILD/classes" -name '*.class' -print0)
"$MIAU_BT/d8" --min-api 24 --lib "$MIAU_JAR" --output "$MIAU_BUILD/dex" "${MIAU_CLASSES[@]}"
python3 - "$MIAU_BUILD" <<'PY'
from pathlib import Path
import shutil, sys, zipfile
build = Path(sys.argv[1])
shutil.copyfile(build / "resources.apk", build / "unsigned.apk")
with zipfile.ZipFile(build / "unsigned.apk", "a", zipfile.ZIP_DEFLATED) as apk:
    for dex in sorted((build / "dex").glob("*.dex")):
        info = zipfile.ZipInfo(dex.name, (1980, 1, 1, 0, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        info.external_attr = 0o644 << 16
        apk.writestr(info, dex.read_bytes())
PY
"$MIAU_BT/zipalign" -f -p 4 "$MIAU_BUILD/unsigned.apk" "$MIAU_BUILD/aligned.apk"

MIAU_KEY="$MIAU_ANDROID/signing/miaumaticas.keystore"
MIAU_PASS="$MIAU_ANDROID/signing/password.txt"
if [[ ! -f "$MIAU_KEY" ]]; then
    if [[ -f "$MIAU_PASS" ]]; then
        echo "Signing password exists without its keystore. Restore both files before proceeding." >&2
        exit 1
    fi
    umask 077
    python3 - "$MIAU_PASS" <<'PY'
import secrets, sys
from pathlib import Path
Path(sys.argv[1]).write_text(secrets.token_urlsafe(36) + "\n")
PY
    keytool -genkeypair -keystore "$MIAU_KEY" -storetype PKCS12 \
        -alias miaumaticas -keyalg RSA -keysize 3072 -validity 10000 \
        -storepass:file "$MIAU_PASS" -keypass:file "$MIAU_PASS" \
        -dname "CN=Miaumaticas, OU=Personal app, O=Miaumaticas, C=ES"
fi

"$MIAU_BT/apksigner" sign --ks "$MIAU_KEY" --ks-key-alias miaumaticas \
    --ks-pass "file:$MIAU_PASS" \
    --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true \
    --out "$MIAU_DIST/Miautematicas-$MIAU_VERSION.apk" "$MIAU_BUILD/aligned.apk"
"$MIAU_BT/apksigner" verify --verbose "$MIAU_DIST/Miautematicas-$MIAU_VERSION.apk"
"$MIAU_BT/zipalign" -c -p 4 "$MIAU_DIST/Miautematicas-$MIAU_VERSION.apk"
python3 - "$MIAU_DIST/Miautematicas-$MIAU_VERSION.apk" <<'PY'
from pathlib import Path
import hashlib, sys
apk = Path(sys.argv[1])
print(f"Built: {apk.name} ({apk.stat().st_size:,} bytes)")
print("SHA256:", hashlib.sha256(apk.read_bytes()).hexdigest())
PY
python3 "$MIAU_ROOT/verify-android.py"
