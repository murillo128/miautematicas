#!/usr/bin/env bash
# Sourced by build-android.sh. Official downloads are pinned by SHA-256.

miau_download() {
    local url="$1" destination="$2" expected="$3"
    if [[ ! -f "$destination" ]]; then
        curl --fail --location --retry 2 "$url" -o "$destination.part"
        printf '%s  %s\n' "$expected" "$destination.part" | sha256sum --check --status
        mv "$destination.part" "$destination"
    fi
    printf '%s  %s\n' "$expected" "$destination" | sha256sum --check --status
}

mkdir -p "$MIAU_TOOLS"
if [[ -n "${MIAU_ANDROID_SDK:-}" ]]; then
    MIAU_BT="$MIAU_ANDROID_SDK/build-tools/35.0.0"
    MIAU_JAR="$MIAU_ANDROID_SDK/platforms/android-36/android.jar"
else
    MIAU_BT="$MIAU_TOOLS/unpacked-tools/android-15"
    MIAU_JAR="$MIAU_TOOLS/unpacked-platform/android-36/android.jar"
    miau_download https://dl.google.com/android/repository/build-tools_r35_linux.zip \
        "$MIAU_TOOLS/build-tools.zip" \
        bd3a4966912eb8b30ed0d00b0cda6b6543b949d5ffe00bea54c04c81e1561d88
    if [[ ! -x "$MIAU_BT/d8" ]]; then
        unzip -q -o "$MIAU_TOOLS/build-tools.zip" -d "$MIAU_TOOLS/unpacked-tools"
    fi
    miau_download https://dl.google.com/android/repository/platform-36_r02.zip \
        "$MIAU_TOOLS/platform-36_r02.zip" \
        37607369a28c5b640b3a7998868d45898ebcb777565a0e85f9acf36f29631d2e
    if [[ ! -f "$MIAU_JAR" ]]; then
        unzip -q -o "$MIAU_TOOLS/platform-36_r02.zip" -d "$MIAU_TOOLS/unpacked-platform"
    fi
fi

# Android's manual App Bundle route requires AAPT2 from Google Maven.
miau_download https://dl.google.com/dl/android/maven2/com/android/tools/build/aapt2/8.13.2-14304508/aapt2-8.13.2-14304508-linux.jar \
    "$MIAU_TOOLS/aapt2-8.13.2-14304508-linux.jar" \
    839609d6d776d6dd60a02aa577d97193ce3e650cf1deaabf062321e23bbd6bf6
mkdir -p "$MIAU_TOOLS/aapt2-maven"
unzip -q -o "$MIAU_TOOLS/aapt2-8.13.2-14304508-linux.jar" aapt2 -d "$MIAU_TOOLS/aapt2-maven"
chmod +x "$MIAU_TOOLS/aapt2-maven/aapt2"
MIAU_AAPT2="$MIAU_TOOLS/aapt2-maven/aapt2"

if [[ "$MIAU_MODE" == bundle ]]; then
    MIAU_BUNDLETOOL="$MIAU_TOOLS/bundletool-all-1.18.3.jar"
    miau_download https://github.com/google/bundletool/releases/download/1.18.3/bundletool-all-1.18.3.jar \
        "$MIAU_BUNDLETOOL" \
        a099cfa1543f55593bc2ed16a70a7c67fe54b1747bb7301f37fdfd6d91028e29
fi

[[ -f "$MIAU_JAR" && -x "$MIAU_BT/d8" && -x "$MIAU_BT/apksigner" && -x "$MIAU_BT/zipalign" ]] || {
    echo "Missing Android platform 36 or build-tools 35.0.0." >&2
    exit 1
}
