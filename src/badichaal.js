/* SAMU FX PRIME v1.2.0 — 📈 बड़ी चाल (user 1 Jan 2027: "ये नया पेज बना देना, नया ऑप्शन बना देना, देखते हैं उसको एक बार").
   Hisaab Lab repo (samu-backtest-lab, live/badi-chaal/) me GitHub Action karta hai, nateeja branch badi-chaal-data/state.json me.
   Yahan sirf padhna, dikhana aur "मैंने लिया / नहीं लिया" yaad rakhna. Koi order nahi. Saare fn pure (test ho sakein). */
const OWN = 'ankushchhajed7-cmd', REPO = 'samu-backtest-lab';
export const BC_URL = `https://raw.githubusercontent.com/${OWN}/${REPO}/badi-chaal-data/state.json`;
export const BC_RUN = `https://github.com/${OWN}/${REPO}/actions/workflows/badi-chaal.yml`;
export const BC_FB = 'sfp/badi/liya';
export const BC_SEG = [{k: 'badi', t: 'नया: बड़ी चाल', ids: ['bg', 'bb']}, {k: 'c3', t: 'अभी वाला: 3 Color', ids: ['cb', 'cg']}];
const NAAM = {XAUUSD: 'GOLD', BTCUSD: 'BTC'};
const NIYAM = {bg: 'Target $20, SL नहीं। 4 घंटे की दिशा पलटे तो EXIT।', bb: 'सिर्फ़ paper। Target और SL बराबर (2 ATR)।', cb: 'SAMU 3 Color, 15 मिनट। TP1 या SL, जो पहले लगे।', cg: 'SAMU 3 Color, 15 मिनट। TP1 या SL, जो पहले लगे।'};
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const num = v => typeof v === 'number' && Number.isFinite(v);
export const px = (v, dp) => num(v) ? v.toLocaleString('en-US', {minimumFractionDigits: dp, maximumFractionDigits: dp}) : '—';
export const sgn = v => num(v) ? (v >= 0 ? '+' : '−') + '$' + Math.abs(v).toFixed(2) : '—';
const cls = v => v > 0 ? 'pos' : v < 0 ? 'neg' : '';
export const istTxt = (t, day = true) => num(t) ? new Date(t).toLocaleString('en-IN', Object.assign({hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata'}, day ? {day: 'numeric', month: 'short'} : {})) : '—';
export function agoHi(ms){ const m = Math.max(0, Math.round(ms / 60e3)); return m < 1 ? 'अभी' : m < 60 ? m + ' मिनट पहले' : m < 2880 ? Math.floor(m / 60) + ' घंटे पहले' : Math.floor(m / 1440) + ' दिन पहले' }
export function bcValid(d){ return !!(d && d.v === 1 && num(d.start) && num(d.updated) && d.symbols && Array.isArray(d.khaate) && d.khaate.length && d.khaate.every(k => k && k.id && d.symbols[k.sym] && Array.isArray(k.trades))) }
export const sigId = (k, t) => k.id + '-' + t.t0;

/* "लिया / नहीं लिया": {id: {v: 1 | 0 | null, at}} — do jagah (phone + Firebase) mile to naya wala */
export function liyaJod(a, b){ const o = Object.assign({}, a || {}); Object.entries(b || {}).forEach(([k, x]) => { if(x && num(x.at) && (!o[k] || x.at > o[k].at)) o[k] = {v: x.v === 1 || x.v === 0 ? x.v : null, at: x.at} }); return o }
export function liyaTap(L, id, v, now){ const o = L && L[id]; return Object.assign({}, L, {[id]: {v: o && o.v === v ? null : v, at: now}}) }

/* khule trade ka abhi ka hisaab. live = Exness ka bid (feed chalu ho to), warna GitHub wala */
export function khula(k, sym, live){ const o = k.open; if(!o) return null; const b = live && num(live[k.sym]) ? live[k.sym] : sym.bid, e = num(o.en) ? o.en : o.e; if(!num(b)) return {bid: null, pnl: null, aage: null};
  const pnl = (o.dir > 0 ? b - e : e - b - sym.spread) * sym.uv; return {bid: b, pnl, live: !!(live && num(live[k.sym])), aage: (b - o.e) * o.dir / Math.abs(o.tp - o.e)} }
/* user 1 Jan: signal mila to bhaav neeche ja chuka tha — der ho gayi ya abhi Entry ke paas? */
export function derTxt(a){ return !num(a) ? '' : a >= 1 ? 'Target छू चुका है। अब मत लीजिए।' : a > 1 / 3 ? 'भाव Entry से काफ़ी आगे निकल चुका है। पीछे मत भागिए।' : a >= -0.1 ? 'भाव अभी Entry के पास है।' : 'भाव Entry से उल्टी तरफ़ है।' }
export const bandHai = (sym, now) => sym.src !== 'Coinbase' && num(sym.till) && now - sym.till > 3 * 36e5;

export function faisla(k, sym, now, live){
  if(k.open){ const o = k.open, q = khula(k, sym, live); return {c: o.dir > 0 ? 'buy' : 'sell', big: o.dir > 0 ? '▲ BUY' : '▼ SELL', r: 'चालू', sub: derTxt(q.aage), q} }
  const a = k.ab; if(!a || !num(a.bid)) return {c: 'wait', big: 'भाव नहीं', r: '', sub: sym.err || 'अगले हिसाब में आएगा।'};
  if(bandHai(sym, now)){ const l = k.grp === 'badi' && a.dir && num(a.hi) ? ` खुलने पर ${px(a.dir > 0 ? a.hi : a.lo, sym.dp)} ${a.dir > 0 ? 'के ऊपर टूटे तो BUY' : 'के नीचे टूटे तो SELL'}।` : ''; return {c: 'wait', big: 'रुको', r: 'बाज़ार बंद', sub: 'आख़िरी भाव ' + istTxt(sym.till) + ' का है।' + l} }
  if(k.grp === 'c3') return {c: 'wait', big: 'रुको', r: a.rang ? (a.rang > 0 ? 'हरी candle' : 'लाल candle') : 'पीली candle', sub: a.rang ? 'पिछले signal का TP1 या SL लग चुका। नए signal का इंतज़ार।' : 'कोई trade नहीं।'};
  if(!a.dir || !num(a.hi)) return {c: 'wait', big: 'रुको', r: '', sub: '4 घंटे की दिशा साफ़ नहीं।'};
  const lv = a.dir > 0 ? a.hi : a.lo, b = live && num(live[k.sym]) ? live[k.sym] : a.bid, toota = live && num(live[k.sym]) && now - a.h1 < 2 * 36e5 && (a.dir > 0 ? b >= lv : b <= lv);
  return {c: 'wait', big: 'रुको', r: '4H ' + (a.dir > 0 ? 'ऊपर ▲' : 'नीचे ▼'), lv, toota, sub: toota ? `⚡ ${px(lv, sym.dp)} अभी टूटा। ${a.dir > 0 ? 'BUY' : 'SELL'} बन सकता है, पक्का हिसाब अगली बार।` : `${px(lv, sym.dp)} ${a.dir > 0 ? 'के ऊपर टूटे तो BUY' : 'के नीचे टूटे तो SELL'}। अभी ${px(Math.abs(lv - b), sym.dp)} दूर।`} }

const KYON = {TP: 'Target लगा', SL: 'SL लगा', EXIT: 'दिशा पलटी, EXIT', PEELI: 'पीली हुई, बंद'};
function btns(id, L){ const v = L && L[id] ? L[id].v : null; return `<div class="bcb" data-id="${esc(id)}"><button type="button" data-l="1" class="${v === 1 ? 'on y' : ''}" aria-pressed="${v === 1}">✓ मैंने लिया</button><button type="button" data-l="0" class="${v === 0 ? 'on n' : ''}" aria-pressed="${v === 0}">✕ नहीं लिया</button></div>` }
function sigRow(k, t, S, L, open){
  const q = open ? khula(k, S, null) : null, p = open ? (q ? q.pnl : null) : t.pnl, why = open ? 'अभी चालू' : (k.grp === 'c3' && t.why === 'TP' ? 'TP1 लगा' : KYON[t.why] || t.why) + ', ' + istTxt(t.t1, istTxt(t.t0).split(',')[0] !== istTxt(t.t1).split(',')[0]);
  return `<div class="bcs"><div class="bcs1"><b class="${t.dir > 0 ? 'pos' : 'neg'}">${t.dir > 0 ? 'BUY' : 'SELL'} ${px(t.e, S.dp)}</b><b class="${cls(p)}">${sgn(p)}</b></div><small>${esc(istTxt(t.t0))} · ${esc(why)}</small>${btns(sigId(k, t), L)}</div>` }
export function khataHtml(k, d, now, live, L, sab){
  const S = d.symbols[k.sym], f = faisla(k, S, now, live), o = k.open, T = k.trades.slice().reverse(), dikh = sab ? T : T.slice(0, 5);
  const lv = o ? `<div class="bclv"><span>Entry<b>${px(o.e, S.dp)}</b></span><span>${k.grp === 'c3' ? 'TP1' : 'Target'}<b>${px(o.tp, S.dp)}</b></span><span>${o.sl == null ? 'SL' : 'SL'}<b>${o.sl == null ? 'नहीं, EXIT पर बंद' : px(o.sl, S.dp)}</b></span></div><div class="bcpl"><span>अभी ${px(f.q.bid, S.dp)}${f.q.live ? ' (Exness)' : ''}</span><b class="${cls(f.q.pnl)}">${sgn(f.q.pnl)}</b></div>` : '';
  return `<div class="card bcc" data-k="${esc(k.id)}"><div class="edh"><b>${NAAM[k.sym] || esc(k.sym)}</b><span class="edbg${o ? ' on' : ''}">${k.id === 'bb' ? 'सिर्फ़ जाँच' : 'paper'}</span></div>
   <div class="bcd ${f.c}"><div class="bcd1"><b>${f.big}</b><span>${esc(f.r)}</span></div>${lv}<p class="${f.toota ? 'hot' : ''}">${esc(f.sub)}</p></div>
   <div class="note">${NIYAM[k.id] || ''}</div>
   ${o || T.length ? `<div class="bch">Signal</div>${o ? sigRow(k, o, S, L, true) : ''}${dikh.map(t => sigRow(k, t, S, L)).join('')}${T.length > 5 ? `<button type="button" class="chip bcmore" data-more="${esc(k.id)}">${sab ? 'कम दिखाओ' : `सारे ${T.length} दिखाओ`}</button>` : ''}` : `<div class="note bcno">शुरू ${esc(istTxt(d.start))} से। अभी कोई signal नहीं आया।</div>`}</div>` }
/* naya banaam purana, aur jo user ne khud liye */
export function jod(k, L){ const n = k.trades.length, w = k.trades.filter(t => t.pnl > 0).length, m = k.trades.filter(t => L && L[sigId(k, t)] && L[sigId(k, t)].v === 1); return {n, w, net: k.trades.reduce((s, t) => s + t.pnl, 0), mn: m.length, mnet: m.reduce((s, t) => s + t.pnl, 0)} }
export function tulnaHtml(d, L){ const r = BC_SEG.flatMap(s => s.ids.map(id => [s, d.khaate.find(k => k.id === id)])).filter(x => x[1]).map(([s, k]) => { const j = jod(k, L); return `<tr><td>${s.k === 'badi' ? 'बड़ी चाल' : '3 Color'}<small>${NAAM[k.sym]}</small></td><td>${j.n ? `${j.w} / ${j.n}` : '0'}</td><td class="${cls(j.net)}">${j.n ? sgn(j.net) : '—'}</td><td class="${cls(j.mnet)}">${j.mn ? `${sgn(j.mnet)}<small>${j.mn} trade</small>` : '—'}</td></tr>` }).join('');
  return `<div class="card"><b>नया बनाम अभी वाला</b><table class="bct"><thead><tr><th></th><th>जीते / कुल</th><th>सब signal</th><th>मैंने लिए</th></tr></thead><tbody>${r}</tbody></table><div class="note">0.01 lot, spread काटकर। रात का swap नहीं गिना। 20 से कम trade में नतीजा किस्मत से भी बदल सकता है।</div></div>` }
export function pageHtml(d, now, o = {}){
  if(!bcValid(d)) return `<div class="card"><b>⚠ हिसाब नहीं पढ़ा गया</b><div class="note">Internet देखकर ⟳ दबाएँ। बार-बार यही आए तो chat में बताएँ।</div><button class="chip" id="bcRef" type="button">⟳ ताज़ा करो</button></div>`;
  const late = now - d.updated, seg = BC_SEG.find(s => s.k === o.seg) || BC_SEG[0], E = Object.entries(d.symbols).filter(([, s]) => s.err), warn = [late > 36e5 ? `GitHub का आख़िरी हिसाब ${agoHi(late)} का है। छूटा हुआ हिसाब अगली बार अपने आप पूरा होगा।` : '', E.length ? E.map(([k]) => NAAM[k] || k).join(', ') + ': इस बार नया भाव नहीं आया।' : '', d.badla && d.badla.length ? `${d.badla.length} पुराने trade का हिसाब भाव सुधरने से बदला है।` : '', d.configBadla ? 'शुरू होने के बाद नियम बदले गए हैं।' : ''].filter(Boolean);
  return `<div class="card edtop"><div class="edh"><b class="edttl bcttl">बड़ी चाल</b><button class="chip" id="bcRef" type="button">⟳ ताज़ा करो</button></div><div class="note">असली भाव, नकली पैसा। MT5 में कुछ नहीं जाता।<br>हिसाब ${esc(istTxt(d.updated))} का (${agoHi(late)}) · <a href="${BC_RUN}" target="_blank" rel="noopener">GitHub पर अभी चलाओ</a></div>${warn.map(x => `<div class="edwarn">⚠ ${esc(x)}</div>`).join('')}</div>
   <div class="seg edseg" id="bcSeg">${BC_SEG.map(s => `<button type="button" data-g="${s.k}" class="${s === seg ? 'on' : ''}">${s.t}</button>`).join('')}</div>
   ${seg.ids.map(id => d.khaate.find(k => k.id === id)).filter(Boolean).map(k => khataHtml(k, d, now, o.live, o.liya, (o.sab || {})[k.id])).join('')}
   ${tulnaHtml(d, o.liya)}
   <div class="note">यह page 15 मिनट या उससे ज़्यादा देर से बदलता है। तुरंत entry के लिए TradingView का alert देखें; यह रिकॉर्ड और तुलना के लिए है।<br>${o.fb ? '☁ आपके निशान Firebase में भी सेव हैं।' : 'आपके निशान अभी सिर्फ़ इस phone में सेव हैं।'}</div>` }
