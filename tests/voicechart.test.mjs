import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartCmd, applyCmd, CH_DEF, overlays, srLevels, trendLines, emaS, rsiS, tvStudies, cfgLine, pxAt, tapTypes, tapStep} from '../src/voicechart.js';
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

/* v1.1.24 (user 30 Dec 2026): "जहाँ पे मैं टच करूँ वहाँ पे मुझे ऑप्शन पूछे" — Exness chart par chhoo kar order */
test('chhua bhaav: pxAt svg ke naap se, bahar = null', () => {
  const m = {hi: 3560, lo: 3540, top: 10, ph: 200, pw: 340, w: 400, h: 430};
  assert.equal(pxAt(m, {left: 0, top: 0, width: 400, height: 430}, 100, 10), 3560);
  assert.equal(pxAt(m, {left: 0, top: 0, width: 400, height: 430}, 100, 210), 3540);
  assert.equal(pxAt(m, {left: 0, top: 0, width: 400, height: 430}, 100, 110), 3550);
  assert.equal(pxAt(m, {left: 20, top: 100, width: 200, height: 215}, 70, 155), 3550, 'phone par chhota dikha (aadha) = phir bhi sahi bhaav');
  assert.equal(pxAt(m, null, 100, 5), null, 'chart ke upar');
  assert.equal(pxAt(m, null, 100, 260), null, 'RSI / time wale hisse me');
  assert.equal(pxAt(m, null, 380, 100), null, 'daayein bhaav-patti par');
  assert.equal(pxAt({hi: 0, lo: 0}, null, 1, 1), null);
});
test('chhue bhaav par sirf sahi types', () => {
  const s = L => L.map(t => t.dir + ' ' + t.kind).join(',');
  assert.equal(s(tapTypes(3560, 3550, 3550.2)), 'SELL LIMIT,BUY STOP,BUY MARKET,SELL MARKET');
  assert.equal(s(tapTypes(3540, 3550, 3550.2)), 'BUY LIMIT,SELL STOP,BUY MARKET,SELL MARKET');
  assert.equal(s(tapTypes(3550.1, 3550, 3550.2)), 'BUY MARKET,SELL MARKET', 'spread ke beech = sirf MARKET');
  assert.equal(s(tapTypes(3560, 0, 0)), 'BUY MARKET,SELL MARKET', 'bhaav nahi = sirf MARKET');
  for(const [px, b, a] of [[49000, 48728, 48734], [58.5, 58.01, 58.02], [3555, 3550, 3550.2], [3545, 3550, 3550.2], [48000, 48728, 48734]])
    for(const t of tapTypes(px, b, a)) if(t.kind !== 'MARKET'){
      const above = px > a, ok = t.kind === 'LIMIT' ? (t.dir === 'SELL') === above : (t.dir === 'BUY') === above;
      assert.ok(ok, `${px} ${t.dir} ${t.kind} galat taraf`);
    }
});
test('± kadam saaf ank me', () => {
  assert.equal(tapStep(2, 2), 0.1); assert.equal(tapStep(8, 2), 0.5); assert.equal(tapStep(120, 2), 5);
  assert.equal(tapStep(0.15, 3), 0.01); assert.equal(tapStep(0, 2), 0.01); assert.ok(tapStep(300, 2) === 10 || tapStep(300, 2) === 20);
});
test('exSvg: naap data-* + chhue bhaav ki dashed line, bina tap ke wahi purana chart', () => {
  const b = Array.from({length: 80}, (_, i) => { const m = 3550 + 3 * Math.sin(i / 5); return {t: i * 300e3, o: m - .2, h: m + .8, l: m - .8, c: m + .2} });
  const base = {bars: b, bid: 3550, ask: 3550.2, W: 400, H: 430, n: 70, off: 0, d: 2};
  const h = exSvg({...base, ov: overlays(b, CH_DEF, 3550)});
  for(const k of ['hi', 'lo', 'top', 'ph', 'pw', 'w', 'h']) assert.match(h, new RegExp(`data-${k}="[\\d.]+"`), k);
  assert.doesNotMatch(h, /extap/);
  const t = exSvg({...base, ov: Object.assign(overlays(b, CH_DEF, 3550), {tap: 3552.5})});
  assert.match(t, /class="extap"/); assert.match(t, /3552\.50/);
  const hi = +t.match(/data-hi="([\d.]+)"/)[1], lo = +t.match(/data-lo="([\d.]+)"/)[1];
  assert.ok(hi > 3552.5 && lo < 3548, 'naap me poora chart');
  assert.doesNotMatch(exSvg({...base, ov: {tap: 9999}}), /class="extap"/, 'chart ke bahar ka bhaav = line nahi');
});
