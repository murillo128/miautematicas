/* Export Android launcher resources from the unchanged, transparent master.
 * Run: node android/export-icons.cjs (requires sharp), or set MIAU_SHARP_MODULE.
 * This only resizes, pads and applies platform masks; it does not redraw the art.
 */
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const sharp = require(process.env.MIAU_SHARP_MODULE || 'sharp');

const android = __dirname;
const art = path.join(android, 'art');
const res = path.join(android, 'res');
const master = path.join(art, 'icon-calico-math.png');
const mint = '#D9EDE5';
const foregroundSize = 432; // 108 dp at 4 px/dp.
const artSize = 228; // All visible art fits the central safe circle (66 dp).
const visibleSize = 288; // 72 dp viewport used in launcher previews.

function svg(text) { return Buffer.from(text); }
function mask(size, shape) {
  if (shape === 'circle') return svg(`<svg width="${size}" height="${size}"><circle cx="${size/2}" cy="${size/2}" r="${size/2}" fill="white"/></svg>`);
  const points = Array.from({length: 160}, (_, i) => {
    const theta = i / 160 * Math.PI * 2;
    const x = Math.cos(theta), y = Math.sin(theta), r = size / 2;
    return `${r + Math.sign(x) * Math.sqrt(Math.abs(x)) * r},${r + Math.sign(y) * Math.sqrt(Math.abs(y)) * r}`;
  });
  return svg(`<svg width="${size}" height="${size}"><polygon points="${points.join(' ')}" fill="white"/></svg>`);
}
function canvas(size, background) {
  return sharp({create: {width: size, height: size, channels: 4, background}});
}

(async () => {
  const original = await fs.readFile(master);
  const meta = await sharp(original).metadata();
  if (meta.width !== meta.height || !meta.hasAlpha) throw new Error('Expected a square transparent master.');
  const foregroundPath = path.join(res, 'drawable', 'ic_launcher_foreground.png');
  const resized = await sharp(original).resize(artSize, artSize, {kernel: 'lanczos3'}).png().toBuffer();
  const offset = (foregroundSize - artSize) / 2;
  await canvas(foregroundSize, '#00000000')
    .composite([{input: resized, left: offset, top: offset}])
    .png().toFile(foregroundPath);

  // Guard real nontransparent pixels, including the equation and ears.
  const raw = await sharp(foregroundPath).raw().toBuffer();
  let maxRadius = 0;
  for (let y = 0; y < foregroundSize; y++) for (let x = 0; x < foregroundSize; x++) {
    if (raw[(y * foregroundSize + x) * 4 + 3] > 8) {
      maxRadius = Math.max(maxRadius, Math.hypot(x - 215.5, y - 215.5));
    }
  }
  if (maxRadius > 132) throw new Error('Visible artwork exceeds the adaptive icon safe circle.');

  // Match the apparent artwork size of the adaptive 72 dp viewport.
  const legacyArtSize = Math.round(foregroundSize * artSize / visibleSize);
  const legacyArt = await sharp(original).resize(legacyArtSize, legacyArtSize).png().toBuffer();
  const legacyOffset = (foregroundSize - legacyArtSize) / 2;
  const legacySquare = await canvas(foregroundSize, mint)
    .composite([{input: legacyArt, left: legacyOffset, top: legacyOffset}])
    .png().toBuffer();
  const legacy = await sharp(legacySquare)
    .composite([{input: mask(foregroundSize, 'squircle'), blend: 'dest-in'}])
    .png().toBuffer();
  const densities = {mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192};
  for (const [density, size] of Object.entries(densities)) {
    await sharp(legacy).resize(size, size).png()
      .toFile(path.join(res, `mipmap-${density}`, 'ic_launcher.png'));
  }

  // Preview actual adaptive layers through common masks, at native pixel sizes.
  const viewportOffset = (foregroundSize - visibleSize) / 2;
  const artViewport = await sharp(foregroundPath)
    .extract({left: viewportOffset, top: viewportOffset, width: visibleSize, height: visibleSize})
    .png().toBuffer();
  const composed = await canvas(visibleSize, mint)
    .composite([{input: artViewport, left: 0, top: 0}]).png().toBuffer();
  const previewParts = [];
  const columns = [{size: 48, x: 45}, {size: 72, x: 180}, {size: 144, x: 330}];
  for (const [row, shape] of ['circle', 'squircle'].entries()) {
    for (const {size, x} of columns) {
      const reduced = await sharp(composed).resize(size, size).png().toBuffer();
      const image = await sharp(reduced)
        .composite([{input: mask(size, shape), blend: 'dest-in'}])
        .png().toBuffer();
      previewParts.push({input: image, left: x, top: 58 + row * 180});
    }
  }
  const labels = svg('<svg width="540" height="430"><rect width="540" height="430" fill="#FFF9EF"/><g fill="#263F42" font-family="sans-serif" font-size="16"><text x="24" y="27">48 px</text><text x="174" y="27">72 px</text><text x="358" y="27">144 px</text><text x="24" y="221">Máscara circular</text><text x="24" y="411">Máscara squircle</text></g></svg>');
  await sharp(labels).composite(previewParts).png().toFile(path.join(art, 'icon-preview.png'));
  const receipt = {
    master: 'android/art/icon-calico-math.png',
    master_sha256: crypto.createHash('sha256').update(original).digest('hex'),
    master_size_px: [meta.width, meta.height],
    background: mint,
    adaptive_foreground_size_px: foregroundSize,
    artwork_size_px: artSize,
    artwork_offset_px: offset,
    safe_circle_radius_px: 132,
    measured_visible_alpha_radius_px: Number(maxRadius.toFixed(3)),
    visible_alpha_threshold: 8,
    legacy_densities_px: densities,
    transformation: 'Unchanged master; resize, centered transparent padding, mint background, platform icon masks. No crop or redraw of face/equation.',
  };
  await fs.writeFile(path.join(art, 'icon-export.json'), JSON.stringify(receipt, null, 2) + '\n');
  console.log(JSON.stringify(receipt, null, 2));
})().catch(error => { console.error(error.message); process.exit(1); });
