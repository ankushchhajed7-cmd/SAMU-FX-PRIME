/* SAMU FX PRIME v1.1.12 — 📈 EMA Demo (user 29 Dec 2026: "VPS पे लगाने से अच्छा है आप ऐप में ऐसा कुछ सिस्टम बनाओ कि वहाँ पे आप लाइव डेमो चेक करो
   EMA का किस तरह से चल रहा है ... $100 का अकाउंट"). Hisaab Lab repo (samu-backtest-lab, live/ema-demo/) me GitHub Actions karta hai, nateeja branch
   ema-demo-data/state.json me. Yahan sirf padhna aur dikhana — koi order, koi token, koi trade logic nahi. Saare fn pure (test ho sakein). */

const OWN = 'ankushchhajed7-cmd', REPO = 'samu-backtest-lab';
export const ED_URL = `https://raw.githubusercontent.com/${OWN}/${REPO}/ema-demo-data/state.json`;
export const ED_RUN = `https://github.com/${OWN}/${REPO}/actions/workflows/ema-demo.yml`;
export const ED_NAME = {USOIL: 'US OIL', XAUUSD: 'GOLD', BTCUSD: 'BTC'};
export const ED_GROUPS = [
  {k: 'roz', t: 'रोज़ वाला', s: '30 मिनट · DEMA 5/13/50', r: 'DEMA 5 ने 13 को काटा, भाव DEMA 50 की उसी तरफ़, और 4 घंटे की दिशा भी वही। SL 2 ATR, फिर SL भाव के पीछे-पीछे।'},
  {k: 'h4', t: '4 घंटे वाला', s: 'EMA 9/21/50', r: 'EMA 9/21 cross, EMA 50 की तरफ़। SL 1.5 ATR, TP 3 ATR। Gold में तीनों EMA एक क्रम में और दिन की दिशा साथ। BTC में SL 2 ATR, उल्टे cross पर बंद।'}];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const num = v => typeof v === 'number' && Number.isFinite(v);
export const usd = v => num(v) ? '$' + v.toFixed(2) : '—';
export const sgn = v => num(v) ? (v >= 0 ? '+' : '−') + '$' + Math.abs(v).toFixed(2) : '—';
const cls = v => v > 0 ? 'pos' : v < 0 ? 'neg' : '';
export const istTxt = (t, day = true) => num(t) ? new Date(t).toLocaleString('en-IN', Object.assign({hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata'}, day ? {day: 'numeric', month: 'short'} : {})) : '—';
export function agoHi(ms){ const m = Math.max(0, Math.round(ms / 60e3)); return m < 1 ? 'अभी' : m < 60 ? m + ' मिनट पहले' : m < 2880 ? Math.floor(m / 60) + ' घंटे ' + (m % 60 ? (m % 60) + ' मिनट ' : '') + 'पहले' : Math.floor(m / 1440) + ' दिन पहले' }

/* galat / adhoori file par saaf wajah, crash nahi */
export function edValid(d){ return !!(d && d.v === 1 && num(d.start) && num(d.updated) && Array.isArray(d.accounts) && d.accounts.length && d.symbols && d.accounts.every(a => a && a.id && num(a.equity) && Array.isArray(a.trades))) }

/* khule trade ka nafa: Exness live bid ho to usse, warna GitHub wala */
export function openNow(a, sym, live){
  if(!a.open) return null;
  const b = live && live[a.sym]; if(!num(b) || !sym || !num(sym.uv)) return {bid: a.open.now, pnl: a.open.pnl, live: false};
  const o = a.open; return {bid: b, pnl: (o.dir === 1 ? b - o.e : o.e - b - sym.spread) * sym.uv, live: true};
}
export function dayNo(d, now){ return now < d.start ? 0 : Math.floor((now - d.start) / 864e5) + 1 }

/* balance ki line: shuru + har band trade ke baad */
export function sparkSvg(a, w = 300, h = 54){
  const v = [a.bal0, ...a.trades.map(t => t.bal), ...(a.open ? [a.equity] : [])], lo = Math.min(...v, a.bal0), hi = Math.max(...v, a.bal0), sp = hi - lo || 1, y = x => (h - 6 - (x - lo) / sp * (h - 12)).toFixed(1), x = i => (v.length > 1 ? i / (v.length - 1) * (w - 8) + 4 : 4).toFixed(1);
  const up = v[v.length - 1] >= a.bal0;
  return `<svg class="edsp" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="balance की line"><line x1="0" x2="${w}" y1="${y(a.bal0)}" y2="${y(a.bal0)}" class="edz"/>${v.length > 1 ? `<polyline points="${v.map((q, i) => x(i) + ',' + y(q)).join(' ')}" class="${up ? 'edup' : 'eddn'}"/>` : ''}</svg>`;
}
const WHY = {SL: 'SL लगा', TP: 'TP लगा', TRAIL: 'चलता SL लगा', CROSS: 'उल्टा cross', KHATAM: 'खाता ख़त्म', END: 'बंद'};
export function acctHtml(a, d, now, live){
  const S = d.symbols[a.sym] || {}, dp = num(S.dp) ? S.dp : 2, o = openNow(a, S, live), eq = a.dead ? 0 : o ? a.bal + o.pnl : a.equity, ch = eq - a.bal0, wp = a.n ? Math.round(a.win / a.n * 100) : null, wait = now < d.start;
  const st = a.dead ? '<span class="edbg bad">ख़त्म</span>' : wait ? '<span class="edbg">शुरू होना बाकी</span>' : a.open ? '<span class="edbg on">● trade खुला</span>' : '<span class="edbg">signal का इंतज़ार</span>';
  const op = a.open && o ? `<div class="edop ${a.open.dir === 1 ? 'b' : 's'}"><b>${a.open.dir === 1 ? 'BUY' : 'SELL'} ${a.open.e.toFixed(dp)}</b><span class="${cls(o.pnl)}">${sgn(o.pnl)}</span><small>अभी ${o.bid.toFixed(dp)}${o.live ? ' (Exness live)' : ''} · SL ${a.open.sl.toFixed(dp)}${a.open.tp ? ' · TP ' + a.open.tp.toFixed(dp) : ''} · ${esc(istTxt(a.open.t0))} से</small></div>` : '';
  const f = a.poora || {}, full = a.dead ? `<div class="note">खाता ${esc(istTxt(a.dead))} पर ख़त्म हुआ। पैसे की रोक न होती तो यही नियम अब तक: <b class="${cls(f.net + (f.float || 0))}">${sgn(f.net + (f.float || 0))}</b> (${f.n} trade बंद${f.float ? ', 1 खुला' : ''})।</div>` : '';
  const T = a.trades.slice(-30).reverse(), list = T.length ? `<details class="edtr"><summary>सारे trade (${a.n})</summary>${T.map(t => `<div class="edt"><span class="${t.dir === 1 ? 'pos' : 'neg'}">${t.dir === 1 ? 'BUY' : 'SELL'}</span><span>${t.e.toFixed(dp)} → ${t.x.toFixed(dp)}<small>${esc(istTxt(t.t0))} → ${esc(istTxt(t.t1))} · ${WHY[t.why] || esc(t.why)}</small></span><b class="${cls(t.pnl)}">${sgn(t.pnl)}</b></div>`).join('')}</details>` : '';
  return `<div class="card edac" data-ed="${esc(a.id)}"><div class="edh"><b>${esc(ED_NAME[a.sym] || a.sym)}</b>${st}</div>
   <div class="edeq"><b>${usd(eq)}</b><span class="${cls(ch)}">${sgn(ch)}</span></div>${sparkSvg(a)}
   <div class="edk"><span><b>${a.n}</b>trade</span><span><b>${wp == null ? '—' : wp + '%'}</b>जीत</span><span><b>${usd(a.dd)}</b>सबसे बड़ी गिरावट</span></div>${op}${full}${list}</div>`;
}
export function demoHtml(d, now, live, grp = 'roz'){
  if(!edValid(d)) return '<div class="card"><b>⚠ Demo का data नहीं पढ़ा गया</b><div class="note">Internet देखकर ⟳ दबाएँ। बार-बार यही आए तो chat में बताएँ।</div></div>';
  const till = Math.min(...Object.values(d.symbols).map(s => s.till || 0)), late = now - d.updated, day = dayNo(d, now), g = ED_GROUPS.find(x => x.k === grp) || ED_GROUPS[0], L = d.accounts.filter(a => a.group === g.k), errs = Object.entries(d.symbols).filter(([, s]) => s.err);
  const n = d.accounts.reduce((z, a) => z + a.n, 0), w = d.accounts.reduce((z, a) => z + a.win, 0);
  const head = day ? `दिन ${day} · कुल ${n} trade${n ? ` · ${w} जीते` : ''}` : `शुरू होगा: ${istTxt(d.start)}`;
  const warn = [late > 6 * 36e5 ? `GitHub का आख़िरी हिसाब ${agoHi(late)} का है। हिसाब छूटता नहीं, अगली बार पूरा हो जाएगा।` : '', errs.length ? errs.map(([k]) => ED_NAME[k] || k).join(', ') + ': इस बार नया भाव नहीं आया, पुराना दिख रहा है।' : '', d.badla && d.badla.length ? `${d.badla.length} पुराने trade का हिसाब भाव सुधरने से बदला है।` : '', d.configBadla ? 'शुरू होने के बाद नियम बदले गए हैं — पुराने और नए नतीजे न मिलाएँ।' : ''].filter(Boolean);
  return `<div class="card edtop"><div class="edh"><b class="edttl">EMA DEMO</b><button class="chip" id="edRef">⟳ ताज़ा करो</button></div>
   <div class="edday">${esc(head)}</div><div class="note">असली भाव, नकली पैसा। कोई असली order नहीं। VPS नहीं चाहिए।<br>हिसाब ${esc(istTxt(d.updated))} का (${agoHi(late)}) · <a href="${ED_RUN}" target="_blank" rel="noopener">GitHub पर अभी चलाओ</a></div>
   ${warn.map(x => `<div class="edwarn">⚠ ${esc(x)}</div>`).join('')}</div>
   <div class="seg edseg" id="edGrp">${ED_GROUPS.map(x => `<button data-g="${x.k}" class="${x.k === g.k ? 'on' : ''}">${x.t}</button>`).join('')}</div>
   <div class="note"><b>${g.s}</b> · 0.01 lot · एक समय में एक trade<br>${g.r}</div>
   ${L.map(a => acctHtml(a, d, now, live)).join('')}
   <div class="note">1 महीने में इतने trade से पता चलता है कि system ठीक चल रहा है। Setting अच्छी है या नहीं, इसके लिए कम से कम 3 महीने देखें। Slippage और news का बड़ा spread इसमें नहीं है।</div>`;
}
