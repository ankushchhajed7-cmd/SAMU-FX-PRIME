/* SAMU FX PRIME v1.0.26 — 🎓 रोज़ का अभ्यास (user 22 Dec 2026):
   "एनालिसिस बटन दबाऊंगा, आप मुझे एक चार्ट देंगे, वो चार्ट में मैं बाय या सेल ... बताऊंगा और आप ... 10-15 मिनट के बाद बताएंगे कि ये डिसीजन सही था या गलत"
   + "टारगेट 25 या 50 हिट होते ही राइट का सिग्नल आएगा। अगर अपोज गया $1 तो रॉन्ग का सिग्नल आएगा" + "स्प्रेड वाला कैलकुलेशन तो हम बाद में देखेंगे".
   Pure logic (tests/train.test.mjs). Spread nahi ginte (user). Hisaab 0.01 lot par: USOIL $0.10 bhaav = $1, gold $1 bhaav = $1. */
import {SPECS, pipUsd} from './symbols.js';
import {sixCount} from './pressure.js';

export const TRAIN_MS = 15 * 60e3;        /* 15 मिनट में फ़ैसला */
export const TRAIN_LOSS = 1;              /* उल्टा $1 = गलत */
export const TRAIN_TGTS = [0.25, 0.5];    /* user: $0.25 या $0.50 */
export const TRAIN_GOAL = 20;             /* रोज़ 20 फ़ैसले का लक्ष्य */
const TF1 = 60e3, TF5 = 300e3, EPS = 1e-9;
const r2 = v => Math.round(v * 100) / 100;

/* 0.01 lot par bhaav 1.0 chalne se kitne $ */
export const usdPer = (sym, lot = 0.01) => { const sp = SPECS[sym]; return sp ? pipUsd(sym, lot) / sp.pip : 0 };
/* $ ko bhaav ki doori me (USOIL $0.50 = 0.05) */
export const pxOf = (sym, usd, lot = 0.01) => { const p = usdPer(sym, lot); return p > 0 ? usd / p : 0 };
/* IST din (record ke liye) */
export const dayIST = t => new Date(t).toLocaleDateString('en-CA', {timeZone: 'Asia/Kolkata'});

/* फ़ैसला जाँचो. dir BUY / SELL, entry = फ़ैसले के समय का भाव, t0 = फ़ैसले का समय.
   ticks = [{t, p}] (app khula ho tab har 2-3 sec ka bhaav), bars = 1-min candles [{t, o, h, l, c}].
   Sirf wo 1-min candle ginte hain jo t0 ke baad shuru hui (pehle wali ka high/low faisle se pehle ka ho sakta hai) — us minute ke liye ticks.
   Har candle ka hisaab uske band hone ke samay (ya abhi, agar bann rahi) par; ek hi candle me target aur $1 dono = गलत (app ke record jaisa, saavdhaan).
   -> {res: RIGHT | WRONG | TIMEOUT | OPEN, at, px, usd, mfe, mae, last, n} */
export function judge({dir, entry, t0, tgtUsd, lossUsd = TRAIN_LOSS, per, ticks = [], bars = [], now = Date.now(), maxMs = TRAIN_MS}){
  const sg = dir === 'SELL' ? -1 : 1, end = t0 + maxMs;
  if(!(per > 0) || !(entry > 0)) return {res: 'OPEN', at: 0, px: entry, usd: 0, mfe: 0, mae: 0, last: 0, n: 0};
  const ev = [];
  ticks.forEach(x => { if(x && x.t > t0 && x.t <= end && x.t <= now && x.p > 0) ev.push({e: x.t, h: x.p, l: x.p, c: x.p, tick: true}) });
  bars.forEach(b => { if(b && b.t >= t0 && b.t < end && b.t <= now && b.c > 0) ev.push({e: Math.min(b.t + TF1, now), h: b.h, l: b.l, c: b.c}) });
  ev.sort((a, b) => a.e - b.e || (a.tick ? -1 : 1));
  let mfe = 0, mae = 0, last = entry, lastT = t0;
  for(const x of ev){
    const fav = (sg > 0 ? x.h - entry : entry - x.l) * per, adv = (sg > 0 ? entry - x.l : x.h - entry) * per;
    mfe = Math.max(mfe, fav); mae = Math.max(mae, adv); last = x.c; lastT = x.e;
    const win = fav + EPS >= tgtUsd, lose = adv + EPS >= lossUsd;
    if(lose) return {res: 'WRONG', at: x.e, px: sg > 0 ? entry - lossUsd / per : entry + lossUsd / per, usd: -lossUsd, mfe: r2(mfe), mae: r2(mae), last, n: ev.length, both: win && lose};
    if(win) return {res: 'RIGHT', at: x.e, px: sg > 0 ? entry + tgtUsd / per : entry - tgtUsd / per, usd: tgtUsd, mfe: r2(mfe), mae: r2(mae), last, n: ev.length};
  }
  const usd = r2((last - entry) * sg * per);
  if(now >= end) return {res: 'TIMEOUT', at: end, px: last, usd, mfe: r2(mfe), mae: r2(mae), last, lastT, n: ev.length, nodata: !ev.length};
  return {res: 'OPEN', at: 0, px: last, usd, mfe: r2(mfe), mae: r2(mae), last, lastT, n: ev.length};
}

/* ---------- सीखने के लिए: chart ने फ़ैसले के समय क्या दिखाया ---------- */
/* ek candle ki banawat */
export function candleShape(b){
  if(!b) return {t: 'candle नहीं', side: '–'};
  const rg = b.h - b.l, body = Math.abs(b.c - b.o), up = b.h - Math.max(b.o, b.c), lo = Math.min(b.o, b.c) - b.l, g = b.c > b.o;
  if(!(rg > 0)) return {t: 'सपाट candle (भाव नहीं हिला)', side: '–'};
  if(lo >= 2 * body && lo > up * 1.5 && lo / rg >= 0.5) return {t: 'नीचे लंबी wick (hammer) — नीचे से खरीदार आए', side: 'BUY'};
  if(up >= 2 * body && up > lo * 1.5 && up / rg >= 0.5) return {t: 'ऊपर लंबी wick — ऊपर बेचने वाले आए', side: 'SELL'};
  if(body / rg < 0.25) return {t: 'छोटी body (doji) — दोनों तरफ़ बराबर', side: '–'};
  if(body / rg >= 0.7) return g ? {t: 'बड़ी हरी candle — खरीदार हावी', side: 'BUY'} : {t: 'बड़ी लाल candle — बेचने वाले हावी', side: 'SELL'};
  return g ? {t: 'हरी candle, साधारण', side: 'BUY'} : {t: 'लाल candle, साधारण', side: 'SELL'};
}
/* भाव पिछली 3 बंद 5m candle के high / low से बाहर? */
export function breakOf(c5, live){
  const L = (c5 || []).slice(-3); if(L.length < 3 || !(live > 0)) return {t: 'data कम', side: '–'};
  const hi = Math.max(...L.map(x => x.h)), lo = Math.min(...L.map(x => x.l));
  if(live > hi) return {t: 'पिछली 3 candle का high टूटा — ऊपर की ताक़त', side: 'BUY'};
  if(live < lo) return {t: 'पिछली 3 candle का low टूटा — नीचे की ताक़त', side: 'SELL'};
  return {t: 'पिछली 3 candle के high-low के बीच (range में)', side: '–'};
}
const sd = v => v > 0.05 ? 'BUY' : v < -0.05 ? 'SELL' : '–';
/* p = pressure5() ka nateeja (order flow ke saath), c5 = band 5m candles, dir = user ka faisla.
   -> {pts: [{k, n, t, side}], six: n/6 user ki disha me, app: {dir, conf, even}, late: chaal pehle hi ATR me, el: candle ke andar sec} */
export function teach(p, c5, live, dir){
  const pts = [], last = (c5 || [])[c5.length - 1];
  const sh = candleShape(last); pts.push({k: 'shape', n: 'आख़िरी बंद 5m candle', t: sh.t, side: sh.side});
  (p.parts || []).forEach(x => pts.push({k: x.k, n: x.n, t: x.t, side: sd(x.v)}));
  const br = breakOf(c5, live); pts.push({k: 'brk', n: 'High / low टूटा?', t: br.t, side: br.side});
  if(p.of) pts.push({k: 'of', n: 'Order flow', t: `${p.of.side === 'BUY' ? 'BUY ज़्यादा' : p.of.side === 'SELL' ? 'SELL ज़्यादा' : 'बराबर'} (${p.of.src === 'binance' ? 'Binance असली' : 'अंदाज़ा'})`, side: p.of.side === 'EVEN' ? '–' : p.of.side});
  if(p.rsi) pts.push({k: 'rsi', n: 'RSI (5m)', t: p.rsi.v == null ? 'data कम' : `${p.rsi.v} · ${p.rsi.t}`, side: p.rsi.zone === 'BUY' || p.rsi.zone === 'SELL' ? p.rsi.zone : '–'});
  const six = sixCount(p, dir);
  return {pts, six: six ? six.n : 0, app: {dir: p.dir, conf: p.conf, even: !!p.even}, late: r2((dir === 'SELL' ? -1 : 1) * (p.mvA || 0)), el: Math.round((p.el || 0) / 1000)};
}
/* फ़ैसले के बाद आसान सबक (Hindi). e = record entry {dir, res, snap} */
export function lesson(e){
  const s = e.snap || {}, pts = s.pts || [], dir = e.dir;
  const withMe = pts.filter(x => x.side === dir), against = pts.filter(x => x.side !== '–' && x.side !== dir);
  const L = [];
  const nm = a => a.slice(0, 3).map(x => x.n).join(', ');
  if(e.res === 'RIGHT'){
    if(withMe.length > against.length) L.push(`आपका ${dir} chart के साथ था (${withMe.length} बातें साथ, ${against.length} उल्टी) — यही देखना है।`);
    else L.push(`सही निकला, पर chart ज़्यादातर उल्टा था (${against.length} बातें उल्टी: ${nm(against)}) — इसमें किस्मत भी हो सकती है।`);
  }else if(e.res === 'WRONG'){
    if(against.length >= withMe.length && against.length) L.push(`Chart के ${against.length} हिस्से ${dir} के उल्टे थे: ${nm(against)}। अगली बार इन्हें पहले देखें।`);
    else L.push(`Chart ज़्यादातर ${dir} के साथ था, फिर भी उल्टा गया — ऐसा होता है, इसीलिए $1 की रोक।`);
    if(e.mfe > 0 && e.mfe >= (e.tgt || 0) * 0.6) L.push(`पहले $${e.mfe} आपकी तरफ़ गया था — target के क़रीब पहुँचकर पलटा।`);
  }else if(e.res === 'TIMEOUT'){
    const u = +e.usd || 0;
    if(u <= -0.3) L.push(`15 मिनट में $1 तो नहीं लगा, पर भाव आपके उल्टे चला (−$${Math.abs(u).toFixed(2)})${against.length > withMe.length ? ` — chart के ${against.length} हिस्से उल्टे थे: ${nm(against)}` : ''}।`);
    else if(u >= 0.1) L.push(`भाव आपकी तरफ़ चला (+$${u.toFixed(2)}) पर target तक नहीं पहुँचा — छोटा target या थोड़ा जल्दी entry मदद कर सकती है।`);
    else L.push('15 मिनट में बाज़ार ज़्यादा नहीं चला — धीमे बाज़ार में trade छोड़ना भी सीख है।');
  }
  if(s.late > 2) L.push(`फ़ैसले के समय चाल पहले ही ${s.late} ATR हो चुकी थी — देर से घुसे (पीछे भागना)।`);
  if(s.el != null && s.el < 60 && e.res === 'WRONG') L.push('5m candle अभी नई थी (1 मिनट से कम) — candle को थोड़ा बनने दें।');
  if(s.app && !s.app.even && s.app.dir !== dir) L.push(`App का ⚡ 5m ${s.app.dir} (${s.app.conf}%) कह रहा था, आपने ${dir} चुना।`);
  return L;
}

/* ---------- record ---------- */
/* r = entries (naya pehle). -> aaj, kul, streak, n/6 ke hisaab se */
export function trainStats(r, now = Date.now()){
  const today = dayIST(now), done = r.filter(e => e.res && e.res !== 'OPEN');
  const pct = L => { const w = L.filter(e => e.res === 'RIGHT').length, l = L.filter(e => e.res === 'WRONG').length; return {n: L.length, right: w, wrong: l, to: L.length - w - l, pct: w + l ? Math.round(w / (w + l) * 100) : null} };
  const td = done.filter(e => e.day === today);
  let streak = 0, best = 0, run = 0, cur = true;
  done.forEach(e => { if(e.res === 'TIMEOUT') return; if(e.res === 'RIGHT'){ if(cur) streak++ } else cur = false });
  [...done].reverse().forEach(e => { if(e.res === 'TIMEOUT') return; run = e.res === 'RIGHT' ? run + 1 : 0; best = Math.max(best, run) });
  const bk = [['0–2', 0, 2], ['3–4', 3, 4], ['5–6', 5, 6]].map(([l, a, b]) => ({l, ...pct(done.filter(e => (e.snap ? e.snap.six : -1) >= a && (e.snap ? e.snap.six : -1) <= b))}));
  return {today: pct(td), all: pct(done), live: pct(done.filter(e => e.mode !== 'replay')), replay: pct(done.filter(e => e.mode === 'replay')), streak, best, six: bk, goal: TRAIN_GOAL};
}

/* ---------- ⚡ पुराना chart (तुरंत अभ्यास): 1-min candles se ek pichhla pal chuno ---------- */
/* b1 = 1-min candles (purani se nayi), b5 = 5-min. Pal T = kisi 1-min candle ka band hona; uske baad 15 candle chahiye, pehle 25+ band 5m.
   -> {T, i, b1 (T tak), b5 (T tak, bann rahi 5m candle sirf T tak ke 1-min se), c5, live, after (agli 15 one-min)} ya null */
export function replayAt(b1, b5, i){
  if(!b1[i]) return null;
  const T = b1[i].t + TF1, live = b1[i].c;
  const c5 = b5.filter(b => b.t + TF5 <= T), ct = Math.floor(T / TF5) * TF5;
  const inC = b1.filter(b => b.t >= ct && b.t < T);
  const cur = inC.length ? {t: ct, o: inC[0].o, h: Math.max(...inC.map(x => x.h)), l: Math.min(...inC.map(x => x.l)), c: inC[inC.length - 1].c} : null;
  const after = b1.filter(b => b.t >= T && b.t < T + TRAIN_MS);
  return {T, i, b1: b1.slice(0, i + 1), b5: cur ? [...c5, cur] : c5, c5, live, after};
}
/* jin pal par replay ho sakta hai: pehle 25 band 5m + 10 one-min, baad me 15 one-min (gap nahi) */
export function replayIdx(b1, b5){
  const out = [];
  for(let i = 10; i < b1.length; i++){
    const T = b1[i].t + TF1, nx = b1.filter(b => b.t >= T && b.t < T + TRAIN_MS).length;
    if(nx < 15) continue;
    if(b5.filter(b => b.t + TF5 <= T).length < 25) continue;
    out.push(i);
  }
  return out;
}
