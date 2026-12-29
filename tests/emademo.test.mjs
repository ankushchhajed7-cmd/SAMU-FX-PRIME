/* v1.1.12 (user 29 Dec): 📈 EMA Demo — Lab ki state.json se card. Fixture = asli Lab engine, asli bhaav (20 Nov → 18 Dec 2026), 5 khaate */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {edValid, demoHtml, acctHtml, openNow, dayNo, sparkSvg, usd, sgn, agoHi, ED_URL, ED_GROUPS} from '../src/emademo.js';
const D = JSON.parse(readFileSync('tests/fixture-emademo.json', 'utf8')), now = D.updated + 60e3, cp = o => JSON.parse(JSON.stringify(o));

test('file sahi hai aur Lab branch se aati hai', () => { assert.ok(edValid(D)); assert.match(ED_URL, /samu-backtest-lab\/ema-demo-data\/state\.json$/); for(const x of [null, {}, {v: 1}, {...D, accounts: []}, {...D, v: 2}]) assert.equal(edValid(x), false) });
test('kharab file par saaf sandesh, crash nahi', () => { assert.match(demoHtml(null, now), /नहीं पढ़ा गया/); assert.match(demoHtml({v: 1}, now), /नहीं पढ़ा गया/) });
test('balance = shuru + sab band trade', () => { for(const a of D.accounts){ const s = a.trades.reduce((z, t) => z + t.pnl, a.bal0); if(!a.dead) assert.ok(Math.abs(s - a.bal) < 0.02, a.id); assert.equal(a.win, a.trades.filter(t => t.pnl > 0).length) } });
test('dono group me sahi khaate', () => { const r = demoHtml(D, now, null, 'roz'), h = demoHtml(D, now, null, 'h4'); assert.equal((r.match(/data-ed=/g) || []).length, 2); assert.equal((h.match(/data-ed=/g) || []).length, 3); assert.match(h, /BTC/); assert.doesNotMatch(r, />BTC</); assert.equal(ED_GROUPS.length, 2) });
test('khula trade: Exness bid se BUY / SELL dono ka hisaab, spread ke saath', () => { const S = {uv: 10, spread: 0.014}, b = {sym: 'USOIL', open: {dir: 1, e: 80, now: 80.1, pnl: 1}}, s = {sym: 'USOIL', open: {dir: -1, e: 80, now: 79.9, pnl: 0.86}};
  assert.ok(Math.abs(openNow(b, S, {USOIL: 80.5}).pnl - 5) < 1e-9); assert.ok(Math.abs(openNow(s, S, {USOIL: 79.5}).pnl - 4.86) < 1e-9); assert.deepEqual(openNow(b, S, null), {bid: 80.1, pnl: 1, live: false}); assert.equal(openNow({sym: 'USOIL', open: null}, S, null), null) });
test('shuru hone se pehle aur din ki ginti', () => { assert.equal(dayNo(D, D.start - 1), 0); assert.equal(dayNo(D, D.start), 1); assert.equal(dayNo(D, D.start + 864e5 * 29.5), 30); assert.match(demoHtml(D, D.start - 36e5), /शुरू होगा/) });
test('khaata khatam saaf dikhe, $0 aur niyam ka kul alag', () => { const d = cp(D), a = d.accounts.find(x => x.group === 'roz'); a.dead = now - 1e6; a.open = null; a.bal = a.equity = 0; const h = acctHtml(a, d, now, null); assert.match(h, /ख़त्म/); assert.match(h, /\$0\.00/); assert.match(h, /पैसे की रोक न होती/) });
test('chetavni: purana hisaab, bhaav nahi aaya, badla trade, niyam badla', () => { const d = cp(D); assert.doesNotMatch(demoHtml(d, now), /⚠/); assert.match(demoHtml(d, now + 7 * 36e5), /आख़िरी हिसाब/); d.symbols.USOIL.err = 'x'; d.badla = [{}]; d.configBadla = true; const h = demoHtml(d, now); assert.match(h, /US OIL: इस बार नया भाव नहीं आया/); assert.match(h, /1 पुराने trade/); assert.match(h, /नियम बदले गए/) });
test('html me script nahi ghus sakti', () => { const d = cp(D); d.accounts[3].id = '"><img src=x>'; d.accounts[3].sym = '<b>'; assert.doesNotMatch(demoHtml(d, now, null, 'roz'), /<img|<b><\/b>/) });
test('likhawat', () => { assert.equal(usd(100), '$100.00'); assert.equal(sgn(-3.456), '−$3.46'); assert.equal(sgn(0), '+$0.00'); assert.equal(agoHi(20e3), 'अभी'); assert.equal(agoHi(125 * 60e3), '2 घंटे 5 मिनट पहले'); assert.match(sparkSvg(D.accounts[0]), /<svg/) });
