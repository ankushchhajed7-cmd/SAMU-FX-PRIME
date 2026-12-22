/* SAMU FX PRIME v1.0.27 — 📊 chart नंबर 2: रंग वाला BUY / SELL (user 22 Dec 2026).
   User: "जब तक मार्केट में जो कंडीशन है सेल की तब तक सेल का ही कैंडल दिखती रहे ... बाय का हो तो सिर्फ ग्रीन" +
         "चार्ट नंबर 2 में बाय पॉइंट और सेल पॉइंट ... कहाँ से मुझे बाय का सिग्नल मिला और कहाँ से सेल का" + "एंट्री SLTP का हम बाद में".
   Pure logic (tests/regime.test.mjs). Har BAND candle par 6 "एजेंट" (niyam wali jaanch, LLM nahi) vote dete hain: +1 BUY, −1 SELL, 0 = साफ़ नहीं.
     1) यह candle      : body (close − open) ATR ke 0.15 se badi -> uski disha
     2) दबाव           : pichhli 3 candle (yeh wali bhi) me close kahan band hua high-low ke beech: Σ(2c − h − l) / Σ(h − l), ±0.2
                         (⚡ card ke "1-min दबाव" / order flow andaaze jaisa; purani candles ke liye 1-min data nahi milta, isliye isi TF par)
     3) पिछली 3 candle : is candle se pehle ki 3 band candle hari / laal, nayi ko zyada wazan (⚡ card jaisa, ±0.05)
     4) EMA20          : bhaav EMA20 ke upar / neeche + EMA ki dhalaan (⚡ card jaisa formula, ±0.05)
     5) RSI(14)        : 50 se upar BUY, 50 se neeche SELL (Wilder, band candles)
     6) बड़ा TF trend  : 5m -> 15m, 15m -> 1H, 1H -> 4H. Isi data ko bade TF me jod kar EMA20: bhaav upar + EMA chadh rahi = BUY, ulta = SELL
   Rang ka niyam (hysteresis): 6 me se kam se kam 4 ek taraf, aur ye LAGATAAR 2 band candle par -> rang palta, us candle par BUY ▲ / SELL ▼.
   Warna rang wahi rehta hai (ek-do ulti candle se nahi palta). Shuru me jab tak pehli baar 4/6 × 2 na mile, candle grey.
   Har candle ka rang sirf usi tak ki candles se banta hai — baad me peeche ka rang nahi badalta (repaint nahi). Chal rahi candle gini nahi jaati. */
export const RG_VERSION = '1.2.0';   /* v1.0.28: lastTrades (पिछले 5 trade) · v1.0.29: acctMerge / acctStats ($100 virtual खाता) */
export const RG_NEED = 4, RG_CONFIRM = 2, RG_WARM = 25;
export const HTF = {'5min': 900e3, '15min': 3600e3, '1h': 14400e3};
export const HTF_NAME = {'5min': '15m', '15min': '1H', '1h': '4H'};
export const AGENTS = [
  ['cand', 'यह candle'], ['press', 'दबाव (close कहाँ बंद)'], ['l3', 'पिछली 3 candle'], ['ema', 'EMA20'], ['rsi', 'RSI(14)'], ['htf', 'बड़ा TF trend']
];
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const sg = (v, th) => v > th ? 1 : v < -th ? -1 : 0;

function emaArr(v, n){ const k = 2 / (n + 1); let e = v[0]; return v.map(x => (e = x * k + e * (1 - k))) }
function atrArr(b, n = 14){
  const out = new Array(b.length).fill(0); let s = 0; const tr = [];
  for(let i = 0; i < b.length; i++){
    const t = i ? Math.max(b[i].h - b[i].l, Math.abs(b[i].h - b[i - 1].c), Math.abs(b[i].l - b[i - 1].c)) : b[i].h - b[i].l;
    tr.push(t); s += t; if(tr.length > n) s -= tr[tr.length - n - 1];
    out[i] = s / Math.min(tr.length, n);
  }
  return out;
}
/* Wilder RSI har candle tak (pehle n candle = null) */
function rsiArr(c, n = 14){
  const out = new Array(c.length).fill(null); if(c.length < n + 1) return out;
  let g = 0, l = 0;
  for(let i = 1; i <= n; i++){ const d = c[i] - c[i - 1]; if(d > 0) g += d; else l -= d }
  g /= n; l /= n;
  const val = () => l === 0 ? (g === 0 ? 50 : 100) : 100 - 100 / (1 + g / l);
  out[n] = val();
  for(let i = n + 1; i < c.length; i++){ const d = c[i] - c[i - 1]; g = (g * (n - 1) + Math.max(d, 0)) / n; l = (l * (n - 1) + Math.max(-d, 0)) / n; out[i] = val() }
  return out;
}
/* bada TF: har candle i ke liye — band ho chuke bade-TF groups ka EMA20 + chal rahe group ka close = c_i (bade chart par jaisa dikhta) */
function htfVotes(b, tfMs, hMs, n = 20){
  const k = 2 / (n + 1), out = new Array(b.length).fill(0);
  let gid = null, gClose = 0, done = 0, ema = null, emaPrev = null;
  for(let i = 0; i < b.length; i++){
    const id = Math.floor(b[i].t / hMs);
    if(gid !== null && id !== gid){ emaPrev = ema; ema = ema === null ? gClose : gClose * k + ema * (1 - k); done++ }
    gid = id; gClose = b[i].c;
    if(done < 5 || ema === null || emaPrev === null) continue;
    const e = b[i].c * k + ema * (1 - k), slope = ema - emaPrev;
    out[i] = b[i].c > e && slope > 0 ? 1 : b[i].c < e && slope < 0 ? -1 : 0;
  }
  return out;
}

/* bars = band candles (purani se nayi), tf = '5min' | '15min' | '1h'.
   -> {rows: [{t, votes[6], buy, sell, cand ('BUY'|'SELL'|''), reg ('BUY'|'SELL'|''), sig ('BUY'|'SELL'|'')}], sigs: [{i, t, dir, px}], flips, ...} */
export function regime(bars, tf = '5min', opt = {}){
  const need = opt.need || RG_NEED, conf = opt.confirm || RG_CONFIRM, warm = opt.warm != null ? opt.warm : RG_WARM;
  const b = (bars || []).filter(x => x && isFinite(x.c) && isFinite(x.o) && isFinite(x.h) && isFinite(x.l));
  const N = b.length, C = b.map(x => x.c);
  const E = N ? emaArr(C, 20) : [], A = atrArr(b), R = rsiArr(C), H = htfVotes(b, 0, HTF[tf] || 900e3);
  const rows = [], sigs = [];
  let reg = '', run = '', runN = 0;
  for(let i = 0; i < N; i++){
    const x = b[i], a = A[i] || Math.abs(x.c) * 0.0005 || 1;
    const v = [0, 0, 0, 0, 0, 0];
    v[0] = sg((x.c - x.o) / a, 0.15);
    let bd = 0, rg = 0; for(let j = Math.max(0, i - 2); j <= i; j++){ const r = b[j].h - b[j].l; if(r > 0){ bd += 2 * b[j].c - b[j].h - b[j].l; rg += r } }
    v[1] = rg > 0 ? sg(bd / rg, 0.2) : 0;
    if(i >= 3){ const l3 = [b[i - 3], b[i - 2], b[i - 1]]; v[2] = sg(l3.reduce((p, y, k) => p + Math.sign(y.c - y.o) * (k + 1), 0) / 6, 0.05) }
    if(i >= 3){ const e = E[i], e0 = E[i - 3]; v[3] = sg(cl(((x.c - e) / a) * 0.5 + Math.sign(e - e0) * 0.5, -1, 1), 0.05) }
    v[4] = R[i] == null ? 0 : sg(R[i] - 50, 0);
    v[5] = H[i];
    const buy = v.filter(z => z > 0).length, sell = v.filter(z => z < 0).length;
    const cand = i < warm ? '' : buy >= need && buy > sell ? 'BUY' : sell >= need && sell > buy ? 'SELL' : '';
    if(cand && cand === run) runN++; else { run = cand; runN = cand ? 1 : 0 }
    let sig = '';
    if(cand && runN >= conf && cand !== reg){ reg = cand; sig = cand; sigs.push({i, t: x.t, dir: cand, px: x.c}) }
    rows.push({t: x.t, votes: v, buy, sell, cand, reg, sig});
  }
  /* har signal se agle signal (ya aakhri candle) tak chaal — sirf dekhne ke liye, TP abhi nahi */
  sigs.forEach((s, k) => { const nx = sigs[k + 1], endI = nx ? nx.i : N - 1, endPx = b[endI].c;
    s.move = (s.dir === 'BUY' ? 1 : -1) * (endPx - s.px); s.bars = endI - s.i; s.open = !nx });
  const flips = sigs.length;
  const counted = rows.filter(r => r.reg).length;
  return {rows, sigs, flips, buyN: sigs.filter(s => s.dir === 'BUY').length, sellN: sigs.filter(s => s.dir === 'SELL').length,
    n: N, counted, avg: flips > 1 ? Math.round((sigs[flips - 1].i - sigs[0].i) / (flips - 1) * 10) / 10 : 0,
    now: rows.length ? rows[rows.length - 1].reg : ''};
}

/* ek line: kitni baar rang palta (user ko pata chale bahut zyada to nahi) */
export function flipLine(r, tfLabel = ''){
  if(!r || !r.n) return 'candles नहीं मिलीं';
  if(!r.flips) return `${r.n} candle में अभी कोई BUY / SELL संकेत नहीं (पहली ${RG_WARM} candle गिनती गरम होने में)`;
  return `${r.n} candle${tfLabel ? ' (' + tfLabel + ')' : ''} में ${r.flips} बार रंग बदला · BUY ${r.buyN} · SELL ${r.sellN}` + (r.avg ? ` · औसत हर ${r.avg} candle पर` : '');
}

/* v1.0.28 (user 22 Dec 2026: "पिछले 5 ट्रेड का डिसीजन ... बाय का ट्रेड मिला और उसके बाद सेल का ट्रेड मिला तो कितने डॉलर का प्रॉफिट हुआ या लॉस ...
   साइडवेज मार्केट में बाय सेल इमीडिएट आ जाते हैं तो ... $1 प्रॉफिट में रहा होगा या लॉस में"):
   har signal = ek trade: signal wali candle ke close par entry, agle ULTE signal wali candle ke close par exit. 0.01 lot.
   per = $ prati 1.0 bhaav (USOIL 10 -> $0.10 = $1), sp = spread bhaav me (ek baar per trade). Beech ki candles (entry ke baad se exit tak)
   ke high / low se: sabse zyada plus (best) aur sabse zyada minus (worst); $1 chhua ya nahi. quick = 3 ya kam candle me palta (sideways).
   -> {done: [aakhri n band trade, nayi pehle], open: chalu trade (ya null), tot, totSp, win, loss} */
export const QUICK_BARS = 3;
export function lastTrades(r, closed, {per = 1, sp = 0, n = 5, last = null} = {}){
  const S = (r && r.sigs) || [], B = closed || [];
  const mk = (s, endI, exitPx, open) => {
    const sg = s.dir === 'BUY' ? 1 : -1;
    let best = 0, worst = 0;
    for(let j = s.i + 1; j <= Math.min(endI, B.length - 1); j++){
      const fav = sg > 0 ? B[j].h - s.px : s.px - B[j].l, adv = sg > 0 ? B[j].l - s.px : s.px - B[j].h;
      best = Math.max(best, fav); worst = Math.min(worst, adv);
    }
    if(open && last > 0){ best = Math.max(best, sg * (last - s.px)); worst = Math.min(worst, sg * (last - s.px)) }
    const mv = sg * (exitPx - s.px), usd = mv * per, usdSp = usd - sp * per, bars = endI - s.i;
    return {dir: s.dir, t: s.t, px: s.px, exitT: open ? null : B[endI].t, exitPx, bars, usd, usdSp,
      best: best * per, worst: worst * per, hit1: best * per >= 1, quick: !open && bars <= QUICK_BARS, open};
  };
  const all = [];
  for(let k = 0; k < S.length - 1; k++) all.push(mk(S[k], S[k + 1].i, S[k + 1].px, false));
  const done = all.slice(-n).reverse();
  let open = null;
  if(S.length){ const s = S[S.length - 1], lp = last > 0 ? last : (B.length ? B[B.length - 1].c : s.px); open = mk(s, B.length - 1, lp, true) }
  const tot = done.reduce((p, x) => p + x.usd, 0), totSp = done.reduce((p, x) => p + x.usdSp, 0);
  return {all, done, open, tot, totSp, win: done.filter(x => x.usd > 0).length, loss: done.filter(x => x.usd < 0).length,
    winSp: done.filter(x => x.usdSp > 0).length, quick: done.filter(x => x.quick).length};
}

/* v1.0.29 (user 22 Dec 2026: "$100 का एक वर्चुअल अकाउंट ... सिर्फ 5 ट्रेड मुझे दिखाते रहेंगे, लेकिन वर्चुअल बैलेंस में सारे ट्रेड का ... हिसाब"):
   har pair + TF ka alag khata. acc = {start (ms), from (ms: is samay ke baad shuru hue trade hi), bal0: 100, tr: [{t, dir, px, exitT, exitPx, bars, usd, usdSp}]}.
   Pehli baar: chart par dikh rahe saare band trade (from = 0). Phir har baar sirf naye band trade judte hain — jinki entry aakhri jude trade ke
   exit ke baad / barabar ho (agla trade wahin shuru hota hai), taaki ek trade do baar na jude. Juda trade badalta nahi. Reset = $100 se naya, sirf aage ke trade.
   -> {acc (naya), added} */
export const ACCT_START = 100;
export function acctMerge(acc, all, now = Date.now()){
  const a = acc && Array.isArray(acc.tr) ? {...acc, tr: acc.tr.slice()} : {start: now, from: 0, bal0: ACCT_START, tr: []};
  const lastExit = a.tr.length ? a.tr[a.tr.length - 1].exitT : -Infinity;
  let added = 0;
  (all || []).filter(x => x && !x.open && x.exitT != null).sort((p, q) => p.t - q.t).forEach(x => {
    if(x.t < a.from || x.t < lastExit || a.tr.some(y => y.t === x.t)) return;
    a.tr.push({t: x.t, dir: x.dir, px: x.px, exitT: x.exitT, exitPx: x.exitPx, bars: x.bars, usd: Math.round(x.usd * 100) / 100, usdSp: Math.round(x.usdSp * 100) / 100});
    added++;
  });
  a.tr = a.tr.slice(-2000);
  return {acc: a, added};
}
/* khate ka haal: balance (spread ke bina / baad), jeet-haar, sabse neeche gaya balance */
export function acctStats(acc){
  const tr = (acc && acc.tr) || [], b0 = acc && acc.bal0 > 0 ? acc.bal0 : ACCT_START;
  let bal = b0, balSp = b0, low = b0, peak = b0, dd = 0;
  tr.forEach(x => { bal += x.usd; balSp += x.usdSp; low = Math.min(low, bal); peak = Math.max(peak, bal); dd = Math.max(dd, peak - bal) });
  const r2 = v => Math.round(v * 100) / 100;
  return {bal0: b0, bal: r2(bal), balSp: r2(balSp), pnl: r2(bal - b0), n: tr.length, win: tr.filter(x => x.usd > 0).length, loss: tr.filter(x => x.usd < 0).length,
    low: r2(low), dd: r2(dd), first: tr.length ? tr[0].t : null, last: tr.length ? tr[tr.length - 1].exitT : null};
}

/* v1.0.30 (user 22 Dec 2026: "ऐप बंद भी था और उस टाइम अगर बाय का ट्रेड लगा तो वो ... वहाँ पे प्लेस होना चाहिए ... एग्ज़िट ... टाइम पे ... लाइव के हिसाब से"):
   har pair + TF ki BAND candles phone me jama (sfp_c2h_<pair>|<tf>, aakhri HIST_MAX). App khulte hi feed ki nayi candles jodte hain;
   regime POORI jama history par chalta hai, isliye app band raha ho tab ke signal bhi apne asli samay / bhaav par bante hain (jab tak candles mil jaayen).
   Jama aur nayi candles ke beech khaali samay (feed itna peeche nahi deta) = gap: bharne ki koshish (TwelveData, jahan pair mile), na bhare to saaf likha jaata hai. */
export const HIST_MAX = 1500;   /* 5m = ~5 din, 15m = ~15 din, 1H = ~2 mahine; trade khate me alag pakke jama rehte */
export const barsToStr = b => (b || []).map(x => [Math.round(x.t / 1000), x.o, x.h, x.l, x.c].join(',')).join(';');
export const strToBars = s => typeof s !== 'string' || !s ? [] : s.split(';').map(x => { const v = x.split(',').map(Number); return {t: v[0] * 1000, o: v[1], h: v[2], l: v[3], c: v[4]} }).filter(x => x.t > 0 && x.c > 0);
/* stored + fetched (dono band candles) -> {bars, gap: null | {from, to}} . Jama candle nahi badalti (band candle pakki); nayi sirf jahan jama me nahi. */
export function histMerge(stored, fetched, tfMs, max = HIST_MAX){
  const S = (stored || []).slice().sort((a, b) => a.t - b.t), F = (fetched || []).slice().sort((a, b) => a.t - b.t);
  const have = new Set(S.map(x => x.t)), add = F.filter(x => !have.has(x.t));
  let gap = null;
  if(S.length && F.length){ const lastS = S[S.length - 1].t, firstNew = add.length ? add[0].t : null;
    if(firstNew != null && firstNew > lastS + tfMs) gap = {from: lastS + tfMs, to: firstNew} }
  const bars = [...S, ...add].sort((a, b) => a.t - b.t).slice(-max);
  return {bars, gap};
}
/* trade kisi gap ke beech se guzra? (us trade ka hisaab adhoora ho sakta) */
export const gapHit = (x, gaps) => (gaps || []).some(g => g.to > x.t && g.from < (x.exitT || Infinity));
/* gaps saaf karo: jo ab history me candles se bhar gaye unhe hatao, aakhri 20 */
export function gapsClean(gaps, bars, tfMs){
  const T = new Set((bars || []).map(x => x.t));
  return (gaps || []).filter(g => { for(let t = Math.ceil(g.from / tfMs) * tfMs; t < g.to; t += tfMs) if(T.has(t)) return false; return true })
    .filter((g, i, a) => a.findIndex(h => h.from === g.from && h.to === g.to) === i).slice(-20);
}
