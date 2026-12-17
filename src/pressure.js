/* SAMU FX PRIME v1.0.3 — ⚡ 5 MIN DABAAV (user, 16 Dec 2026): ANALYSIS ka pehla diagnosis — abhi ki 5 min candle par BUY sahi ya SELL, + confidence.
   Pure logic (tests/pressure.test.mjs). 4 hisse, har ek -1 (SELL) .. +1 (BUY):
     a) chal rahi 5m candle open se ab tak (gold: asli table data/scalp-prob.json — Exness gold M1, 19,944 candle; baaki: ATR ke hisaab se)   wazan 0.35
     b) pichhli 10 band 1-min candle ka dabaav: (close − open) ka jod / range ka jod                                                         wazan 0.30
     c) pichhli 3 band 5m candle: hari / laal (nayi ko zyada wazan)                                                                           wazan 0.15
     d) 5m EMA20: bhaav upar / neeche + EMA ki dhalaan                                                                                       wazan 0.20
   Confidence = 50 + 50 × |jod| (50–95). Sach: purane SCALP record me 5m candle ke rang ke baad aage ki chaal ~50% rahi — ye sirf abhi ka dabaav hai. */
export const P5_VERSION = '1.0.0';
const TF5 = 300e3, TF1 = 60e3;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const r1 = v => Math.round(v * 10) / 10;
function ema(v, n){ const k = 2 / (n + 1); let e = v[0]; return v.map(x => (e = x * k + e * (1 - k))) }
function atr(b, n = 14){ if(b.length < 2) return 0; const tr = b.slice(1).map((x, i) => Math.max(x.h - x.l, Math.abs(x.h - b[i].c), Math.abs(x.l - b[i].c))); const s = tr.slice(-n); return s.reduce((p, x) => p + x, 0) / s.length }
const bucketOf = (mv, B) => { const a = Math.abs(mv); for(let i = 0; i < B.length - 1; i++) if(a < B[i + 1]) return i; return B.length - 1 };

/* b1 = 1-min candles (band + chal rahi), b5 = 5-min candles (band + chal rahi), live = abhi ka bhaav, T = scalp-prob table (sirf gold) */
export function pressure5({b1 = [], b5 = [], live = 0, now = Date.now(), sym = '', T = null}){
  const c5 = b5.filter(b => b.t + TF5 <= now), c1 = b1.filter(b => b.t + TF1 <= now);
  if(c5.length < 25) throw new Error('5 min की candles कम हैं');
  const cur = b5.find(b => b.t + TF5 > now && b.t <= now) || null;
  const px = live > 0 ? live : (b1.length ? b1[b1.length - 1].c : c5[c5.length - 1].c);
  const A = atr(c5) || Math.abs(px) * 0.0005;
  const open = cur ? cur.o : c5[c5.length - 1].c, mv = px - open, m = cur ? Math.floor((now - cur.t) / 60e3) : 0;
  const parts = [];
  /* a) chal rahi candle */
  let a = 0, tab = null;
  if(T && sym === 'XAU/USD' && m >= 1 && mv && T.tab && T.tab[Math.min(4, m)]){
    const B = [...(T.buckets || [0, 0.3, 1, 2, 4]), Infinity], row = T.tab[Math.min(4, m)][bucketOf(mv, B)];
    if(row && row.n){ const same = row.same / row.n; a = (mv > 0 ? 1 : -1) * cl((same - 0.5) * 2, 0, 1); tab = {m: Math.min(4, m), n: row.n, pct: r1(same * 100)} }
  }
  if(!tab) a = cl(Math.tanh(mv / (0.3 * A)), -1, 1) * (m >= 1 ? 1 : 0.5);
  parts.push({k: 'cur', n: 'चल रही 5m candle', v: a, w: 0.35, t: tab ? `${tab.m} मिनट बीते, ${mv > 0 ? 'ऊपर' : 'नीचे'} ${r1(Math.abs(mv) / (A || 1))} ATR · असली table: ${tab.pct}% इसी रंग में बंद (${tab.n} candle)` : `${m} मिनट बीते, open से ${mv >= 0 ? 'ऊपर' : 'नीचे'} ${r1(Math.abs(mv) / (A || 1))} ATR`});
  /* b) 1-min dabaav */
  const L = c1.slice(-10); let body = 0, rng = 0;
  L.forEach(x => { body += x.c - x.o; rng += Math.max(x.h - x.l, 1e-12) });
  const b = L.length ? cl(body / rng * 2, -1, 1) : 0;
  const up = L.filter(x => x.c > x.o).length, dn = L.filter(x => x.c < x.o).length;
  parts.push({k: 'm1', n: '1-min दबाव (10 candle)', v: b, w: 0.30, t: L.length ? `${up} हरी · ${dn} लाल` : '1-min data नहीं'});
  /* c) pichhli 3 band 5m candle */
  const l3 = c5.slice(-3), c = l3.reduce((p, x, i) => p + Math.sign(x.c - x.o) * (i + 1), 0) / 6;
  parts.push({k: 'l3', n: 'पिछली 3 candle (5m)', v: c, w: 0.15, t: l3.map(x => x.c > x.o ? '🟢' : x.c < x.o ? '🔴' : '⚪').join(' ')});
  /* d) EMA20 */
  const E = ema(c5.map(x => x.c), 20), e = E[E.length - 1], e0 = E[E.length - 4];
  const d = cl(((px - e) / A) * 0.5 + Math.sign(e - e0) * 0.5, -1, 1);
  parts.push({k: 'ema', n: '5m EMA20', v: d, w: 0.20, t: `भाव EMA के ${px >= e ? 'ऊपर' : 'नीचे'}, EMA ${e > e0 ? 'चढ़' : e < e0 ? 'उतर' : 'सीधी'} रही`});
  const S = parts.reduce((p, x) => p + x.v * x.w, 0);
  const dir = S > 0 ? 'BUY' : S < 0 ? 'SELL' : (d >= 0 ? 'BUY' : 'SELL');
  const conf = Math.round(cl(50 + 50 * Math.abs(S), 50, 95));
  parts.forEach(x => { x.v = Math.round(x.v * 100) / 100 });
  return {dir, conf, score: Math.round(S * 100) / 100, m, parts, even: Math.abs(S) < 0.1, tab: !!tab};
}
