/* SAMU FX PRIME v1.1.11 — 📈 Exness chart (user 28 Dec 2026: "एक्सनेस मेटाटेड पे जो चार्ट चल रहा है ... सेम वही चार्ट, ट्रेडिंग वाला नहीं, एक्सनेस वाला"
   + "US OIL, gold, BTC तीनों चाहिए और 5 मिनट टाइम फ्रेम वाला").
   Exness ka web terminal app ke andar nahi khul sakta (login + iframe rok), isliye: VPS ke Exness MT5 par chal raha SamuSignal Data Feed EA
   Firebase /feed me band 5m candles + bann rahi candle + bid / ask / spread bhejta hai -> yahan app apna candle chart banata hai.
   Bhaav, candle, spread wahi jo us MT5 me (TradingView / OANDA wale nahi). Der = EA ka LiveSec (default 10 sec) + app ka 3 sec.
   Sirf dekhne ke liye — koi order / trade logic nahi. Saare fn pure (test ho sakein), DOM sirf exBind me. */

export const EX_TF = '5min';
export const EX_N = {def: 70, min: 24, max: 240};

/* band candles + feed/live ki bann rahi candle (f = [t,o,h,l,c], t UTC sec) -> ek list. Purani bann rahi candle (same t) badli jaati hai */
export function mergeLive(bars, live, tf = EX_TF){
  const out = (bars || []).slice();
  const f = live && live.f && live.f[tf];
  if(!f || !(f[4] > 0)) return out;
  const c = {t: f[0] * 1000, o: +f[1], h: +f[2], l: +f[3], c: +f[4], live: true};
  if(live.b > 0){ c.c = +live.b; c.h = Math.max(c.h, c.c); c.l = Math.min(c.l, c.c) }   /* candle ka close = abhi ka bid (MT5 jaisa) */
  const last = out[out.length - 1];
  if(last && last.t === c.t) out[out.length - 1] = c;
  else if(!last || c.t > last.t) out.push(c);
  return out;
}

/* dikhne wala hissa: aakhri n candle, off = kitni candle peeche (scroll) */
export function viewOf(bars, n, off){
  const L = bars.length, N = Math.max(1, Math.min(n, L)), o = Math.max(0, Math.min(off || 0, L - N));
  return {s: L - N - o, e: L - o, n: N, off: o};
}

/* price axis ke saaf step (1, 2, 2.5, 5 × 10^k) */
export function niceStep(range, want = 6){
  if(!(range > 0)) return 1;
  const raw = range / want, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
}

const IST = 5.5 * 3600e3;
const pad2 = v => String(v).padStart(2, '0');
export const istHM = t => { const d = new Date(t + IST); return pad2(d.getUTCHours()) + ':' + pad2(d.getUTCMinutes()) };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const istDay = t => { const d = new Date(t + IST); return d.getUTCDate() + ' ' + MON[d.getUTCMonth()] };

/* feed kis account / broker ka: meta.acct (Data Feed EA) + PERSONAL FX ke /personalfx/accounts (login -> server) */
export function feedSource(meta, accts){
  const acct = meta && meta.acct ? String(meta.acct) : '';
  const a = acct && (accts || []).find(x => String(x.login) === acct);
  const server = a && a.server ? String(a.server) : '';
  const exness = server ? /exness/i.test(server) : null;   /* null = pata nahi (account PERSONAL FX ki list me nahi) */
  return {acct, server, exness, real: a ? !!a.real : null};
}

/* "8 सेकंड पहले" */
export function agoTxt(ms){
  if(!(ms >= 0)) return '';
  const s = Math.round(ms / 1000);
  if(s < 60) return s + ' सेकंड पहले';
  const m = Math.round(s / 60);
  if(m < 60) return m + ' मिनट पहले';
  const h = Math.round(m / 60);
  return h < 48 ? h + ' घंटे पहले' : Math.round(h / 24) + ' दिन पहले';
}

/* poora chart SVG (string). o = {bars, bid, ask, W, H, n, off, d (digits), sel (chuni candle index ya null)}
   v1.1.22 (🎙 page): o.ov = {ema: [{n, v: [har bar ka]}], hl: [{p, k: 'S'|'R'}], tl: [{i1, p1, i2, p2, k: 'up'|'dn'}], rsi: [har bar ka] | null}
   ov na ho to chart bilkul pehle jaisa (Chart 1). */
export function exSvg(o){
  const bars = o.bars || [], W = Math.max(200, Math.round(o.W || 400)), H = Math.max(160, Math.round(o.H || 430)), d = o.d == null ? 2 : o.d;
  if(!bars.length) return '';
  const v = viewOf(bars, o.n || EX_N.def, o.off), S = bars.slice(v.s, v.e);
  const ov = o.ov || null, RH = ov && ov.rsi ? Math.round(Math.min(110, H * .24)) : 0;
  const AX = 62, TOP = 40, BOT = 20, pw = W - AX, ph = H - TOP - BOT - RH;
  let hi = Math.max(...S.map(b => b.h)), lo = Math.min(...S.map(b => b.l));
  if(!v.off){ if(o.bid > 0){ hi = Math.max(hi, o.bid); lo = Math.min(lo, o.bid) } if(o.ask > 0){ hi = Math.max(hi, o.ask); lo = Math.min(lo, o.ask) } }
  const padv = (hi - lo) * .07 || Math.max(Math.abs(hi) * .001, 1e-6); hi += padv; lo -= padv;
  const Y = p => TOP + (hi - p) / (hi - lo) * ph, cw = pw / v.n, X = i => i * cw + cw / 2, bw = Math.max(1, Math.min(cw * .7, 14));
  const fx = p => (+p).toFixed(d);
  let g = '';
  /* grid + price axis */
  const st = niceStep(hi - lo);
  for(let p = Math.ceil(lo / st) * st; p <= hi; p += st){
    const y = Y(p).toFixed(1);
    g += `<line class="exg" x1="0" y1="${y}" x2="${pw}" y2="${y}"/><text class="exa" x="${pw + 5}" y="${(+y + 4).toFixed(1)}">${fx(p)}</text>`;
  }
  /* time axis: har ghante (ghani ho to 2 / 4 ghante), din badle to tareekh */
  const hrs = v.n * 5 / 60, every = hrs > 40 ? 8 : hrs > 20 ? 4 : hrs > 10 ? 2 : 1;
  let lastDay = '';
  S.forEach((b, i) => {
    const dd = new Date(b.t + IST);
    if(dd.getUTCMinutes() !== 0 || dd.getUTCHours() % every) return;
    const x = X(i).toFixed(1), day = istDay(b.t), lab = day !== lastDay && lastDay ? day : istHM(b.t); lastDay = day;
    g += `<line class="exg" x1="${x}" y1="${TOP}" x2="${x}" y2="${TOP + ph}"/><text class="exa" x="${x}" y="${TOP + ph + BOT - 5}" text-anchor="middle">${lab}</text>`;
  });
  /* candles */
  S.forEach((b, i) => {
    const up = b.c >= b.o, cls = up ? 'exu' : 'exd', x = X(i), yo = Y(b.o), yc = Y(b.c);
    g += `<line class="${cls}w" x1="${x.toFixed(1)}" y1="${Y(b.h).toFixed(1)}" x2="${x.toFixed(1)}" y2="${Y(b.l).toFixed(1)}"/>`
       + `<rect class="${cls}" x="${(x - bw / 2).toFixed(1)}" y="${Math.min(yo, yc).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, Math.abs(yo - yc)).toFixed(1)}"/>`;
  });
  /* v1.1.22 overlays (sirf ov ho to) */
  if(ov){
    const vis = p => p >= lo && p <= hi;
    g += `<defs><clipPath id="vocp"><rect x="0" y="${TOP}" width="${pw}" height="${ph}"/></clipPath></defs><g clip-path="url(#vocp)">`;
    (ov.ema || []).forEach((e, k) => {
      const pts = []; S.forEach((b, i) => { const y = e.v[v.s + i]; if(y > 0 && vis(y)) pts.push(X(i).toFixed(1) + ',' + Y(y).toFixed(1)) });
      if(pts.length > 1) g += `<polyline class="exema exema${k % 3}" points="${pts.join(' ')}"/><text class="exel exema${k % 3}t" x="4" y="${(TOP + 12 + 13 * k).toFixed(0)}">EMA ${e.n}</text>`;
    });
    (ov.hl || []).forEach(h => { if(!vis(h.p)) return; const y = Y(h.p).toFixed(1);
      g += `<line class="exhl ex${h.k}" x1="0" y1="${y}" x2="${pw}" y2="${y}"/><text class="exhlt ex${h.k}t" x="${(pw - 4).toFixed(0)}" y="${(+y - 3).toFixed(1)}" text-anchor="end">${h.k === 'S' ? 'S' : 'R'} ${fx(h.p)}</text>` });
    (ov.tl || []).forEach(t => {
      const xa = X(t.i1 - v.s), sl = (t.p2 - t.p1) / (t.i2 - t.i1), iE = v.e - 1, pE = t.p2 + sl * (iE - t.i2);
      g += `<line class="extl ex${t.k}" x1="${xa.toFixed(1)}" y1="${Y(t.p1).toFixed(1)}" x2="${X(iE - v.s).toFixed(1)}" y2="${Y(pE).toFixed(1)}"/>`;
    });
    if(ov.tap > 0 && vis(ov.tap)){ const y = Y(ov.tap).toFixed(1); g += `<line class="extap" x1="0" y1="${y}" x2="${pw}" y2="${y}"/>` }
    g += '</g>';
    if(ov.tap > 0 && vis(ov.tap)){ const y = Math.max(TOP + 7, Math.min(TOP + ph - 7, Y(ov.tap))); g += `<rect class="extapb" x="${pw + 1}" y="${(y - 8).toFixed(1)}" width="${AX - 2}" height="16" rx="3"/><text class="extapt" x="${pw + 4}" y="${(y + 4).toFixed(1)}">${fx(ov.tap)}</text>` }
    if(RH){
      const y0 = TOP + ph + BOT, RY = r => y0 + 6 + (100 - r) / 100 * (RH - 12), pts = [];
      S.forEach((b, i) => { const r = ov.rsi[v.s + i]; if(r != null && isFinite(r)) pts.push(X(i).toFixed(1) + ',' + RY(r).toFixed(1)) });
      g += `<line class="exg" x1="0" y1="${y0}" x2="${W}" y2="${y0}"/>`
        + [70, 30].map(r => `<line class="exrl" x1="0" y1="${RY(r).toFixed(1)}" x2="${pw}" y2="${RY(r).toFixed(1)}"/><text class="exa" x="${pw + 5}" y="${(RY(r) + 4).toFixed(1)}">${r}</text>`).join('')
        + (pts.length > 1 ? `<polyline class="exrsi" points="${pts.join(' ')}"/>` : '')
        + `<text class="exa" x="4" y="${y0 + 13}">RSI 14${pts.length ? ' · ' + (+ov.rsi[v.e - 1]).toFixed(1) : ''}</text>`;
    }
  }
  /* chuni candle */
  const si = o.sel != null && o.sel >= v.s && o.sel < v.e ? o.sel - v.s : -1;
  if(si >= 0) g += `<line class="exsel" x1="${X(si).toFixed(1)}" y1="${TOP}" x2="${X(si).toFixed(1)}" y2="${TOP + ph}"/>`;
  /* ask (dotted) + bid (gold) line, label right axis par */
  const lab = (p, cls, t) => { const y = Math.max(TOP + 7, Math.min(TOP + ph - 7, Y(p))); return `<line class="${cls}l" x1="0" y1="${Y(p).toFixed(1)}" x2="${pw}" y2="${Y(p).toFixed(1)}"/><rect class="${cls}b" x="${pw + 1}" y="${(y - 8).toFixed(1)}" width="${AX - 2}" height="16" rx="3"/><text class="${cls}t" x="${pw + 4}" y="${(y + 4).toFixed(1)}">${t}</text>` };
  if(!v.off && o.ask > 0 && o.bid > 0 && Math.abs(Y(o.ask) - Y(o.bid)) > 1) g += lab(o.ask, 'exk', fx(o.ask));
  if(!v.off && o.bid > 0) g += lab(o.bid, 'exb', fx(o.bid));
  /* v1.1.24: chhoone par bhaav nikalne ke liye paimana (🎙 page ka chhoo-kar order) */
  return `<svg class="exsvg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Exness 5 मिनट chart" data-hi="${hi}" data-lo="${lo}" data-top="${TOP}" data-ph="${ph}" data-pw="${pw}" data-w="${W}" data-h="${H}">${g}</svg>`;
}

/* ऊपर की line: chuni candle (ya aakhri) ka O H L C */
export function ohlcTxt(b, d){
  if(!b) return '';
  const f = p => (+p).toFixed(d == null ? 2 : d), ch = b.c - b.o;
  return `${istDay(b.t)} ${istHM(b.t)} · O ${f(b.o)} H ${f(b.h)} L ${f(b.l)} C <b class="${ch >= 0 ? 'pos' : 'neg'}">${f(b.c)}</b>`;
}

/* x (svg ke andar, px) -> kaunsi candle (bars index) */
export function barAt(x, W, len, n, off){
  const v = viewOf({length: len}, n, off), pw = Math.max(200, W) - 62;
  if(x < 0 || x > pw) return null;
  return v.s + Math.min(v.n - 1, Math.floor(x / (pw / v.n)));
}
