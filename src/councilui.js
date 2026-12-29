/* SAMU FX PRIME v1.1.0 — 🏛 AI COUNCIL ka design (user 25 Dec 2026: Design B chuna).
   Beech me Chief AI ka sone wala gola, 10 agent chaaron or (har ek ka apna rang + icon), rekha ka rang = vote, ghera = confidence.
   Neeche BUY / SELL taaqat ki patti, aur har agent ki baat chat jaisi (asli data + source + samay).
   Sirf HTML / SVG string banata (DOM nahi) — tests/council.test.mjs. */
const IC = {
  news: '<path d="M5 6h11v13H7a2 2 0 0 1-2-2z"/><path d="M16 9h3v8a2 2 0 0 1-2 2"/><path d="M8 9h5M8 12h5M8 15h3"/>',
  shield: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  trend: '<path d="M3 17l5-5 4 3 8-8"/><path d="M15 7h5v5"/>',
  candle: '<path d="M8 3v4M8 15v6M16 3v3M16 17v4"/><rect x="6" y="7" width="4" height="8" rx="1"/><rect x="14" y="6" width="4" height="11" rx="1"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  drop: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/><path d="M9 14a3 3 0 0 0 3 3"/>',
  bank: '<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
  bars: '<path d="M5 20V12M10 20V6M15 20v-9M20 20V9"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h7M8 11h5"/>'
};
export const icon = (k, c, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k] || ''}</svg>`;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
export const VCOL = {BUY: '#2fd48a', SELL: '#ff5a63', OK: '#5aa9ff', WARN: '#ffb547', STOP: '#ff5a63', CTX: '#ff6fcf', INFO: '#c9c9d1', '—': '#6b6f74'};
export const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})` };
const istHm = t => { const d = new Date(t + 5.5 * 3600e3); let h = d.getUTCHours(); const m = String(d.getUTCMinutes()).padStart(2, '0'), s = String(d.getUTCSeconds()).padStart(2, '0'), ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return `${h}:${m}:${s} ${ap}` };
export const vpill = (a, cls = '') => `<span class="cvp ${cls}" style="--vc:${VCOL[a.v] || '#6b6f74'}">${esc(a.vt)}</span>`;

/* v1.1.4: har agent ka icon, naam aur badge kahan — ek hi hisaab (test: tests/blink.test.mjs me koi box doosre par nahi).
   Upar ke 3 agent (News, Risk, Record): badge icon ke theek upar, naam badge ke upar. Baaki sab: naam icon ke neeche, badge naam ke neeche.
   Beech me 7px khaali jagah (confidence ka ghera icon se 6px bahar tak). PAD = viewBox upar / neeche ki extra jagah. */
export const CO_PAD = .04;
export function nodeLayout(agents, S = 400){
  const cx = S / 2, cy = S / 2, R = S * .355, nr = S * .052, small = S < 520, F = small ? 1.45 : 1, n = agents.length, gap = 7;
  const fs = S * .024 * (small ? 1.1 : 1), ph = S * .03 * F;
  return agents.map((a, i) => { const t = -Math.PI / 2 + i * 2 * Math.PI / n, x = cx + R * Math.cos(t), y = cy + R * Math.sin(t), up = Math.sin(t) < -0.7;
    const pw = S * .075 * F * (String(a.vt).length > 6 ? 1.35 : 1);
    let py, ly;
    if(up){ py = y - nr - gap - ph; ly = py - 4 }
    else { ly = y + nr + gap + fs * .82; py = ly + 4 }
    const nw = String(a.name).length * fs * .62, c = Math.cos(t);
    /* side wale agent (Trend, Price Action, Regime, Volume): naam + badge thoda bahar ki taraf, taaki beech ke sone ke gole se na chhuen */
    const lx = Math.max(nw / 2 + 2, Math.min(S - nw / 2 - 2, x + (Math.abs(c) > .5 ? Math.sign(c) * S * .028 : 0)));
    return {a, t, x, y, lx, nr, fs, ph, pw, py, ly, up,
      box: {ring: [x - nr - 6, y - nr - 6, x + nr + 6, y + nr + 6], name: [lx - nw / 2, ly - fs * .82, lx + nw / 2, ly + fs * .2], pill: [lx - pw / 2, py, lx + pw / 2, py + ph]}} });
}
/* Chief AI ka gola. fmt = bhaav likhne ka fn, S = size (px, viewBox) */
export function councilSvg(B, fmt, S = 400){
  const cx = S / 2, cy = S / 2, R = S * .355, nr = S * .052, cr = S * .2, small = S < 520, F = small ? 1.45 : 1, n = B.agents.length;
  const go = B.final !== 'WAIT', fc = B.final === 'BUY' ? '#2fd48a' : B.final === 'SELL' ? '#ff5a63' : '#c9c9d1', ok = go && B.q === 'ok';
  const fg = B.final === 'BUY' ? 'cobuy' : B.final === 'SELL' ? 'cosell' : 'cosil';
  let s = `<defs>
   <linearGradient id="cog" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#d4af37"/><stop offset=".6" stop-color="#7a5c18"/><stop offset="1" stop-color="#f0d27c"/></linearGradient>
   <linearGradient id="cos" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#8b8e97"/><stop offset="1" stop-color="#e6e8ed"/></linearGradient>
   <linearGradient id="cobuy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8ffe3"/><stop offset=".5" stop-color="#36d98f"/><stop offset="1" stop-color="#119a5f"/></linearGradient>
   <linearGradient id="cosell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd0d3"/><stop offset=".5" stop-color="#ff5a63"/><stop offset="1" stop-color="#b8222c"/></linearGradient>
   <linearGradient id="cosil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#b8bbc2"/><stop offset="1" stop-color="#7d8089"/></linearGradient>
   <radialGradient id="coc"><stop offset="0" stop-color="${B.final === 'SELL' ? '#2a1416' : '#13231b'}"/><stop offset=".7" stop-color="#0e0f0f"/><stop offset="1" stop-color="#0a0a0c"/></radialGradient>
   <radialGradient id="coglow"><stop offset="0" stop-color="${hexA(fc, .32)}"/><stop offset="1" stop-color="${hexA(fc, 0)}"/></radialGradient>
   <filter id="cobl"><feGaussianBlur stdDeviation="${S * .012}"/></filter></defs>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${cr * 1.9}" fill="url(#coglow)"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="url(#cos)" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="3 7"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${R * .72}" fill="none" stroke="rgba(212,175,55,.18)" stroke-width="1"/>`;
  const P = nodeLayout(B.agents, S);
  P.forEach(({a, t, x, y}) => { const col = VCOL[a.v] || '#6b6f74', x2 = cx + (cr + 6) * Math.cos(t), y2 = cy + (cr + 6) * Math.sin(t), dim = a.v === '—';
    s += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-opacity="${dim ? .2 : .55}" stroke-width="${(1 + (a.conf || 0) / 40).toFixed(2)}"${dim ? ' stroke-dasharray="3 4"' : ''}/>`;
    if(!dim) s += `<circle cx="${((x + x2) / 2).toFixed(1)}" cy="${((y + y2) / 2).toFixed(1)}" r="${(S * .006).toFixed(1)}" fill="${col}"/>` });
  P.forEach(({a, x, y, lx, fs, ph, pw, py, ly}) => { const c = a.c, vc = VCOL[a.v] || '#6b6f74', k = nr * 1.05 / 12, fr = Math.max(0, Math.min(100, a.conf || 0)) / 100;
    s += `<g class="cnode${go && a.v === B.final ? ' cwith' : ''}" data-k="${a.k}">`;   /* v1.1.4 user 27 Dec: faisle wale agent ka icon lagaataar blink (पक्का ho ya कमज़ोर) */
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(nr * 1.6).toFixed(1)}" fill="${hexA(c, .16)}" filter="url(#cobl)"/>`;
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${nr.toFixed(1)}" fill="#121218" stroke="${c}" stroke-width="2.2"/>`;
    if(fr > 0) s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(nr + 5).toFixed(1)}" fill="none" stroke="${vc}" stroke-width="2" stroke-dasharray="${(2 * Math.PI * (nr + 5) * fr).toFixed(1)} 999" transform="rotate(-90 ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    s += `<g transform="translate(${(x - 12 * k).toFixed(1)} ${(y - 12 * k).toFixed(1)}) scale(${k.toFixed(3)})" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[a.ic] || ''}</g>`;
    s += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" fill="${c}" font-size="${fs.toFixed(1)}" font-weight="800">${esc(a.name)}</text>`;
    s += `<rect x="${(lx - pw / 2).toFixed(1)}" y="${py.toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" rx="${(ph / 2).toFixed(1)}" fill="${hexA(vc, .14)}" stroke="${vc}" stroke-width="1"/><text x="${lx.toFixed(1)}" y="${(py + ph * .72).toFixed(1)}" text-anchor="middle" fill="${vc}" font-size="${(S * .019 * F).toFixed(1)}" font-weight="800">${esc(a.vt)}</text></g>` });
  s += `<circle cx="${cx}" cy="${cy}" r="${cr + 4}" fill="none" stroke="url(#cog)" stroke-width="5"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${cr}" fill="url(#coc)"/>`;
  const sc = Math.max(0, Math.min(100, B.score || 0)) / 100;
  s += `<circle cx="${cx}" cy="${cy}" r="${cr - 12}" fill="none" stroke="#24232a" stroke-width="7"/>`;
  if(go) s += `<circle cx="${cx}" cy="${cy}" r="${cr - 12}" fill="none" stroke="url(#cog)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(2 * Math.PI * (cr - 12) * sc).toFixed(1)} 999" transform="rotate(-90 ${cx} ${cy})"/>`;
  s += `<text x="${cx}" y="${(cy - cr * .42).toFixed(1)}" text-anchor="middle" fill="#d4af37" font-size="${(S * .02 * F).toFixed(1)}" font-weight="800" letter-spacing="3">CHIEF AI</text>`;
  s += `<text x="${cx}" y="${(cy + cr * .16).toFixed(1)}" text-anchor="middle" fill="url(#${fg})" font-size="${(S * (go ? .105 : B.big ? .06 : .07)).toFixed(1)}" font-weight="900" class="cofin">${esc(go ? B.final : B.big ? '🔒 ' + B.big : 'रुकें')}</text>`;
  s += `<text x="${cx}" y="${(cy + cr * .42).toFixed(1)}" text-anchor="middle" fill="#f5f2eb" font-size="${(S * .026 * (small ? 1.15 : 1)).toFixed(1)}" font-weight="800">${esc(go ? `${B.type} · ${fmt(B.levels.entry)}` : (B.sub || B.why[0] || ''))}</text>`;
  if(go) s += `<text x="${cx}" y="${(cy + cr * .64).toFixed(1)}" text-anchor="middle" fill="${ok ? '#2fd48a' : '#ffb547'}" font-size="${(S * .021 * F).toFixed(1)}" font-weight="800">${ok ? '✓ पक्का' : '⚠ कमज़ोर'} · Score ${B.score}</text>`;
  const pad = S * CO_PAD;
  return `<svg viewBox="0 ${(-pad).toFixed(1)} ${S} ${(S + 2 * pad).toFixed(1)}" class="cosvg" role="img" aria-label="AI COUNCIL: ${esc(B.final)}">${s}</svg>`;
}
/* BUY / SELL taaqat: 6 vote ka confidence jod */
export function strengthBar(B){
  const v = B.agents.filter(a => a.vote), bw = v.filter(a => a.v === 'BUY').reduce((p, a) => p + (a.conf || 0), 0), sw = v.filter(a => a.v === 'SELL').reduce((p, a) => p + (a.conf || 0), 0);
  const b = bw + sw > 0 ? Math.round(bw / (bw + sw) * 100) : 50;
  return `<div class="cstr"><div class="cstrh"><b class="pos">BUY ताक़त ${b}%</b><small>वोट × confidence</small><b class="neg">${100 - b}% SELL</b></div><div class="cstrb"><i style="width:${b}%"></i><i></i></div></div>`;
}
/* har agent ki baat — chat jaisi */
export function chatHtml(B){
  return B.agents.map(a => { const c = a.c;
    return `<div class="cmsg" data-k="${a.k}" style="--ac:${c}"><div class="cav">${icon(a.ic, c, 18)}</div><div class="cbub">
      <div class="chd"><b>${esc(a.name)}</b><small>${esc(a.hi)}</small>${vpill(a)}</div>
      <div class="ctx">${esc(a.t)}</div>
      <div class="cft"><span class="ckey">${esc(a.key || '—')}</span><span class="csrc"><i></i>${esc(a.src || '')} · ${istHm(a.at || B.at)}</span></div></div></div>` }).join('');
}

/* v1.1.6 (user 27 Dec: "Preview B") — दो तरफ़ का बोर्ड: एक नज़र में फ़ैसला, कितने SELL / BUY / राय नहीं।
   Upar faisla patti (band:false = laptop, jahan Chief box pehle se), phir 5 बनाम 1 patti, SELL ki taraf baayen (laal) · BUY ki taraf daayen (hara),
   har agent ke saath confidence; neeche राय नहीं wale aur 4 रोक-जाँच (News, Risk, Regime, Record — ye vote nahi karte).
   Faisle wale agent ka icon blink (cwith, v1.1.5 jaisa). Sirf HTML string — tests/board.test.mjs. */
export function boardHtml(B, fmt, o = {}){
  const band = o.band !== false, go = B.final === 'BUY' || B.final === 'SELL', ok = go && B.q === 'ok';
  const V = B.agents.filter(a => a.vote), G = B.agents.filter(a => !a.vote);
  const sell = V.filter(a => a.v === 'SELL'), buy = V.filter(a => a.v === 'BUY'), none = V.filter(a => a.v !== 'BUY' && a.v !== 'SELL');
  const side = B.final === 'SELL' ? 'sell' : B.final === 'BUY' ? 'buy' : 'wait';
  const row = a => { const c = Math.max(0, Math.min(100, Math.round(+a.conf || 0)));
    return `<div class="cbr${go && a.v === B.final ? ' cwith' : ''}" data-k="${a.k}"><span class="cbi">${icon(a.ic, '#fff', 19)}</span><span class="cbn"><b>${esc(a.name)}</b><span class="cbbl"><i class="cbbar"><i style="width:${c}%"></i></i><small>${c ? c + '%' : '—'}</small></span></span></div>` };
  const col = (cls, h, L) => `<div class="cbcol ${cls}"><div class="cbh">${h} · ${L.length}</div>${L.length ? L.map(row).join('') : '<div class="cbno">कोई नहीं</div>'}</div>`;
  const segs = [...sell.map(() => 's'), ...none.map(() => 'n'), ...buy.map(() => 'b')].map(k => `<i class="${k}"></i>`).join('');
  const TN = {MARKET: 'अभी के भाव पर', LIMIT: 'LIMIT', STOP: 'STOP'};
  const head = !band ? '' : `<div class="cbv ${side}"><span class="cbbig">${go ? (B.final === 'SELL' ? '▼ ' : '▲ ') + B.final : esc(B.big ? '🔒 ' + B.big : 'रुकें')}</span>
    <span class="cbvr">${go ? `<b>${esc(TN[B.type] || B.type)} · ${esc(fmt(B.levels.entry))}</b><small class="${ok ? 'pos' : 'warn'}">${ok ? '✓ पक्का' : '⚠ कमज़ोर'} · Score ${B.score}</small>` : `<small>${esc(B.sub || B.why[0] || '')}</small>`}</span></div>`;
  const gl = {news: 'News', risk: 'Risk', reg: '', rec: 'Record'};
  return `<div class="cboard">${head}
   <div class="cbtug"><b class="neg">${sell.length}</b><span class="cbseg">${segs}</span><b class="pos">${buy.length}</b></div>
   <div class="cbtugl"><span class="neg">SELL</span><span>${V.length} वोट · ${none.length} बाकी</span><span class="pos">BUY</span></div>
   <div class="cbcols">${col('sell', 'SELL की तरफ़', sell)}${col('buy', 'BUY की तरफ़', buy)}</div>
   <div class="cbnone"><b>राय नहीं · ${none.length}</b><small>${none.length ? esc(none.map(a => a.name).join(', ')) : `सब ${V.length} ने राय दी`}</small></div>
   <div class="cbgl">रोक-जाँच (वोट नहीं करते, सिर्फ़ रोक सकते हैं)</div>
   <div class="cbgates">${G.map(a => { const g = gateTone(a); return `<div class="cbg ${g}" data-k="${a.k}">${icon(a.ic, GTC[g], 18)}<b>${esc((gl[a.k] != null ? gl[a.k] : a.name) + (gl[a.k] ? ' ' : '') + a.vt)}</b></div>` }).join('')}</div></div>`;
}
/* v1.1.7 (user 27 Dec: "सिर्फ जो पहरेदार ठीक बोल रहा है वो हरा हो ... बाकी ग्रे, लाल मत करना"):
   sirf do haalat — ठीक = हरा (News साफ़, Risk ठीक, Record 30+ order me 50%+ जीत), baaki sab pehle jaisa grey. */
export const GTC = {ok: '#2fd48a', off: '#9fc6ff'};
export function gateTone(a){
  if(a.k === 'rec') return a.n >= 30 && a.win / a.n >= 0.5 ? 'ok' : 'off';
  return a.v === 'OK' ? 'ok' : 'off';
}

/* v1.1.8 (user 27 Dec final plan, preview "एकदम परफेक्ट"): ek page par faisla.
   decisionHtml: bada ▼ SELL / ▲ BUY, type · bhaav, पक्का/कमज़ोर · Score, 5 बनाम 1 patti, aur neeche SIRF ek bada "MT5 पर भेजो" (user: मैंने लिया / छोड़ा हटाओ). */
export function decisionHtml(B, fmt, ctl = {}){
  const go = B.final === 'BUY' || B.final === 'SELL', ok = go && B.q === 'ok', side = B.final === 'SELL' ? 'sell' : B.final === 'BUY' ? 'buy' : 'wait';
  const V = B.mode === 'group' && B.groups ? B.groups : B.agents.filter(a => a.vote), sell = V.filter(a => a.v === 'SELL').length, buy = V.filter(a => a.v === 'BUY').length, none = V.length - sell - buy;   /* v1.1.13: phone = 5 ग्रुप */
  const segs = [...Array(sell).fill('s'), ...Array(none).fill('n'), ...Array(buy).fill('b')].map(k => `<i class="${k}"></i>`).join('');
  const TN = {MARKET: 'अभी के भाव पर', LIMIT: 'LIMIT', STOP: 'STOP'};
  return `<div class="dcs ${side}${ok ? ' glow' : ''}"><div class="dcs1"><span class="dcsbig">${go ? (B.final === 'SELL' ? '▼ ' : '▲ ') + B.final : esc(B.big ? '🔒 ' + B.big : 'रुकें')}</span>
    <span class="dcsr">${go ? `<b>${esc(TN[B.type] || B.type)} · ${esc(fmt(B.levels.entry))}</b><small class="${ok ? 'pos' : 'warn'}">${ok ? '✓ पक्का' : '⚠ कमज़ोर'} · Score ${B.score}</small>` : `<small>${esc(B.sub || B.why[0] || '')}</small>`}<small id="brLeft"></small></span></div>
   <div class="cbtug"><b class="neg">${sell}</b><span class="cbseg">${segs}</span><b class="pos">${buy}</b></div>
   <div class="cbtugl"><span class="neg">SELL ${sell}</span><span>राय नहीं ${none}</span><span class="pos">BUY ${buy}</span></div>
   <button class="mt5 on mt5big" id="p5Mt5" type="button"${go ? '' : ' style="display:none"'}>${ctl.mt5 || 'MT5 पर भेजो'}</button>
   <div id="p5Box2"${go ? '' : ' style="display:none"'}>${ctl.box || ''}</div></div>`;
}
/* v1.1.13 groupGridHtml (phone): 5 ग्रुप ke chhote square (ek line me 3), har ek me andar ke sub-agent ▲ ▼ • ; faisle wale chamakte; neeche wahi 4 रोक-जाँच */
export function groupGridHtml(B){
  const go = B.final === 'BUY' || B.final === 'SELL', G = B.agents.filter(a => !a.vote), gl = {news: 'News', risk: 'Risk', reg: '', rec: 'Rec'};
  const ar = v => v > 0 ? '<i class="pos">▲</i>' : v < 0 ? '<i class="neg">▼</i>' : '<i>•</i>';
  const first = {g1: 'pa', g2: 'trend', g4: 'sm'};
  const card = g => { const s = g.v === 'SELL' ? 'sell' : g.v === 'BUY' ? 'buy' : 'none';
    return `<div class="ag grp ${s}${go && g.v === B.final ? ' cwith' : ''}" data-k="${first[g.k] || g.k}"><div class="ag1"><span class="cbi">${icon(g.ic, '#fff', 16)}</span><span class="agv">${esc(g.v)}</span></div><b>${esc(g.name)}</b><small class="agsub">${g.sub.map(x => `${esc(x.n)} ${ar(x.v)}`).join(' · ')}</small></div>` };
  return `<div class="aghd">🏛 AI COUNCIL · 5 ग्रुप · <span>पक्का = 3+ साथ, कोई उल्टा नहीं</span></div><div class="aggrid">${(B.groups || []).map(card).join('')}</div>
   <div class="cbgates">${G.map(a => { const g = gateTone(a); return `<div class="cbg ${g}" data-k="${a.k}">${icon(a.ic, GTC[g], 16)}<b>${esc(((gl[a.k] || '') + ' ' + a.vt).trim() + (a.k === 'rec' && a.n && a.n < 30 ? ` · ${a.n}/30` : ''))}</b></div>` }).join('')}</div>`;
}
/* gridHtml: 6 vote wale chhote square, ek line me 3 (faisle wale chamakte, cwith = blink); neeche 4 रोक-जाँच chhote (ठीक = हरा, baaki grey) */
export function gridHtml(B){
  const go = B.final === 'BUY' || B.final === 'SELL', V = B.agents.filter(a => a.vote), G = B.agents.filter(a => !a.vote);
  const gl = {news: 'News', risk: 'Risk', reg: '', rec: 'Rec'};
  const card = a => { const s = a.v === 'SELL' ? 'sell' : a.v === 'BUY' ? 'buy' : 'none', c = Math.max(0, Math.min(100, Math.round(+a.conf || 0)));
    return `<div class="ag ${s}${go && a.v === B.final ? ' cwith' : ''}" data-k="${a.k}"><div class="ag1"><span class="cbi">${icon(a.ic, '#fff', 16)}</span><span class="agv">${esc(a.vt)}</span></div><b>${esc(a.name)}</b><span class="cbbl"><i class="cbbar"><i style="width:${c}%"></i></i><small>${c ? c + '%' : '—'}</small></span></div>` };
  return `<div class="aghd">🏛 AI COUNCIL · 10 agent · <span>फ़ैसले वाले चमकते हैं</span></div><div class="aggrid">${V.map(card).join('')}</div>
   <div class="cbgates">${G.map(a => { const g = gateTone(a); return `<div class="cbg ${g}" data-k="${a.k}">${icon(a.ic, GTC[g], 16)}<b>${esc(((gl[a.k] || '') + ' ' + a.vt).trim() + (a.k === 'rec' && a.n && a.n < 30 ? ` · ${a.n}/30` : ''))}</b></div>` }).join('')}</div>`;   /* v1.1.10: Rec me 30 se kam order ho to ginti (jaise 7/30) — isiliye grey, user photo Rec 86% */
}
