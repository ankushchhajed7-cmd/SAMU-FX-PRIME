import test from 'node:test';
import assert from 'node:assert/strict';
import {analyze} from '../src/engine.js';
import {analyzeMarket} from '../src/agentrules.js';
import {analyzeAll} from '../src/patternrules.js';
import {decideFinal, fixPlan, votesOf} from '../src/pipeline.js';
import {SPECS} from '../src/symbols.js';

function bars(n, ms, start, drift, seed = 7){
  let p = start, s = seed; const out = [], t0 = Date.UTC(2026, 11, 1);
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647 };
  for(let i = 0; i < n; i++){ const o = p, c = o + (rnd() - 0.5 + drift) * 3, h = Math.max(o, c) + rnd() * 1.2, l = Math.min(o, c) - rnd() * 1.2; out.push({t: t0 + i * ms, o, h, l, c}); p = c }
  return out;
}

test('poori pipeline: hamesha EK trade, sahi taraf, TP1 = 1R, TP2 = 2R', () => {
  for(const drift of [0.25, -0.25, 0]){
    const b15 = bars(300, 900e3, 4300, drift), b1h = bars(300, 3600e3, 4300, drift * 2, 11), live = b15[b15.length - 1].c;
    const eng = analyze({b15, b1h, live, spec: SPECS['XAU/USD'], now: b15[b15.length - 1].t + 900e3});
    const ag = analyzeMarket(b15, b1h, {tf: '15min', px: live, sp: 0.25});
    const pt = analyzeAll(b15, {px: live});
    const f = decideFinal({eng, ag, pt: {...pt, best: pt.best, q: 'norec'}, live, d: 2, news: {ok: true, next: null}});
    assert.ok(f.dir === 'BUY' || f.dir === 'SELL');
    assert.ok(['LIMIT', 'STOP', 'MARKET'].includes(f.type));
    const s = f.dir === 'BUY' ? 1 : -1;
    if(f.type === 'LIMIT') assert.ok(s * (live - f.entry) > 0, 'LIMIT bhaav ke sahi taraf');
    if(f.type === 'STOP') assert.ok(s * (f.entry - live) > 0, 'STOP bhaav ke sahi taraf');
    assert.ok(s * (f.entry - f.sl) > 0, 'SL entry ke peeche');
    assert.ok(Math.abs((f.tp1 - f.entry) - (f.entry - f.sl)) < 0.02);
    assert.ok(Math.abs((f.tp2 - f.entry) - 2 * (f.entry - f.sl)) < 0.03);
    assert.ok(f.checks.length >= 6);
  }
});
test('uptrend me disha BUY', () => {
  const b15 = bars(300, 900e3, 4300, 0.35), b1h = bars(300, 3600e3, 4300, 0.6, 11), live = b15[b15.length - 1].c;
  const eng = analyze({b15, b1h, live, spec: SPECS['XAU/USD']});
  const f = decideFinal({eng, ag: analyzeMarket(b15, b1h, {tf: '15min', px: live}), pt: null, live, d: 2, news: {ok: true}});
  assert.equal(f.dir, 'BUY');
});
test('galat taraf ka LIMIT / STOP -> MARKET', () => {
  assert.equal(fixPlan({type: 'LIMIT', entry: 101, sl: 99}, 'BUY', 100, 1, 2).type, 'MARKET');
  assert.equal(fixPlan({type: 'STOP', entry: 99, sl: 98}, 'BUY', 100, 1, 2).type, 'MARKET');
  const p = fixPlan({type: 'LIMIT', entry: 99, sl: 98}, 'BUY', 100, 1, 2);
  assert.equal(p.type, 'LIMIT'); assert.equal(p.tp1, 100); assert.equal(p.tp2, 101);
});
test('raay ka wazan: Grade A + record pakka zyada', () => {
  const V = votesOf({eng: {dir: 'SELL', grade: 'A'}, ag: {dir: 'BUY', q: 'weak', agree: 6, act: 10}, pt: {best: {dir: 'BUY', k: 'flag'}, q: 'weak'}});
  const sc = V.reduce((p, v) => p + (v.dir === 'BUY' ? 1 : -1) * v.w, 0);
  assert.ok(sc < 0, 'Grade A Fib (2) > 10 engine kamzor (1) + pattern kamzor (0.5)');
});
test('news calendar na mile to ⚠ kamzor', () => {
  const b15 = bars(300, 900e3, 4300, 0.35), b1h = bars(300, 3600e3, 4300, 0.6, 11), live = b15[b15.length - 1].c;
  const eng = analyze({b15, b1h, live, spec: SPECS['XAU/USD']});
  const f = decideFinal({eng, ag: null, pt: null, live, d: 2, news: {ok: false}});
  assert.equal(f.q, 'weak');
});
