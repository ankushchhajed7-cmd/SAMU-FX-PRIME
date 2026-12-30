import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseVoice, bestParse, checkOrder, blocked, judge, voiceOrder, inferKind, levels, norm} from '../src/voice.js';
/* v1.1.20 (user 30 Dec 2026): 🎙 bolkar order */
const one = (t, sym = 'USOIL') => parseVoice(t, sym).orders[0];
test('English: gold sell limit + SL TP', () => {
  const o = one('gold sell limit 3562, SL 3575, TP 3530');
  assert.deepEqual([o.sym, o.dir, o.kind, o.entry, o.sl, o.tp, o.miss.length], ['XAU/USD', 'SELL', 'LIMIT', 3562, 3575, 3530, 0]);
});
test('Hindi (Chrome hi-IN jaisa): गोल्ड सेल लिमिट 3562 एसएल 3575 टीपी 3530', () => {
  const o = one('गोल्ड सेल लिमिट 3562 एसएल 3575 टीपी 3530');
  assert.deepEqual([o.sym, o.dir, o.kind, o.entry, o.sl, o.tp], ['XAU/USD', 'SELL', 'LIMIT', 3562, 3575, 3530]);
});
test('user ka tarika: sirf type + bhaav (SL / TP nahi)', () => {
  for(const [t, k, d, e] of [['सेल लिमिट 3562', 'LIMIT', 'SELL', 3562], ['बाय लिमिट 3540', 'LIMIT', 'BUY', 3540], ['बाय स्टॉप 58.20', 'STOP', 'BUY', 58.2], ['सेल स्टॉप 57.10', 'STOP', 'SELL', 57.1], ['मार्केट ऑर्डर बाय', 'MARKET', 'BUY', null], ['sell market', 'MARKET', 'SELL', null]]){
    const o = one(t); assert.equal(o.kind, k, t); assert.equal(o.dir, d, t); assert.equal(o.entry, e, t); assert.equal(o.sym, 'USOIL', t + ' (pair na bola = chuna hua)'); assert.equal(o.sl, null); assert.equal(o.miss.length, 0, t);
  }
});
test('do order ek saath: buy limit aur sell limit', () => {
  const p = parseVoice('गोल्ड बाय लिमिट 3540 और सेल लिमिट 3580', 'USOIL');
  assert.equal(p.orders.length, 2);
  assert.deepEqual(p.orders.map(o => [o.sym, o.dir, o.kind, o.entry]), [['XAU/USD', 'BUY', 'LIMIT', 3540], ['XAU/USD', 'SELL', 'LIMIT', 3580]]);
  const q = parseVoice('gold buy limit 3540 sell limit 3580');
  assert.equal(q.orders.length, 2);
});
test('pair: oil / BTC / euro dollar, hazaar wala comma, Devanagari ank + point', () => {
  assert.equal(one('ऑयल बाय स्टॉप 58.20').sym, 'USOIL');
  const b = one('बिटकॉइन सेल स्टॉप 94,500', 'XAU/USD'); assert.deepEqual([b.sym, b.entry], ['BTC/USD', 94500]);
  const e = one('euro dollar buy limit 1.1720 0.02 lot', 'XAU/USD'); assert.deepEqual([e.sym, e.entry, e.lot], ['EUR/USD', 1.172, 0.02]);
  assert.equal(one('सोना बाय लिमिट ३५४० पॉइंट ५').entry, 3540.5);
  assert.equal(one('Gold sell limit 3562. SL 3575.').sl, 3575);
});
test('stop limit = saaf mana; type na bola = andaaza', () => {
  const o = one('gold sell stop limit 3550');
  assert.equal(o.bad, 'stoplimit'); assert.ok(blocked(checkOrder(o, {bid: 3540, ask: 3540.2, src: 'mt5'})));
  const g = one('gold sell 3562'); assert.equal(g.kind, ''); inferKind(g, 3550); assert.equal(g.kind, 'LIMIT'); assert.ok(g.guess);
  const h = one('gold sell 3540'); inferKind(h, 3550); assert.equal(h.kind, 'STOP');
});
test('bestParse: Chrome ke kai andaaze me poora wala', () => {
  const p = bestParse(['gold sale limited', 'gold sell limit 3562'], 'USOIL');
  assert.equal(p.orders[0].entry, 3562);
});
test('jaanch: sahi taraf / galat taraf / door bhaav / SL TP', () => {
  const q = {bid: 3550, ask: 3550.2, src: 'mt5'};
  assert.ok(!blocked(checkOrder(one('gold sell limit 3562'), q)));
  assert.ok(blocked(checkOrder(one('gold sell limit 3540'), q)), 'sell limit neeche = galat');
  assert.ok(blocked(checkOrder(one('gold buy limit 3560'), q)), 'buy limit upar = galat');
  assert.ok(!blocked(checkOrder(one('gold buy stop 3560'), q)));
  assert.ok(blocked(checkOrder(one('gold buy limit 356'), q)), '10 guna door = galat suna');
  assert.ok(blocked(checkOrder(one('gold sell limit 3562 sl 3550'), q)), 'SELL ka SL neeche = galat');
  assert.ok(blocked(checkOrder(one('gold sell limit 3562 tp 3570'), q)), 'SELL ka TP upar = galat');
  const ok = checkOrder(one('gold sell limit 3562 sl 3575 tp 3530'), q); assert.ok(!blocked(ok)); assert.ok(ok.some(r => /सिर्फ़ record/.test(r.t)));
  assert.ok(!blocked(checkOrder(one('gold buy market'), q)));
  assert.ok(blocked(checkOrder(one('gold sell limit 3562'), null)), 'bhaav nahi = LIMIT nahi jaanch sake');
  assert.ok(blocked(checkOrder(parseVoice('limit 3562', 'XAU/USD').orders[0], q)), 'BUY / SELL nahi');
});
test('app ki raay: saath / ulta / LIMIT ulta = sirf ⚠', () => {
  const B = d => ({dir: d, final: d, q: 'ok', conf: 80, groups: [{name: 'चाल', v: d}], gates: [{k: 'news', ok: true}, {k: 'sp', ok: true, t: 'Spread ठीक'}]});
  assert.equal(judge(one('gold sell market'), {B: B('SELL'), live: 3550}).mark, 'ok');
  assert.equal(judge(one('gold buy market'), {B: B('SELL'), live: 3550}).mark, 'bad');
  assert.equal(judge(one('gold buy stop 3560'), {B: B('SELL'), live: 3550, atr: 3}).mark, 'bad');
  const l = judge(one('gold sell limit 3562'), {B: B('BUY'), live: 3550, atr: 3, hi: 3558, lo: 3540});
  assert.equal(l.mark, 'warn'); assert.ok(l.why.some(w => /high/.test(w)));
  assert.equal(judge(one('gold sell market'), {B: Object.assign(B('SELL'), {gates: [{k: 'news', ok: false}]}), live: 3550}).mark, 'warn');
  assert.equal(judge(one('gold sell market'), {B: null}).mark, 'warn');
  assert.equal(judge(one('gold sell market'), {B: {closed: true, big: 'बाज़ार बंद'}}).mark, 'warn');
  assert.equal(judge(one('gold sell market'), {B: {final: 'WAIT', dir: 'SELL', even: true}}).mark, 'warn');
});
test('order body: purana raasta, live nahi (EA bhaav na khiskaye), batch saath', () => {
  const o = one('gold sell limit 3562 sl 3575'), b = voiceOrder(o, {name: 'XAUUSD', d: 2, now: 1000, acct: {login: '414599532'}, batch: 'Vx', legs: 2, leg: 1, said: 'gold'});
  assert.equal(b.type, 'SELLLIMIT'); assert.equal(b.entry, 3562); assert.equal(b.pair, 'XAUUSD'); assert.equal(b.acct, '414599532'); assert.equal(b.status, 'NEW');
  assert.equal(b.live, undefined); assert.equal(b.batch, 'Vx'); assert.equal(b.legs, 2); assert.ok(b.src.startsWith('SAMU FX PRIME')); assert.equal(b.sl, 3575); assert.notEqual(b.strat, 'OFLOW'); assert.notEqual(b.strat, 'CANDLE');
  const m = voiceOrder(one('gold buy market'), {name: 'XAUUSD', now: 1}); assert.equal(m.type, 'BUYMARKET'); assert.equal(m.entry, 0);
});
test('levels: 1 ghante ka high / low + ATR', () => {
  const b = Array.from({length: 30}, (_, i) => ({t: i * 300e3, o: 10, h: 11 + (i === 25 ? 5 : 0), l: 9, c: 10}));
  const L = levels(b, 31 * 300e3); assert.equal(L.hi, 16); assert.equal(L.lo, 9); assert.ok(L.atr > 0);
});
test('page jude: nav 🎙, section, sw cache, app me voInit', () => {
  const h = readFileSync('index.html', 'utf8'), a = readFileSync('src/app.js', 'utf8'), sw = readFileSync('sw.js', 'utf8');
  assert.match(h, /data-s="s-vo"><i>🎙<\/i>बोलो/); assert.match(h, /id="s-vo"/); assert.match(h, /repeat\(7,1fr\)/);
  assert.match(sw, /'src\/voice\.js', 'src\/voicepage\.js'/); assert.match(a, /VOP = voInit\(/); assert.match(a, /'s-vo'\) VOP\.show\(\)/);
});
test('v1.1.21: chart bada — tools patti band, note hata, EMA + RSI', () => {
  const v = readFileSync('src/voicepage.js', 'utf8'), h = readFileSync('index.html', 'utf8');
  assert.match(v, /hide_side_toolbar: true/); assert.ok(!/MILLIONAIRE/.test(v)); assert.match(v, /studies: \['STD;RSI', 'STD;EMA'\]/);
  assert.match(h, /\.votv\{position:relative;height:clamp\(440px/);
});
