/* SAMU FX PRIME v1.0.27 — 📊 Chart नंबर 2 (UI). v1.0.28: 📒 पिछले 5 trade · v1.0.29: 💰 $100 virtual खाता (saare trade) · v1.0.30: candles phone me jama, app band ho tab ke trade bhi asli samay par (signal -> agla ulta signal, $ 0.01 lot) + nishaan ek-doosre par nahi: Analysis पन्ने पर TradingView (chart नंबर 1) के नीचे, app की अपनी candles से.
   Trend रहने तक candles एक रंग की (BUY = हरी, SELL = लाल), जहाँ रंग पलटा वहाँ BUY ▲ / SELL ▼. Logic: src/regime.js (6 एजेंट + 4/6 × 2 candle).
   Sirf dekhne / samajhne ke liye: entry, SL, TP abhi nahi (user: "एंट्री SLTP का हम बाद में करेंगे"). Signal / AUTO / record / अभ्यास — kuch nahi badla.
   Data: MT5 feed (0 credit). Feed band ho to pair / TF badalne par sirf ek baar TwelveData (credit bachat), har 30 sec wala taaza sirf feed se. */
import {LS, keys, series, feedStatus, tdRange} from './data.js';
import {SPECS, FEED_ONLY} from './symbols.js';
import {regime, flipLine, AGENTS, HTF_NAME, RG_NEED, RG_CONFIRM, lastTrades, QUICK_BARS, acctMerge, acctStats, ACCT_START, histMerge, gapsClean, gapHit, barsToStr, strToBars} from './regime.js';
import {usdPer} from './train.js';
import {spOf} from './agentrules.js';

const $ = id => document.getElementById(id);
const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const IST = {timeZone: 'Asia/Kolkata'};
const hm = t => new Date(t).toLocaleTimeString('en-IN', {...IST, hour: 'numeric', minute: '2-digit', hour12: true});
const hm24 = t => new Date(t).toLocaleTimeString('en-GB', {...IST, hour: '2-digit', minute: '2-digit'});
const dmy = t => new Date(t).toLocaleDateString('en-IN', {...IST, day: 'numeric', month: 'short'});
const fx = (sym, v) => isFinite(v) ? (+v).toFixed(SPECS[sym] ? SPECS[sym].d : 5) : '—';
const TFMS = {'5min': 300e3, '15min': 900e3, '1h': 3600e3};
const TFL = {'5min': '5m', '15min': '15m', '1h': '1H'};
const COL = {BUY: '#3ddc84', SELL: '#ff5d5d', '': '#6b6f75'};
const CW = 8;   /* har candle ki chaudai (px) — purani candles ke liye chart ko baayen khiskao */
const VIEW = 300;   /* v1.0.30: chart par aakhri itni band candle; hisaab poori jama history par */
/* v1.0.28: record jaisa tay spread (bhaav me) — app.js ke SPR jaisa */
export const c2Spread = sym => sym === 'USOIL' ? 0.04 : sym === 'US30' ? 2 : spOf(sym);
const usd = v => (v > 0.004 ? '+' : v < -0.004 ? '−' : '') + '$' + Math.abs(v || 0).toFixed(2);

export const C2 = {sym: '', tf: '', key: '', bars: null, closed: null, cur: null, r: null, full: null, rFull: null, off: 0, gaps: [], fill: '', src: '', err: '', at: 0, busy: false, pick: -1, timer: null};

/* bars -> band + chal rahi alag (pure, tests) */
export function splitBars(bars, tf, now = Date.now()){
  const ms = TFMS[tf] || 300e3, b = (bars || []).filter(x => x && x.c > 0);
  const closed = b.filter(x => x.t + ms <= now), cur = b.find(x => x.t + ms > now && x.t <= now) || null;
  return {closed, cur};
}

/* v1.0.30: poori regime ka chart wala hissa (aakhri VIEW candle) — index chart ke hisaab se */
export function viewOf(r, off){
  const sigs = r.sigs.filter(x => x.i >= off).map(x => ({...x, i: x.i - off})), rows = r.rows.slice(off), n = rows.length, f = sigs.length;
  return {...r, rows, sigs, n, flips: f, buyN: sigs.filter(x => x.dir === 'BUY').length, sellN: sigs.filter(x => x.dir === 'SELL').length,
    avg: f > 1 ? Math.round((sigs[f - 1].i - sigs[0].i) / (f - 1) * 10) / 10 : 0};
}

async function load(force){
  if(C2.busy) return; C2.busy = true;
  const sym = C2.sym, tf = C2.tf, key = sym + '|' + tf, first = C2.key !== key, ms = TFMS[tf] || 300e3;
  try{
    const s = keys(), st = await feedStatus(s);
    if(!st.ok && !first && !force){ C2.busy = false; return }   /* feed band: TwelveData sirf pair / TF badalne par */
    const g = await series(s, sym, tf, 250, false);
    if(sym !== C2.sym || tf !== C2.tf){ C2.busy = false; return }
    const sp = splitBars(g.bars, tf);
    /* v1.0.30: jama history + nayi candles; beech ka khaali samay bharne ki koshish */
    const m = histMerge(strToBars(LS.get('c2h_' + key, '')), sp.closed, ms);
    let bars = m.bars, gaps = (LS.get('c2gaps', {})[key] || []).slice(), fill = '';
    if(m.gap){
      gaps.push(m.gap);
      if(s.tdKey && !FEED_ONLY.includes(sym)){
        try{ const add = (await tdRange(s, sym, tf, m.gap.from, m.gap.to - 1)).filter(x => x.t >= m.gap.from && x.t < m.gap.to);
          if(add.length){ bars = histMerge(bars, add, ms).bars; fill = `बीच की ${add.length} candle TwelveData से भरीं` } }
        catch(e){ fill = 'बीच का समय TwelveData से नहीं भरा: ' + ((e && e.message) || '') }
      }
    }
    gaps = gapsClean(gaps, bars, ms);
    if(sym !== C2.sym || tf !== C2.tf){ C2.busy = false; return }
    LS.set('c2h_' + key, barsToStr(bars));
    const G = LS.get('c2gaps', {}); if(gaps.length) G[key] = gaps; else delete G[key]; LS.set('c2gaps', G);
    C2.key = key; C2.bars = g.bars; C2.full = bars; C2.cur = sp.cur; C2.src = g.src; C2.err = ''; C2.at = Date.now(); C2.gaps = gaps; if(fill) C2.fill = fill; else if(first) C2.fill = '';
    C2.rFull = regime(bars, tf);
    C2.off = Math.max(0, bars.length - VIEW); C2.closed = bars.slice(C2.off); C2.r = viewOf(C2.rFull, C2.off);
    if(first) C2.pick = -1;
  }catch(e){ if(first){ C2.key = key; C2.r = null; C2.closed = null; C2.cur = null; C2.full = null; C2.rFull = null } C2.err = (e && e.message) || 'data नहीं मिला' }
  C2.busy = false; render(first);
}

/* SVG: chaudai = candles × CW (phone se chaudi ho to baayen khiskao), shuru me sabse nayi candle dikhe */
export function svgOf(closed, cur, r, sym, W0 = 400, H = 300, pick = -1){
  const all = cur ? [...closed, cur] : closed.slice(), n = all.length;
  if(!n) return {svg: '', W: W0};
  const W = Math.max(W0, n * CW + 70), T = 30, B = 28, ph = H - T - B;
  let lo = Math.min(...all.map(x => x.l)), hi = Math.max(...all.map(x => x.h));
  const pad = (hi - lo) * 0.04 || Math.abs(hi) * 0.001 || 1; lo -= pad; hi += pad;
  const y = v => T + (hi - v) / (hi - lo) * ph, X = i => 6 + i * CW + CW / 2;
  let g = '';
  /* grid + bhaav (daayen) */
  for(let k = 0; k <= 4; k++){ const v = lo + (hi - lo) * k / 4, yy = y(v);
    g += `<line x1="0" x2="${W}" y1="${yy.toFixed(1)}" y2="${yy.toFixed(1)}" stroke="rgba(255,255,255,.06)"/><text x="${W - 4}" y="${(yy - 3).toFixed(1)}" fill="#8f897b" font-size="10" text-anchor="end">${fx(sym, v)}</text>` }
  /* samay (neeche), din badle to tareekh */
  const step = 16; let lastDay = '';
  for(let i = 0; i < n; i += step){ const d = dmy(all[i].t), lab = d !== lastDay ? d + ' ' + hm24(all[i].t) : hm24(all[i].t); lastDay = d;
    g += `<line x1="${X(i)}" x2="${X(i)}" y1="${T}" y2="${H - B}" stroke="rgba(255,255,255,.04)"/><text x="${X(i)}" y="${H - 9}" fill="#8f897b" font-size="10" text-anchor="middle">${esc(lab)}</text>` }
  /* candles — rang = us samay ka BUY / SELL haal (khud ki hari / laal nahi) */
  all.forEach((x, i) => {
    const isCur = cur && i === n - 1, reg = isCur ? (r && r.now || '') : (r && r.rows[i] ? r.rows[i].reg : ''), col = COL[reg];
    const op = isCur ? ' opacity=".5"' : '', bw = CW * 0.66;
    g += `<g${op}><line x1="${X(i)}" x2="${X(i)}" y1="${y(x.h).toFixed(1)}" y2="${y(x.l).toFixed(1)}" stroke="${col}"/><rect x="${(X(i) - bw / 2).toFixed(1)}" y="${Math.min(y(x.o), y(x.c)).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, Math.abs(y(x.o) - y(x.c))).toFixed(1)}" fill="${col}"/></g>`;
  });
  /* chuni hui candle */
  if(pick >= 0 && pick < n) g += `<rect x="${X(pick) - CW / 2}" y="${T - 4}" width="${CW}" height="${ph + 8}" fill="none" stroke="#e9c46a" stroke-width="1" stroke-dasharray="3 2"/>`;
  /* BUY ▲ / SELL ▼ nishaan */
  const placed = [];   /* v1.0.28: paas-paas ke nishaan ek-doosre par na chadhen (sideways me turant palat) */
  const hit = (lx, yy, w, h) => placed.some(p => lx < p.x + p.w + 2 && lx + w + 2 > p.x && yy < p.y + p.h + 2 && yy + h + 2 > p.y);
  (r ? r.sigs : []).forEach(s => {
    const x = all[s.i]; if(!x) return; const cx = X(s.i), buy = s.dir === 'BUY', w = 40, h = 16;
    let yy = buy ? Math.min(H - B - h, y(x.l) + 8) : Math.max(2, y(x.h) - 8 - h); const lx = Math.max(1, Math.min(W - w - 1, cx - w / 2));
    for(let k = 0; k < 6 && hit(lx, yy, w, h); k++) yy = buy ? Math.min(H - B - h, yy + h + 3) : Math.max(2, yy - h - 3);
    placed.push({x: lx, y: yy, w, h});
    const ty = buy ? yy - 1 : yy + h + 1, tip = buy ? `${cx - 4},${yy} ${cx + 4},${yy} ${cx},${ty - 4}` : `${cx - 4},${yy + h} ${cx + 4},${yy + h} ${cx},${ty + 4}`;
    g += `<polygon points="${tip}" fill="${buy ? '#3ddc84' : '#ff5d5d'}"/><rect x="${lx.toFixed(1)}" y="${yy.toFixed(1)}" width="${w}" height="${h}" rx="4" fill="${buy ? '#3ddc84' : '#ff5d5d'}"/><text x="${(lx + w / 2).toFixed(1)}" y="${(yy + 12).toFixed(1)}" fill="#0b0b0b" font-size="10.5" font-weight="700" text-anchor="middle">${buy ? 'BUY ▲' : 'SELL ▼'}</text>`;
  });
  /* abhi ka bhaav */
  const lp = all[n - 1].c;
  g += `<line x1="0" x2="${W}" y1="${y(lp).toFixed(1)}" y2="${y(lp).toFixed(1)}" stroke="#c0c4c8" stroke-width=".6" stroke-dasharray="2 3"/>`;
  return {svg: g, W};
}

/* v1.0.28: 📒 पिछले 5 trade — signal par entry, agle ulte signal par exit (0.01 lot) */
export function tradesHtml(T, sym, gaps = []){
  if(!T || (!T.done.length && !T.open)) return '';
  const tm = t => `${dmy(t)} ${hm(t)}`, cls = v => v > 0.004 ? 'pos' : v < -0.004 ? 'neg' : '';
  const side = d => `<b class="${d === 'BUY' ? 'pos' : 'neg'}">${d === 'BUY' ? '🟢 BUY' : '🔴 SELL'}</b>`;
  const row = (x, k) => `<div class="c2t${x.quick ? ' q' : ''}">
    <div class="c2th"><span>${k}. ${side(x.dir)} · ${x.bars} candle${x.quick ? ' · <b class="warn">⚡ जल्दी पलटा</b>' : ''}${gapHit(x, gaps) ? ' · <b class="warn">⚠ बीच में data नहीं</b>' : ''}</span><b class="${cls(x.usd)}">${usd(x.usd)}</b></div>
    <div class="c2tl">Entry ${esc(tm(x.t))} · ${fx(sym, x.px)}</div>
    <div class="c2tl">Exit ${x.open ? '— अभी चालू · भाव ' + fx(sym, x.exitPx) : esc(tm(x.exitT)) + ' · ' + fx(sym, x.exitPx) + ' (' + (x.dir === 'BUY' ? 'SELL' : 'BUY') + ' संकेत)'}</div>
    <div class="c2tl">बीच में: सबसे ज़्यादा <b class="pos">${usd(x.best)}</b> · सबसे बुरा <b class="neg">${usd(x.worst)}</b> · $1 छुआ? ${x.hit1 ? '<b class="pos">✓ हाँ</b>' : '<b class="neg">✗ नहीं</b>'}</div>
    <div class="c2tl">spread के बाद: <b class="${cls(x.usdSp)}">${usd(x.usdSp)}</b></div></div>`;
  return `<div class="c2tt">📒 पिछले ${T.done.length} trade (0.01 lot)</div>` +
    (T.open ? `<div class="c2tlab">चालू trade</div>` + row(T.open, '▶') : '') +
    (T.done.length ? `<div class="c2tsum">${T.done.length} trade: <b class="pos">${T.win} जीते</b> · <b class="neg">${T.loss} हारे</b> · कुल <b class="${cls(T.tot)}">${usd(T.tot)}</b> · spread के बाद <b class="${cls(T.totSp)}">${usd(T.totSp)}</b>${T.quick ? ` · ⚡ ${T.quick} जल्दी पलटे` : ''}</div>` + T.done.map((x, k) => row(x, k + 1)).join('') : '') +
    `<div class="note">हिसाब: संकेत वाली candle के close पर entry, अगले उल्टे संकेत की candle के close पर exit। "spread के बाद" = ${fx(sym, c2Spread(sym))} का spread घटाकर। ⚡ जल्दी पलटा = ${QUICK_BARS} या कम candle में उल्टा संकेत (sideways बाज़ार)। "बीच में" = trade चलते समय candles के high / low से।</div>`;
}

/* v1.0.29: 💰 $100 virtual खाता (har pair + TF alag, localStorage sfp_c2acct) */
export function acctHtml(A, acc, sym, tf, gaps = [], fill = '', full = null){
  if(!A) return '';
  const cls = v => v > 0.004 ? 'pos' : v < -0.004 ? 'neg' : '';
  const from = acc && acc.from ? `${dmy(acc.from)} ${hm(acc.from)} के बाद के trade (नया शुरू किया)` : 'chart पर दिखे पुराने trade से';
  return `<div class="c2acc"><div class="c2ah"><span>💰 Virtual खाता · ${esc(SPECS[sym] ? SPECS[sym].n : sym)} ${esc(TFL[tf] || tf)}</span><b>$${A.bal.toFixed(2)}</b></div>
    <div class="c2al">$${A.bal0} से शुरू · कमाई <b class="${cls(A.pnl)}">${usd(A.pnl)}</b> · spread के बाद बैलेंस <b class="${cls(A.balSp - A.bal0)}">$${A.balSp.toFixed(2)}</b></div>
    <div class="c2al">${A.n} trade · <b class="pos">${A.win} जीते</b> · <b class="neg">${A.loss} हारे</b> · सबसे नीचे $${A.low.toFixed(2)} · सबसे बड़ी गिरावट $${A.dd.toFixed(2)}</div>
    <div class="c2al">गिनती: ${from}${A.first ? ` · पहला trade ${dmy(A.first)} ${hm(A.first)}` : ' · अभी कोई trade बंद नहीं हुआ'}। हर नया बंद trade अपने-आप जुड़ता है (0.01 lot)।</div>
    ${full && full.length ? `<div class="c2al">📦 phone में ${full.length} candle जमा (${dmy(full[0].t)} ${hm(full[0].t)} से) · app बंद रहे तब के BUY / SELL भी खुलने पर अपने असली समय और भाव पर जुड़ते हैं।</div>` : ''}
    ${fill ? `<div class="c2al">${esc(fill)}</div>` : ''}
    ${gaps.length ? `<div class="c2gap">⚠ इस समय का data नहीं मिला (app बंद था और feed में इतनी पुरानी candle नहीं थीं, या बाज़ार बंद था):<br>${gaps.slice(-3).reverse().map(g => `${esc(dmy(g.from))} ${esc(hm(g.from))} से ${esc(dmy(g.to))} ${esc(hm(g.to))} तक`).join('<br>')}${acc && acc.tr ? ` · इस बीच से गुज़रे ${acc.tr.filter(x => gapHit(x, gaps)).length} trade का हिसाब अधूरा हो सकता है` : ''}</div>` : ''}
    <button class="c2rst" id="c2Reset">↺ $${ACCT_START} से नया शुरू</button></div>`;
}

/* ek candle ke 6 एजेंट (dabao to) */
export function pickHtml(r, closed, cur, i, sym, tf){
  const n = closed.length;
  if(cur && i === n) return `<b>चल रही candle (${hm(cur.t)})</b> — अभी बन रही है, इसे गिना नहीं जाता। बंद होने पर इसका vote जुड़ेगा।`;
  const row = r && r.rows[i], x = closed[i]; if(!row || !x) return '';
  const lab = v => v > 0 ? '<b class="pos">✓ BUY</b>' : v < 0 ? '<b class="neg">✗ SELL</b>' : '<b>– साफ़ नहीं</b>';
  const reg = row.reg ? `<b class="${row.reg === 'BUY' ? 'pos' : 'neg'}">${row.reg}</b>` : 'grey (अभी तय नहीं)';
  return `<div class="c2ph"><b>${dmy(x.t)} ${hm(x.t)}</b> · close ${fx(sym, x.c)} · रंग ${reg}${row.sig ? ` · <b class="gold">यहाँ ${row.sig} संकेत</b>` : ''}</div>` +
    AGENTS.map(([k, nm], j) => `<div class="c2pa"><span>${j + 1}. ${esc(nm)}${k === 'htf' ? ' (' + (HTF_NAME[tf] || '') + ')' : ''}</span>${lab(row.votes[j])}</div>`).join('') +
    `<div class="c2ps">BUY ${row.buy}/6 · SELL ${row.sell}/6${row.cand ? ` · ${row.cand} की तरफ़ ${RG_NEED}+` : ''}</div>`;
}

function render(scrollEnd){
  const box = $('c2Box'), note = $('c2Note'), now = $('c2Now'), list = $('c2List');
  if(!box) return;
  const r = C2.r, sym = C2.sym, tf = C2.tf;
  if(!r || !C2.closed){
    box.innerHTML = `<div class="msg">${C2.err ? '⚠ ' + esc(C2.err) : 'Chart नंबर 2 बन रहा है…'}</div>`;
    note.textContent = ''; now.textContent = ''; if(list) list.innerHTML = ''; const tb = $('c2Trades'); if(tb) tb.innerHTML = ''; const ab = $('c2Acct'); if(ab) ab.innerHTML = ''; return;
  }
  const W0 = box.clientWidth || 400, H = box.clientHeight || 300, sc = box.querySelector('.c2s'), keep = sc && !scrollEnd ? sc.scrollLeft : null;
  const o = svgOf(C2.closed, C2.cur, r, sym, W0, H, C2.pick);
  box.innerHTML = `<div class="c2s"><svg id="c2svg" width="${o.W}" height="${H}" viewBox="0 0 ${o.W} ${H}">${o.svg}</svg></div>`;
  const s2 = box.querySelector('.c2s'); s2.scrollLeft = keep != null ? keep : s2.scrollWidth;
  s2.querySelector('svg').addEventListener('click', e => {
    const rc = e.currentTarget.getBoundingClientRect(), i = Math.floor((e.clientX - rc.left - 6) / CW), nAll = C2.closed.length + (C2.cur ? 1 : 0);
    if(i < 0 || i >= nAll) return; C2.pick = i; render(false);
  });
  now.innerHTML = r.now ? `अभी: <b class="${r.now === 'BUY' ? 'pos' : 'neg'}">${r.now === 'BUY' ? '🟢 BUY' : '🔴 SELL'}</b>` : 'अभी: तय नहीं';
  note.innerHTML = `${esc(flipLine(r, TFL[tf]))}<br>${C2.src === 'mt5' ? 'MT5 feed' : 'TwelveData'} · ${hm(C2.at)} · किसी candle को दबाएँ तो उसके 6 एजेंट दिखेंगे।`;
  const tb = $('c2Trades'); if(tb){ const T = lastTrades(C2.rFull || r, C2.full || C2.closed, {per: usdPer(sym), sp: c2Spread(sym), n: 5, last: C2.cur ? C2.cur.c : 0}); tb.innerHTML = tradesHtml(T, sym, C2.gaps)
    const ab = $('c2Acct'); if(ab){ const key = sym + '|' + tf, all = LS.get('c2acct', {}), m = acctMerge(all[key], T.all);
      if(m.added || !all[key]){ all[key] = m.acc; LS.set('c2acct', all) }
      ab.innerHTML = acctHtml(acctStats(m.acc), m.acc, sym, tf, C2.gaps, C2.fill, C2.full);
      const rb = $('c2Reset'); if(rb) rb.onclick = () => {
        if(!confirm(`${SPECS[sym] ? SPECS[sym].n : sym} ${TFL[tf] || tf} का virtual खाता फिर से $${ACCT_START} से शुरू करें? पुराना हिसाब मिट जाएगा, अब से आगे के trade ही जुड़ेंगे।`)) return;
        const A2 = LS.get('c2acct', {}); A2[key] = {start: Date.now(), from: Date.now(), bal0: ACCT_START, tr: []}; LS.set('c2acct', A2); render(false) } } }
  const pk = $('c2Pick'); if(pk) pk.innerHTML = C2.pick >= 0 ? pickHtml(r, C2.closed, C2.cur, C2.pick, sym, tf) : '';
  if(list){
    const L = r.sigs.slice(-20).reverse();
    list.innerHTML = !L.length ? '' : `<summary>📍 संकेत कहाँ मिले (आखिरी ${L.length})</summary>` + L.map(s =>
      `<div class="c2row"><span><b class="${s.dir === 'BUY' ? 'pos' : 'neg'}">${s.dir === 'BUY' ? 'BUY ▲' : 'SELL ▼'}</b> ${dmy(s.t)} ${hm(s.t)}</span><span>${fx(sym, s.px)}</span><span class="${s.move > 0 ? 'pos' : s.move < 0 ? 'neg' : ''}">${s.open ? 'अभी चल रहा ' : 'रंग बदलने तक '}${s.move >= 0 ? '+' : '−'}${fx(sym, Math.abs(s.move))}</span></div>`).join('') +
      `<div class="note">भाव = संकेत वाली candle का close। "रंग बदलने तक" = अगले उल्टे संकेत की candle के close तक चाल (सिर्फ़ देखने के लिए, TP अभी नहीं)।</div>`;
  }
}

/* Analysis ka pair / TF badla (ya pehli baar) */
export function c2Mount(sym, tf, force){
  if(!force && C2.sym === sym && C2.tf === tf && C2.r) return;
  C2.sym = sym; C2.tf = tf; C2.pick = -1;
  if(C2.key !== sym + '|' + tf){ C2.r = null; C2.closed = null; C2.cur = null; C2.err = '' }
  render(true); load(true);
}
const visible = () => { const s = $('s-an'); return !!(s && s.classList.contains('on')) && !(typeof document !== 'undefined' && document.hidden) };
export function c2Boot(){
  clearInterval(C2.timer);
  C2.timer = setInterval(() => { if(visible() && C2.sym) load(false) }, 30e3);
  const box = $('c2Box');
  if(box && typeof ResizeObserver !== 'undefined'){ let w = 0; new ResizeObserver(() => { const nw = box.clientWidth; if(nw && Math.abs(nw - w) > 4){ w = nw; render(false) } }).observe(box) }
}
export const c2Redraw = () => render(false);
