/* v1.1.14 (user 29 Dec 2026): 💧 ऑर्डर फ्लो · BTC 5m — 5 check, SL support ke neeche, +$0.25 lock + trail, paper nateeja, MT5 order */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseK, mergeK, slot, minutes, trend1h, levels, slDist, lockAt, analyse, whyNo, settle, ofStats, OFR, M1, M5, M15, H1} from '../src/orderflow.js';
import {liveHtml, resultHtml, checksHtml, recordHtml, bgLine, mmss} from '../src/orderflowui.js';
import {flowOrder, sendWhy, eaOk, SEND_TILL} from '../src/orderflowpage.js';

const T0 = slot(1798557000000);
/* 1H: low 100 -> 110 -> 120 (upar), 15m: resistance 50300, support 49950 */
const zig = (base, up, n = 30, amp = 60) => Array.from({length: n}, (_, i) => { const w = [0, 1, 2, 3, 2, 1][i % 6] * amp, m = base + up * i; return {t: T0 - (n - i) * H1, o: m + w, h: m + w + 20, l: m + w - 20, c: m + w + 5} });
const H_UP = zig(49000, 20), H_DN = zig(51000, -20);
const m15 = (res, sup, m = 49980) => Array.from({length: 40}, (_, i) => { const p = i % 10; const h = p === 3 ? res : m + 10, l = p === 7 ? sup : m - 10; return {t: T0 - (40 - i) * M15, o: m, h, l, c: m} });
const mk = (x = {}) => { const L = []; for(let i = 125; i >= 1; i--) L.push({t: T0 - i * M1, o: 49950, h: 49970, l: 49930, c: 49950, v: 10, b: 5}); L.push({t: T0, o: 49960, h: 50002, l: 49958, c: 50000, v: 18, b: 13.5, ...x}); L.push({t: T0 + M1, o: 50000, h: 50001, l: 49999, c: 50000, v: 1, b: .5}); return L };
const go = (x = {}, o = {}) => analyse({m1: mk(x), m15: m15(50300, 49900), h1: H_UP, t0: T0, px: 50000, sp: 6.4, news: {locked: false, ok: true}, ...o});

test('5/5 BUY: har check ka hisaab chitra wale formule jaisa', () => {
  const a = go(); assert.equal(a.final, 'BUY'); assert.equal(a.n, 5);
  assert.ok(Math.abs(a.buy - 75) < 1e-9); assert.ok(Math.abs(a.vr - 1.8) < 1e-9); assert.ok(Math.abs(a.cl - (50000 - 49958) / (50002 - 49958) * 100) < 1e-9);
  assert.equal(a.entry, 50006.4); assert.ok(a.sl < 49958, 'SL pehle minute ke low se bhi neeche');
});
test('ek bhi ✗ = trade nahi, wajah saaf', () => {
  for(const [x, k] of [[{b: 12}, 'ऑर्डर फ्लो'], [{v: 14, b: 10.5}, 'वॉल्यूम'], [{c: 49980, h: 50002}, 'भाव चला']]){ const a = go(x); assert.equal(a.final, 'NO', k); assert.equal(a.n, 4, k); assert.match(whyNo(a), new RegExp(k)) }
  const t = go({}, {h1: H_DN}); assert.equal(t.final, 'NO'); assert.match(whyNo(t), /ट्रेंड/);
  const r = go({}, {m15: m15(50030, 49900)}); assert.equal(r.final, 'NO'); assert.match(whyNo(r), /आगे जगह/);
});
test('gol karna: 69.6% ko 70% likh kar ❌ nahi dikhata', () => { const a = go({b: 12.53}); assert.equal(a.checks[0].ok, false); assert.equal(a.checks[0].v, 'बायर्स 69%'); assert.equal(go({v: 14.9, b: 11}).checks[2].v, '1.4×') });
test('safety: spread zyada ya news lock = trade nahi, 5/5 hone par bhi', () => {
  const s = go({}, {sp: 11}); assert.equal(s.n, 5); assert.equal(s.final, 'NO'); assert.match(whyNo(s), /स्प्रेड/);
  assert.equal(go({}, {news: {locked: false, ok: false}}).gates[1].warn, true); assert.equal(go().gates[1].warn, false);   /* calendar na mile = ⚠, ✅ nahi */
  const n = go({}, {news: {locked: true, ok: true}}); assert.equal(n.final, 'NO'); assert.match(whyNo(n), /न्यूज़/);
});
test('SELL me sab ulta', () => {
  const a = analyse({m1: mk({o: 50040, h: 50042, l: 49998, c: 50000, v: 18, b: 4}), m15: m15(50200, 49700, 50020), h1: H_DN, t0: T0, px: 50000, sp: 6.4});
  assert.equal(a.final, 'SELL'); assert.equal(a.entry, 50000); assert.ok(a.sl > 50042); assert.ok(a.tp1 === 49975);
});
test('data adhoora = null (jhootha jawab nahi)', () => { assert.equal(analyse({m1: mk().slice(-30), m15: [], h1: [], t0: T0, px: 1}), null); assert.equal(analyse({m1: mk({v: 0, b: 0}), m15: m15(1, 1), h1: H_UP, t0: T0, px: 50000}), null); assert.equal(analyse({m1: [], t0: T0}), null) });
test('trend: upar / neeche / saaf nahi', () => { assert.equal(trend1h(H_UP, 50000).v, 'BUY'); assert.equal(trend1h(H_DN, 50100).v, 'SELL'); assert.equal(trend1h(H_UP, 1).v, ''); assert.equal(trend1h(H_UP.slice(0, 5), 50000).v, '') });
test('SL doori: support ke neeche, $0.50 se $2.00 ke beech', () => {
  const f = {l: 49990, h: 50010};
  assert.deepEqual(slDist('BUY', 50000, {dns: [49980, 49900], ups: []}, f), {d: 105, raw: 105, cap: false});   /* 49980 bahut paas, 49900 ke 5 neeche */
  assert.equal(slDist('BUY', 50000, {dns: [49500], ups: []}, f).d, 200); assert.equal(slDist('BUY', 50000, {dns: [], ups: []}, f).cap, true);
  assert.equal(slDist('SELL', 50000, {dns: [], ups: [50060]}, f).d, 65);
});
test('lock: +35 -> 25, phir har 10 par 10 aage', () => { assert.equal(lockAt(34.9), null); assert.equal(lockAt(35), 25); assert.equal(lockAt(44.9), 25); assert.equal(lockAt(45), 35); assert.equal(lockAt(100), 85) });
const E = (dir, e) => ({t0: 0, at: M1, dir, e, sld: 80, sp: 6}), sec = L => L.map(([h, l, c], i) => ({t: M1 + i * 1000, o: c, h, l, c}));
test('paper: SL, lock ke baad trail, candle band, abhi khula', () => {
  assert.deepEqual(settle(E('BUY', 106), sec([[100, 99, 100], [101, 26, 30]])), {res: 'SL', x: 26, pnl: -80, at: M1 + 1000});
  const r = settle(E('BUY', 106), sec([[100, 99, 100], [142, 120, 141], [152, 135, 150], [151, 140, 141]])); assert.equal(r.res, 'LOCK'); assert.equal(r.pnl, 35);
  assert.equal(settle(E('SELL', 100), sec([[100, 59, 60], [61, 58, 60], [75, 60, 70]])).res, 'LOCK');
  const flat = Array.from({length: 260}, () => [103, 101, 102]); const t = settle(E('BUY', 106), sec(flat)); assert.equal(t.res, 'TIME'); assert.equal(t.pnl, -4); assert.equal(t.at, M5);
  assert.equal(settle(E('BUY', 106), sec(flat.slice(0, 50))).open, true);
  const up = settle(E('BUY', 106), sec([[145, 140, 144], ...Array.from({length: 300}, () => [144, 138, 141])])); assert.equal(up.open, true); assert.equal(up.lock, 25);   /* lock ke baad candle band par nahi nikalta */
});
test('SL / lock ke paar khula = khulne wale bhaav par nikla (Lab me random disha ka jhootha nafa isi se pakda gaya)', () => {
  const r = settle(E('BUY', 106), [{t: M1, o: 100, h: 142, l: 100, c: 120}, {t: M1 + 1000, o: 120, h: 121, l: 119, c: 120}]); assert.equal(r.res, 'LOCK'); assert.equal(r.pnl, 14);
  const q = settle(E('SELL', 100), [{t: M1, o: 200, h: 201, l: 199, c: 200}]); assert.equal(q.res, 'SL'); assert.equal(q.pnl, -106);
});
test('ek hi second me SL aur unchai dono = SL (bura maano)', () => assert.equal(settle(E('BUY', 106), sec([[180, 20, 100]])).res, 'SL'));
test('hisaab: 0.01 lot par $', () => { const s = ofStats([{res: 'LOCK', pnl: 25}, {res: 'SL', pnl: -80}, {res: ''}, {res: 'NA', pnl: 0}]); assert.equal(s.n, 2); assert.equal(s.wp, 50); assert.ok(Math.abs(s.usd + 0.55) < 1e-9); assert.equal(s.wait, 1) });
test('Binance kline aur jodna', () => { const k = parseK([[T0, '1', '2', '0.5', '1.5', '10', 0, '0', 5, '7', '0', '0'], ['x']]); assert.deepEqual(k, [{t: T0, o: 1, h: 2, l: .5, c: 1.5, v: 10, b: 7}]); assert.equal(mergeK([{t: 1, c: 1}, {t: 2, c: 1}], [{t: 2, c: 9}, {t: 3, c: 3}]).map(x => x.c).join(), '1,9,3') });
test('5 minute ki pattiyan: hua / abhi / baaki', () => { const R = minutes(mk(), T0, T0 + 90e3); assert.deepEqual(R.map(r => r.st), ['done', 'now', 'next', 'next', 'next']); assert.equal(R[0].pct, 75); assert.equal(R[3].pct, null); assert.match(liveHtml(R, 50000), /75% ▲/) });

test('buyers baayi taraf, sellers daayi taraf, har line me (user, 29 Dec 2026)', () => {
  /* user ke screenshot wali 9:45 PM candle ka pehla minute: 7.18 kharida, 3.24 becha */
  const h = liveHtml([{i: 1, buy: 7.18, sell: 3.24, tot: 10.42, pct: 68.9, st: 'done'}, {i: 2, buy: 0, sell: 0, tot: 0, pct: null, st: 'next'}], 48153.3), at = x => { const i = h.indexOf(x); assert.ok(i >= 0, x); return i };
  assert.ok(at('बायर्स 69%') < at('$48,153.3') && at('$48,153.3') < at('सेलर्स 31%'));
  assert.ok(at('<i class="b" style="width:68.9') < at('<i class="s" style="width:31.0'));
  assert.ok(at('ofh b">बायर्स') < at('ofh s">सेलर्स'));
  assert.ok(at('"ofn">7.18') < at('ofb b"') && at('ofb b"') < at('ofb s"') && at('ofb s"') < at('ofn r">3.24'));
  assert.match(h, /ofb b"><i style="width:100\.0%/); assert.match(h, /ofb s"><i style="width:45\.1%/); assert.match(h, /68% ▲/);
});
test('v1.1.17 screen band me tone: line sach bolti hai, TONE dabane se AUTO bhi chalu', () => {
  assert.equal(bgLine({auto: true, tone: true, playing: true}).c, 'yes'); assert.match(bgLine({auto: true, tone: true, playing: true}).t, /स्क्रीन बंद/);
  assert.equal(bgLine({auto: true, tone: true, playing: false, why: 'रुका'}).c, 'wn'); assert.match(bgLine({auto: true, tone: true, playing: false, why: 'रुका'}).t, /tap/);
  assert.match(bgLine({auto: false, tone: true}).t, /AUTO बंद/); assert.match(bgLine({auto: true, tone: false}).t, /TONE बंद/); assert.equal(bgLine({auto: false, tone: false}).t, '');
  const A = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8'); assert.match(A, /if\(S\.cfg\.tone && onOf && OFP\) OFP\.start\(\)/); assert.match(A, /ofAuto\(\) && !!S\.cfg\.tone/);
});
test('MT5 order: Strategy 9, SL doori ke saath, sirf MARKET', () => {
  const a = go(), b = flowOrder({a, px: 50001, now: 5e12, acct: {login: '123'}});
  assert.equal(b.strat, 'OFLOW'); assert.equal(b.type, 'BUYMARKET'); assert.equal(b.pair, 'BTCUSD'); assert.equal(b.sld, +a.sld.toFixed(2)); assert.equal(b.status, 'NEW'); assert.equal(b.acct, '123'); assert.ok(b.src.startsWith('SAMU FX PRIME'));
});
test('purane EA par order nahi jaata (warna Strategy 7 ka cycle ban jaata)', () => { assert.equal(eaOk({ea: '11.32'}), false); assert.equal(eaOk({}), false); assert.equal(eaOk(null), false); assert.equal(eaOk({ea: '11.33'}), true); assert.equal(eaOk({ea: '12.00'}), true) });
test('der / bhaav aage nikla = nahi bhejna', () => { const a = go(); assert.equal(sendWhy(a, 50000, T0 + 70e3), ''); assert.match(sendWhy(a, 50000, T0 + SEND_TILL + 1), /समय/); assert.match(sendWhy(a, 50040, T0 + 70e3), /आगे निकल/); assert.match(sendWhy(a, 50000 - a.sld * .7, T0 + 70e3), /SL की तरफ़/); assert.match(sendWhy(go({b: 12}), 50000, T0 + 70e3), /सिग्नल/) });
test('page: BUY me entry / SL / lock / MT5 button, WAIT me wajah', () => {
  const a = go(), h = resultHtml({kind: 'a', a, canSend: true, btn: 'MT5', shift: 10, exn: {bid: 50010}});
  assert.match(h, /▲ BUY/); assert.match(h, /50,016\.4/); assert.match(h, /id="ofMt5"/); assert.match(h, /\+\$0\.25/); assert.match(h, /Exness/); assert.doesNotMatch(h, /NaN|undefined/);
  const w = resultHtml({kind: 'a', a: go({b: 12})}); assert.match(w, /WAIT/); assert.match(w, /ऑर्डर फ्लो/); assert.doesNotMatch(w, /ofMt5/);
  assert.equal((checksHtml(a).match(/class="ofc /g) || []).length, 7); assert.match(resultHtml({kind: 'idle'}), /ANALYSIS/); assert.match(resultHtml({kind: 'err', err: '<b>'}), /&lt;b&gt;/);
  assert.doesNotMatch(recordHtml([], [], []), /NaN|undefined/); assert.equal(mmss(61000), '1:01');
});
test('app: naya tab, teeno button, tone / AUTO purane jaise, sw me file', () => {
  const H = readFileSync('index.html', 'utf8'), A = readFileSync('src/app.js', 'utf8'), W = readFileSync('sw.js', 'utf8'), P = readFileSync('src/orderflowpage.js', 'utf8');
  assert.match(H, /data-s="s-of"/); for(const id of ['ofGo', 'ofAuto', 'ofTone', 'ofRes', 'ofLive', 'ofRec']) assert.match(H, new RegExp(`id="${id}"`)); assert.match(H, /id="ofTone"[^>]*data-tone="1"/);
  for(const f of ['orderflow.js', 'orderflowui.js', 'orderflowpage.js']) assert.ok(W.includes('src/' + f), f);
  assert.match(A, /if\(OFP\) OFP\.stop\(\)/); assert.match(P, /!x\.real/); assert.match(P, /if\(!confirm\(/);
});

/* v1.1.18 (user: "फ़ोन बंद होने पर ये एरर आ रहा है, बाइनेंस तक नहीं पहुंचा"): ek baar net na mile to jaanch na chhode */
test('v1.1.18 net na mile: ruk-ruk kar phir koshish, saaf wajah, record me chhooti jaanch', async () => {
  const {retryGap, missWhy, HOSTS} = await import('../src/orderflowpage.js');
  const {errText, resultHtml, recordHtml} = await import('../src/orderflowui.js');
  assert.deepEqual([0, 1, 2, 3, 4, 9].map(retryGap), [2000, 3000, 5000, 8000, 10000, 10000]);
  assert.ok(HOSTS.length >= 6 && HOSTS[0] === 'https://data-api.binance.vision' && HOSTS.includes('https://api3.binance.com'));
  assert.equal(missWhy({online: false, hidden: true, msg: ''}), 'net बंद · स्क्रीन बंद');
  assert.equal(missWhy({online: true, hidden: false, msg: 'Binance HTTP 451'}), 'Binance 451');
  assert.equal(missWhy({online: true, hidden: true, msg: 'Binance तक नहीं पहुँचे'}), 'जुड़ नहीं पाए · स्क्रीन बंद');
  const t0 = Date.UTC(2026, 11, 30, 4, 50);   /* 10:20 AM IST */
  const a = errText({auto: true, err: 'Binance तक नहीं पहुँचे', errT0: t0, errHid: true});
  assert.match(a, /10:20 AM वाली candle/); assert.match(a, /AUTO अगली candle पर अपने आप/); assert.match(a, /10:26 AM/); assert.doesNotMatch(a, /ANALYSIS दबाएँ/);
  assert.match(errText({auto: false, err: 'x', errT0: t0}), /ANALYSIS दबाएँ/);
  assert.match(resultHtml({kind: 'busy', tries: 2, tryWhy: 'Binance तक नहीं पहुँचे'}), /फिर कोशिश कर रहे हैं \(3\)/);
  assert.match(resultHtml({kind: 'busy'}), /जाँच चल रही है/);
  const h = recordHtml([], [], [{t0, at: t0 + 115e3, f: 'ERR', w: 'net बंद · स्क्रीन बंद', tr: 4, c: []}]);
  assert.match(h, /जाँच छूटी/); assert.match(h, /5 कोशिश/);
  const src = readFileSync('src/orderflowpage.js', 'utf8');
  assert.match(src, /addEventListener\('online'/);
  assert.match(src, /for\(;;\)\{[\s\S]{0,120}fetchAll\(t0\)[\s\S]{0,200}nap\(retryGap/);
});
