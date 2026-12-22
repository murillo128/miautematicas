#!/usr/bin/env python3
"""Verify the signed APK and write an evidence-based build receipt.

This checks packaging, not Android UI behavior. No device or emulator is used.
"""

from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
import re
import struct
import subprocess
import xml.etree.ElementTree as ET
import zipfile


ROOT = Path(__file__).resolve().parent
ANDROID = ROOT / "android"
NS = "{http://schemas.android.com/apk/res/android}"
ORIGINAL_CERT = "4d11ca85c374bc9c0b4b882329c3bffddac8a311d7dc7b9051bac90f4a971968"
ACTIVITY_1_1_0 = "dcb36c6754861a3e4b174012244ccb5a64ee8e14f7451bb158f90fe40422fd46"


def require(condition, message):
    if not condition:
        raise SystemExit("APK verification failed: " + message)


def run(tool, *args):
    executable = ANDROID / 'toolchain/aapt2-maven/aapt2' if tool == 'aapt2' else BUILD_TOOLS / tool
    completed = subprocess.run(
        [str(executable), *map(str, args)],
        check=True, capture_output=True, text=True,
    )
    return completed.stdout


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def png_dimensions(data):
    require(data[:8] == b"\x89PNG\r\n\x1a\n", "invalid PNG launcher resource")
    return [int.from_bytes(data[16:20], "big"), int.from_bytes(data[20:24], "big")]


def dex_classes(data):
    """Read defined class descriptors, rather than matching a stray string reference."""
    require(data.startswith(b'dex\n'), 'invalid DEX header')
    _, strings_offset = struct.unpack_from('<II', data, 56)
    _, types_offset = struct.unpack_from('<II', data, 64)
    class_count, classes_offset = struct.unpack_from('<II', data, 96)
    names = set()
    for i in range(class_count):
        type_id = struct.unpack_from('<I', data, classes_offset + 32 * i)[0]
        string_id = struct.unpack_from('<I', data, types_offset + 4 * type_id)[0]
        offset = struct.unpack_from('<I', data, strings_offset + 4 * string_id)[0]
        while data[offset] & 0x80:
            offset += 1
        offset += 1
        names.add(data[offset:data.index(b'\x00', offset)].decode('utf-8'))
    return names


manifest = ET.parse(ANDROID / "AndroidManifest.xml").getroot()
version = manifest.attrib[NS + "versionName"]
version_code = int(manifest.attrib[NS + "versionCode"])
package = manifest.attrib["package"]
sdk = manifest.find("uses-sdk")
min_sdk = int(sdk.attrib[NS + "minSdkVersion"])
target_sdk = int(sdk.attrib[NS + "targetSdkVersion"])
apk = ROOT / "dist" / ("Miautematicas-" + version + ".apk")
sdk_path = os.environ.get("MIAU_ANDROID_SDK")
BUILD_TOOLS = (
    Path(sdk_path) / "build-tools" / "35.0.0" if sdk_path
    else ANDROID / "toolchain" / "unpacked-tools" / "android-15"
)

require(apk.is_file(), "signed APK does not exist: " + str(apk))
require(package == "com.murillo.miautematicas", "requested application ID mismatch")
require(min_sdk == 24 and target_sdk == 36, "expected minimum 24 and target 36")
badging = run("aapt2", "dump", "badging", apk)
require(
    "package: name='{}' versionCode='{}' versionName='{}'".format(
        package, version_code, version
    ) in badging,
    "APK package or version differs from the manifest",
)
require("minSdkVersion:'{}'".format(min_sdk) in badging, "minimum SDK mismatch")
require("targetSdkVersion:'{}'".format(target_sdk) in badging, "target SDK mismatch")
require("compileSdkVersion='36'" in badging, "compile SDK mismatch")
require("application-label:'Miautemáticas'" in badging, "launcher label mismatch")
require("launchable-activity: name='com.murillo.miautematicas.MainActivity'" in badging, "launcher activity mismatch")
require("application-debuggable" not in badging, "release APK is debuggable")
permissions = run("aapt2", "dump", "permissions", apk)
require("uses-permission" not in permissions, "unexpected Android permission")

signature = run("apksigner", "verify", "--verbose", "--print-certs", apk)
certs = re.findall(r"Signer #\d+ certificate SHA-256 digest: ([0-9a-f]{64})", signature)
require(certs == [ORIGINAL_CERT], "the original signing certificate was not preserved")
for scheme, label in (("v2", "APK Signature Scheme v2"), ("v3", "APK Signature Scheme v3")):
    require(
        "Verified using {} scheme ({}): true".format(scheme, label) in signature,
        scheme + " signature was not verified",
    )
run("zipalign", "-c", "-p", "4", apk)

web = ROOT / "web"
web_files = {p.relative_to(web).as_posix(): p for p in web.rglob("*") if p.is_file()}
icon_export = json.loads((ANDROID / "art" / "icon-export.json").read_text(encoding="utf-8"))
icon_master = ROOT / icon_export["master"]
require(sha256(icon_master.read_bytes()) == icon_export["master_sha256"], "launcher master changed without export")
icon_sizes = {"res/drawable/ic_launcher_foreground.png": [432, 432]}
for density, size in icon_export["legacy_densities_px"].items():
    icon_sizes["res/mipmap-" + density + "-v4/ic_launcher.png"] = [size, size]
with zipfile.ZipFile(apk) as archive:
    defined_classes = set()
    for name in archive.namelist():
        if re.fullmatch(r'classes\d*\.dex', name):
            defined_classes.update(dex_classes(archive.read(name)))
    require('Lcom/murillo/miautematicas/MainActivity;' in defined_classes, 'launch activity missing from DEX')
    asset_names = {
        name[len("assets/"):]
        for name in archive.namelist()
        if name.startswith("assets/") and not name.endswith("/")
    }
    require(asset_names == set(web_files), "web asset file set differs from source")
    for name, source in web_files.items():
        require(archive.read("assets/" + name) == source.read_bytes(), "web asset mismatch: " + name)
    require(not any(name.startswith("lib/") for name in archive.namelist()), "unexpected native library")
    require("res/mipmap-anydpi-v26/ic_launcher.xml" in archive.namelist(), "adaptive launcher icon missing")
    for name, expected_size in icon_sizes.items():
        require(png_dimensions(archive.read(name)) == expected_size, "launcher icon dimensions mismatch: " + name)

activity_hash = sha256((ANDROID / "src/com/murillo/miautematicas/MainActivity.java").read_bytes())
receipt = {
    "app_name": "Miautemáticas",
    "filename": apk.name,
    "version": version,
    "version_code": version_code,
    "package": package,
    "size_bytes": apk.stat().st_size,
    "sha256": sha256(apk.read_bytes()),
    "built_at_utc": datetime.fromtimestamp(apk.stat().st_mtime, timezone.utc).isoformat(),
    "verified_at_utc": datetime.now(timezone.utc).isoformat(),
    "min_sdk": min_sdk,
    "target_sdk": target_sdk,
    "compile_sdk": 36,
    "build_tools": "35.0.0",
    "aapt2": "8.13.2-14304508 (Google Maven)",
    "launch_activity_defined_in_dex": True,
    "updates_legacy_com_miaumaticas_app_installations": False,
    "architecture": "universal (no native libraries)",
    "permissions": [],
    "signature_schemes_verified": ["v2", "v3"],
    "signer_certificate_sha256": certs[0],
    "same_signing_certificate_as_prior_releases": True,
    "signing_identity_reference_versions": ["1.0.0", "1.1.0", "1.2.0"],
    "zip_alignment_verified": True,
    "web_assets_byte_match": True,
    "web_asset_count": len(web_files),
    "web_assets": sorted(web_files),
    "launcher_icon": {
        "master": icon_export["master"],
        "master_sha256": icon_export["master_sha256"],
        "export_recipe": "android/export-icons.cjs",
        "geometry_report": "android/art/icon-export.json",
        "background": icon_export["background"],
        "adaptive_icon_packaged": True,
        "packaged_png_dimensions": icon_sizes,
    },
    "main_activity_source_sha256": activity_hash,
    "main_activity_unchanged_from_1_1_0": activity_hash == ACTIVITY_1_1_0,
    "native_validation": {
        "current_apk_installed_in_emulator": False,
        "current_apk_tested_on_physical_device": False,
        "full_game_android_ui_and_interactions_verified": False,
        "validation_scope": "Compiled Java and DEX; verified package, SDK, original certificate, signature, alignment and exact bundled web assets. No new native runtime execution.",
        "historical_evidence": "tests/android-runtime/runtime-report.json and dist/build-info-1.1.0.json describe earlier 1.0.0/1.1.0 tests, not this APK. dist/build-info-1.2.0.json records the previous packaging verification, without new native runtime tests.",
        "historical_limitation": "The prior Android 15 software emulator reproduced the original startup exception and reached a resumed/displayed Activity with the fix. Its WebView later failed a native V8 snapshot-checksum CHECK before game JavaScript. The final renderer-recovery handler was compiled and statically reviewed, but not executed on a device.",
    },
}
receipt_path = ROOT / "dist" / "build-info.json"
receipt_path.write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("Verified:", apk.name)
print("Size:", receipt["size_bytes"], "bytes")
print("SHA256:", receipt["sha256"])
print("Web assets:", len(web_files), "files, exact byte match")
print("Original signing certificate, v2/v3 signatures and ZIP alignment: OK")
print("Receipt:", receipt_path)
