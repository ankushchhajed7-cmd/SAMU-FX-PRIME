/* SAMU FX PRIME v1.0.21 — 🕵 EA जाँच (Investor ID से, बिना VPS)
   User (19 Dec 2026): "sirf app me investor ID password daalun to wahan se apne aap check kare ki ye kis tarah chal raha hai,
   aur uska detail bana ke chahiye, yaani same ye main phir bana sakun" + "VPS par login nahi karna".
   Kaam: INVESTOR-ID repo ka "Strategy Scan" workflow (GitHub ki free Windows machine par MT5/MT4 -> investor login -> poori history
   + candles -> analyser) yahin se chalao, aur uska strategy.json Hindi me poore ब्योरे + "EA दोबारा कैसे बनाएँ" me dikhao.
   Password: phone me AES-GCM se encrypt (key = PBKDF2(secret key), wahi jo INVESTOR-ID ke repo secret IW_KEY me hai) — Investor Watch
   jaisa hi format, workflow (scripts/mt5_fetch.py decrypt) badla nahi. Password kahin save nahi hota. Ye file sirf pure functions. */

export const IW = {owner: 'ankushchhajed7-cmd', repo: 'INVESTOR-ID', branch: 'main', wf: 'strategy-scan.yml', dwf: 'daily-watch.yml'};
export const INSTAFOREX_MT4 = 'https://instaforex.org/downloads/itc4setup.exe';

const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const num = v => typeof v === 'number' && isFinite(v);
const usd = v => num(v) ? (v < 0 ? '−$' + Math.abs(v).toFixed(2) : '$' + v.toFixed(2)) : '—';
const pts = v => num(v) ? Math.round(v) + ' points' : '—';

/* ---------- password encrypt (Investor Watch v1.08 jaisa: salt16 | iv12 | ciphertext, base64) ---------- */
export async function encPw(pw, pass, cr = globalThis.crypto){
  const {subtle} = cr;
  const salt = cr.getRandomValues(new Uint8Array(16)), iv = cr.getRandomValues(new Uint8Array(12));
  const base = await subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  const key = await subtle.deriveKey({name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256'}, base, {name: 'AES-GCM', length: 256}, false, ['encrypt']);
  const ct = new Uint8Array(await subtle.encrypt({name: 'AES-GCM', iv}, key, new TextEncoder().encode(pw)));
  const all = new Uint8Array(28 + ct.length); all.set(salt, 0); all.set(iv, 16); all.set(ct, 28);
  let s = ''; all.forEach(b => s += String.fromCharCode(b)); return btoa(s);
}

/* ---------- form jaanch ---------- */
export function checkForm(f){
  const login = String(f.login || '').trim(), server = String(f.server || '').trim(), installer = String(f.installer || '').trim();
  if(!/^\d{3,}$/.test(login)) return 'Account number (login) सही भरें — सिर्फ़ अंक';
  if(!server) return 'Server का नाम भरें (MT5 / MT4 app में login के समय दिखता है, जैसे Exness-MT5Real8)';
  if(!f.pw) return 'Investor password भरें';
  if(f.platform === 'MT4' && !/^https:\/\/\S+$/.test(installer)) return 'MT4 के लिए broker का MT4 installer link ज़रूरी है ("और options" में; InstaForex एक tap में भरता है)';
  if(installer && !/^https:\/\/\S+$/.test(installer)) return 'Installer link https:// से शुरू होना चाहिए';
  return '';
}

/* workflow_dispatch body — INVESTOR-ID strategy-scan.yml ke inputs (record 0 = sirf scan) */
export function dispatchBody(f, enc){
  return {ref: IW.branch, inputs: {platform: f.platform === 'MT4' ? 'MT4' : 'MT5', login: String(f.login).trim(), server: String(f.server).trim(), enc,
    installer: String(f.installer || '').trim(), days: String(Math.max(0, parseInt(f.days, 10) || 0)), record: '0', rec_symbol: ''}};
}

/* Actions runs list me apna run (run-name "Scan <login>", dispatch ke baad bana) */
export function pickRun(runs, login, since){
  return (runs || []).find(x => x.display_title === 'Scan ' + login && new Date(x.created_at).getTime() >= since - 90e3) || null;
}

export function runLine(run, now = Date.now()){
  if(!run) return {done: false, txt: '⏳ GitHub पर जाँच शुरू हो रही है…'};
  const s = Math.max(0, Math.round((now - new Date(run.created_at).getTime()) / 1000)), t = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  if(run.status !== 'completed') return {done: false, txt: (run.status === 'queued' ? '⏳ लाइन में है ' : '⚙️ चल रहा है ') + t + ' (MT install → login → history → analysis, आम तौर पर 5–15 मिनट)'};
  return {done: true, ok: run.conclusion === 'success', txt: run.conclusion === 'success' ? '✅ जाँच पूरी (' + t + ') — ब्योरा नीचे' : '❌ जाँच नहीं हुई (' + run.conclusion + ')'};
}

/* scan.json (workflow ka aakhri step likhta hai) -> Hindi wajah */
export function scanWhy(sc){
  if(!sc) return '';
  if(sc.state === 'done') return '';
  const m = String(sc.msg || ''), st = sc.stage || '';
  if(/decrypt/i.test(m)) return 'Secret key मेल नहीं खाती — app के "एक बार setup" में वही secret key डालें जो INVESTOR-ID के repo secret IW_KEY में है (याद न हो तो GitHub पर IW_KEY नई value से update करें और वही यहाँ डालें)।';
  if(/IW_KEY set nahi/.test(m)) return 'INVESTOR-ID repo में secret IW_KEY नहीं बना — Settings → Secrets and variables → Actions में IW_KEY बनाएँ, वही key app में डालें।';
  if(/IPC timeout|-10005/.test(m)) return 'MT terminal से बात नहीं हुई (IPC timeout)। password / server दोबारा जाँचें; server सही हो तो "और options" में broker का अपना MT5 installer link डालें। ये dikkat 19 Nov के बाद कुछ MT5 brokers (Exness, Vantage) पर आई थी।';
  if(/password|authoriz|Invalid account|-6\b/i.test(m)) return 'Login नहीं हुआ — investor password या server ग़लत / बदल गया।';
  if(st === 'setup') return 'GitHub machine पर MT install नहीं हुआ — installer link जाँचें।';
  return (st ? '[' + st + '] ' : '') + m;
}

/* ---------- 🇮🇳 EA type Hindi me ---------- */
const TYPE_HI = [
  [/Single trade.*$/i, 'एक signal = एक trade (grid नहीं)'],
  [/Grid \/ averaging/i, 'Grid / averaging (घाटे में नया trade जोड़ता है)'],
  [/Profit me add \(pyramiding\)/i, 'Pyramiding (फ़ायदे में नया trade जोड़ता है)'],
  [/Martingale \(lot × ([\d.]+)\)/i, 'Martingale (हर level पर lot × $1)'],
  [/Dono side alag grid.*?\)/i, 'दोनों तरफ़ अलग grid (BUY basket और SELL basket साथ चलते हैं)'],
  [/Hedge \(buy \+ sell ek saath\)/i, 'Hedge (BUY और SELL एक साथ खुले)'],
  [/dono taraf breakout \(straddle\)/i, 'दोनों तरफ़ breakout (straddle: buy stop + sell stop साथ)'],
  [/Pending order \(([^)]*)\)/i, 'Pending order ($1)']
];
export function typeHi(s){ let t = String(s || ''); TYPE_HI.forEach(([r, h]) => { t = t.replace(r, h) }); return t }
const CONF_HI = {'pakka': 'पक्का', 'achha andaaza': 'अच्छा अंदाज़ा', 'kamzor (kam data)': 'कमज़ोर (कम data)'};
export const confHi = c => CONF_HI[c] || (c ? String(c).replace('kamzor', 'कमज़ोर') : '');
const sumOf = (G, key) => (G.summary || []).find(r => r[0] === key) || null;
const condHi = s => String(s || '').replace(/Lagbhag ek hi side \(([^)]*)\) — direction rule nahi, filters dekho/, 'लगभग एक ही तरफ़ ($1) — direction नियम नहीं, filters देखें').replace(/Pichhli (\d+) candle/g, 'पिछली $1 candle').replace(/Pichhli candle/g, 'पिछली candle').replace(/green/g, 'हरी').replace(/red/g, 'लाल')
  .replace(/warna/g, 'वरना').replace(/high\/low breakout/g, 'high / low breakout').replace(/ ka /g, ' का ');
const WD_HI = {Som: 'सोम', Mangal: 'मंगल', Budh: 'बुध', Guru: 'गुरु', Shukra: 'शुक्र', Shani: 'शनि', Ravi: 'रवि'};
const REASON_HI = {TP: 'TP', SL: 'SL (trailing / BE समेत)', EA: 'EA ने ख़ुद बंद किया', MOBILE: 'mobile से हाथ से', CLIENT: 'हाथ से', WEB: 'web से हाथ से', SO: 'stop out', EXPERT: 'EA ने ख़ुद बंद किया'};
const reasons = o => Object.entries(o || {}).map(([k, v]) => (REASON_HI[k] || k) + ' ' + v).join(' · ');

function topHours(h, n = 5){
  const e = Object.entries(h || {}).map(([k, v]) => [+k, v]).filter(x => x[1] > 0);
  const tot = e.reduce((a, x) => a + x[1], 0) || 1;
  return {list: e.sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${String(k).padStart(2, '0')}:00 (${Math.round(100 * v / tot)}%)`), active: e.length};
}

/* ---------- 📋 strategy.json -> poora Hindi ब्योरा ---------- */
export function buildReport(st){
  if(!st || !Array.isArray(st.eas)) return null;
  const a = st.account || {};
  const head = [
    ['खाता', `${a.login || '—'} · ${a.server || ''}${a.company ? ' (' + a.company + ')' : ''}`],
    ['Platform', `${st.platform || 'MT5'} · ${a.type || ''} · leverage 1:${a.leverage || '—'}`],
    ['Balance / Equity', `${num(a.balance) ? a.balance.toFixed(2) : '—'} / ${num(a.equity) ? a.equity.toFixed(2) : '—'} ${a.currency || ''}`],
    ['History', `${st.period || '—'} · कुल ${st.total_trades || 0} trades · अभी खुले ${st.open_now || 0}${st.pending_now ? ' · pending ' + st.pending_now : ''}`],
    ['पैसा डाला / निकाला', `${usd(st.deposits)} / ${usd(st.withdrawals)}`],
    ['जाँच का समय', (st.scanned || '—') + ' UTC']
  ];
  const eas = st.eas.map(G => eaReport(G, st));
  return {head, eas, note: noteHi(st.note), other: st.other_trades || 0};
}

function eaReport(G, st){
  const d = G.detail || {}, gr = d.grid || {}, bc = d.basket_close || {}, ex = d.exit || {}, tm = d.timing || {}, pd = d.pending || {}, er = d.entry_rules || {}, lots = d.lots || {};
  const inp = Object.assign({}, G.inputs || {});
  const typeRow = sumOf(G, 'EA type');
  const type = typeHi(typeRow ? typeRow[1] : '');
  const isGrid = /Grid|Pyramiding|Martingale|दोनों तरफ़ अलग grid/.test(type) || (d.basket_pct >= 20 && gr.adds > 0);
  const isMarti = /Martingale/.test(type);
  const isPend = /Pending/.test(type);
  const S = [];
  const sec = (h, rows) => { rows = rows.filter(r => r && r[1] !== undefined && r[1] !== null && r[1] !== ''); if(rows.length) S.push({h, rows}) };
  const c = key => { const r = sumOf(G, key); return r ? confHi(r[2]) : '' };

  /* 1 kis tarah ka */
  sec('🧭 EA किस तरह का है', [
    ['तरीका', type || '—', c('EA type')],
    ['Magic / comment', `${G.manual ? 'हाथ के trades (magic 0)' : G.magic}${(G.comments || []).length ? ' · ' + G.comments.join(' · ') : ''}`],
    ['कितना data', `${G.trades} trades · ${d.first || '—'} से ${d.last || '—'} · ${num(d.trades_per_day) ? d.trades_per_day + ' trade / दिन' : ''}`]
  ]);

  /* 2 symbol + direction */
  const symTot = Object.values(d.symbols || {}).reduce((x, y) => x + y, 0) || 1;
  const dr = (er.direction_rules || []).slice(0, 3).map(r => [`Direction नियम [${r.tf}]`, `${condHi(r.rule)} — ${r.match_pct}% entries से मेल (${r.n})`, r.match_pct >= 85 ? 'पक्का' : r.match_pct >= 70 ? 'अच्छा अंदाज़ा' : 'कमज़ोर']);
  const fl = (er.filters || []).slice(0, 3).map(f => [`Filter [${f.tf}] ${f.side}`, `"${condHi(f.cond)}" — entries में ${f.entries_pct}%, आम market में ${f.normal_pct}%`, 'अंदाज़ा']);
  sec('📊 Symbol और BUY / SELL', [
    ['Symbol', Object.entries(d.symbols || {}).map(([s, n]) => `${s} (${Math.round(100 * n / symTot)}%)`).join(', ')],
    ['BUY / SELL', `BUY ${d.buy || 0} · SELL ${d.sell || 0}`],
    ...dr, ...fl,
    er.note ? ['ध्यान दें', condHi(er.note)] : null
  ]);

  /* 3 entry kab */
  const ist = topHours(tm.ist_hours || tm.server_hours);
  const tfRow = sumOf(G, 'Entry kab');
  const wd = Object.entries(tm.weekdays || {}).map(([k, v]) => (WD_HI[k] || k) + ' ' + v).join(', ');
  sec('⏰ Entry कब लेता है', [
    ['Candle', tm.entry_tf ? `${tm.entry_tf} candle खुलते ही (${(tm.bar_open_pct || {})[tm.entry_tf]}% entries candle के पहले 10 sec में)` : (tfRow ? 'Candle खुलने पर नहीं — tick पर / किसी भाव या शर्त पर' : ''), c('Entry kab')],
    ['सबसे ज़्यादा entry (' + (tm.ist_hours ? 'IST' : 'server time') + ')', ist.list.join(', ')],
    ['Trading समय', ist.active >= 20 ? 'लगभग पूरा दिन (कोई time filter नहीं दिखता)' : `${ist.active} घंटों में ही entry — time filter लगता है`],
    ['दिन', wd],
    ['दो entry के बीच कम से कम', num(tm.min_gap_between_entries_min) ? tm.min_gap_between_entries_min + ' मिनट' : '']
  ]);

  /* 4 lot */
  const auto = d.auto_lot;
  sec('💰 Lot', [
    ['शुरू का lot', auto ? `Auto — हर $${auto.balance_per_001} balance पर 0.01 lot` : `${lots.common} (सबसे छोटा ${lots.min}, सबसे बड़ा ${lots.max})`, c('Lot')],
    gr.adds ? ['अगले level पर lot', isMarti ? `× ${gr.lot_ratio_common || gr.lot_ratio_median} (martingale)` : (gr.lot_add_pct >= 40 && gr.lot_add_common > 0) ? `+${gr.lot_add_common} हर level (${gr.lot_add_pct}% बार); ${gr.lot_fixed_pct}% बार वही lot` : (gr.lot_fixed_pct >= 60 ? 'वही lot (बढ़ता नहीं)' : `औसत × ${gr.lot_ratio_median}`), c('Lot badhna')] : null
  ]);

  /* 5 grid */
  if(gr.adds) sec('🪜 Grid (नए trade जोड़ना)', [
    ['कब जोड़ता है', `${gr.adverse_pct}% बार घाटे में (${100 - gr.adverse_pct}% फ़ायदे में)`],
    ['Grid gap', `≈ ${pts(gr.gap_common_pct >= 40 ? gr.gap_common : gr.gap_points_median)}${gr.gap_common_pct >= 40 ? ` (${gr.gap_common_pct}% बार ठीक यही)` : ` (median; ${num(gr.gap_cv) && gr.gap_cv > 0.5 ? 'gap बदलता रहता है' : 'लगभग एक जैसा'})`}`, c('Grid gap')],
    ['जोड़ने में समय', num(gr.add_minutes_median) ? `पिछले trade के ~${gr.add_minutes_median} मिनट बाद` : ''],
    ['Max levels', `${d.levels_max} (औसत ${d.levels_avg})`],
    ['Levels कितनी बार', Object.entries(d.levels_dist || {}).map(([k, v]) => k + '→' + v).join(' · ')]
  ]);

  /* 6 exit */
  const bt = sumOf(G, 'Basket exit');
  sec('🎯 TP / SL और बंद करना', [
    ['TP हर trade पर', num(ex.tp_points_median) ? `≈ ${pts(ex.tp_points_median)} (${ex.tp_set_pct}% trades पर TP)` : 'TP नहीं लगता (0%)', c('TP')],
    ['SL हर trade पर', num(ex.sl_points_median) ? `≈ ${pts(ex.sl_points_median)} (${ex.sl_set_pct}% trades पर SL)` : 'SL नहीं लगता (0%) — risk ज़्यादा', c('SL')],
    num(ex.sl_close_in_profit_pct) && ex.sl_close_in_profit_pct >= 25 ? ['Trailing / breakeven', `${ex.sl_close_in_profit_pct}% SL-close फ़ायदे में — trailing / BE लगता है (median ${pts(ex.sl_close_profit_pts_median)} lock)`, c('Trailing / BE')] : null,
    bc.multi_baskets ? ['Basket एक साथ बंद', `${bc.closed_together_pct}% basket (${bc.multi_baskets} में से)`] : null,
    bc.multi_baskets ? ['Basket target', basketTarget(inp, bc), bt ? confHi(bt[2]) : ''] : null,
    bc.multi_baskets ? ['Basket जीत / सबसे बुरा', `${bc.win_pct}% जीत · सबसे बुरा basket ${usd(bc.worst_basket_usd)}`] : null,
    num(ex.ea_close_profit_per_001_median) && (ex.ea_close_profit_cv || 9) < 0.4 ? ['EA ख़ुद बंद', `≈ $${ex.ea_close_profit_per_001_median} हर 0.01 lot फ़ायदे पर (fixed $ target)`] : null,
    ['बंद कैसे हुए', reasons(ex.close_reasons)]
  ]);

  /* 7 pending */
  if(pd.count) sec('📌 Pending orders', [
    ['Types', Object.entries(pd.types || {}).map(([k, v]) => k.replace('_', ' ') + ' ' + v).join(', ')],
    ['Market से दूरी', num(pd.dist_from_market_pts_median) ? '≈ ' + pts(pd.dist_from_market_pts_median) : ''],
    ['पिछली candle से', pd.vs_prev_candle ? `${pd.vs_prev_candle.tf} high / low से ${pts(pd.vs_prev_candle.beyond_high_low_pts_median)} आगे` : ''],
    ['न लगे तो', num(pd.life_hours_median) && pd.life_hours_median > 0 ? `~${pd.life_hours_median} घंटे में cancel / expire` : ''],
    ['भरे', st.platform === 'MT4' ? '' : `${pd.fill_pct}%`],
    ['Straddle', pd.straddle_pct ? `${pd.straddle_pct}% बार buy stop + sell stop साथ` : '']
  ]);

  /* 8 hedge + holding */
  sec('⚖️ Hedge और holding', [
    ['BUY + SELL साथ खुले', `${d.hedge_overlap_pct || 0}% baskets में${d.buy_sell_same_time ? ` · ${d.buy_sell_same_time} बार एक ही second में दोनों` : ''}`],
    ['Trade कितनी देर खुला (median)', num(d.hold_min_median) ? holdTxt(d.hold_min_median) : '']
  ]);

  /* 9 result + risk */
  sec('📈 नतीजा और risk', [
    ['Net', usd(d.net)],
    ['जीत', `${d.win_pct}% · PF ${d.pf === null || d.pf === undefined ? '—' : d.pf}`],
    ['औसत जीत / हार', `${usd(d.avg_win)} / ${usd(d.avg_loss)}`],
    ['एक साथ ज़्यादा से ज़्यादा trade', d.max_open_together],
    ['सबसे बड़ा एक loss', usd(d.worst_trade_usd)],
    ['Closed drawdown', usd(d.closed_dd_usd)]
  ]);

  const steps = rebuildSteps({G, d, gr, bc, ex, tm, pd, er, lots, type, isGrid, isMarti, isPend, ist, inp});
  const sugg = suggestInputs({G, d, gr, ex, tm, ist, inp});
  return {title: G.manual ? '✋ हाथ के trades' : '🤖 EA magic ' + G.magic, trades: G.trades, sections: S, steps, inputs: sugg};
}

function noteHi(n){
  n = String(n || '');
  if(/^MT4: lage hue pending/.test(n)) return 'MT4: लगे हुए pending order history में BUY / SELL बन जाते हैं (pending लगाने का समय नहीं मिलता) — इसलिए pending की जाँच सिर्फ़ cancel / expire वाले orders से।';
  if(/koi trade history nahi/.test(n)) return 'इस खाते में कोई trade history नहीं मिली।';
  return n;
}
function holdTxt(m){ return m < 1 ? Math.round(m * 60) + ' sec' : m < 120 ? m + ' मिनट' : (m / 60).toFixed(1) + ' घंटे' }

function basketTarget(inp, bc){
  if(inp.BasketTargetUSD_perTotal001) return `≈ $${inp.BasketTargetUSD_perTotal001} हर 0.01 कुल lot पर (basket जितना बड़ा, target उतना बड़ा)`;
  if(inp.BasketTargetUSD_per001) return `≈ $${inp.BasketTargetUSD_per001} हर 0.01 पहले lot पर (median $${bc.profit_usd_median})`;
  if(inp.BasketTPPointsFromAvg) return `औसत भाव से ${inp.BasketTPPointsFromAvg} points फ़ायदे पर`;
  if(inp.BasketTargetUSD) return `basket फ़ायदा ≈ $${inp.BasketTargetUSD} होते ही बंद (median $${bc.profit_usd_median})`;
  return `फ़ायदा median $${bc.profit_usd_median} (साफ़ fixed target नहीं दिखा)`;
}

/* ---------- 🛠 EA dobara kaise banayein ---------- */
function rebuildSteps(x){
  const {d, gr, ex, tm, pd, er, lots, type, isGrid, isMarti, isPend, ist, inp, bc} = x;
  const L = [];
  const sym = Object.keys(d.symbols || {})[0] || '—';
  L.push(`Chart: ${sym}${tm.entry_tf ? ' · ' + tm.entry_tf : ''}। EA एक ही chart पर, Magic ${x.G.magic} जैसा अपना नंबर।`);
  const r = (er.direction_rules || [])[0];
  if(isPend) L.push(`Entry: pending order${pd.dist_from_market_pts_median ? ` market से ≈ ${pts(pd.dist_from_market_pts_median)} दूर` : ''}${pd.vs_prev_candle ? ` (${pd.vs_prev_candle.tf} पिछली candle high / low से ${pts(pd.vs_prev_candle.beyond_high_low_pts_median)})` : ''}${pd.straddle_pct >= 50 ? ', दोनों तरफ़ (buy stop + sell stop)' : ''}${pd.life_hours_median ? `, ${pd.life_hours_median} घंटे में न लगे तो हटा दो` : ''}।`);
  else if(r && r.match_pct >= 70) L.push(`Entry: ${condHi(r.rule)} [${r.tf}] — history की ${r.match_pct}% entries इसी से मेल खाती हैं।`);
  else L.push('Entry: साफ़ indicator नियम नहीं मिला (70% से कम मेल) — filters देखें या Live Record से entry का exact पल पकड़ें।');
  if(tm.entry_tf) L.push(`समय: ${tm.entry_tf} candle खुलते ही entry देखो (tick पर नहीं)।`);
  if(ist.active && ist.active < 20) L.push(`Time filter: सिर्फ़ इन घंटों (${tm.ist_hours ? 'IST' : 'server time'}) में entry — ${Object.keys(tm.ist_hours || tm.server_hours || {}).map(h => String(h).padStart(2, '0') + ':00').join(', ')}।`);
  if(d.auto_lot) L.push(`Lot: auto — balance ÷ ${d.auto_lot.balance_per_001} × 0.01।`); else L.push(`Lot: शुरू ${lots.common}।`);
  if(isGrid && gr.adds){
    const gap = inp.GridGapPoints || gr.gap_points_median;
    L.push(`Grid: भाव ${gr.adverse_pct >= 60 ? 'उल्टा' : 'सीधा'} ${pts(gap)} चले तो उसी दिशा में नया trade${isMarti ? `, lot × ${inp.LotMultiplier || gr.lot_ratio_median}` : inp.LotStep ? `, lot +${inp.LotStep}` : ', वही lot'}; ज़्यादा से ज़्यादा ${d.levels_max} level।`);
    if(/दोनों तरफ़ अलग grid/.test(type)) L.push('BUY basket और SELL basket अलग-अलग चलाओ (दोनों एक साथ), हर basket अपना हिसाब रखे।');
  }
  if(bc && bc.multi_baskets && bc.closed_together_pct >= 70) L.push(`Basket exit: पूरा basket एक साथ बंद — ${basketTarget(inp, bc)}।`);
  if(num(ex.tp_points_median)) L.push(`TP: हर trade पर ≈ ${pts(ex.tp_points_median)}।`);
  if(num(ex.sl_points_median)) L.push(`SL: हर trade पर ≈ ${pts(ex.sl_points_median)}।`); else L.push('SL: असली EA SL नहीं लगाता — अपने clone में equity / drawdown की हद ज़रूर रखो।');
  if(num(ex.sl_close_in_profit_pct) && ex.sl_close_in_profit_pct >= 25) L.push(`Trailing / BE: फ़ायदे में SL खिसकाओ (history में median ${pts(ex.sl_close_profit_pts_median)} lock)।`);
  if(num(ex.ea_close_profit_per_001_median) && (ex.ea_close_profit_cv || 9) < 0.4) L.push(`हर trade ≈ $${ex.ea_close_profit_per_001_median} / 0.01 lot फ़ायदे पर बंद।`);
  L.push(`Risk guard: एक साथ ${d.max_open_together} trade तक खुले थे, closed drawdown ${usd(d.closed_dd_usd)} — अपने account के हिसाब से max trades / DD की हद रखो।`);
  L.push('पहले SAMU Backtest Lab में backtest, फिर demo पर कुछ दिन असली EA से मिलान, फिर ही real।');
  return L;
}

function suggestInputs(x){
  const {d, gr, ex, tm, ist, inp} = x;
  const o = Object.assign({}, inp);
  if(o.EntryRule) o.EntryRule = condHi(o.EntryRule);
  if(tm.entry_tf && !o.Timeframe) o.Timeframe = tm.entry_tf;
  if(ist.active && ist.active < 20 && tm.ist_hours) o.TradeHoursIST = Object.keys(tm.ist_hours).map(h => String(h).padStart(2, '0')).join(',');
  if(num(ex.sl_close_in_profit_pct) && ex.sl_close_in_profit_pct >= 25 && num(ex.sl_close_profit_pts_median)) o.TrailLockPoints = Math.round(ex.sl_close_profit_pts_median);
  if(!o.SLPoints && !num(ex.sl_points_median)) o.UseSL = false;
  if(d.max_open_together) o.MaxOpenTrades = d.max_open_together;
  if(gr.adds && num(gr.add_minutes_median) && !o.MinMinutesBetweenAdds) o.MinMinutesBetweenAdds = gr.add_minutes_median;
  return o;
}

/* ---------- HTML (app ke card) ---------- */
export function reportHtml(rep){
  if(!rep) return '<div class="note">ब्योरा नहीं मिला।</div>';
  const row = r => `<div class="ivr"><span>${esc(r[0])}</span><b>${esc(r[1])}${r[2] ? `<em class="ivc ${/पक्का/.test(r[2]) ? 'ok' : /कमज़ोर/.test(r[2]) ? 'wk' : ''}">${esc(r[2])}</em>` : ''}</b></div>`;
  let h = `<div class="card"><b>🧾 खाते का हाल</b>${rep.head.map(row).join('')}${rep.note ? `<div class="note">${esc(rep.note)}</div>` : ''}</div>`;
  if(!rep.eas.length) h += '<div class="card"><div class="note">इस खाते में कोई EA / trade group नहीं मिला।</div></div>';
  rep.eas.forEach(E => {
    h += `<div class="card final"><div class="fh"><b style="font-size:17px">${esc(E.title)}</b><span class="lbl">${esc(E.trades)} trades</span></div>`;
    E.sections.forEach(s => { h += `<div class="ivh">${esc(s.h)}</div>${s.rows.map(row).join('')}` });
    h += `<div class="ivh">🛠 ये EA दोबारा कैसे बनाएँ</div><ol class="help">${E.steps.map(t => `<li>${esc(t)}</li>`).join('')}</ol>`;
    h += `<div class="ivh">⚙ Clone EA के inputs (अंदाज़ा)</div><div class="code">${Object.entries(E.inputs).map(([k, v]) => esc(k + ' = ' + v)).join('<br>')}</div></div>`;
  });
  if(rep.other) h += `<div class="note">बाक़ी छोटे groups / हाथ के trades: ${esc(rep.other)}</div>`;
  h += '<div class="note">ये सब trade history से निकाला अंदाज़ा है, EA का असली code नहीं। "पक्का" = data से साफ़, "कमज़ोर" = कम data। 1 point = भाव का सबसे छोटा हिस्सा (2 decimal gold पर 0.01)।</div>';
  return h;
}

/* chat / notes me paste karne ke liye saada text */
export function reportText(rep){
  if(!rep) return '';
  const L = ['🕵 EA जाँच (SAMU FX PRIME)', ...rep.head.map(r => `${r[0]}: ${r[1]}`), ''];
  rep.eas.forEach(E => {
    L.push(`== ${E.title} — ${E.trades} trades ==`);
    E.sections.forEach(s => { L.push('', s.h); s.rows.forEach(r => L.push(`- ${r[0]}: ${r[1]}${r[2] ? ' [' + r[2] + ']' : ''}`)) });
    L.push('', '🛠 दोबारा कैसे बनाएँ'); E.steps.forEach((t, i) => L.push(`${i + 1}. ${t}`));
    L.push('', '⚙ Clone EA inputs (अंदाज़ा)'); Object.entries(E.inputs).forEach(([k, v]) => L.push(`${k} = ${v}`)); L.push('');
  });
  if(rep.note) L.push(rep.note);
  L.push('(trade history से अंदाज़ा, EA का असली code नहीं)');
  return L.join('\n');
}

/* ---------- v1.0.22: GitHub ki asli galti (user 19 Dec: token badla, phir bhi wahi 403) ----------
   Pehle har 403 par ek hi fixed line thi — GitHub ka apna message chhup jaata tha. Ab wo bhi dikhta hai + kya jaanchein. */
export function ghErr(status, body, need){
  let gm = '';
  try{ gm = JSON.parse(body || '{}').message || '' }catch(e){ gm = String(body || '').slice(0, 160) }
  const tail = (gm ? ` GitHub: "${gm}"` : '') + (need ? ` (ज़रूरी इजाज़त: ${need})` : '');
  if(status === 401) return {txt: '⚠️ GitHub token ग़लत या expire (401).' + tail, tips: ['Token दोबारा बनाकर "एक बार setup" में भरें और Save करें।']};
  if(status === 403) return {txt: '⚠️ GitHub ने मना किया (403).' + tail, tips: [
    'Token के "Repository access" में "Only select repositories" और उसमें INVESTOR-ID चुना हो। "Public repositories (read-only)" से सिर्फ़ पढ़ सकते हैं, जाँच शुरू नहीं होती।',
    '"Repository permissions" में Actions = Read and write, फिर नीचे Update दबाया हो।',
    'App में वही token भरा हो जिसे बदला। Token "Regenerate" किया हो तो नया token यहाँ setup में भरें।',
    'सबसे आसान: बिलकुल नया fine-grained token बनाकर (सिर्फ़ INVESTOR-ID, Actions: Read and write, Contents: Read) यहाँ भरें।']};
  if(status === 404) return {txt: '⚠️ GitHub को workflow नहीं मिला (404).' + tail, tips: ['Token के "Repository access" में INVESTOR-ID चुना हो।']};
  if(status === 422) return {txt: '⚠️ GitHub ने request नहीं मानी (422).' + tail, tips: []};
  return {txt: '⚠️ GitHub error ' + status + '.' + tail, tips: []};
}

/* 🔑 Token जाँचें: /user + workflow पढ़ना -> Hindi नतीजा */
export function tokenVerdict(c){
  const L = [];
  if(!c.has) return ['✗ Token भरा ही नहीं है।'];
  L.push(`Token: ${c.from === 'iw' ? 'Investor Watch वाला' : 'इस app में भरा'} (आख़िरी 4 अक्षर …${c.tail})`);
  if(c.user === 401){ L.push('✗ Token ग़लत या expire — GitHub ने पहचाना नहीं।'); return L }
  L.push(c.user && c.user.login ? `✓ Token सही है, खाता: ${c.user.login}` : '? Token की पहचान नहीं हो सकी (net?)');
  if(c.wf === 200) L.push('✓ INVESTOR-ID के Actions पढ़ सकता है। अब भी 403 आए तो Actions = "Read and write" नहीं है (सिर्फ़ Read है)।');
  else if(c.wf === 403 || c.wf === 404) L.push('✗ INVESTOR-ID के Actions तक पहुँच नहीं — token में INVESTOR-ID repo या Actions इजाज़त नहीं।');
  else if(c.wf) L.push('? Actions जाँच: GitHub ' + c.wf);
  if(c.need) L.push('GitHub के हिसाब से ज़रूरी: ' + c.need);
  return L;
}


/* ---------- v1.0.23 📅 रोज़ की अपने-आप जाँच (INVESTOR-ID daily-watch.yml -> data/<login>/daily.json) ----------
   User (19 Dec 2026): "हाँ, अपने-आप बनाओ" + "डेली लाइव इसमें अपडेट देखो, कब ऑन हो रहा है, कब स्टॉप हो रहा है, क्या एंट्री रूल है".
   Password app me nahi jaata: user khud INVESTOR-ID me repo secret WATCH_PASS_<login> banata hai. */
export const secretName = login => 'WATCH_PASS_' + String(login || '').trim();
export function isWatched(watch, login){
  return !!((watch && watch.accounts) || []).find(a => String(a.login) === String(login) && a.on !== false);
}
/* daily-watch.yml workflow_dispatch: add = khata jodo (aur turant jaanch), remove = hatao, dono khaali = sab khaton ki abhi jaanch */
export function watchBody(act, f = {}){
  const login = String(f.login || '').trim();
  const inputs = {add: '', server: '', platform: f.platform === 'MT4' ? 'MT4' : 'MT5', installer: '', remove: ''};
  if(act === 'add'){ inputs.add = login; inputs.server = String(f.server || '').trim(); inputs.installer = String(f.installer || '').trim() }
  if(act === 'remove') inputs.remove = login;
  return {ref: IW.branch, inputs};
}
export function dailyHtml(dw, watched, login){
  const sec = secretName(login);
  const steps = `<ol class="help"><li>GitHub में <b>INVESTOR-ID</b> repo खोलें → <b>Settings</b> → <b>Secrets and variables</b> → <b>Actions</b>।</li>
   <li><b>New repository secret</b> दबाएँ। Name में ठीक यही लिखें: <b>${esc(sec)}</b></li>
   <li>Secret में इस खाते का <b>investor password</b> डालें और <b>Add secret</b> दबाएँ। (Password बदले तो इसी secret को Update करें।)</li></ol>`;
  let h = `<div class="card${dw && dw.problem ? ' ivwarn' : ''}"><b>📅 रोज़ की अपने-आप जाँच</b>`;
  if(!watched){
    h += `<div class="note">ये खाता अभी रोज़ वाली जाँच में नहीं है। चालू करने पर GitHub दिन में 4 बार (सुबह 8, दोपहर 2, शाम 8, रात 2 बजे IST) खुद जाँच करेगा और यहाँ "क्या नया" दिखाएगा।</div>
     <div class="note"><b>पहले password वाला secret डालें</b> (एक बार, सिर्फ़ आप):</div>${steps}
     <button class="ok" data-dw="add">📅 रोज़ वाली जाँच चालू करें</button>`;
    return h + '</div>';
  }
  if(!dw || !dw.items){
    h += `<div class="note">✓ चालू है। पहली रोज़ वाली जाँच का नतीजा अभी नहीं आया — अगली तय जाँच के बाद यहाँ दिखेगा, या नीचे "अभी जाँच" दबाएँ।</div>
     <div class="note">Secret <b>${esc(sec)}</b> बना दिया है न? नहीं तो:</div>${steps}`;
  } else {
    h += `<div class="note">आख़िरी जाँच: ${esc(dw.checked)} IST · ${dw.mode === 'ea' ? 'VPS के Reader EA से (live)' : 'Investor login scan से'}</div>
     <div class="ivdw">${dw.items.map(x => `<div>${esc(x)}</div>`).join('')}</div>`;
    const days = (dw.days || []).slice(0, 7);
    if(days.length) h += `<div class="ivh">🗓 पिछले दिन (IST)</div>` + days.map(d => `<div class="ivr"><span>${esc(d.date.slice(8) + '/' + d.date.slice(5, 7))}</span><b>${esc(d.opens)} खुले · ${esc(d.closes)} बंद · ${esc(usd(d.pl))}<em class="ivc">चालू ${esc((d.on || []).map(w => w[0] + '–' + w[1]).join(', '))}</em></b></div>`).join('');
    if(dw.problem && /secret|password/i.test(dw.problem.key + dw.problem.txt)) h += steps;
    h += `<div class="note">${esc(dw.note || '')}</div>`;
  }
  h += `<div class="two"><button class="ok" data-dw="run">▶ अभी जाँच</button><button class="cancel" data-dw="remove">रोज़ वाली जाँच बंद</button></div>`;
  return h + '</div>';
}
