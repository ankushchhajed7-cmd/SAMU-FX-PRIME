import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {encPw, checkForm, dispatchBody, pickRun, runLine, scanWhy, buildReport, reportHtml, reportText, typeHi, IW} from '../src/investor.js';

/* workflow (INVESTOR-ID scripts/mt5_fetch.py decrypt) jaisa hi khulna chahiye: salt16 | iv12 | AES-GCM, PBKDF2-SHA256 150000 */
async function dec(b64, pass){
  const raw = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  const salt = raw.slice(0, 16), iv = raw.slice(16, 28), ct = raw.slice(28);
  const base = await webcrypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  const key = await webcrypto.subtle.deriveKey({name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256'}, base, {name: 'AES-GCM', length: 256}, false, ['decrypt']);
  return new TextDecoder().decode(await webcrypto.subtle.decrypt({name: 'AES-GCM', iv}, key, ct));
}

test('password encrypt -> workflow wali key se wapas khulta hai, plain text me nahi', async () => {
  const e = await encPw('Inv€stor#123', 'meri-lambi-secret-key', webcrypto);
  assert.ok(!e.includes('Inv'));
  assert.equal(await dec(e, 'meri-lambi-secret-key'), 'Inv€stor#123');
  const e2 = await encPw('Inv€stor#123', 'meri-lambi-secret-key', webcrypto);
  assert.notEqual(e, e2, 'har baar naya salt / iv');
  await assert.rejects(dec(e, 'galat-key'));
});

test('form jaanch: login, server, password, MT4 installer', () => {
  const ok = {platform: 'MT5', login: '12345678', server: 'Exness-MT5Real8', pw: 'x'};
  assert.equal(checkForm(ok), '');
  assert.match(checkForm({...ok, login: '12a'}), /Account/);
  assert.match(checkForm({...ok, server: ' '}), /Server/);
  assert.match(checkForm({...ok, pw: ''}), /password/);
  assert.match(checkForm({...ok, platform: 'MT4'}), /MT4/);
  assert.equal(checkForm({...ok, platform: 'MT4', installer: 'https://instaforex.org/downloads/itc4setup.exe'}), '');
  assert.match(checkForm({...ok, installer: 'http://x.exe'}), /https/);
});

test('dispatch body: INVESTOR-ID strategy-scan.yml ke inputs, password nahi, sirf enc', () => {
  const b = dispatchBody({platform: 'MT4', login: ' 72929366 ', server: 'InstaFinance-Singapore.com', pw: 'SECRET', installer: 'https://a/b.exe', days: '30'}, 'ENC==');
  assert.equal(b.ref, 'main');
  assert.deepEqual(b.inputs, {platform: 'MT4', login: '72929366', server: 'InstaFinance-Singapore.com', enc: 'ENC==', installer: 'https://a/b.exe', days: '30', record: '0', rec_symbol: ''});
  assert.ok(!JSON.stringify(b).includes('SECRET'));
  assert.equal(dispatchBody({platform: 'xx', login: '1', server: 's', days: 'abc'}, 'e').inputs.platform, 'MT5');
  assert.equal(dispatchBody({platform: 'MT5', login: '1', server: 's', days: 'abc'}, 'e').inputs.days, '0');
  assert.equal(IW.repo, 'INVESTOR-ID'); assert.equal(IW.wf, 'strategy-scan.yml');
});

test('run dhoondna + status line', () => {
  const since = Date.UTC(2026, 11, 19, 12, 0);
  const runs = [{display_title: 'Scan 999', created_at: new Date(since + 5e3).toISOString(), status: 'in_progress'},
    {display_title: 'Scan 111', created_at: new Date(since - 3600e3).toISOString(), status: 'completed', conclusion: 'success'},
    {display_title: 'Scan 111', created_at: new Date(since + 20e3).toISOString(), status: 'in_progress'}];
  const r = pickRun(runs, '111', since);
  assert.equal(r, runs[2], 'purana run nahi, naya');
  assert.equal(pickRun(runs, '222', since), null);
  assert.match(runLine(null).txt, /शुरू/);
  const l = runLine(r, since + 20e3 + 125e3); assert.equal(l.done, false); assert.match(l.txt, /2:05/);
  assert.deepEqual([runLine({...r, status: 'completed', conclusion: 'success'}).ok, runLine({...r, status: 'completed', conclusion: 'failure'}).ok], [true, false]);
});

test('scan.json ki galti Hindi me', () => {
  assert.equal(scanWhy({state: 'done'}), '');
  assert.match(scanWhy({state: 'error', stage: 'login', msg: "MT5 login nahi hua (-10005, 'IPC timeout')"}), /IPC timeout/);
  assert.match(scanWhy({state: 'error', stage: 'setup', msg: ''}), /install/);
  assert.match(scanWhy({state: 'error', stage: 'password', msg: 'Password decrypt nahi hua — app me Secret key wahi daalo jo repo secret IW_KEY me hai'}), /Secret key मेल नहीं/);
  assert.match(scanWhy({state: 'error', stage: 'input', msg: 'Repo secret IW_KEY set nahi hai (Settings > Secrets > Actions)'}), /IW_KEY नहीं बना/);
});

const ST = {platform: 'MT5', scanned: '2026.12.19 12:00:00', account: {login: '***366', server: 'Demo-Server', currency: 'USD', balance: 1000, equity: 990, leverage: 500, type: 'DEMO'},
  period: '2026.11.01 → 2026.12.18', total_trades: 120, open_now: 2, pending_now: 0, deposits: 1000, withdrawals: 0, other_trades: 0,
  eas: [{magic: 5555, manual: false, trades: 120, comments: ['GRID X'],
    summary: [['EA type', 'Grid / averaging + Martingale (lot × 1.5)', 'pakka'], ['Lot', 'Shuru 0.01', 'pakka'], ['Grid gap', '≈ 300 points', 'achha andaaza'], ['Entry kab', 'M15 candle khulte hi', 'pakka']],
    inputs: {Symbol: 'XAUUSD', Magic: 5555, Timeframe: 'M15', EntryRule: 'M15: Close > EMA50 → BUY, warna SELL', StartLot: 0.01, GridGapPoints: 300, LotMultiplier: 1.5, MaxLevels: 6, BasketTargetUSD_per001: 20},
    detail: {trades: 120, symbols: {XAUUSD: 120}, buy: 70, sell: 50, net: 210.5, win_pct: 91.2, pf: 2.1, avg_win: 4.1, avg_loss: -18.2, first: '2026.11.01 01:00:00', last: '2026.12.18 20:00:00',
      trades_per_day: 2.5, hold_min_median: 95, lots: {min: 0.01, max: 0.08, common: 0.01, distinct: 5}, baskets: 40, basket_pct: 60, levels_max: 6, levels_avg: 3, levels_dist: {'1': 16, '3': 14, '6': 10},
      grid: {adds: 80, adverse_pct: 100, gap_points_median: 300, gap_cv: 0.05, gap_common: 300, gap_common_pct: 90, add_minutes_median: 40, lot_ratio_median: 1.5, lot_ratio_common: 1.5, lot_fixed_pct: 0, lot_add_common: 0.01, lot_add_pct: 30},
      basket_close: {multi_baskets: 24, closed_together_pct: 100, win_pct: 100, profit_usd_median: 20, profit_per_001_first_lot_median: 20, worst_basket_usd: 5, close_reasons: {EA: 70}},
      exit: {tp_set_pct: 0, sl_set_pct: 0, close_reasons: {EA: 118, MOBILE: 2}},
      timing: {ist_hours: {'13': 30, '14': 50, '18': 40}, weekdays: {Som: 30, Mangal: 30, Budh: 60}, bar_open_pct: {M15: 96}, entry_tf: 'M15', min_gap_between_entries_min: 15},
      pending: {}, hedge_overlap_pct: 0, buy_sell_same_time: 0, max_open_together: 6, worst_trade_usd: -60, closed_dd_usd: -150,
      entry_rules: {samples: 40, direction_rules: [{tf: 'M15', rule: 'Close > EMA50 → BUY, warna SELL', match_pct: 92, n: 40}], filters: []}}}]};

test('poora Hindi ब्योरा: har zaroori hissa + dobara banane ke kadam + inputs', () => {
  const R = buildReport(ST);
  assert.equal(R.eas.length, 1);
  const E = R.eas[0], heads = E.sections.map(s => s.h).join('|');
  for(const h of ['किस तरह', 'Symbol', 'Entry कब', 'Lot', 'Grid', 'TP / SL', 'Hedge', 'नतीजा']) assert.ok(heads.includes(h), h);
  const txt = reportText(R);
  for(const w of ['Martingale (हर level पर lot × 1.5)', '≈ 300 points', 'Max levels', '6 (औसत 3)', '91.2%', 'PF 2.1', '−$150.00', '95 मिनट', 'M15 candle खुलते ही', '13:00, 14:00, 18:00', '$20 हर 0.01 पहले lot पर', 'वरना SELL']) assert.ok(txt.includes(w), w);
  assert.ok(E.steps.some(s => /lot × 1.5/.test(s) && /6 level/.test(s)));
  assert.ok(E.steps.some(s => /SL नहीं लगाता/.test(s)));
  assert.equal(E.inputs.TradeHoursIST, '13,14,18'); assert.equal(E.inputs.UseSL, false); assert.equal(E.inputs.MaxOpenTrades, 6); assert.equal(E.inputs.LotMultiplier, 1.5);
  const h = reportHtml(R);
  assert.ok(h.includes('🛠 ये EA दोबारा कैसे बनाएँ') && h.includes('पक्का'));
});

test('HTML me data escape (comment me <script>)', () => {
  const st = JSON.parse(JSON.stringify(ST)); st.eas[0].comments = ['<img src=x onerror=alert(1)>'];
  const h = reportHtml(buildReport(st));
  assert.ok(!h.includes('<img src=x'));
  assert.ok(h.includes('&lt;img'));
});

test('khaali / galat data par crash nahi', () => {
  assert.equal(buildReport(null), null);
  assert.equal(reportText(null), '');
  const R = buildReport({account: {}, eas: [], note: 'Is account me koi trade history nahi mili'});
  assert.match(reportHtml(R), /कोई EA/); assert.match(R.note, /history नहीं/);
  assert.equal(typeHi('Single trade (ek signal = ek trade)'), 'एक signal = एक trade (grid नहीं)');
});

test('v1.0.22: 403 par GitHub ka asli message + jaanch ke kadam', async () => {
  const {ghErr, tokenVerdict} = await import('../src/investor.js');
  const e = ghErr(403, '{"message":"Resource not accessible by personal access token"}', 'actions=write');
  assert.match(e.txt, /403/); assert.match(e.txt, /Resource not accessible by personal access token/); assert.match(e.txt, /actions=write/);
  assert.ok(e.tips.some(t => /Public repositories/.test(t)) && e.tips.some(t => /Regenerate/.test(t)));
  assert.match(ghErr(401, 'x').txt, /401/);
  assert.match(ghErr(422, '{"message":"Unexpected inputs"}').txt, /Unexpected inputs/);
  assert.deepEqual(tokenVerdict({has: false}), ['✗ Token भरा ही नहीं है।']);
  assert.ok(tokenVerdict({has: true, from: 'app', tail: 'abcd', user: 401}).some(l => /expire/.test(l)));
  const ok = tokenVerdict({has: true, from: 'app', tail: 'abcd', user: {login: 'ankushchhajed7-cmd'}, wf: 403});
  assert.ok(ok.some(l => /…abcd/.test(l)) && ok.some(l => /पहुँच नहीं/.test(l)));
  assert.ok(tokenVerdict({has: true, from: 'iw', tail: 'x', user: {login: 'a'}, wf: 200}).some(l => /Read and write/.test(l)));
});

/* v1.0.23 📅 रोज़ की अपने-आप जाँच */
import {secretName, isWatched, watchBody, dailyHtml} from '../src/investor.js';
test('v1.0.23: daily watch — secret naam, watch list, dispatch body me password nahi', () => {
  assert.equal(secretName(' 268156286 '), 'WATCH_PASS_268156286');
  const wl = {accounts: [{login: '268156286', server: 'Exness-MT5Real39', on: true}, {login: '1', on: false}]};
  assert.equal(isWatched(wl, '268156286'), true);
  assert.equal(isWatched(wl, '1'), false);
  assert.equal(isWatched(null, '268156286'), false);
  const a = watchBody('add', {login: '268156286', server: 'Exness-MT5Real39', platform: 'MT5', pw: 'SECRET'});
  assert.deepEqual(a, {ref: 'main', inputs: {add: '268156286', server: 'Exness-MT5Real39', platform: 'MT5', installer: '', remove: ''}});
  assert.ok(!JSON.stringify(a).includes('SECRET'));
  assert.equal(watchBody('remove', {login: '5'}).inputs.remove, '5');
  assert.deepEqual(watchBody('run').inputs, {add: '', server: '', platform: 'MT5', installer: '', remove: ''});
});
test('v1.0.23: daily card — chalu nahi / nateeja / login fail', () => {
  const off = dailyHtml(null, false, '268156286');
  assert.match(off, /WATCH_PASS_268156286/); assert.match(off, /data-dw="add"/);
  const dw = {checked: '19 दिसंबर, रात 9:40', mode: 'scan', items: ['🟢 EA चालू लगता है', '<b>x</b>'], note: 'n',
    days: [{date: '2026-12-19', opens: 3, closes: 2, pl: -1.5, on: [['10:30', '18:30']]}], problem: null};
  const on = dailyHtml(dw, true, '268156286');
  assert.match(on, /EA चालू/); assert.match(on, /&lt;b&gt;x/); assert.match(on, /10:30–18:30/); assert.match(on, /−\$1\.50/);
  assert.match(on, /data-dw="run"/); assert.ok(!/WATCH_PASS/.test(on));
  const bad = dailyHtml({...dw, problem: {key: 'login_fail', txt: 'password बदल गया'}}, true, '268156286');
  assert.match(bad, /ivwarn/); assert.match(bad, /WATCH_PASS_268156286/);
});
