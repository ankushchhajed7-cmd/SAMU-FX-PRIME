/* v1.1.11 (user 28 Dec): 📈 Exness chart — MT5 Data Feed ki 5m candles + bann rahi candle + bid / ask se app ka chart */
import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeLive, viewOf, niceStep, exSvg, feedSource, agoTxt, barAt, ohlcTxt, istHM} from '../src/exchart.js';
const T0 = Date.UTC(2026, 11, 28, 9, 0) ;   /* 2:30 PM IST */
const mk = (n, p = 58) => Array.from({length: n}, (_, i) => ({t: T0 + i * 300e3, o: p + i * .01, h: p + i * .01 + .05, l: p + i * .01 - .04, c: p + i * .01 + .02}));

test('bann rahi candle: nayi ho to judti hai, wahi time ho to badalti hai, close = bid', () => {
  const b = mk(40), last = b[39];
  const tNew = (last.t + 300e3) / 1000;
  const m1 = mergeLive(b, {b: 58.55, a: 58.564, f: {'5min': [tNew, 58.40, 58.50, 58.38, 58.49]}});
  assert.equal(m1.length, 41); assert.equal(m1[40].c, 58.55); assert.equal(m1[40].h, 58.55); assert.ok(m1[40].live);
  const m2 = mergeLive(m1, {b: 58.30, f: {'5min': [tNew, 58.40, 58.56, 58.38, 58.31]}});
  assert.equal(m2.length, 41); assert.equal(m2[40].c, 58.30); assert.equal(m2[40].l, 58.30);
  assert.equal(mergeLive(b, {b: 1, f: {'5min': [b[10].t / 1000, 1, 1, 1, 1]}}).length, 40, 'purani candle par kuch nahi');
  assert.equal(mergeLive(b, null).length, 40); assert.equal(mergeLive(null, null).length, 0);
});
test('view + scroll ki seema', () => {
  assert.deepEqual(viewOf(mk(100), 70, 0), {s: 30, e: 100, n: 70, off: 0});
  assert.deepEqual(viewOf(mk(100), 70, 500), {s: 0, e: 70, n: 70, off: 30});
  assert.deepEqual(viewOf(mk(20), 70, 3), {s: 0, e: 20, n: 20, off: 0});
});
test('price axis ke saaf step', () => {
  assert.equal(niceStep(1.2, 6), .2); assert.equal(niceStep(30, 6), 5); assert.equal(+niceStep(.09, 6).toFixed(4), .02); assert.equal(niceStep(0), 1);
});
test('SVG: candle, hari / laal, bid aur ask line, IST samay', () => {
  const b = mk(80); b[50].c = b[50].o - .03;
  const h = exSvg({bars: b, bid: 58.84, ask: 58.854, W: 400, H: 430, n: 70, off: 0, d: 3});
  assert.equal((h.match(/<rect class="ex[ud]"/g) || []).length, 70);
  assert.ok(/class="exd"/.test(h) && /class="exu"/.test(h));
  assert.match(h, /class="exbt"[^>]*>58\.840</); assert.match(h, /class="exkt"[^>]*>58\.854</);
  assert.match(h, />16:00</, 'IST ghanta (10:30 UTC = 4:00 PM IST)'); assert.ok(!/>15:00</.test(h), '15:00 dikhne wale hisse ke bahar');
  assert.ok(!/NaN/.test(h));
  const back = exSvg({bars: b, bid: 58.84, ask: 58.854, W: 400, H: 430, n: 40, off: 20, d: 3});
  assert.ok(!/exbt/.test(back), 'peeche scroll par bid line nahi');
  assert.equal(exSvg({bars: []}), '');
});
test('feed kis broker ka: PERSONAL FX ke account se server', () => {
  const ac = [{login: '414599532', server: 'Exness-MT5Trial6', real: false}, {login: '7008', server: 'VantageInternational-Demo'}];
  assert.deepEqual(feedSource({acct: 414599532}, ac), {acct: '414599532', server: 'Exness-MT5Trial6', exness: true, real: false});
  assert.equal(feedSource({acct: 7008}, ac).exness, false);
  assert.equal(feedSource({acct: 1}, ac).exness, null);
  assert.equal(feedSource(null, ac).acct, '');
});
test('samay ki line, tap wali candle, O H L C', () => {
  assert.equal(agoTxt(8000), '8 सेकंड पहले'); assert.equal(agoTxt(5 * 60e3), '5 मिनट पहले'); assert.equal(agoTxt(3 * 3600e3), '3 घंटे पहले');
  assert.equal(barAt(0, 400, 100, 70, 0), 30); assert.equal(barAt(337, 400, 100, 70, 0), 99); assert.equal(barAt(390, 400, 100, 70, 0), null);
  assert.equal(istHM(T0), '14:30');
  assert.match(ohlcTxt(mk(1)[0], 3), /^28 Dec 14:30 · O 58\.000 H 58\.050 L 57\.960 C <b class="pos">58\.020<\/b>$/);
});
