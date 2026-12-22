#!/usr/bin/env python3
"""Generate the offline policy and the public HTML from one reviewed source."""
import argparse
import html
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--check', action='store_true', help='Fail if generated policy files differ from their source')
args = parser.parse_args()
policy = json.loads((ROOT / 'privacy/policy.json').read_text(encoding='utf-8'))
assert policy['appName'] == 'Miautemáticas'
assert policy['packageName'] == 'com.murillo.miautematicas'
assert policy['title'] == 'Política de privacidad'
assert policy['sections'] and all(s['title'] and s['paragraphs'] for s in policy['sections'])


def paragraph(text):
    """Only link reviewed HTTPS URLs in the public page; app renders plain text."""
    escaped = html.escape(text)
    return re.sub(r'https://[^\s<>]+', lambda m: '<a href="' + m[0] + '" rel="noreferrer">' + m[0] + '</a>', escaped)


sections = '\n'.join('<section><h2>' + html.escape(s['title']) + '</h2>'
                     + ''.join('<p>' + paragraph(p) + '</p>' for p in s['paragraphs'])
                     + '</section>' for s in policy['sections'])
document = '''<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="referrer" content="no-referrer">
  <meta name="color-scheme" content="light">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
  <meta name="description" content="Política de privacidad de Miautemáticas: progreso local, funcionamiento sin conexión y opciones de borrado.">
  <title>Política de privacidad de Miautemáticas</title>
  <style>
    *{box-sizing:border-box}html{background:#fff9ef;color:#263f42;font:17px/1.65 system-ui,-apple-system,Segoe UI,sans-serif}
    body{margin:0;padding:40px 22px 52px}main{max-width:780px;margin:auto}header{border-bottom:2px solid #d5e7db;padding-bottom:24px}
    .brand{margin:0 0 18px;font-size:1.2rem;font-weight:750;color:#286f55}h1{font-size:clamp(1.9rem,6vw,2.7rem);line-height:1.15;letter-spacing:-.03em;margin:0 0 18px}
    .meta{font-size:.9rem;color:#536663;margin:.3rem 0}.summary{padding:18px 22px;background:#e4f0e5;border-radius:20px;font-weight:600;margin:26px 0}
    h2{font-size:1.25rem;line-height:1.35;margin:30px 0 12px}p{margin:0 0 16px}a{color:#176247;text-decoration-thickness:1px;text-underline-offset:3px;overflow-wrap:anywhere}
    a:focus-visible{outline:3px solid #9a6b0e;outline-offset:4px}footer{border-top:1px solid #d5e7db;margin-top:32px;padding-top:20px;color:#536663;font-size:.9rem}
    @media(prefers-reduced-motion:reduce){*{scroll-behavior:auto}}@media print{body{padding:0}a{color:inherit}}
  </style>
</head>
<body><main>
  <header><p class="brand">miautemáticas</p><h1>Política de privacidad</h1>
  <p class="meta">Última actualización: DATE</p><p class="meta">Aplicación Android: PACKAGE</p></header>
  <p class="summary">SUMMARY</p>
  SECTIONS
  <footer>Miautemáticas · <a href="https://github.com/murillo128/miautematicas" rel="noreferrer">Proyecto y consultas</a></footer>
</main></body>
</html>
'''.replace('DATE', html.escape(policy['updated'])).replace('PACKAGE', html.escape(policy['packageName'])).replace('SUMMARY', html.escape(policy['summary'])).replace('SECTIONS', sections)
javascript = '/* Generated from privacy/policy.json by scripts/render-privacy.py. */\nwindow.MiauPrivacy = Object.freeze(' + json.dumps(policy, ensure_ascii=False, indent=2) + ');\n'
markdown = '# Política de privacidad de Miautemáticas\n\n'
markdown += 'Última actualización: ' + policy['updated'] + '.\n\n'
markdown += 'Aplicación Android: `' + policy['packageName'] + '`.\n\n'
markdown += policy['summary'] + '\n\n'
for section in policy['sections']:
    markdown += '## ' + section['title'] + '\n\n' + '\n\n'.join(section['paragraphs']) + '\n\n'
outputs = {'web/privacy.js': javascript, 'PRIVACY.md': markdown.rstrip() + '\n', 'docs/privacidad/index.html': document, 'docs/.nojekyll': ''}
for name, content in outputs.items():
    path = ROOT / name
    if args.check:
        if not path.is_file() or path.read_text(encoding='utf-8') != content:
            raise SystemExit('Privacy policy is stale: ' + name + '; run python3 scripts/render-privacy.py')
    else:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding='utf-8')
print('Offline and public policy match privacy/policy.json.' if args.check else 'Generated offline and public privacy policy.')
