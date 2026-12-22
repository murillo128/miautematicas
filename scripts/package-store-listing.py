#!/usr/bin/env python3
"""Validate the requested Spanish listing assets and create their delivery ZIP."""

from pathlib import Path
import hashlib
import json
import struct
import zipfile

ROOT = Path(__file__).resolve().parents[1]
LISTING = ROOT / 'store-listing'
VERSION = '1.4.1'
FILENAME = f'Miautematicas-{VERSION}-Google-Play-es-ES.zip'


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def png_info(path):
    raw = path.read_bytes()
    require(raw[:8] == b'\x89PNG\r\n\x1a\n', f'Not a PNG: {path.name}')
    require(raw[12:16] == b'IHDR', f'Missing PNG header: {path.name}')
    width, height, depth, color_type = struct.unpack('>IIBB', raw[16:26])
    require(depth == 8, f'Expected 8 bits per channel: {path.name}')
    return {'width': width, 'height': height, 'color_type': color_type,
            'size_bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest()}


def main():
    descriptions = {}
    for kind, limit in [('short', 80), ('full', 4000)]:
        file = LISTING / 'es-ES' / f'{kind}-description.txt'
        text = file.read_text(encoding='utf-8')
        require(text == text.strip(), f'Unexpected surrounding whitespace: {file.name}')
        require(0 < len(text) <= limit, f'Description exceeds {limit} characters')
        if kind == 'short':
            require('\n' not in text, 'Short description must be one line')
        descriptions[kind] = {'characters': len(text), 'limit': limit}

    graphics = LISTING / 'es-ES/graphics'
    categories = {
        'phone': (6, {(1080, 1920)}),
        'foldable': (4, {(1440, 1440), (1920, 1440), (1440, 1920), (1200, 1920)}),
        'tablet-7': (4, {(1440, 2560)}),
        'tablet-10': (4, {(2560, 1440)}),
    }
    images = []
    for category, (count, dimensions) in categories.items():
        files = sorted((graphics / category).glob('*.png'))
        require(len(files) == count, f'Expected {count} screenshots for {category}')
        seen = set()
        for file in files:
            info = png_info(file)
            size = (info['width'], info['height'])
            require(size in dimensions, f'Unexpected dimensions: {file}')
            require(info['color_type'] == 2, f'Screenshot must be RGB, no alpha: {file}')
            require(info['size_bytes'] < 8 * 1024 * 1024, f'Screenshot too large: {file}')
            seen.add(size)
            images.append({'file': str(file.relative_to(LISTING)), 'category': category, **info})
        require(seen == dimensions, f'Missing a required format in {category}')

    for name, dimensions, color_type, limit in [
        ('app-icon-512.png', (512, 512), 6, 1024 * 1024),
        ('feature-graphic-1024x500.png', (1024, 500), 2, 8 * 1024 * 1024),
    ]:
        file = graphics / name
        info = png_info(file)
        require((info['width'], info['height']) == dimensions, f'Wrong dimensions: {name}')
        require(info['color_type'] == color_type, f'Wrong PNG color type: {name}')
        require(info['size_bytes'] <= limit, f'Image too large: {name}')
        images.append({'file': str(file.relative_to(LISTING)), 'category': 'brand', **info})

    capture = json.loads((LISTING / 'capture-manifest.json').read_text(encoding='utf-8'))
    require(isinstance(capture, dict), 'Missing capture provenance')
    require(capture.get('screenshotCount') == 18, 'Incomplete capture provenance')
    require(all(capture.get(key) == [] for key in ['errors', 'badResponses', 'externalRequests']),
            'Capture recorded an execution or resource error')
    recorded = {item['file']: item for item in capture['screenshots']}
    require(len(recorded) == 18, 'Expected 18 distinct captured files')
    for image in images:
        if image['category'] == 'brand':
            continue
        saved = recorded.get(image['file'], {}).get('png', {})
        require(saved.get('sha256') == image['sha256']
                and saved.get('bytes') == image['size_bytes'],
                'Screenshot bytes differ from the capture manifest: ' + image['file'])
    for file, digest in capture['sourceSha256'].items():
        require(hashlib.sha256((ROOT / file).read_bytes()).hexdigest() == digest,
                'App source has changed since capture: ' + file)
    manifest = {
        'app': 'Miautemáticas', 'package': 'com.murillo.miautematicas',
        'version': VERSION, 'locale': 'es-ES', 'prepared_on': '2026-12-22',
        'app_source_commit': capture['sourceCommit'],
        'descriptions': descriptions, 'screenshots': 18, 'total_images': 20,
        'provenance': 'Actual app web UI rendered in Chromium with local demonstration data. Marketing feature artwork generated separately; app icon preserved.',
        'files': images,
    }
    manifest_path = LISTING / 'manifest.json'
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    include = [LISTING / 'README.md', LISTING / 'specifications.md',
               LISTING / 'capture-manifest.json', manifest_path]
    include.extend(sorted((LISTING / 'es-ES').rglob('*')))
    include = [file for file in include if file.is_file()]
    output = ROOT / 'dist' / FILENAME
    output.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(output, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for file in include:
            name = 'LEEME.md' if file == LISTING / 'README.md' else str(file.relative_to(LISTING))
            entry = zipfile.ZipInfo(name, date_time=(2026, 12, 22, 12, 0, 0))
            entry.external_attr = 0o100644 << 16
            entry.compress_type = zipfile.ZIP_DEFLATED
            archive.writestr(entry, file.read_bytes())
    with zipfile.ZipFile(output) as archive:
        require(archive.testzip() is None, 'ZIP integrity check failed')
        require(len(archive.namelist()) == len(include), 'Unexpected ZIP entry count')
    raw = output.read_bytes()
    receipt = {'file': FILENAME, 'size_bytes': len(raw),
               'sha256': hashlib.sha256(raw).hexdigest(),
               'entries': len(include), 'images': len(images),
               'screenshots': 18, 'descriptions': descriptions}
    (ROOT / 'dist/store-listing-info.json').write_text(
        json.dumps(receipt, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(receipt, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
