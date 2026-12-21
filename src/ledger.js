/* SAMU FX PRIME — 📜 सच्चा record (v1.0.5, user 16 Dec 2026: "सच्चा record + alert").
   Har ANALYSIS ka faisla apne aap yahan darj hota hai — paper ki "auto" setting chahe band ho. Yahan se kuch mitaya nahi ja sakta
   (koi ✖ / delete nahi). Har entry par pichhli entry se juda chhota hash (h) — koi entry badli ya beech se hati to "जुड़ा नहीं" dikhega.
   Nateeja R me (1R = entry se SL ki doori), do target alag-alag:
     r1 = TP1 (1R) wala hisaab: pehle SL = -1, pehle TP1 = +1
     r2 = TP2 (2R) wala hisaab (SL wahi): pehle SL = -1, pehle TP2 = +2
   Ek hi 1-min candle me SL aur TP dono = SL (sakht hisaab). Pending 60 min me na bhare = नहीं भरा. Bhar ke 24 ghante = band bhaav par (TIME).
   Pure functions — browser ka kuch nahi (tests/ledger.test.mjs). */

import {sixCount} from './pressure.js';

export const L_MAX = 3000;          /* itni entry tak phone me (purani pehle hatti hain; hash fir bhi juda dikhta hai) */
export const SAME_MIN = 15;         /* usi pair + TF par 15 min me usi disha ka doosra ANALYSIS = dobara nahi likhte */
export const EXP_MIN = 60, HOLD_MIN = 24 * 60;

/* chhota hash (FNV-1a 32 bit) — sirf badlaav pakadne ke liye, suraksha ke liye nahi */
export function fnv(str){ let h = 0x811c9dc5; for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0 } return h.toString(16).padStart(8, '0') }
const body = e => [e.id, e.at, e.sym, e.tf, e.dir, e.type, e.entry, e.sl, e.tp1, e.tp2].join('|');

/* session (UTC ghante se): Asia / London / London+NY / New York / रात */
export function sessOf(t){
  const h = new Date(t).getUTCHours();
  return h < 7 ? 'Asia' : h < 12 ? 'London' : h < 16 ? 'London+NY' : h < 21 ? 'New York' : 'रात';
}

/* naya ANALYSIS likhna hai ya nahi? -> {log: bool, flip: bool, why} */
export function shouldLog(L, c, now = Date.now()){
  const last = [...L].reverse().find(e => e.sym === c.sym && e.tf === c.tf && now - e.at < SAME_MIN * 60e3);
  if(!last) return {log: true, flip: false};
  if(last.dir === c.dir) return {log: false, flip: false, why: `${Math.round((now - last.at) / 60e3)} मिनट पहले यही ${c.dir} दर्ज है`};
  return {log: true, flip: true, why: `${Math.round((now - last.at) / 60e3)} मिनट पहले ${last.dir} था`};
}

/* fin (pipeline.decideFinal) -> nayi entry, list ke aakhir me (purani pehle). Lautata hai entry ya null */
export function addEntry(L, {fin, sym, name, d, tf, now = Date.now(), id}){
  const ok = shouldLog(L, {sym, tf, dir: fin.dir}, now);
  if(!ok.log) return {entry: null, why: ok.why};
  const risk = Math.abs(fin.entry - fin.sl);
  if(!(risk > 0)) return {entry: null, why: 'SL की दूरी 0'};
  const p5 = fin.p5 ? (fin.p5.even ? 'EVEN' : fin.p5.dir) : '';
  const prev = L.length ? L[L.length - 1].h : '0';
  const e = {id: id || now, at: now, sym, name, d, tf, dir: fin.dir, type: fin.type, entry: +fin.entry, sl: +fin.sl, tp1: +fin.tp1, tp2: +fin.tp2,
    risk, q: fin.q || '', src: fin.src || '', p5, p5c: fin.p5 ? fin.p5.conf : 0, ofl: fin.p5 && fin.p5.of ? fin.p5.of.side : '', ofb: fin.p5 && fin.p5.of ? fin.p5.of.buy : null, ...ofParts(fin.p5 && fin.p5.of), ...sixParts(fin.p5, fin.dir), agree: fin.agree || 0, of: fin.of || 0,
    sess: sessOf(now), flip: ok.flip, status: fin.type === 'MARKET' ? 'OPEN' : 'PENDING', fillT: fin.type === 'MARKET' ? now : null,
    next: Math.ceil(now / 60e3) * 60e3, r1: null, r2: null, res1: '', res2: '', mfe: 0, mae: 0, done: false, endT: null, ph: prev};
  e.h = fnv(prev + '|' + body(e));
  L.push(e);
  while(L.length > L_MAX) L.shift();
  return {entry: e, why: ok.flip ? 'राय पलटी: ' + ok.why : ''};
}

/* v1.0.20: order flow ke dono hisse alag — andaaza (ofe, ofeb) aur asli Binance (ofr, ofrb, '' = nahi mila), ofs = line kis se bani */
function ofParts(o){
  if(!o) return {};
  const est = o.src ? o.est : o.side, estB = o.src ? o.estBuy : o.buy;
  return {ofs: o.src || 'est', ofe: est || '', ofeb: estB != null ? estB : null, ofr: o.src === 'binance' ? o.real : '', ofrb: o.src === 'binance' ? o.realBuy : null};
}
/* v1.0.25: RSI (5m) aur 6 confirmation — faisle ki disha (fin.dir) ke hisaab se. rsi = value (null = nahi), rsk = साथ / उल्टा,
   n6 = 6 me se kitne saath (4 hisse + order flow + RSI), n5 = purana niyam (4 hisse + order flow) */
function sixParts(p5, dir){
  if(!p5 || !p5.parts) return {};
  const x = sixCount(p5, dir), v = p5.rsi && p5.rsi.v != null ? p5.rsi.v : null;
  return {rsi: v, rsk: v == null ? '' : x.rsiOk ? 'साथ' : 'उल्टा', n6: x.n, n5: x.n5};
}
const rOf = (e, px) => (e.dir === 'BUY' ? 1 : -1) * (px - e.entry) / e.risk;
const r2d = v => Math.round(v * 100) / 100;

/* ek BAND 1-min candle -> events [{k: 'fill'|'tp1'|'tp2'|'sl'|'time'|'exp', e}] */
export function stepEntry(e, bar, ms = 60e3){
  const ev = [];
  if(e.done || bar.t < e.next) return ev;
  e.next = bar.t + ms;
  const s = e.dir === 'BUY' ? 1 : -1;
  if(e.status === 'PENDING'){
    if(bar.t >= e.at + EXP_MIN * 60e3){ e.status = 'EXPIRED'; e.done = true; e.endT = bar.t; ev.push({k: 'exp', e}); return ev }
    const lim = e.type === 'LIMIT';
    const hit = s > 0 ? (lim ? bar.l <= e.entry : bar.h >= e.entry) : (lim ? bar.h >= e.entry : bar.l <= e.entry);
    if(!hit) return ev;
    e.status = 'OPEN'; e.fillT = bar.t; ev.push({k: 'fill', e});
    if(s > 0 ? bar.l <= e.sl : bar.h >= e.sl){ e.r1 = e.r2 = -1; e.res1 = e.res2 = 'SL'; e.mae = -1; fin(e, bar.t + ms); ev.push({k: 'sl', e}) }
    return ev;
  }
  if(e.status !== 'OPEN') return ev;
  const hiP = s > 0 ? bar.h : bar.l, loP = s > 0 ? bar.l : bar.h;
  e.mfe = Math.max(e.mfe, r2d(rOf(e, hiP))); e.mae = Math.min(e.mae, r2d(rOf(e, loP)));
  const hSL = s > 0 ? bar.l <= e.sl : bar.h >= e.sl;
  const h1 = s > 0 ? bar.h >= e.tp1 : bar.l <= e.tp1, h2 = s > 0 ? bar.h >= e.tp2 : bar.l <= e.tp2;
  if(hSL){
    if(e.r1 === null){ e.r1 = -1; e.res1 = 'SL' }
    if(e.r2 === null){ e.r2 = -1; e.res2 = 'SL' }
    ev.push({k: 'sl', e});
  }else{
    if(e.r1 === null && h1){ e.r1 = 1; e.res1 = 'TP1'; ev.push({k: 'tp1', e}) }
    if(e.r2 === null && h2){ e.r2 = 2; e.res2 = 'TP2'; ev.push({k: 'tp2', e}) }
  }
  if((e.r1 === null || e.r2 === null) && bar.t + ms - e.fillT >= HOLD_MIN * 60e3){
    const r = r2d(rOf(e, bar.c));
    if(e.r1 === null){ e.r1 = r; e.res1 = 'TIME' }
    if(e.r2 === null){ e.r2 = r; e.res2 = 'TIME' }
    ev.push({k: 'time', e});
  }
  if(e.r1 !== null && e.r2 !== null) fin(e, bar.t + ms);
  return ev;
}
function fin(e, t){ e.done = true; e.status = 'DONE'; e.endT = t }

/* ek pair ki band 1-min candles se saari khuli entry aage badhao -> saare events */
export function feedLedger(L, sym, bars, ms = 60e3, now = Date.now()){
  const ev = [];
  L.filter(e => !e.done && e.sym === sym).forEach(e => {
    bars.filter(b => b.t + ms <= now && b.t >= e.next).forEach(b => ev.push(...stepEntry(e, b, ms)));
  });
  return ev;
}

/* hash ki kadi saaf hai? -> {ok, bad (pehli tooti entry ka index)} */
export function verify(L){
  for(let i = 0; i < L.length; i++){
    const e = L[i];
    if(i > 0 && e.ph !== L[i - 1].h) return {ok: false, bad: i};
    if(fnv(e.ph + '|' + body(e)) !== e.h) return {ok: false, bad: i};
  }
  return {ok: true, bad: -1};
}

/* aankde: r1 (TP1) ka poora hisaab + r2 ka saar + hisse (pair / session / TF / quality / 5m dabaav) */
function agg(arr, key = 'r1'){
  const rs = arr.map(e => e[key]).filter(v => v !== null);
  const n = rs.length, w = rs.filter(v => v > 0).length, sum = r2d(rs.reduce((p, v) => p + v, 0));
  return {n, w, pct: n ? Math.round(w / n * 100) : 0, avg: n ? r2d(sum / n) : 0, sum};
}
const grp = (arr, f) => { const o = {}; arr.forEach(e => { const k = f(e); (o[k] = o[k] || []).push(e) }); return Object.entries(o).map(([k, v]) => ({k, ...agg(v)})).sort((x, y) => y.n - x.n) };
export function ledgerStats(L){
  const c1 = L.filter(e => e.r1 !== null).sort((a, b) => a.at - b.at);
  let cum = 0, peak = 0, dd = 0, run = 0, streak = 0;
  c1.forEach(e => { cum += e.r1; peak = Math.max(peak, cum); dd = Math.max(dd, peak - cum); run = e.r1 < 0 ? run + 1 : 0; streak = Math.max(streak, run) });
  const by = f => { const o = {}; c1.forEach(e => { const k = f(e); (o[k] = o[k] || []).push(e) }); return Object.entries(o).map(([k, v]) => ({k, ...agg(v)})).sort((x, y) => y.n - x.n) };
  const p5k = e => !e.p5 ? 'नहीं' : e.p5 === 'EVEN' ? 'बराबर' : e.p5 === e.dir ? 'साथ' : 'उल्टा';
  const sk = (v, e) => v === 'EVEN' ? 'बराबर' : v === e.dir ? 'साथ' : 'उल्टा';
  const ofk = e => sk(e.ofe || e.ofl, e);
  return {
    all: L.length, ...agg(c1), r2: agg(L.filter(e => e.r2 !== null), 'r2'), dd: r2d(dd), streak,
    open: L.filter(e => e.status === 'OPEN').length, pend: L.filter(e => e.status === 'PENDING').length,
    exp: L.filter(e => e.status === 'EXPIRED').length, flips: L.filter(e => e.flip).length,
    bySym: by(e => e.name || e.sym), bySess: by(e => e.sess), byTf: by(e => e.tf), byQ: by(e => e.q === 'ok' ? '✅ पक्का' : '⚠ कमज़ोर'), byP5: by(p5k), byOF: grp(c1.filter(e => e.ofe || e.ofl), ofk), byOFR: grp(c1.filter(e => e.ofr), e => sk(e.ofr, e)),
    byRSI: grp(c1.filter(e => e.rsk), e => e.rsk), bySix: grp(c1.filter(e => e.n6 != null), sixKey)
  };
}

/* 6/6 bana 5/5 table ki pankti */
export const sixKey = e => e.n6 === 6 ? '6/6 (RSI भी साथ)' : e.n5 === 5 ? '5/5, पर RSI उल्टा' : 'पुराना 5/5 भी नहीं';
/* CSV (Excel me khule) */
const ofTxt = (v, b) => v ? (v === 'EVEN' ? 'बराबर' : v) + (b != null ? ` (खरीदार ${b}%)` : '') : '';
export function toCSV(L){
  const H = ['समय (IST)', 'pair', 'TF', 'दिशा', 'order', 'entry', 'SL', 'TP1', 'TP2', 'quality', '5m दबाव', 'Order flow (line)', 'OF अंदाज़ा', 'OF असली (Binance)', 'RSI (5m)', 'RSI साथ?', '6 में से साथ', 'session', 'राय पलटी', 'हाल', 'TP1 नतीजा', 'R (TP1)', 'TP2 नतीजा', 'R (TP2)', 'सबसे ज़्यादा फ़ायदा R', 'सबसे ज़्यादा नुकसान R', 'hash'];
  const ist = t => new Date(t).toLocaleString('en-IN', {timeZone: 'Asia/Kolkata', hour12: false});
  const q = v => { const s = String(v === null || v === undefined ? '' : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s };
  const rows = L.map(e => [ist(e.at), e.name || e.sym, e.tf, e.dir, e.type, e.entry, e.sl, e.tp1, e.tp2, e.q === 'ok' ? 'पक्का' : 'कमज़ोर',
    e.p5 ? e.p5 + ' ' + e.p5c + '%' : '', e.ofl ? (e.ofl === 'EVEN' ? 'बराबर' : e.ofl) + (e.ofb != null ? ` (खरीदार ${e.ofb}%)` : '') + (e.ofs === 'binance' ? ' · असली' : ' · अंदाज़ा') : '', ofTxt(e.ofe || (e.ofs ? '' : e.ofl), e.ofs ? e.ofeb : e.ofb), ofTxt(e.ofr, e.ofrb), e.rsi != null ? e.rsi : '', e.rsk || '', e.n6 != null ? e.n6 + '/6' : '', e.sess, e.flip ? 'हाँ' : '', e.status, e.res1, e.r1, e.res2, e.r2, e.mfe, e.mae, e.h]);
  return '﻿' + [H, ...rows].map(r => r.map(q).join(',')).join('\n');
}
