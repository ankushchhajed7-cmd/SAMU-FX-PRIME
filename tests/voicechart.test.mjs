import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartCmd, applyCmd, CH_DEF, overlays, srLevels, trendLines, emaS, rsiS, tvStudies, cfgLine} from '../src/voicechart.js';
import {exSvg} from '../src/exchart.js';
/* v1.1.22 (user 30 Dec 2026): 🎙 page — Exness | TradingView + bolkar chart command */
const one = t => { const c = chartCmd(t); return c && c[0] };
test('bolkar chart command: Hindi + Hinglish + English', () => {
  for(const [t, act, what] of [['सपोर्ट रेजिस्टेंस लगाओ', 'add', 'sr'], ['support resistance lagao', 'add', 'sr'], ['ट्रेंड लाइन लगाओ', 'add', 'tl'], ['trend line हटाओ', 'del', 'tl'],
    ['RSI हटाओ', 'del', 'rsi'], ['आरएसआई हटा दो', 'del', 'rsi'], ['सब हटाओ', 'del', 'all'], ['sab hatao', 'del', 'all'], ['clear all', 'del', 'all']]){
    const c = one(t); assert.ok(c, t); assert.equal(c.act, act, t); assert.equal(c.what, what, t);
  }
  assert.deepEqual([one('EMA 50 लगाओ').n, one('ईएमए 50 लगा दो').n, one('पचास ईएमए लगाओ').n, one('EMA हटाओ').n], [50, 50, 50, null]);
  assert.equal(chartCmd('EMA और RSI लगाओ').length, 2);
  assert.equal(one('एक्सनेस चार्ट').src, 'ex'); assert.equal(one('ट्रेडिंग व्यू चार्ट दिखाओ').src, 'tv');
  assert.equal(one('15 मिनट का चार्ट').tf, '15'); assert.equal(one('1 घंटा').tf, '60');
});
test('order kabhi chart command nahi (order wala raasta)', () => {
  for(const t of ['gold sell limit 3562', 'बाय स्टॉप 58.20', 'सेल लिमिट 3562 एसएल 3575', 'buy market', 'गोल्ड बाय लिमिट 3540 और सेल लिमिट 3580']) assert.equal(chartCmd(t), null, t);
  assert.equal(chartCmd('gold'), null); assert.equal(chartCmd('हाँ'), null);
});
test('applyCmd: setting badalna, purani nahi badalti, EMA max 3', () => {
  const a = applyCmd(CH_DEF, chartCmd('EMA 50 लगाओ')); assert.deepEqual(a.ema, [9, 50]); assert.deepEqual(CH_DEF.ema, [9]);
  const b = applyCmd(a, chartCmd('सब हटाओ')); assert.deepEqual([b.ema, b.rsi, b.sr, b.tl], [[], false, false, false]);
  const c = applyCmd(CH_DEF, [{act: 'add', what: 'ema', n: 20}, {act: 'add', what: 'ema', n: 50}, {act: 'add', what: 'ema', n: 200}]); assert.deepEqual(c.ema, [20, 50, 200]);
  assert.deepEqual(applyCmd(c, chartCmd('EMA 50 हटाओ')).ema, [20, 200]);
  assert.equal(applyCmd(CH_DEF, chartCmd('ट्रेडिंग व्यू चार्ट')).src, 'tv'); assert.equal(applyCmd(CH_DEF, chartCmd('15 मिनट का चार्ट')).tvTf, '15');
  assert.deepEqual(tvStudies(CH_DEF), ['STD;RSI', 'STD;EMA']); assert.deepEqual(tvStudies(b), []); assert.equal(cfgLine(b), 'कुछ नहीं');
});
/* nakli candles: neeche-upar lehar ke saath upar ki chaal */
const mk = (n = 160) => Array.from({length: n}, (_, i) => { const m = 100 + i * 0.05 + 2 * Math.sin(i / 6); return {t: i * 300e3, o: m - 0.1, h: m + 0.4, l: m - 0.4, c: m + 0.1} });
test('ganit: EMA, RSI 0–100, S/R upar-neeche, trend line', () => {
  const B = mk(), e = emaS(B, 9), r = rsiS(B, 14);
  assert.equal(e[7], null); assert.ok(e[8] > 0); assert.ok(r.filter(x => x != null).every(x => x >= 0 && x <= 100));
  const R = Array.from({length: 160}, (_, i) => { const m = 100 + 2 * Math.sin(i / 6); return {t: i * 300e3, o: m - 0.1, h: m + 0.4, l: m - 0.4, c: m + 0.1} }), px = 100, L = srLevels(R, px);
  assert.ok(L.some(x => x.k === 'R' && x.p > px)); assert.ok(L.some(x => x.k === 'S' && x.p < px)); assert.ok(L.length <= 4);
  const T = trendLines(B); assert.ok(T.some(t => t.k === 'up' && t.p2 > t.p1 && t.i2 > t.i1));
  const o = overlays(R, Object.assign({}, CH_DEF, {sr: true, tl: true, ema: [9, 50]}), px); o.tl = trendLines(B);
  assert.equal(o.ema.length, 2); assert.ok(o.rsi); assert.ok(o.hl.length); assert.ok(o.tl.length);
  assert.deepEqual(overlays([], CH_DEF, 0).hl, []);
});
test('exSvg: ov ho to EMA / S/R / trend / RSI, na ho to Chart 1 jaisa', () => {
  const B = mk(), px = B[B.length - 1].c;
  const plain = exSvg({bars: B, bid: px, ask: px + 0.02, W: 400, H: 460, n: 70, d: 2});
  assert.ok(!/vocp|exema|exrsi/.test(plain));
  const s = exSvg({bars: B, bid: px, ask: px + 0.02, W: 400, H: 460, n: 70, d: 2, ov: overlays(B, Object.assign({}, CH_DEF, {sr: true, tl: true}), px)});
  assert.match(s, /class="exema exema0"/); assert.match(s, /EMA 9/); assert.match(s, /class="exrsi"/); assert.match(s, /RSI 14 · \d/); assert.match(s, /class="exhl ex[SR]"/); assert.match(s, /class="extl exup"/);
});
test('page jude: switch, chips, sw cache, app feed', () => {
  const v = readFileSync('src/voicepage.js', 'utf8'), a = readFileSync('src/app.js', 'utf8'), sw = readFileSync('sw.js', 'utf8');
  assert.match(v, /data-vsrc="ex">📈 Exness/); assert.match(v, /data-vsrc="tv">TV</); assert.match(v, /chartCmd\(a\)/);
  assert.match(sw, /'src\/voicechart\.js'/); assert.match(a, /feed: \{status: \(\) => feedStatus\(keys\(\)\)/);
});
test('v1.1.23: ek nazar me — patli mic line, chart oonchai screen se, order sheet', () => {
  const v = readFileSync('src/voicepage.js', 'utf8'), h = readFileSync('index.html', 'utf8');
  assert.match(v, /function fit\(\)/); assert.match(v, /innerHeight \|\| 700\) - y - navH - 10/); assert.match(v, /classList\.toggle\('vosheet'/);
  assert.match(v, /'<div id="voTop"><\/div>' \+ CHART \+ '<div id="voBox">/); assert.ok(!/Pair न बोलें तो ऊपर चुना pair/.test(v));
  assert.match(h, /\.vosheet\{position:fixed/); assert.match(h, /#s-vo \.vomic\{min-height:50px/);
});
