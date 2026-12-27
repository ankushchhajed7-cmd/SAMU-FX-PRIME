/* v1.1.8 trend line: laal = jaari, flip ke baad 3 candle hari */
import test from 'node:test';
import assert from 'node:assert/strict';
import {superTrend, trendState, trendSvg, trendHead, GREEN_N} from '../src/trend.js';
const mk = drifts => { let p = 100; return drifts.map((d, i) => { const o = p, c = o + d; p = c; return {t: i * 300e3, o, c, h: Math.max(o, c) + 0.2, l: Math.min(o, c) - 0.2} }) };
test('लगातार गिरावट: ▼ नीचे, जारी (laal), fresh नहीं', () => {
  const T = trendState(mk([...Array(40).fill(0.5), ...Array(40).fill(-0.6)]));
  assert.equal(T.dir, -1); assert.ok(!T.fresh); assert.ok(T.age > GREEN_N);
  const h = trendHead(T); assert.match(h.t, /▼ नीचे · जारी/);
});
test('अभी पलटा: fresh = true (हरा), head "trend बदला"', () => {
  const B = mk([...Array(50).fill(-0.5), ...Array(30).fill(0.8)]);
  let found = null; for(let k = 52; k <= 80; k++){ const T = trendState(B.slice(0, k)); if(T && T.dir === 1){ found = T; break } }
  assert.ok(found, 'flip mila'); assert.ok(found.fresh); assert.match(trendHead(found).t, /trend बदला/);
  const svg = trendSvg(B, v => v.toFixed(2)); assert.match(svg, /#2fd48a/); assert.match(svg, /#ff5a63/);
});
test('कम candles: साफ़ संदेश, कोई error नहीं', () => {
  assert.equal(trendState(mk([1, 2, 3])), null); assert.match(trendSvg(mk([1, 2, 3])), /candles कम/); assert.equal(trendHead(null).cls, 'off');
  assert.equal(superTrend(mk(Array(30).fill(0.1))).filter(Boolean).length, 20);
});
