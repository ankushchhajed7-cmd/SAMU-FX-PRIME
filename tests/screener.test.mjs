/* v1.1.4 📡 Screener: sirf STRONG BULLISH / STRONG BEARISH, baaki WAIT (user 27 Dec 2026) */
import test from 'node:test';
import assert from 'node:assert/strict';
import {screen, scanAll, closedOnly} from '../src/screener.js';
import {screenerHtml} from '../src/screenerui.js';

/* zigzag trend: 3 kadam disha me, 1 kadam ulta (RSI ~60–70 rahe, thaka nahi) */
function mk(n, ms, t0, start, step, dir){
  const out = []; let p = start;
  for(let i = 0; i < n; i++){ const d = (i % 4 === 3 ? -1.3 : 1) * step * dir, o = p, c = p + d;
    out.push({t: t0 + i * ms, o, h: Math.max(o, c) + step * 0.2, l: Math.min(o, c) - step * 0.2, c}); p = c }
  return out;
}
const T0 = Date.UTC(2026, 11, 21, 0, 0);
function flat(n, ms, t0){ const out = []; let x = 7; for(let i = 0; i < n; i++){ x = (x * 9301 + 49297) % 233280; const c = 100 + (x / 233280 - 0.5) * 0.3; out.push({t: t0 + i * ms, o: 100, h: Math.max(100, c) + 0.05, l: Math.min(100, c) - 0.05, c}) } return out }

test('saaf uptrend = BULL, saaf downtrend = BEAR, paanchon jaanch', () => {
  const up = screen(mk(250, 900e3, T0, 100, 0.02, 1), mk(250, 3600e3, T0 - 250 * 3600e3, 90, 0.08, 1));
  assert.equal(up.sig, 'BULL'); assert.equal(up.checks.length, 5); assert.ok(up.checks.every(c => c.v === 1));
  const dn = screen(mk(250, 900e3, T0, 100, 0.02, -1), mk(250, 3600e3, T0 - 250 * 3600e3, 110, 0.08, -1));
  assert.equal(dn.sig, 'BEAR');
});
test('bina disha ka bazaar = WAIT (null), koi bullish / weak nahi', () => {
  const r = screen(flat(250, 900e3, T0), flat(250, 3600e3, T0 - 250 * 3600e3));
  assert.equal(r.sig, null);
  assert.ok(['BULL', 'BEAR', null].includes(r.sig));
});
test('ek bhi jaanch ulti = WAIT (15m downtrend, 1H uptrend)', () => {
  const r = screen(mk(250, 900e3, T0, 100, 0.02, -1), mk(250, 3600e3, T0 - 250 * 3600e3, 90, 0.08, 1));
  assert.equal(r.sig, null);
});
test('candles kam = WAIT with reason', () => {
  assert.equal(screen(mk(40, 900e3, T0, 1, 0.01, 1), mk(250, 3600e3, T0, 1, 0.01, 1)).why, 'candles कम');
});
test('scanAll: band candle hi, purana data, feed me nahi, alias naam', () => {
  const b15 = mk(251, 900e3, T0, 100, 0.02, 1), now = b15[250].t + 300e3;   /* aakhri candle abhi bann rahi */
  assert.equal(closedOnly(b15, 900e3, now).length, 250);
  const b1h = mk(250, 3600e3, now - 251 * 3600e3, 90, 0.08, 1);
  const a15 = {EURUSD: {bars: b15, live: 105}, US30m: {bars: b15, live: 50000}, GBPUSD: {bars: b15.map(b => ({...b, t: b.t - 5 * 3600e3}))}};
  const a1h = {EURUSD: {bars: b1h}, US30m: {bars: b1h}, GBPUSD: {bars: b1h}};
  const R = scanAll(a15, a1h, [{sym: 'EUR/USD', keys: ['EURUSD']}, {sym: 'US30', keys: ['US30', 'US30m']}, {sym: 'GBP/USD', keys: ['GBPUSD']}, {sym: 'USD/JPY', keys: ['USDJPY']}], now);
  assert.deepEqual(R.map(r => r.st), ['BULL', 'BULL', 'old', 'nodata']);
  assert.equal(R[1].key, 'US30m');
  assert.equal(new Set(R.map(r => r.sym)).size, R.length);   /* koi pair do baar nahi */
});
test('screenerHtml: sirf STRONG ki line, WAIT sirf naam, US30 Analysis me nahi to button band', () => {
  const rows = [{sym: 'EUR/USD', st: 'BULL', live: 1.1, checks: [1, 2, 3, 4, 5].map(i => ({n: 'c' + i, v: 1}))}, {sym: 'US30', st: 'BEAR', live: 50000, checks: []},
    {sym: 'GBP/USD', st: 'WAIT'}, {sym: 'USD/JPY', st: 'old'}];
  const h = screenerHtml(rows, s => s !== 'US30');
  assert.match(h, /data-sp="EUR\/USD"/); assert.doesNotMatch(h, /data-sp="US30"/); assert.match(h, /STRONG BEARISH ▼/);
  assert.doesNotMatch(h, /data-sp="GBP\/USD"/); assert.match(h, /GBPUSD/); assert.match(h, /बाज़ार बंद \(1\): USDJPY/);
  assert.doesNotMatch(h, /WEAK|>BULLISH</i);
});
