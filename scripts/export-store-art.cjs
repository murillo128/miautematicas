/* Technical exports for Google Play; the approved artwork is not redrawn.
 * Run with sharp installed, or set MIAU_SHARP_MODULE to its absolute path.
 */
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const sharp = require(process.env.MIAU_SHARP_MODULE || 'sharp');

const root = path.resolve(__dirname, '..');
const graphics = path.join(root, 'store-listing/es-ES/graphics');
const iconSource = 'android/art/icon-calico-math.png';
const featureSource = 'store-listing/art/feature-graphic-master.png';
const sha256 = bytes => crypto.createHash('sha256').update(bytes).digest('hex');

(async () => {
  await fs.mkdir(graphics, {recursive: true});
  const icon = await fs.readFile(path.join(root, iconSource));
  const feature = await fs.readFile(path.join(root, featureSource));
  const iconMeta = await sharp(icon).metadata();
  if (iconMeta.width !== iconMeta.height || !iconMeta.hasAlpha) {
    throw new Error('Expected the original square transparent app icon master.');
  }
  // Match the apparent artwork size used in the launcher preview. Google Play
  // supplies the outer mask and shadow, so its upload has a full square canvas.
  const artSize = 406;
  const inset = (512 - artSize) / 2;
  const resized = await sharp(icon).resize(artSize, artSize).png().toBuffer();
  await sharp({create: {width: 512, height: 512, channels: 4, background: '#D9EDE5'}})
    .composite([{input: resized, left: inset, top: inset}])
    .withIccProfile('srgb').ensureAlpha()
    .png({palette: false, compressionLevel: 9})
    .toFile(path.join(graphics, 'app-icon-512.png'));

  // The generated master includes generous safe margins. Cover only trims a
  // small amount of the cream background to match Play's exact 1024:500 ratio.
  await sharp(feature).resize(1024, 500, {fit: 'cover', position: 'centre'})
    .flatten({background: '#FFF9EF'}).removeAlpha().withIccProfile('srgb')
    .png({palette: false, compressionLevel: 9})
    .toFile(path.join(graphics, 'feature-graphic-1024x500.png'));

  const results = [];
  for (const [file, width, height, channels, maxBytes] of [
    ['app-icon-512.png', 512, 512, 4, 1024 * 1024],
    ['feature-graphic-1024x500.png', 1024, 500, 3, 8 * 1024 * 1024],
  ]) {
    const bytes = await fs.readFile(path.join(graphics, file));
    const meta = await sharp(bytes).metadata();
    if (meta.width !== width || meta.height !== height || meta.channels !== channels
        || meta.space !== 'srgb' || meta.depth !== 'uchar' || bytes.length > maxBytes) {
      throw new Error('Invalid store export: ' + file);
    }
    results.push({file: 'es-ES/graphics/' + file, width, height,
      channels, color_space: meta.space, size_bytes: bytes.length, sha256: sha256(bytes)});
  }
  const receipt = {
    icon_source: iconSource, icon_source_sha256: sha256(icon),
    icon_export: 'Unchanged calico and multiplication artwork, resized and centered on a full square mint background. No outer mask or shadow.',
    feature_source: featureSource, feature_source_sha256: sha256(feature),
    feature_export: 'AI-generated marketing artwork based on the existing plush kittens. Technical resize to 1024x500, sRGB RGB PNG; no alpha.',
    outputs: results,
  };
  await fs.writeFile(path.join(root, 'store-listing/art-export.json'), JSON.stringify(receipt, null, 2) + '\n');
  console.log(JSON.stringify(receipt, null, 2));
})().catch(error => { console.error(error.message); process.exit(1); });
