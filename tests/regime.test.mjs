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
