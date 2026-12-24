// Deterministic local checks for the two weighted questions in a ten-question round.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const math = Object.create(Math);
const window = {};
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, '../web/practice.js'), 'utf8'), { window, Math: math });
const { restore, record, extra } = window.MiauPractice;
const seed = () => {
  let state = 170;
  return () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
};
const copy = obj => JSON.parse(JSON.stringify(obj));
const factors = [2, 3, 4, 5, 6, 7, 8, 9];
const pairs = factors.flatMap(a => factors.map(b => ({ a, b })));

const history = restore();
for (const [mode, a, b] of [['learn', 7, 8], ['single', 1, 8], ['mixed', 7, 10], ['divide', 2.5, 2]]) {
  record(history, mode, a, b, false);
}
assert.deepEqual(copy(history), {});
record(history, 'single', 7, 8, false);
assert.deepEqual(copy(history), { m78: 1 });
record(history, 'mixed', 7, 8, false);
record(history, 'mixed', 7, 8, false);
record(history, 'divide', 7, 8, false);
record(history, 'mixed', 8, 7, false);
assert.deepEqual(copy(restore(copy(history))), { m78: 2, d78: 1, m87: 1 });
record(history, 'single', 7, 8, true);
assert.deepEqual(copy(history), { m78: 1, d78: 1, m87: 1 });
record(history, 'mixed', 7, 8, true);
record(history, 'mixed', 7, 8, true);
assert.deepEqual(copy(history), { d78: 1, m87: 1 });
for (const invalid of [undefined, null, [], 'old', { m12: 1, d22: '2', d23: -1, m34: 3, m76: 0, x88: 2 }]) {
  assert.deepEqual(copy(restore(invalid)), {});
}
const all = restore();
for (const mode of ['mixed', 'divide']) {
  for (const { a, b } of pairs) record(all, mode, a, b, false);
}
assert.equal(Object.keys(all).length, 128);

// Verify the previous shuffle and the absence of side effects on the question pool.
const original = Object.freeze(pairs.slice(8));
const expected = [...original];
const random = seed();
for (let i = expected.length - 1; i > 0; i--) {
  const j = Math.floor(random() * (i + 1));
  [expected[i], expected[j]] = [expected[j], expected[i]];
}
math.random = seed();
assert.deepEqual([...extra(restore(), 'mixed', original, 2)], expected.slice(0, 2));
assert.equal(extra(history, 'divide', [], 2).length, 0);

// Against a neutral fact, the direct weights are 2 and 4, related weights 1.25 and 1.5.
for (const [mode, key, level, weight] of [
  ['mixed', 'm78', 1, 2], ['mixed', 'm78', 2, 4], ['divide', 'd78', 2, 4],
  ['mixed', 'm87', 1, 1.25], ['divide', 'm78', 2, 1.5], ['mixed', 'd87', 2, 1.5],
  ['mixed', 'd77', 2, 1]
]) {
  const pool = [{ a: 7, b: 8 }, { a: 2, b: 2 }];
  for (const delta of [-0.001, 0.001]) {
    math.random = () => weight / (weight + 1) + delta;
    assert.equal(extra({ [key]: level }, mode, pool, 1)[0], pool[delta < 0 ? 0 : 1]);
  }
}

// Count inclusion across entire rounds, not just the two weighted slots.
for (const [level, low, high] of [[0, 0.145, 0.167], [1, 0.175, 0.196], [2, 0.227, 0.251]]) {
  math.random = seed();
  const saved = Object.freeze(restore({ m78: level }));
  const rounds = 25000;
  let hits = 0;
  for (let n = 0; n < rounds; n++) {
    const first = factors.map(() => factors[Math.floor(math.random() * 8)]);
    const unused = pairs.filter(({ a, b }) => first[a - 2] !== b);
    const bonus = extra(saved, 'mixed', unused, 2);
    assert.equal(bonus.length, 2);
    assert.notEqual(bonus[0], bonus[1]);
    assert.ok(bonus.every(pair => unused.includes(pair)));
    if (first[7 - 2] === 8 || bonus.some(({ a, b }) => a === 7 && b === 8)) hits++;
  }
  const fraction = hits / rounds;
  assert.ok(fraction > low && fraction < high, 'Unexpected frequency: ' + fraction);
  console.log('PASS', level, 'misses, 7 × 8 in', (fraction * 100).toFixed(2) + '% of', rounds, 'rounds');
}
