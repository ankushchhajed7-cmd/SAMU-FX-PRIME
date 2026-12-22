import test from 'node:test';
import assert from 'node:assert/strict';
import {regime, flipLine, AGENTS, RG_WARM} from '../src/regime.js';
import {splitBars, svgOf, pickHtml} from '../src/chart2.js';

/* v1.0.27 (user 22 Dec 2026): chart नंबर 2 — trend तक एक रंग, BUY ▲ / SELL ▼ जहाँ रंग पलटा */
const T0 = Date.UTC(2026, 11, 22, 0, 0), M5 = 300e3;
/* seedha upar, phir seedha neeche (har candle 0.2 ki chaal, chhoti wick) */
function path(steps, start = 80){
  let p = start; const out = [];
  steps.forEach((d, i) => { const o = p, c = p + d; out.push({t: T0 + i * M5, o, h: Math.max(o, c) + 0.03, l: Math.min(o, c) - 0.03, c}); p = c });
  return out;
}
const up = n => Array(n).fill(0.2), dn = n => Array(n).fill(-0.2);

test('6 एजेंट: तेज़ चढ़ाई में सब BUY, तेज़ गिरावट में सब SELL', () => {
  const r = regime(path([...up(80), ...dn(80)]), '5min');
  assert.equal(AGENTS.length, 6);
  const a = r.rows[75], b = r.rows[155];
  assert.equal(a.buy, 6, 'चढ़ाई के आखिर में 6/6 BUY'); assert.equal(a.reg, 'BUY');
  assert.equal(b.sell, 6, 'गिरावट के आखिर में 6/6 SELL'); assert.equal(b.reg, 'SELL');
  assert.equal(r.now, 'SELL');
});

test('शुरू में grey, पहला संकेत warm-up के बाद, रंग पलटते ही BUY / SELL निशान', () => {
  const r = regime(path([...up(80), ...dn(80)]), '5min');
  assert.ok(r.rows.slice(0, RG_WARM).every(x => x.reg === ''), 'पहली candles grey');
  assert.equal(r.sigs[0].dir, 'BUY'); assert.ok(r.sigs[0].i >= RG_WARM);
  const sell = r.sigs.find(s => s.dir === 'SELL');
  assert.ok(sell && sell.i > 80 && sell.i < 95, 'गिरावट शुरू होने के कुछ candle बाद SELL: ' + (sell && sell.i));
  assert.equal(r.flips, 2); assert.equal(r.buyN, 1); assert.equal(r.sellN, 1);
  /* संकेत वाली candle पर sig, बाकी पर नहीं */
  assert.equal(r.rows[sell.i].sig, 'SELL'); assert.equal(r.rows.filter(x => x.sig).length, 2);
  /* रंग बदलने तक चाल: BUY संकेत से SELL संकेत तक ऊपर गया */
  assert.ok(r.sigs[0].move > 0); assert.equal(r.sigs[1].open, true);
});

test('hysteresis: एक-दो उल्टी candle से रंग नहीं पलटता', () => {
  const st = [...up(60), -0.25, -0.25, ...up(20)];   /* बीच में 2 लाल candle */
  const r = regime(path(st), '5min');
  assert.equal(r.flips, 1, 'सिर्फ़ पहला BUY');
  assert.ok(r.rows.slice(40).every(x => x.reg === 'BUY'));
});

test('repaint नहीं: बाद की candles जोड़ने पर पीछे का रंग वही', () => {
  const b = path([...up(70), ...dn(30), ...up(40)]);
  const r1 = regime(b.slice(0, 90), '5min'), r2 = regime(b, '5min');
  r1.rows.forEach((x, i) => { assert.equal(r2.rows[i].reg, x.reg, 'candle ' + i); assert.equal(r2.rows[i].sig, x.sig) });
});

test('बड़ा TF trend (एजेंट 6) शुरू में 0, बाद में चढ़ाई में +1', () => {
  const r = regime(path(up(90)), '5min');
  assert.equal(r.rows[3].votes[5], 0);
  assert.equal(r.rows[85].votes[5], 1);
});

test('खाली / कम data और flip line', () => {
  assert.equal(regime([], '5min').flips, 0);
  assert.equal(flipLine(regime([], '5min')), 'candles नहीं मिलीं');
  assert.match(flipLine(regime(path(up(10)), '5min')), /कोई BUY \/ SELL संकेत नहीं/);
  const r = regime(path([...up(80), ...dn(80)]), '5min');
  assert.match(flipLine(r, '5m'), /160 candle \(5m\) में 2 बार रंग बदला · BUY 1 · SELL 1/);
});

test('chart: band / चल रही अलग, SVG में BUY ▲ / SELL ▼ और रंग, candle दबाने पर 6 एजेंट', () => {
  const b = path([...up(80), ...dn(80)]), now = b[159].t + 60e3;   /* आखिरी candle अभी बन रही */
  const sp = splitBars(b, '5min', now);
  assert.equal(sp.closed.length, 159); assert.ok(sp.cur);
  const r = regime(sp.closed, '5min'), o = svgOf(sp.closed, sp.cur, r, 'USOIL', 400, 300);
  assert.ok(o.W >= 160 * 8, 'चौड़ा, बाएँ खिसकाओ');
  assert.match(o.svg, /BUY ▲/); assert.match(o.svg, /SELL ▼/);
  assert.match(o.svg, /#3ddc84/); assert.match(o.svg, /#ff5d5d/); assert.match(o.svg, /#6b6f75/);
  assert.match(o.svg, /opacity="\.5"/, 'चल रही candle हल्की');
  const h = pickHtml(r, sp.closed, sp.cur, 150, 'USOIL', '5min');
  assert.match(h, /6\. बड़ा TF trend \(15m\)/); assert.match(h, /SELL/);
  assert.match(pickHtml(r, sp.closed, sp.cur, 159, 'USOIL', '5min'), /गिना नहीं/);
});

/* v1.0.28 (user 22 Dec 2026): पिछले 5 trade — संकेत पर entry, अगले उल्टे संकेत पर exit, $ (0.01 lot) */
import {lastTrades, QUICK_BARS} from '../src/regime.js';
import {tradesHtml, c2Spread} from '../src/chart2.js';
import {usdPer} from '../src/train.js';
test('पिछले trade: BUY → SELL का $ हिसाब, चालू trade, spread, बीच में best / worst', () => {
  const b = path([...up(80), ...dn(80)]), r = regime(b, '5min');
  const per = usdPer('USOIL'); assert.equal(Math.round(per * 0.1 * 100) / 100, 1, 'USOIL $0.10 = $1 (0.01 lot)');
  const T = lastTrades(r, b, {per, sp: 0.04, n: 5});
  assert.equal(T.done.length, 1); const x = T.done[0], s0 = r.sigs[0], s1 = r.sigs[1];
  assert.equal(x.dir, 'BUY'); assert.equal(x.px, s0.px); assert.equal(x.exitPx, s1.px); assert.equal(x.bars, s1.i - s0.i);
  assert.ok(Math.abs(x.usd - (s1.px - s0.px) * per) < 1e-9); assert.ok(Math.abs(x.usdSp - (x.usd - 0.04 * per)) < 1e-9, 'spread $0.40');
  assert.ok(x.best >= x.usd && x.best > 1 && x.hit1); assert.ok(x.worst <= 0);
  assert.ok(T.open && T.open.dir === 'SELL' && T.open.open); assert.ok(T.open.usd > 0, 'गिरावट में SELL plus में');
  assert.equal(T.win, 1); assert.equal(T.loss, 0); assert.ok(Math.abs(T.tot - x.usd) < 1e-9);
});
test('पिछले 5 ही, नया पहले, जल्दी पलटा (sideways) निशान', () => {
  const r = {sigs: [0, 10, 12, 30, 33, 50, 52, 70].map((i, k) => ({i, t: T0 + i * M5, dir: k % 2 ? 'SELL' : 'BUY', px: 80 + i * 0.01}))};
  const b = path(Array(80).fill(0.01));
  const T = lastTrades(r, b, {per: 10, n: 5});
  assert.equal(T.done.length, 5); assert.equal(T.done[0].t, r.sigs[6].t, 'सबसे नया पहले');
  assert.deepEqual(T.done.map(x => x.quick), [false, true, false, true, false]);
  assert.equal(T.quick, 2); assert.ok(QUICK_BARS === 3);
  const h = tradesHtml(T, 'USOIL');
  assert.match(h, /पिछले 5 trade/); assert.match(h, /⚡ जल्दी पलटा/); assert.match(h, /spread के बाद/); assert.match(h, /चालू trade/); assert.match(h, /\$1 छुआ\?/);
  assert.equal(c2Spread('USOIL'), 0.04);
  assert.equal(tradesHtml(lastTrades({sigs: []}, b, {}), 'USOIL'), '');
});

/* v1.0.29 (user 22 Dec 2026): $100 virtual खाता — सारे trade जुड़ते रहें, table में सिर्फ़ 5 */
import {acctMerge, acctStats, ACCT_START} from '../src/regime.js';
import {acctHtml} from '../src/chart2.js';
const TR = (i, usd, dir = 'BUY') => ({t: T0 + i * M5, exitT: T0 + (i + 5) * M5, dir, px: 80, exitPx: 80, bars: 5, usd, usdSp: usd - 0.4, open: false});
test('virtual खाता: पहली बार सारे दिखे trade, फिर सिर्फ़ नए, एक trade दो बार नहीं', () => {
  const a1 = acctMerge(null, [TR(0, 2), TR(5, -1), TR(10, 3)]);
  assert.equal(a1.added, 3); assert.equal(a1.acc.bal0, ACCT_START);
  let st = acctStats(a1.acc); assert.equal(st.bal, 104); assert.equal(st.n, 3); assert.equal(st.win, 2); assert.equal(st.loss, 1); assert.equal(st.balSp, 102.8);
  /* chart खिसका: पुराना trade गायब, वही trade फिर, एक नया */
  const a2 = acctMerge(a1.acc, [TR(5, -1), TR(10, 3), TR(15, -2.5), {...TR(20, 9), open: true, exitT: null}]);
  assert.equal(a2.added, 1, 'सिर्फ़ नया बंद trade, चालू नहीं');
  st = acctStats(a2.acc); assert.equal(st.bal, 101.5); assert.equal(st.n, 4); assert.equal(st.dd, 2.5); assert.equal(st.low, 100, "कभी $100 से नीचे नहीं गया");
  /* 5 से ज़्यादा trade: सब गिने */
  let a = a2.acc; for(let k = 4; k < 12; k++) a = acctMerge(a, [TR(k * 5, 1)]).acc;
  assert.equal(acctStats(a).n, 12); assert.equal(acctStats(a).bal, 109.5);
});
test('reset: $100 से, सिर्फ़ reset के बाद शुरू हुए trade', () => {
  const r = {start: T0 + 50 * M5, from: T0 + 50 * M5, bal0: 100, tr: []};
  const m = acctMerge(r, [TR(40, 5), TR(50, 2), TR(55, -1)]);
  assert.equal(m.added, 2); assert.equal(acctStats(m.acc).bal, 101);
  const h = acctHtml(acctStats(m.acc), m.acc, 'USOIL', '5min');
  assert.match(h, /Virtual खाता · USOIL 5m/); assert.match(h, /\$101\.00/); assert.match(h, /नया शुरू किया/); assert.match(h, /\$100 से नया शुरू/);
  assert.match(acctHtml(acctStats(acctMerge(null, []).acc), null, 'USOIL', '5min'), /अभी कोई trade बंद नहीं/);
});

/* v1.0.30 (user 22 Dec 2026): app बंद रहे तब के BUY / SELL भी अपने असली समय पर; जो समय न मिले वो साफ़ लिखा */
import {histMerge, gapsClean, gapHit, barsToStr, strToBars, HIST_MAX} from '../src/regime.js';
import {viewOf} from '../src/chart2.js';
test('जमा candles + feed: app बंद रहा पर feed में बीच की candles थीं = पूरा, signal वही जो लगातार live में', () => {
  const b = path([...up(70), ...dn(60), ...up(60), ...dn(50)]);   /* 240 candle */
  /* पहली बार खुला: 0..119 जमा. फिर app बंद, दोबारा खुला: feed में 100..239 (बीच की candles मौजूद) */
  const st = strToBars(barsToStr(b.slice(0, 120)));
  assert.equal(st.length, 120); assert.equal(st[5].t, b[5].t);
  const m = histMerge(st, b.slice(100), M5);
  assert.equal(m.gap, null); assert.equal(m.bars.length, 240);
  const live = regime(b, '5min'), back = regime(m.bars, '5min');
  assert.deepEqual(back.sigs.map(x => [x.t, x.dir, x.px]), live.sigs.map(x => [x.t, x.dir, x.px]), 'बंद app वाले समय के signal भी उसी समय / भाव पर');
  assert.ok(live.sigs.some(x => x.i > 120), 'बंद समय में signal बने थे');
});
test('feed में बीच की candles नहीं = gap साफ़ (इस समय से इस समय तक), trade पर निशान, भरने पर gap हटे', () => {
  const b = path([...up(70), ...dn(60), ...up(60)]);
  const m = histMerge(b.slice(0, 80), b.slice(150), M5);
  assert.deepEqual(m.gap, {from: b[80].t, to: b[150].t});
  let g = gapsClean([m.gap], m.bars, M5); assert.equal(g.length, 1);
  assert.ok(gapHit({t: b[75].t, exitT: b[155].t}, g)); assert.ok(!gapHit({t: b[10].t, exitT: b[40].t}, g)); assert.ok(!gapHit({t: b[160].t, exitT: b[170].t}, g));
  /* TwelveData से भरा */
  const filled = histMerge(m.bars, b.slice(80, 150), M5).bars; assert.equal(filled.length, 190);
  assert.equal(gapsClean([m.gap], filled, M5).length, 0, 'भरने पर gap हट गया');
  /* जमा candle नहीं बदलती, ज़्यादा से ज़्यादा HIST_MAX */
  const changed = b.slice(0, 10).map(x => ({...x, c: x.c + 5}));
  assert.equal(histMerge(b.slice(0, 10), changed, M5).bars[3].c, b[3].c);
  assert.ok(HIST_MAX >= 1000);
  assert.equal(histMerge(path(up(HIST_MAX + 50)), [], M5).bars.length, HIST_MAX);
});
test('chart पर आखिरी हिस्सा: index ठीक, flip गिनती उसी हिस्से की', () => {
  const b = path([...up(70), ...dn(60), ...up(60)]), r = regime(b, '5min'), v = viewOf(r, 100);
  assert.equal(v.rows.length, 90); assert.ok(v.sigs.every(x => x.i >= 0 && v.rows[x.i].sig === x.dir));
  assert.equal(v.flips, r.sigs.filter(x => x.i >= 100).length); assert.equal(v.now, r.now);
});
