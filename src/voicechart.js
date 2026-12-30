/* SAMU FX PRIME v1.1.22 — 🎙 page ka chart: Exness | TradingView switch + bolkar chart command (user 30 Dec 2026).
   User: "हाँ, दोनों बनाओ" (Exness chart + bolkar indicator / line) + "एक्सनेस का भी बना देना और ट्रेडिंग व्यू का भी रहने देना" + "सिलेक्ट करने का ऑप्शन दे देना".
   Sab pure (tests/voicechart.test.mjs):
   - chartCmd(text): bola hua chart command samjho ("support resistance लगाओ", "trend line हटाओ", "EMA 50 लगाओ", "RSI हटाओ", "सब हटाओ", "15 मिनट", "एक्सनेस चार्ट").
     Chart command kabhi order nahi banta — page pehle yahi dekhta hai.
   - overlays(bars, cfg): EMA, RSI(14), support / resistance (swing high / low ke jhund), trend line (aakhri 2 swing low / high) — sab ganit se,
     haath se kheenchi line jaisi hamesha nahi. */
import {norm} from './voice.js';

export const CH_DEF = {src: 'ex', ema: [9], rsi: true, sr: false, tl: false, tvTf: '5'};
export const EMA_MAX = 3;
const W = '(?=\\s|$)', B = '(?:^|\\s)';
const TFW = [['240', new RegExp(B + '4\\s*(?:hour|hours|घंटा|घंटे|ghante)' + W)], ['60', new RegExp(B + '(?:1\\s*)?(?:hour|घंटा|घंटे|ghanta)' + W + '|' + B + '60\\s*(?:minute|minutes|min|मिनट)' + W)],
  ['30', new RegExp(B + '30\\s*(?:minute|minutes|min|मिनट)' + W)], ['15', new RegExp(B + '15\\s*(?:minute|minutes|min|मिनट)' + W)], ['5', new RegExp(B + '5\\s*(?:minute|minutes|min|मिनट)' + W)], ['1', new RegExp(B + '1\\s*(?:minute|minutes|min|मिनट)' + W)]];
const has = (t, words) => words.some(w => new RegExp(B + w + W).test(t));

/* bola hua text -> chart command(s) ya null. [{act: 'add'|'del'|'src'|'tf', what: 'sr'|'tl'|'ema'|'rsi'|'all', n, src, tf, say}] */
export function chartCmd(raw){
  const t = ' ' + String(raw || '').toLowerCase().replace(/[,.।!?]/g, ' ') + ' ', n = norm(raw), tn = ' ' + n.toLowerCase() + ' ';
  /* order ke shabd ho to ye chart command nahi (order wala raasta) */
  if(/\b(BUY|SELL)\b/.test(n) && /\b(LIMIT|STOP|MARKET|STOPLIMIT)\b/.test(n)) return null;
  const add = /लगाओ|लगा दो|लगाना|लगाइए|लगाएं|जोड़ो|जोड़ दो|दिखाओ|दिखा दो|दिखाइए|चालू/.test(t) || has(t, ['लगा', 'add', 'show', 'on', 'put', 'draw', 'lagao', 'dikhao', 'jodo']);
  const del = /हटाओ|हटा दो|हटाना|हटाइए|निकालो|निकाल दो|मिटाओ|मिटा दो|साफ़ करो|साफ करो/.test(t) || has(t, ['हटा', 'बंद', 'remove', 'hide', 'delete', 'off', 'clear', 'hatao', 'band']);
  const isEx = /एक्सनेस|exness/.test(t), isTv = /ट्रेडिंग\s*व्यू|ट्रेडिंगव्यू|trading\s*view|tradingview/.test(t), hasChart = /चार्ट|chart/.test(t);
  if(isEx || isTv) return [{act: 'src', src: isEx ? 'ex' : 'tv', say: isEx ? 'Exness chart' : 'TradingView chart'}];
  const sr = /सपोर्ट|रेजिस्टेंस|रेसिस्टेंस|रजिस्टेंस|support|resistance|लेवल|level/.test(t) || has(t, ['s r', 's/r', 'sr']);
  const tl = /ट्रेंड\s*लाइन|ट्रेंडलाइन|ट्रेन्ड\s*लाइन|trend\s*line|trendline/.test(t);
  const ema = /ईएमए|ई\s*एम\s*ए|मूविंग|moving\s*average|एवरेज/.test(t) || has(t, ['ema', 'average']);
  const rsi = /आरएसआई|आर\s*एस\s*आई/.test(t) || has(t, ['rsi']);
  const all = /सब कुछ|सारे|सारी|सभी/.test(t) || has(t, ['सब', 'all', 'everything', 'sab']);
  const act = del ? 'del' : 'add', L = [];
  if(del && all && !sr && !tl && !ema && !rsi) return [{act: 'del', what: 'all', say: 'chart से सब हटाया'}];
  if(sr) L.push({act, what: 'sr', say: 'Support / Resistance ' + (del ? 'हटाया' : 'लगाया')});
  if(tl) L.push({act, what: 'tl', say: 'Trend line ' + (del ? 'हटाई' : 'लगाई')});
  if(ema){ const m = (tn.match(/(?:ema|ईएमए|average|एवरेज)\s*(\d{1,3})(?!\d)/) || tn.match(/(?:^|\s)(\d{1,3})\s*(?:ema|ईएमए)/) || [])[1], p = m ? Math.max(2, Math.min(400, +m)) : null; L.push({act, what: 'ema', n: p, say: (p ? 'EMA ' + p : 'EMA') + (del ? ' हटाया' : ' लगाया')}) }
  if(rsi) L.push({act, what: 'rsi', say: 'RSI ' + (del ? 'हटाया' : 'लगाया')});
  if(L.length) return L;
  if(hasChart || /टाइम\s*फ्रेम|time\s*frame|timeframe/.test(t) || tn.trim().split(/\s+/).length <= 3)
    for(const [k, re] of TFW) if(re.test(tn)) return [{act: 'tf', tf: k, say: 'TradingView ' + (k === '60' ? '1 घंटा' : k === '240' ? '4 घंटे' : k + ' मिनट')}];
  return null;
}

/* command -> nayi chart setting (purani nahi badalti). Exness par tf nahi (sirf 5m feed) */
export function applyCmd(cfg, c){
  const o = Object.assign({}, CH_DEF, cfg || {}, {ema: [...((cfg && cfg.ema) || CH_DEF.ema)]});
  if(Array.isArray(c)) return c.reduce((x, y) => applyCmd(x, y), o);
  if(!c) return o;
  if(c.act === 'src') o.src = c.src;
  else if(c.act === 'tf') o.tvTf = c.tf;
  else if(c.what === 'all'){ o.ema = []; o.rsi = false; o.sr = false; o.tl = false }
  else if(c.what === 'sr') o.sr = c.act === 'add';
  else if(c.what === 'tl') o.tl = c.act === 'add';
  else if(c.what === 'rsi') o.rsi = c.act === 'add';
  else if(c.what === 'ema'){
    if(c.act === 'add'){ const p = c.n || 9; if(!o.ema.includes(p)) o.ema.push(p); while(o.ema.length > EMA_MAX) o.ema.shift() }
    else o.ema = c.n ? o.ema.filter(x => x !== c.n) : [];
  }
  return o;
}

/* ---------- ganit ---------- */
export function emaS(bars, n){ const k = 2 / (n + 1); let e = null; return bars.map((b, i) => { e = e === null ? b.c : b.c * k + e * (1 - k); return i >= n - 1 ? e : null }) }
export function rsiS(bars, n = 14){
  const out = bars.map(() => null); if(bars.length <= n) return out;
  let g = 0, l = 0;
  for(let i = 1; i <= n; i++){ const d = bars[i].c - bars[i - 1].c; if(d > 0) g += d; else l -= d }
  g /= n; l /= n; out[n] = l === 0 ? 100 : 100 - 100 / (1 + g / l);
  for(let i = n + 1; i < bars.length; i++){ const d = bars[i].c - bars[i - 1].c; g = (g * (n - 1) + Math.max(d, 0)) / n; l = (l * (n - 1) + Math.max(-d, 0)) / n; out[i] = l === 0 ? 100 : 100 - 100 / (1 + g / l) }
  return out;
}
function atrOf(bars, n = 14){ const L = bars.slice(-n - 1); let s = 0; for(let i = 1; i < L.length; i++) s += Math.max(L[i].h - L[i].l, Math.abs(L[i].h - L[i - 1].c), Math.abs(L[i].l - L[i - 1].c)); return L.length > 1 ? s / (L.length - 1) : 0 }
/* swing high / low: k candle dono taraf se ooncha / neecha */
export function pivots(bars, k = 3){
  const H = [], L = [];
  for(let i = k; i < bars.length - k; i++){
    let hi = true, lo = true;
    for(let j = 1; j <= k; j++){ if(!(bars[i].h >= bars[i - j].h && bars[i].h > bars[i + j].h)) hi = false; if(!(bars[i].l <= bars[i - j].l && bars[i].l < bars[i + j].l)) lo = false }
    if(hi) H.push({i, p: bars[i].h}); if(lo) L.push({i, p: bars[i].l});
  }
  return {H, L};
}
/* support / resistance: pichhli ~150 candle ke swing ke jhund (0.35 ATR ke andar), sabse zyada chhuye gaye — upar 2 R, neeche 2 S */
export function srLevels(bars, px, {look = 150, k = 3, each = 2} = {}){
  const B = bars.slice(-look), off = bars.length - B.length, A = atrOf(bars) || Math.abs(px) * 0.001;
  if(B.length < 20) return [];
  const {H, L} = pivots(B, k), P = H.concat(L).map(x => ({p: x.p, i: x.i + off}));
  const cl = [];
  P.sort((a, b) => a.p - b.p).forEach(x => { const c = cl[cl.length - 1]; if(c && x.p - c.max <= 0.35 * A){ c.n++; c.sum += x.p; c.max = x.p; c.last = Math.max(c.last, x.i) } else cl.push({n: 1, sum: x.p, max: x.p, last: x.i}) });
  const lv = cl.map(c => ({p: c.sum / c.n, n: c.n, last: c.last}));
  const sc = x => x.n * 2 + x.last / bars.length;
  const R = lv.filter(x => x.p > px).sort((a, b) => sc(b) - sc(a)).slice(0, each).map(x => ({p: x.p, k: 'R', n: x.n}));
  const S = lv.filter(x => x.p < px).sort((a, b) => sc(b) - sc(a)).slice(0, each).map(x => ({p: x.p, k: 'S', n: x.n}));
  return R.concat(S);
}
/* trend line: aakhri 2 swing low jo ooncha hote ja rahe (up), aakhri 2 swing high jo neeche aa rahe (dn) */
export function trendLines(bars, {look = 150, k = 3} = {}){
  const B = bars.slice(-look), off = bars.length - B.length; if(B.length < 20) return [];
  const {H, L} = pivots(B, k), out = [];
  const lows = L.slice(-6), highs = H.slice(-6);
  for(let a = lows.length - 2; a >= 0; a--){ const p = lows[a], q = lows[lows.length - 1]; if(q.p > p.p && q.i - p.i >= 5){ out.push({i1: p.i + off, p1: p.p, i2: q.i + off, p2: q.p, k: 'up'}); break } }
  for(let a = highs.length - 2; a >= 0; a--){ const p = highs[a], q = highs[highs.length - 1]; if(q.p < p.p && q.i - p.i >= 5){ out.push({i1: p.i + off, p1: p.p, i2: q.i + off, p2: q.p, k: 'dn'}); break } }
  return out;
}
/* chart setting + bars -> exSvg ka ov */
export function overlays(bars, cfg, px){
  const c = Object.assign({}, CH_DEF, cfg || {}), B = bars || [], last = px > 0 ? px : B.length ? B[B.length - 1].c : 0;
  return {ema: (c.ema || []).map(n => ({n, v: emaS(B, n)})), rsi: c.rsi ? rsiS(B, 14) : null, hl: c.sr ? srLevels(B, last) : [], tl: c.tl ? trendLines(B) : []};
}

/* TradingView widget: sirf indicator (EMA / RSI) aur timeframe — line nahi kheench sakte */
export function tvStudies(cfg){ const c = Object.assign({}, CH_DEF, cfg || {}), s = []; if(c.rsi) s.push('STD;RSI'); if((c.ema || []).length) s.push('STD;EMA'); return s }
export const cfgLine = c => [...(c.ema || []).map(n => 'EMA ' + n), c.rsi ? 'RSI' : '', c.sr ? 'S/R' : '', c.tl ? 'Trend line' : ''].filter(Boolean).join(' · ') || 'कुछ नहीं';

/* ---------- v1.1.24 chhoo-kar order (user 30 Dec: "जहाँ पे मैं टच करूँ वहाँ पे मुझे ऑप्शन पूछे") ---------- */
/* svg ka paimana (data-*) + chhoone ki jagah -> bhaav. rect = svg ka screen par aakaar ({left, top, width, height}); bahar = null */
export function pxAt(m, rect, cx, cy){
  if(!m || !(m.hi > m.lo) || !(m.ph > 0)) return null;
  const sx = rect && rect.width > 0 ? m.w / rect.width : 1, sy = rect && rect.height > 0 ? m.h / rect.height : 1;
  const x = (cx - (rect ? rect.left : 0)) * sx, y = (cy - (rect ? rect.top : 0)) * sy;
  if(x < 0 || x > m.pw || y < m.top || y > m.top + m.ph) return null;
  return m.hi - (y - m.top) / m.ph * (m.hi - m.lo);
}
/* us bhaav par kaun se order bante hain: upar = SELL LIMIT / BUY STOP, neeche = BUY LIMIT / SELL STOP, aur dono MARKET */
export function tapTypes(px, bid, ask){
  const L = [];
  if(px > 0 && ask > 0 && px > ask){ L.push({dir: 'SELL', kind: 'LIMIT'}, {dir: 'BUY', kind: 'STOP'}) }
  else if(px > 0 && bid > 0 && px < bid){ L.push({dir: 'BUY', kind: 'LIMIT'}, {dir: 'SELL', kind: 'STOP'}) }
  L.push({dir: 'BUY', kind: 'MARKET'}, {dir: 'SELL', kind: 'MARKET'});
  return L;
}
/* ± ka kadam: 5m ATR ka ~5%, saaf ank (gold 0.10 / 0.50, BTC 5 / 10, oil 0.01) */
export function tapStep(atr, d){
  const t = Math.pow(10, -d), raw = Math.max(t, (atr || 0) * 0.05);
  const p = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / p, k = n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10;
  return Math.max(t, +(k * p).toFixed(Math.max(0, d)));
}
