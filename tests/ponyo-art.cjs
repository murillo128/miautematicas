// Comparing both images in the same canvas avoids mistaking PNG compression
// changes for a change to Shamsa's half of the shared sheet.
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const baseline = '44e3c8614f40bad6cf04247cd314f58ade5c115d'; // 1.6.1
const root = path.resolve(__dirname, '../web/art');
const git = (...args) => execFileSync('git', args, {
  cwd: root, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 8 * 1024 * 1024
});
const previous = name => git('show', baseline + ':web/art/' + name);

async function comparePonyo(page) {
  try {
    git('cat-file', '-e', baseline + '^{commit}');
  } catch {
    const skipped = '1.6.1 absent from local Git history. Pixel comparison skipped.';
    console.warn(skipped);
    return { baseline, skipped };
  }

  async function compare(name, regions) {
    const mime = name.endsWith('.png') ? 'image/png' : 'image/webp';
    const old = 'data:' + mime + ';base64,' + previous(name).toString('base64');
    return page.evaluate(async ({ old, name, regions }) => {
      async function decode(src) {
        const image = new Image();
        image.src = src;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(image, 0, 0);
        return ctx;
      }
      const [before, after] = await Promise.all([decode(old), decode('art/' + name)]);
      if (before.canvas.width !== after.canvas.width || before.canvas.height !== after.canvas.height) {
        throw new Error('Dimensions changed for ' + name);
      }
      return regions.map(rect => {
        const a = before.getImageData(...rect).data;
        const b = after.getImageData(...rect).data;
        let changed = 0, significant = 0, total = 0;
        for (let i=0; i<a.length; i+=4) {
          let delta = 0;
          for (let k=0; k<4; k++) delta = Math.max(delta, Math.abs(a[i+k] - b[i+k]));
          if (delta) changed++;
          if (delta > 32) significant++;
          total += delta;
        }
        return { changed, significant, meanDelta: total / (a.length / 4) };
      });
    }, { old, name, regions });
  }

  // The left column contains Ponyo. Check the faces separately and the whole
  // right column of Shamsa, including the fur, tail and transparent margins.
  const [idle, blink, happy, shamsa] = await compare('cats-duo.png', [
    ...[0, 512, 1024].map(y => [130, y + 145, 265, 165]), [512, 0, 512, 1536]
  ]);
  assert.equal(shamsa.changed, 0, 'Shamsa changed in cats-duo.png');
  for (const [pose, diff] of Object.entries({ idle, blink, happy })) {
    assert.ok(diff.significant > 100, 'Check the face in Ponyo’s ' + pose + ' frame');
  }

  // The lossless group portrait keeps every pixel outside Ponyo's face.
  const [family, ponyoFamily] = await compare('dreams/familia.webp', [
    [0, 0, 1152, 768], [718, 448, 970 - 718, 630 - 448]
  ]);
  assert.ok(ponyoFamily.significant > 100, 'Check Ponyo in the group portrait');
  const changedOutsideFace = family.changed - ponyoFamily.changed;
  assert.equal(changedOutsideFace, 0, 'Pixels outside Ponyo’s face changed in the group portrait');
  const scenes = [[201, 140, 180, 118], [168, 126, 181, 108], [201, 87, 160, 87], [136, 140, 212, 103]];
  const steps = [];
  let unchangedFiles = 0;
  for (const [index, region] of scenes.entries()) {
    const step = index + 1;
    const prefix = 'dreams/ponyo/' + step + '/';
    const [portrait] = await compare(prefix + 'michi.webp', [[143, 125, 215, 132]]);
    const [scene] = await compare(prefix + 'escena.webp', [region]);
    assert.ok(portrait.significant > 100, 'Check Ponyo’s portrait at step ' + step);
    assert.ok(scene.significant > 100, 'Check Ponyo’s scene at step ' + step);
    steps.push({ step, portrait, scene });
    for (const kind of ['michi', 'escena', 'objeto']) {
      const file = 'dreams/shamsa/' + step + '/' + kind + '.webp';
      assert.ok(previous(file).equals(fs.readFileSync(path.join(root, file))), 'Changed ' + file);
      unchangedFiles++;
    }
  }
  return { baseline, ponyo: { idle, blink, happy, family: ponyoFamily, steps },
    changedOutsideFace, shamsa: { atlas: shamsa, unchangedFiles } };
}

module.exports = comparePonyo;
