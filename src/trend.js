/* SAMU FX PRIME v1.1.8 — 📈 Trend line (user 27 Dec 2026, final plan):
   "रेड लाइन तब तक रहेगी जब तक ट्रेंड कंटिन्यूएशन में ... ग्रीन लाइन तब आएगी जब हमारा ट्रेंड चेंज होगा" — trade जारी रखें या रोकें, ये देखने के लिए.
   Niyam: SuperTrend (ATR 10, x3) closed 5m candles par. Line trend ke saath chalti: jab tak disha wahi = laal;
   disha palatte hi (flip) 3 candle tak hari ("trend बदला"), phir nayi disha me laal. TradingView widget me apna indicator nahi lagta, isliye app ka apna SVG chart. */
export const ST_P = 10, ST_M = 3, GREEN_N = 3;
export function superTrend(bars, p = ST_P, m = ST_M){
  const n = bars.length, out = new Array(n).fill(null); if(n < p + 2) return out;
  const tr = bars.map((b, i) => i ? Math.max(b.h - b.l, Math.abs(b.h - bars[i - 1].c), Math.abs(b.l - bars[i - 1].c)) : b.h - b.l);
  let atr = tr.slice(1, p + 1).reduce((a, b) => a + b, 0) / p, up = 0, dn = 0, dir = 1;
  for(let i = p; i < n; i++){
    if(i > p) atr = (atr * (p - 1) + tr[i]) / p;
    const b = bars[i], mid = (b.h + b.l) / 2, bu = mid + m * atr, bl = mid - m * atr, pc = bars[i - 1].c;
    const nu = i === p || bu < up || pc > up ? bu : up, nl = i === p || bl > dn || pc < dn ? bl : dn;
    if(i > p){ if(dir === 1 && b.c < nl) dir = -1; else if(dir === -1 && b.c > nu) dir = 1 } else dir = b.c >= mid ? 1 : -1;
    up = nu; dn = nl; out[i] = {line: dir === 1 ? nl : nu, dir};
  }
  return out;
}
/* aakhri haalat: disha, kitni candle se, abhi hara (badla) ya laal (jaari) */
export function trendState(bars){
  const st = superTrend(bars), L = st.length; let i = L - 1; while(i >= 0 && !st[i]) i--;
  if(i < 0) return null;
  const dir = st[i].dir; let k = i; while(k - 1 >= 0 && st[k - 1] && st[k - 1].dir === dir) k--;
  const flipped = k > 0 && !!st[k - 1], age = i - k + 1;   /* age = is disha ki kitni candle */
  return {dir, age, fresh: flipped && age <= GREEN_N, st, last: i, line: st[i].line};
}
/* SVG: aakhri n candle + line (laal / hara). fmt = bhaav likhne ka fn */
export function trendSvg(bars, fmt, n = 60, W = 400, H = 190){
  const T = trendState(bars); if(!T) return '<div class="note">Trend line के लिए candles कम हैं।</div>';
  const s0 = Math.max(0, bars.length - n), S = bars.slice(s0), st = T.st.slice(s0);
  const vals = S.flatMap((b, i) => [b.h, b.l, st[i] ? st[i].line : b.c]), hi = Math.max(...vals), lo = Math.min(...vals), pad = (hi - lo) * .06 || 1;
  const top = 8, bot = H - 18, Y = v => top + (hi + pad - v) / (hi - lo + 2 * pad) * (bot - top), cw = (W - 8) / S.length, X = i => 4 + i * cw + cw / 2;
  let g = '';
  S.forEach((b, i) => { const up = b.c >= b.o, c = up ? '#26a69a' : '#ef5350';
    g += `<line x1="${X(i).toFixed(1)}" y1="${Y(b.h).toFixed(1)}" x2="${X(i).toFixed(1)}" y2="${Y(b.l).toFixed(1)}" stroke="${c}" stroke-width="1"/><rect x="${(X(i) - cw * .32).toFixed(1)}" y="${Y(Math.max(b.o, b.c)).toFixed(1)}" width="${(cw * .64).toFixed(1)}" height="${Math.max(1, Math.abs(Y(b.o) - Y(b.c))).toFixed(1)}" fill="${c}"/>` });
  /* line: har candle kis haal me — flip ke baad GREEN_N candle hari */
  const runOf = gi => { const d = T.st[gi].dir; let k = gi; while(k - 1 >= 0 && T.st[k - 1] && T.st[k - 1].dir === d) k--; return k > 0 && T.st[k - 1] ? gi - k + 1 : GREEN_N + 1 };
  for(let i = 0; i < S.length; i++){
    const a = st[i]; if(!a) continue;
    const run = runOf(s0 + i);
    const b2 = i > 0 ? st[i - 1] : null;
    if(b2 && b2.dir === a.dir){ const green = run <= GREEN_N; g += `<line x1="${X(i - 1).toFixed(1)}" y1="${Y(b2.line).toFixed(1)}" x2="${X(i).toFixed(1)}" y2="${Y(a.line).toFixed(1)}" stroke="${green ? '#2fd48a' : '#ff5a63'}" stroke-width="3" stroke-linecap="round"/>` }
    else if(b2) g += `<circle cx="${X(i).toFixed(1)}" cy="${Y(a.line).toFixed(1)}" r="5" fill="#2fd48a"/>`;
  }
  g += `<text x="${W - 6}" y="${H - 4}" text-anchor="end" font-size="11" fill="#8a8f98">${fmt ? fmt(T.line) : ''}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="trsvg" role="img" aria-label="Trend line">${g}</svg>`;
}
export function trendHead(T, tfMin = 5){
  if(!T) return {cls: 'off', t: 'Trend: data कम'};
  const d = T.dir === 1 ? '▲ ऊपर' : '▼ नीचे', mins = T.age * tfMin, ago = mins >= 60 ? `${Math.floor(mins / 60)} घंटे ${mins % 60 ? (mins % 60) + ' मिनट' : ''}`.trim() : mins + ' मिनट';
  return T.fresh ? {cls: 'chg', t: `⚡ trend बदला: अब ${d}`, s: `${T.age} candle पहले पलटा`} : {cls: T.dir === 1 ? 'up' : 'dn', t: `${d} · जारी`, s: `${ago} से (${T.age} candle)`};
}
