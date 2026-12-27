/* SAMU FX PRIME v1.1.2 — laptop ka roop "Design A · Command Center" (user 25 Dec 2026: "सेम टू सेम इस तरह से" + preview photo).
   Upar baayen bada chart (TradingView, app.js me), daayen CHIEF AI faisla box; neeche 10 agent ke rangeen square card (5-5 ki 2 row),
   har card me apna chhota chart / gauge (sirf asli data, na ho to "—"); sabse neeche क्यों BUY, Levels, आज का सच.
   Mobile par Design B (gola) waisa hi. Sirf HTML string — tests/desk.test.mjs. */
import {icon, VCOL, hexA, gateTone} from './councilui.js';

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const ROLE = {gate: 'रोक-जाँच', vote: 'दिशा', ctx: 'हालत', info: 'सबूत'};
const istHm = t => { const d = new Date(t + 5.5 * 3600e3); let h = d.getUTCHours(); const m = String(d.getUTCMinutes()).padStart(2, '0'), ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return `${h}:${m} ${ap}` };
const vc = v => VCOL[v] || '#6b6f74';
const pill = (a, sz = 12) => `<span class="dpill" style="--vc:${vc(a.v)};font-size:${sz}px">${esc(a.vt || '—')}</span>`;
const NONE = '<div class="dnone">अभी data नहीं</div>';

/* score ka gol ghera (0–100) */
export function ring(score, size = 150, on = true){
  const r = size * 0.42, c = size / 2, L = 2 * Math.PI * r, k = on ? Math.max(0, Math.min(100, score)) / 100 : 0;
  return `<svg class="dring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><defs><linearGradient id="drg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#d4af37"/><stop offset="1" stop-color="#8a6a1f"/></linearGradient></defs>
    <circle cx="${c}" cy="${c}" r="${r}" stroke="#24232a" stroke-width="${size * .075}" fill="none"/>
    ${k ? `<circle cx="${c}" cy="${c}" r="${r}" stroke="url(#drg)" stroke-width="${size * .075}" fill="none" stroke-linecap="round" stroke-dasharray="${(L * k).toFixed(1)} 9999" transform="rotate(-90 ${c} ${c})"/>` : ''}</svg>`;
}

/* CHIEF AI box. B = council nateeja ya null (ANALYSIS se pehle). ctl = app.js ke button / status (ids wahi: p5Mt5, p5Box2, brLeft, brAuto). */
export function chiefHtml(B, f, ctl = {}){
  const go = B && B.final !== 'WAIT', ok = go && B.q === 'ok', side = !B ? 'none' : B.final === 'BUY' ? 'buy' : B.final === 'SELL' ? 'sell' : 'wait';
  const TN = {MARKET: 'भाव', LIMIT: 'LIMIT भाव', STOP: 'STOP भाव'};
  const voters = B ? B.agents.filter(a => a.vote) : [];
  const big = !B ? '—' : go ? B.final : B.big ? '🔒 ' + B.big : 'रुकें';
  const line = !B ? 'ऊपर pair चुनें और 🔍 ANALYSIS दबाएँ' : go ? `${B.type} · ${TN[B.type]} ${f(B.levels.entry)}` : (B.sub || B.why[0] || '');
  const g = k => B && B.agents.find(a => a.k === k);
  const gc = a => gateTone(a) === 'ok' ? '#2fd48a' : '#6b6f74';   /* v1.1.7: ठीक = हरा, बाकी grey */
  const gates = B ? [[gc(g('news')), 'News ' + g('news').vt], [gc(g('risk')), 'Risk ' + g('risk').vt], ['#6b6f74', (g('reg').vt === '—' ? 'बाज़ार ?' : g('reg').vt + ' बाज़ार')]] : [];
  const team = B ? `टीम वोट · ${B.votes.buy} BUY · ${B.votes.sell} SELL · ${6 - B.votes.buy - B.votes.sell} राय नहीं` : 'टीम वोट';
  const wc = a => go && a.v === B.final ? ' dwith' : '';   /* v1.1.4: faisle wale agent blink */
  const icons = (B ? voters : []).map(a => `<div class="dvt"><div class="dav${wc(a)}" style="--ac:${a.c}">${icon(a.ic, a.c, 18)}</div>${pill(a, 10.5)}</div>`).join('') || '<div class="dnone">6 agent ANALYSIS के बाद</div>';
  return `<div class="dchief ${side}${ok ? ' glow' : ''}">
   <div class="dch1"><span class="dcap">CHIEF AI · <b>अंतिम फ़ैसला</b></span>${go ? `<span class="dpill" style="--vc:${ok ? '#2fd48a' : '#ffb547'};font-size:14px">${ok ? '✓ पक्का' : '⚠ कमज़ोर'}</span>` : B ? '<span class="dpill" style="--vc:#c9c9d1;font-size:14px">रुकें</span>' : ''}</div>
   <div class="dch2"><div class="dchl"><div class="dbig">${esc(big)}</div><div class="dline">${esc(line)}</div>
     <div class="dsub">${go ? `${esc(B.ty || '')} · SL / TP नहीं: MT5 के बाद PERSONAL FX` : B && B.why.length > 1 ? esc(B.why.slice(1).join(' · ')) : 'Lot / exit: PERSONAL FX'}</div><small id="brLeft"></small></div>
     <div class="dscore">${ring(B ? B.score : 0, 150, go)}<div><b>${go ? B.score : '—'}</b><small>AI SCORE</small></div></div></div>
   <div class="dch3"><div><div class="dteam">${esc(team)}</div><div class="dvts">${icons}</div></div>
     <div class="dgates">${gates.map(x => `<div><i style="background:${x[0]}"></i>${esc(x[1])}</div>`).join('')}</div></div>
   ${go && !ok ? `<div class="dweak">⚠ ${esc((B.weak || []).join(' · '))}</div>` : ''}
   <div class="dbtns"${go ? '' : ' style="display:none"'}><button class="mt5 on dmt5" id="p5Mt5" type="button">${ctl.mt5 || 'MT5 पर भेजो'}</button><button class="dsil" id="dTook" type="button">मैंने लिया</button><button class="dsil dskip" id="dSkip" type="button">छोड़ा</button></div>
   <div id="p5Box2"${go ? '' : ' style="display:none"'}>${ctl.box || ''}</div>
   <div class="brtone"><button class="atm-tone" type="button" data-tone="1"></button><button class="atm-sty" type="button" data-tsty="1"></button><small>tone सिर्फ़ ✅ पक्के order पर · 🤖 AUTO चालू हो तब</small></div>
   <div class="p5auto" id="brAuto"></div></div>`;
}

/* har agent ka chhota chart — sirf council ke asli fields se */
export function mini(a, f, B){
  const c = a.c;
  switch(a.k){
    case 'news': {
      const st = a.v === 'STOP' ? ['रुको', '#ff5a63'] : a.v === 'WARN' ? ['calendar नहीं', '#ffb547'] : a.v === 'OK' ? ['साफ़', '#2fd48a'] : ['—', '#6b6f74'];
      return `<div class="drows"><div><span><i style="background:${st[1]}"></i>हालत</span><b style="color:${st[1]}">${st[0]}</b></div>
        ${a.ev ? `<div><span><i style="background:#ffbe46"></i>${esc(a.ev.title)}</span><b>${istHm(a.ev.t)}</b></div><div><span>बाक़ी समय</span><b>${esc(a.key)}</b></div>` : `<div><span>अगली बड़ी news</span><b>${a.v === 'OK' ? 'कोई नहीं' : '—'}</b></div>`}</div>`;
    }
    case 'risk': {
      if(a.spv == null) return `<div class="drows"><div><span>Spread</span><b>पता नहीं</b></div><div><span>बड़ी candle</span><b>${a.big != null ? a.big + '×' : '—'}</b></div></div>`;
      const k = Math.min(1, a.spv / (a.spMax || 1));
      return `<div class="dsm">Spread ${f(a.spv)} / सीमा ${f(a.spMax)}</div><div class="dbar"><i style="width:${(k * 100).toFixed(0)}%;background:${k > 1 - 1e-9 ? '#ff5a63' : k > .7 ? '#ffb547' : '#2fd48a'}"></i></div>
        <div class="dsm" style="margin-top:6px">चाल: ${a.big != null ? 'आख़िरी candle ' + a.big + '× औसत' : '—'}${a.hot ? ' · बहुत तेज़' : ''}</div>`;
    }
    case 'trend': {
      const tf = (a.tf || []).map(t => `<span style="--tc:${t[1] > 0 ? '#2fd48a' : t[1] < 0 ? '#ff5a63' : '#6b6f74'}">${t[0]} ${t[1] > 0 ? '▲' : t[1] < 0 ? '▼' : '•'}</span>`).join('');
      return `<div class="dtf">${tf}</div>${spark(a.sp, c)}`;
    }
    case 'pa': {
      const parts = (a.parts || []).map(p => `<span style="--tc:${p[1] > 0.05 ? '#2fd48a' : p[1] < -0.05 ? '#ff5a63' : '#6b6f74'}">${esc(p[0])}</span>`).join('');
      return (a.cs && a.cs.length ? candles(a.cs) : '') + (parts ? `<div class="dtf dparts">${parts}</div>` : a.cs && a.cs.length ? '' : NONE);
    }
    case 'mom': return a.rsi == null ? NONE : gauge(a.rsi, c);
    case 'of': {
      if(a.buy == null) return NONE;
      return `<div class="dsplit"><i style="width:${a.buy}%"></i><b>ख़रीद ${a.buy}%</b><b>बिक्री ${Math.round(100 - a.buy)}%</b></div><div class="dsm" style="margin-top:6px">${a.real ? '✓ असली (Binance)' : 'अंदाज़ा (1-min)'}</div>`;
    }
    case 'sm': {
      const L = a.lv; if(!L) return NONE;
      return `<div class="drows"><div><span><i style="background:#ff8a5c"></i>आज high (R)</span><b>${f(L.R)}</b></div><div><span><i style="background:#f5f2eb"></i>भाव</span><b>${f(L.px)}</b></div><div><span><i style="background:#2fd48a"></i>आज low (S)</span><b>${f(L.S)}</b></div></div>`;
    }
    case 'vol': {
      const V = a.vb; if(!V || !V.v || !V.v.length) return NONE;
      const W = 260, H = 48, mx = Math.max(V.avg, ...V.v) || 1, w = W / V.v.length, ay = H - V.avg / mx * (H - 4);
      return `<svg class="dsvg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${V.v.map((x, i) => `<rect x="${(i * w + 1.5).toFixed(1)}" y="${(H - x / mx * (H - 4)).toFixed(1)}" width="${(w - 3).toFixed(1)}" height="${(x / mx * (H - 4)).toFixed(1)}" rx="2" fill="${i >= V.v.length - 5 ? c : hexA(c, .35)}"/>`).join('')}<line x1="0" x2="${W}" y1="${ay.toFixed(1)}" y2="${ay.toFixed(1)}" stroke="#f7e7a1" stroke-dasharray="4 3" stroke-width="1.2"/></svg><div class="dsm">पीली रेखा = 20 मिनट का औसत${a.ratio != null ? ` · अभी ${a.ratio}×` : ''}</div>`;
    }
    case 'reg': {
      const on = a.vt;
      return `<div class="dtf dreg">${['TREND', 'हल्का TREND', 'RANGE'].map(r => `<span class="${on === r ? 'on' : ''}" style="--tc:${c}">${r}</span>`).join('')}</div><div class="dsm" style="margin-top:6px">ADX ${a.adx != null ? a.adx : '—'} (5m, 14) · 25+ = trend, 20 से कम = range</div>`;
    }
    case 'rec': {
      const n = a.n || 0, w = a.win || 0; if(!n) return `<div class="dsm">भरोसे के लिए 30 बंद order चाहिए</div><div class="dbar"><i style="width:0"></i></div><div class="dsm" style="margin-top:6px">0 / 30</div>`;
      const show = Math.min(n, 40), ww = Math.round(w / n * show);
      return `<div class="ddots">${Array.from({length: show}, (_, i) => `<i style="background:${i < ww ? '#2fd48a' : '#ff5a63'}"></i>`).join('')}</div><div class="dsm">${n} बंद · ${w} जीते${n > 40 ? ' (40 दिखाए, अनुपात वही)' : ''}</div>`;
    }
  }
  return '';
}
function spark(pts, c){
  if(!pts || pts.length < 3) return NONE;
  const W = 260, H = 40, mn = Math.min(...pts), mx = Math.max(...pts), P = pts.map((v, i) => [i * W / (pts.length - 1), H - 3 - (v - mn) / ((mx - mn) || 1) * (H - 6)]);
  const d = P.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  return `<svg class="dsvg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${d} L${W} ${H} L0 ${H}Z" fill="${hexA(c, .12)}"/><path d="${d}" stroke="${c}" stroke-width="2" fill="none"/></svg>`;
}
function candles(cs){
  const W = 260, H = 46, lo = Math.min(...cs.map(k => k[2])), hi = Math.max(...cs.map(k => k[1])), y = v => H - 3 - (v - lo) / ((hi - lo) || 1) * (H - 6), w = W / cs.length;
  return `<svg class="dsvg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${cs.map((k, i) => { const x = i * w + w / 2, g = k[3] >= k[0], col = g ? '#2fd48a' : '#ff5a63';
    return `<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${y(k[1]).toFixed(1)}" y2="${y(k[2]).toFixed(1)}" stroke="${col}" stroke-width="1.5"/><rect x="${(x - w * .28).toFixed(1)}" y="${Math.min(y(k[0]), y(k[3])).toFixed(1)}" width="${(w * .56).toFixed(1)}" height="${Math.max(1.5, Math.abs(y(k[0]) - y(k[3]))).toFixed(1)}" rx="1.5" fill="${col}"/>` }).join('')}</svg>`;
}
function gauge(v, c){
  const W = 150, cx = 75, cy = 70, R = 58, P = t => [cx + R * Math.cos(Math.PI * (1 - t)), cy - R * Math.sin(Math.PI * (1 - t))];
  const arc = (a, b, col) => { const [x0, y0] = P(a), [x1, y1] = P(b); return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" stroke="${col}" stroke-width="9" fill="none"/>` };
  const t = Math.max(0, Math.min(100, v)) / 100, [nx, ny] = P(t);
  return `<div class="dgauge"><svg width="150" height="78" viewBox="0 0 150 78">${arc(0, .3, '#ff5a63')}${arc(.3, .5, '#ffb547')}${arc(.5, .7, '#2fd48a')}${arc(.7, 1, '#ff5a63')}<line x1="${cx}" y1="${cy}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="#f5f2eb" stroke-width="2.5" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="4" fill="#f5f2eb"/></svg><div><b style="color:${c}">${v}</b><small>RSI 14 · 5m<br>BUY 50–70 · SELL 30–50</small></div></div>`;
}

/* 10 agent card (5-5 ki 2 row) */
export function cardsHtml(B, f){
  const go = B.final === 'BUY' || B.final === 'SELL', wc = a => go && a.v === B.final ? ' dwith' : '';
  return `<div class="dsec">10 AI AGENTS · <span>हर एक की अपनी जाँच</span></div><div class="dagents">${B.agents.map(a => `<div class="dag" data-k="${a.k}" style="--ac:${a.c}">
    <div class="dahd"><div class="dav big${wc(a)}" style="--ac:${a.c}">${icon(a.ic, a.c, 22)}</div><div class="danm"><small>AGENT ${a.no} · ${ROLE[a.role] || ''}</small><b>${esc(a.name)}</b><span>${esc(a.hi)}</span></div>${pill(a, 12.5)}</div>
    <div class="dmini">${mini(a, f, B)}</div>
    <div class="dtx">${esc(a.t)}</div>
    <div class="dconf"><div><i style="width:${Math.max(0, Math.min(100, +a.conf || 0))}%"></i></div><b>${+a.conf ? Math.round(a.conf) + '%' : '—'}</b></div>
    <div class="dsrc"><i></i>${esc(a.src || '')} · ${istHm(a.at || B.at)}</div></div>`).join('')}</div>`;
}

/* neeche 3 box: क्यों, Levels, आज का सच. day = {n, win, lock, rest} isi phone ke aaj ke 🏛 record se */
export function footHtml(B, f, day){
  const go = B.final !== 'WAIT', sm = B.agents.find(a => a.k === 'sm'), L = sm && sm.lv;
  const why = go ? `<b class="dfh">क्यों ${B.final}</b>${B.reasons.map(r => `<div class="dwy"><span>◆</span>${esc(r)}</div>`).join('')}${B.wrong ? `<div class="dwr"><b>कब गलत:</b> ${esc(B.wrong)}</div>` : ''}`
    : `<b class="dfh">क्यों रुकें</b>${B.why.map(r => `<div class="dwy"><span>◆</span>${esc(r)}</div>`).join('')}`;
  const lv = [['Resistance (पिछला घंटा)', L ? f(L.hH) : '—', '#ff8a5c'], ['Support (पिछला घंटा)', L ? f(L.hL) : '—', '#2fd48a'], ['आज High', L ? f(L.R) : '—', '#d6d8de'], ['आज Low', L ? f(L.S) : '—', '#d6d8de']];
  const d = day || {n: 0, win: 0, lock: 0, rest: 0};
  return `<div class="dfoot"><div class="dbox gold">${why}</div>
   <div class="dbox"><b class="dfh sil">LEVELS</b><div class="dlv">${lv.map(l => `<div><small>${l[0]}</small><b style="color:${l[2]}">${l[1]}</b></div>`).join('')}</div></div>
   <div class="dbox"><b class="dfh sil">आज का सच</b><div class="dday">${[[d.n, 'फ़ैसले', 'goldtxt'], [d.win, 'सही', 'buytxt'], [d.lock, 'गलत (−$2)', 'selltxt'], [d.rest, 'बाक़ी', 'silvtxt']].map(s => `<div><b class="${s[2]}">${s[0]}</b><small>${s[1]}</small></div>`).join('')}</div>
     <div class="dsm" style="text-align:center;margin-top:8px">आज (IST) इस browser के 🏛 order · बाज़ार बंद वाली जाँच नहीं गिनी</div></div></div>`;
}
