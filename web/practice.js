// Only the two extra questions in mixed and division rounds use these weights.
window.MiauPractice = (() => {
  'use strict';

  // m78 is 7 × 8, d78 is 56 ÷ 7. A missing key means ordinary priority.
  // Keep at most 128 small counters, never a log of answers or timestamps.
  function restore(saved) {
    const history = {};
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
      for (const [key, value] of Object.entries(saved)) {
        if (/^[md][2-9][2-9]$/.test(key) && (value === 1 || value === 2)) history[key] = value;
      }
    }
    return history;
  }

  const inRange = n => Number.isInteger(n) && n >= 2 && n <= 9;
  function record(history, mode, a, b, correct) {
    if (!['single', 'mixed', 'divide'].includes(mode) || typeof correct !== 'boolean') return;
    if (!inRange(a) || !inRange(b)) return;
    const key = (mode === 'divide' ? 'd' : 'm') + a + b;
    const level = (history[key] || 0) + (correct ? -1 : 1);
    if (level > 0) history[key] = Math.min(2, level);
    else delete history[key];
  }

  function weight(history, mode, { a, b }) {
    const own = mode === 'divide' ? 'd' : 'm';
    const inverse = own === 'm' ? 'd' : 'm';
    const level = history[own + a + b];
    if (level) return 2 ** level;
    // A related difficulty gives a small hint, never a second full penalty.
    const related = Math.max(history[own + b + a] || 0, history[inverse + a + b] || 0,
      history[inverse + b + a] || 0);
    return 1 + related / 4;
  }

  function extra(history, mode, unused, count) {
    const pool = [...unused];
    if (!Object.keys(history).length) {
      // Preserve the original Fisher-Yates order for new players and seeded demos.
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      return pool.slice(0, count);
    }
    const weights = pool.map(pair => weight(history, mode, pair));
    const selected = [];
    while (pool.length && selected.length < count) {
      let ticket = Math.random() * weights.reduce((sum, w) => sum + w, 0);
      let i = 0;
      while (i < weights.length - 1 && ticket >= weights[i]) ticket -= weights[i++];
      selected.push(pool.splice(i, 1)[0]);
      weights.splice(i, 1);
    }
    return selected;
  }

  return { restore, record, extra };
})();
