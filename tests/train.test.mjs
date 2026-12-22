import test from 'node:test';
import assert from 'node:assert/strict';
import {usdPer, pxOf, judge, candleShape, breakOf, teach, lesson, trainStats, replayAt, replayIdx, dayIST, TRAIN_MS} from '../src/train.js';
import {pressure5} from '../src/pressure.js';

/* v1.0.26 (user 22 Dec 2026) — 🎓 रोज़ का अभ्यास: $0.25 / $0.50 पहले = सही, उल्टा $1 पहले = गलत, 15 मिनट */
test('0.01 lot: USOIL $0.10 भाव = $1, gold $1 भाव = $1', () => {
  assert.ok(Math.abs(usdPer('USOIL') - 10) < 1e-9);
  assert.ok(Math.abs(pxOf('USOIL', 0.5) - 0.05) < 1e-9);
  assert.ok(Math.abs(pxOf('USOIL', 1) - 0.10) < 1e-9);
  assert.ok(Math.abs(usdPer('XAU/USD') - 1) < 1e-9);
  assert.ok(Math.abs(pxOf('XAU/USD', 0.25) - 0.25) < 1e-9);
});

const t0 = Date.UTC(2026, 11, 22, 6, 30, 20), M = 60e3, m0 = Math.floor(t0 / M) * M;
const bar = (k, o, h, l, c) => ({t: m0 + k * M, o, h, l, c});
const per = 10;   /* USOIL */
test('BUY: target $0.50 (0.05) पहले = सही', () => {
  const bars = [bar(0, 60, 60.2, 59.9, 60), bar(1, 60.00, 60.03, 59.98, 60.02), bar(2, 60.02, 60.06, 60.00, 60.05)];
  const j = judge({dir: 'BUY', entry: 60.00, t0, tgtUsd: 0.5, per, bars, now: m0 + 4 * M});
  assert.equal(j.res, 'RIGHT'); assert.equal(j.usd, 0.5); assert.equal(j.at, m0 + 3 * M);
  assert.ok(j.mfe >= 0.5);
});
test('faisle wale minute ki candle nahi ginte (high faisle se pehle ka ho sakta)', () => {
  const bars = [bar(0, 60, 60.2, 59.8, 60)];   /* is candle me +$2 aur −$2 dono, par wo t0 se pehle shuru hui */
  const j = judge({dir: 'BUY', entry: 60, t0, tgtUsd: 0.5, per, bars, now: m0 + 1.5 * M});
  assert.equal(j.res, 'OPEN');
});
test('SELL: उल्टा $1 (0.10) पहले = गलत', () => {
  const bars = [bar(1, 60, 60.06, 59.99, 60.05), bar(2, 60.05, 60.11, 60.03, 60.10)];
  const j = judge({dir: 'SELL', entry: 60, t0, tgtUsd: 0.25, per, bars, now: m0 + 5 * M});
  assert.equal(j.res, 'WRONG'); assert.equal(j.usd, -1);
});
test('एक ही candle में target और $1 दोनों = गलत (सावधान)', () => {
  const j = judge({dir: 'BUY', entry: 60, t0, tgtUsd: 0.5, per, bars: [bar(1, 60, 60.08, 59.89, 60)], now: m0 + 3 * M});
  assert.equal(j.res, 'WRONG'); assert.ok(j.both);
});
test('ticks: candle बंद होने से पहले वाला tick पहले गिनता है', () => {
  const ticks = [{t: m0 + 70e3, p: 60.03}, {t: m0 + 80e3, p: 60.051}];
  const j = judge({dir: 'BUY', entry: 60, t0, tgtUsd: 0.5, per, ticks, bars: [bar(1, 60, 60.06, 59.89, 59.95)], now: m0 + 3 * M});
  assert.equal(j.res, 'RIGHT'); assert.equal(j.at, m0 + 80e3);
});
test('15 मिनट में कुछ नहीं = समय खत्म, आख़िरी भाव से $', () => {
  const bars = Array.from({length: 16}, (_, k) => bar(k + 1, 60, 60.02, 59.97, 60.01));
  const j = judge({dir: 'BUY', entry: 60, t0, tgtUsd: 0.5, per, bars, now: t0 + TRAIN_MS + 1000});
  assert.equal(j.res, 'TIMEOUT'); assert.equal(j.usd, 0.1);
  const o = judge({dir: 'BUY', entry: 60, t0, tgtUsd: 0.5, per, bars: bars.slice(0, 5), now: t0 + 6 * M});
  assert.equal(o.res, 'OPEN');
  assert.equal(judge({dir: 'BUY', entry: 60, t0, tgtUsd: 0.5, per, bars: [], now: t0 + TRAIN_MS + 1}).nodata, true);
});

test('candle की बनावट + high/low टूटा', () => {
  assert.equal(candleShape({o: 10, c: 10.1, h: 10.12, l: 9.6}).side, 'BUY');        /* hammer */
  assert.equal(candleShape({o: 10, c: 9.95, h: 10.5, l: 9.93}).side, 'SELL');       /* upar wick */
  assert.equal(candleShape({o: 10, c: 11, h: 11.05, l: 9.98}).t, 'बड़ी हरी candle — खरीदार हावी');
  assert.equal(candleShape({o: 10, c: 10.02, h: 10.4, l: 9.6}).side, '–');          /* doji */
  const c5 = [{h: 10, l: 9}, {h: 10.2, l: 9.1}, {h: 10.1, l: 9.2}];
  assert.equal(breakOf(c5, 10.3).side, 'BUY'); assert.equal(breakOf(c5, 8.9).side, 'SELL'); assert.equal(breakOf(c5, 9.5).side, '–');
});

const now = Date.UTC(2026, 11, 22, 10, 7, 30);
function mk(n, ms, start, step){ const s = Math.floor(now / ms) * ms - (n - 1) * ms, out = []; let p = start;
  for(let i = 0; i < n; i++){ const o = p, c = o + step(i); out.push({t: s + i * ms, o, h: Math.max(o, c) + 0.02, l: Math.min(o, c) - 0.02, c}); p = c } return out }
test('teach: ⚡ card के हिस्से + सबक (user की disha के हिसाब से)', () => {
  const b5 = mk(60, 300e3, 60, () => 0.03), b1 = mk(60, 60e3, b5.at(-1).o, () => 0.01);
  const live = b1.at(-1).c, p = pressure5({b1, b5, live, now, sym: 'USOIL'});
  const c5 = b5.filter(b => b.t + 300e3 <= now);
  const sBuy = teach(p, c5, live, 'BUY'), sSell = teach(p, c5, live, 'SELL');
  assert.ok(sBuy.pts.length >= 7, 'shape + 4 hisse + break + order flow + RSI');
  assert.ok(sBuy.six > sSell.six, 'chadhte bazaar me BUY ke saath zyada');
  assert.equal(sBuy.app.dir, 'BUY');
  const L = lesson({dir: 'SELL', res: 'WRONG', snap: sSell, mfe: 0, tgt: 0.5});
  assert.ok(L.some(x => /उल्टे थे/.test(x)));
  assert.ok(L.some(x => /App का ⚡ 5m BUY/.test(x)));
  assert.ok(lesson({dir: 'BUY', res: 'RIGHT', snap: sBuy}).some(x => /chart के साथ था/.test(x)));
  assert.ok(lesson({dir: 'BUY', res: 'TIMEOUT', snap: sBuy, usd: 0}).some(x => /धीमे बाज़ार/.test(x)));
  assert.ok(lesson({dir: 'SELL', res: 'TIMEOUT', snap: sSell, usd: -0.45}).some(x => x.includes('उल्टे चला (−$0.45)')));
  assert.ok(lesson({dir: 'BUY', res: 'TIMEOUT', snap: sBuy, usd: 0.2}).some(x => /target तक नहीं/.test(x)));
});

test('record: आज, सही % (समय खत्म अलग), लगातार सही, 6 में से साथ', () => {
  const d = dayIST(now), old = dayIST(now - 3 * 86400e3);
  const r = [   /* naya pehle */
    {res: 'RIGHT', day: d, snap: {six: 5}}, {res: 'TIMEOUT', day: d, snap: {six: 2}}, {res: 'RIGHT', day: d, snap: {six: 6}},
    {res: 'WRONG', day: d, snap: {six: 1}, mode: 'replay'}, {res: 'RIGHT', day: old, snap: {six: 4}}, {res: 'RIGHT', day: old, snap: {six: 3}}, {res: 'RIGHT', day: old, snap: {six: 5}}];
  const s = trainStats(r, now);
  assert.equal(s.today.n, 4); assert.equal(s.today.right, 2); assert.equal(s.today.wrong, 1); assert.equal(s.today.to, 1); assert.equal(s.today.pct, 67);
  assert.equal(s.streak, 2, 'TIMEOUT streak नहीं तोड़ता');
  assert.equal(s.best, 3);
  assert.equal(s.all.pct, 83);
  assert.equal(s.replay.n, 1);
  assert.deepEqual(s.six.map(x => x.n), [2, 2, 3]);
});

test('पुराना chart: पल के बाद की candles chart में नहीं, बनती 5m candle सिर्फ़ उस पल तक', () => {
  const b1 = mk(120, 60e3, 60, i => (i % 3 ? 0.01 : -0.012)), b5 = mk(60, 300e3, 59, () => 0.02);
  const idx = replayIdx(b1, b5);
  assert.ok(idx.length > 0); assert.ok(idx.every(i => b1.length - 1 - i >= 15));
  const r = replayAt(b1, b5, idx[0]);
  assert.equal(r.after.length, 15);
  assert.ok(r.b1.every(b => b.t + 60e3 <= r.T)); assert.ok(r.b5.every(b => b.t < r.T));
  const cur = r.b5.at(-1);
  if(cur.t + 300e3 > r.T) assert.equal(cur.c, r.live, 'बनती candle का close = उस पल का भाव');
  assert.equal(r.live, b1[idx[0]].c);
});
