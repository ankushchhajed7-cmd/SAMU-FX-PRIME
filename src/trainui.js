/* SAMU FX PRIME v1.0.26 — 🎓 रोज़ का अभ्यास (UI). Logic: src/train.js.
   User 22 Dec 2026: chart dekh ke BUY / SELL chuno -> 15 मिनट तक app dekhta hai: aapki taraf $0.25 / $0.50 pehle = ✅ सही,
   ulta $1 pehle = ❌ गलत, dono nahi = ⏱ समय खत्म. Phir chart ne faisle ke samay kya dikhaya tha (⚡ card ke hisse) + सबक.
   🔴 Live = abhi ka chart (MT5 feed). ⚡ पुराना chart = pichhla pal, agli 15 one-min candle turant khulti hain (bina intezaar).
   Signal / AUTO / सच्चा record / MT5 — kuch nahi badla; ye alag record `sfp_train` me. */
import {LS, keys, series, quotes, feedStatus, binanceKlines} from './data.js';
import {SPECS} from './symbols.js';
import {MKTS} from './agentrules.js';
import {pressure5, BN_SYM, realFlow, ofCombine} from './pressure.js';
import {notify} from './alerts.js';
import {TRAIN_MS, TRAIN_LOSS, TRAIN_TGTS, usdPer, pxOf, dayIST, judge, teach, lesson, trainStats, replayAt, replayIdx} from './train.js';

const $ = id => document.getElementById(id);
const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const IST = {timeZone: 'Asia/Kolkata'};
const hm = t => new Date(t).toLocaleTimeString('en-IN', {...IST, hour: 'numeric', minute: '2-digit', hour12: true});
const dmy = t => new Date(t).toLocaleDateString('en-IN', {...IST, day: 'numeric', month: 'short'});
const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') };
const fx = (sym, v) => isFinite(v) ? (+v).toFixed(SPECS[sym] ? SPECS[sym].d : 5) : '—';
const usd = v => (v > 0 ? '+' : v < 0 ? '−' : '') + '$' + Math.abs(v || 0).toFixed(2);
const PAIRS = ['USOIL', ...MKTS, 'BTC/USD'];   /* v1.1.3: BTC bhi (📚 STUDY) */
const TF5 = 300e3, TF1 = 60e3;
const RES = {RIGHT: ['✅', 'सही', 'pos'], WRONG: ['❌', 'गलत', 'neg'], TIMEOUT: ['⏱', 'समय खत्म', ''], OPEN: ['⏳', 'चल रहा', '']};

const TR = {mode: LS.get('trmode', 'live'), sym: LS.get('trsym', 'USOIL'), tgt: LS.get('trtgt', 0.5), rec: LS.get('train', []), pend: LS.get('trpend', null),
  bars5: null, bars1: null, live: 0, src: '', at: 0, err: '', busy: false, rp: null, rpPool: null, last: null, ui: null, ctx: {toast: () => {}}};
if(!PAIRS.includes(TR.sym)) TR.sym = 'USOIL';
if(!TRAIN_TGTS.includes(TR.tgt)) TR.tgt = 0.5;
const save = () => { LS.set('train', TR.rec.slice(0, 1000)); LS.set('trpend', TR.pend) };
const visible = () => { const s = $('s-train'); return !!(s && s.classList.contains('on')) && !(typeof document !== 'undefined' && document.hidden) };

let SCALP = null;
async function scalpTab(){ if(SCALP) return SCALP; try{ const r = await fetch('data/scalp-prob.json', {cache: 'no-cache'}); SCALP = r.ok ? await r.json() : {} }catch(e){ SCALP = {} } return SCALP }

/* ---------- data ---------- */
async function getBars(sym, n1 = 60){
  const s = keys();
  await feedStatus(s);
  const g5 = await series(s, sym, '5min', 120, true);
  let g1 = null; try{ g1 = await series(s, sym, '1min', n1, false) }catch(e){ g1 = null }
  let live = 0; try{ const q = (await quotes(s, [sym], true))[sym]; if(q && q.p > 0) live = q.p }catch(e){}
  if(!(live > 0)) live = (g1 && g1.bars.length ? g1.bars : g5.bars).slice(-1)[0].c;
  return {b5: g5.bars, b1: g1 ? g1.bars : [], live, src: g5.src};
}
async function liveTick(sym){ try{ const q = (await quotes(keys(), [sym]))[sym]; return q && q.p > 0 ? +q.p : 0 }catch(e){ return 0 } }
async function addReal(p, sym, now){
  if(!p || !p.of) return;
  const bs = BN_SYM[sym]; if(!bs){ p.of = ofCombine(p.of, null, 'इस pair का Binance data नहीं'); return }
  try{ const real = realFlow(await binanceKlines(bs), {t0: p.t0, now}); p.of = ofCombine(p.of, real, real ? '' : 'Binance volume 0') }
  catch(e){ p.of = ofCombine(p.of, null, e.message) }
}
/* 1-min candles ko 5-min me jodo (bann rahi candle samet) */
function agg5(b1){
  const out = [];
  b1.forEach(b => { const t = Math.floor(b.t / TF5) * TF5, l = out[out.length - 1];
    if(l && l.t === t){ l.h = Math.max(l.h, b.h); l.l = Math.min(l.l, b.l); l.c = b.c } else out.push({t, o: b.o, h: b.h, l: b.l, c: b.c}) });
  return out;
}
function ema(v, n){ const k = 2 / (n + 1); let e = v[0]; return v.map(x => (e = x * k + e * (1 - k))) }

/* ---------- chart (SVG): 5m candles + EMA20 + entry / target / $1 lines ---------- */
function chartSvg(cs, o = {}){
  const W = 440, H = 260, R = 60;
  if(!cs || !cs.length) return `<div class="note" style="padding:40px 10px;text-align:center">chart नहीं</div>`;
  const allE = ema(cs.map(x => x.c), 20);
  const show = cs.slice(-36), E = allE.slice(-36);
  let lo = Math.min(...show.map(x => x.l)), hi = Math.max(...show.map(x => x.h));
  [o.entry, o.tp, o.sl].forEach(v => { if(v > 0){ lo = Math.min(lo, v); hi = Math.max(hi, v) } });
  const pad = (hi - lo) * 0.08 || 1; lo -= pad; hi += pad;
  const y = v => (H - 8) - (v - lo) / (hi - lo) * (H - 16), cw = (W - R) / show.length;
  let g = '';
  show.forEach((x, i) => {
    const cx = i * cw + cw / 2, up = x.c >= x.o, col = up ? '#3ddc84' : '#ff5d5d', fut = o.split && x.t >= o.split;
    const top = y(Math.max(x.o, x.c)), bh = Math.max(1.2, Math.abs(y(x.o) - y(x.c)));
    g += `<line x1="${cx}" x2="${cx}" y1="${y(x.h)}" y2="${y(x.l)}" stroke="${col}" stroke-width="1.2" opacity="${fut ? 0.9 : 1}"/>`;
    g += `<rect x="${cx - cw * 0.34}" y="${top}" width="${cw * 0.68}" height="${bh}" fill="${fut ? 'none' : col}" stroke="${col}" stroke-width="${fut ? 1.4 : 0}" rx="1"/>`;
  });
  g += `<polyline fill="none" stroke="#2ec4b6" stroke-width="1.6" opacity=".9" points="${E.map((v, i) => `${i * cw + cw / 2},${y(v)}`).join(' ')}"/>`;
  if(o.split){ const k = show.findIndex(x => x.t >= o.split); if(k >= 0){ const xx = k * cw; g += `<line x1="${xx}" x2="${xx}" y1="0" y2="${H}" stroke="#e9c46a" stroke-dasharray="3 3" opacity=".7"/><text x="${xx + 3}" y="14" fill="#e9c46a" font-size="11">फ़ैसला</text>` } }
  const lv = (v, c, t, dash) => v > 0 ? `<line x1="0" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${c}" stroke-width="1.3" ${dash ? 'stroke-dasharray="5 4"' : ''}/><rect x="${W - R + 2}" y="${y(v) - 9}" width="${R - 4}" height="18" rx="4" fill="${c}"/><text x="${W - R / 2}" y="${y(v) + 4}" fill="#111" font-size="10.5" font-weight="700" text-anchor="middle">${t}</text>` : '';
  g += lv(o.tp, '#3ddc84', o.tpT || 'TARGET', true) + lv(o.sl, '#ff5d5d', '−$1', true) + lv(o.entry, '#e9c46a', o.entryT || 'ENTRY', false);
  if(o.live > 0 && !o.entry){ const yy = y(o.live); g += `<line x1="0" x2="${W - R}" y1="${yy}" y2="${yy}" stroke="#f3efe6" stroke-width=".8" stroke-dasharray="2 3" opacity=".6"/><rect x="${W - R + 2}" y="${yy - 9}" width="${R - 4}" height="18" rx="4" fill="#f3efe6"/><text x="${W - R / 2}" y="${yy + 4}" fill="#111" font-size="10.5" font-weight="700" text-anchor="middle">${esc(o.liveT || '')}</text>` }
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="5 मिनट candle chart">${g}</svg>`;
}

/* ---------- screen ---------- */
function shell(){
  const box = $('s-train'); if(!box || box.dataset.built) return; box.dataset.built = '1';
  box.innerHTML = `
  <div class="card trhead"><b>🎓 रोज़ का अभ्यास — आँख तेज़ करें</b>
   <div class="note">Chart देखें → <b>BUY</b> या <b>SELL</b> दबाएँ → 15 मिनट तक app देखेगा: आपकी तरफ़ target पहले = ✅ सही, उल्टा $1 पहले = ❌ गलत। फिर बताएगा कि chart में क्या दिख रहा था। Spread अभी नहीं गिनते, कोई असली trade नहीं होता।</div>
   <div class="seg" id="trMode" style="margin-top:10px"><button data-k="live">🔴 Live chart</button><button data-k="replay">⚡ पुराना chart (तुरंत)</button></div>
   <div class="chips" id="trPairs" style="margin-top:8px"></div>
   <div class="trtg"><span>🎯 Target</span><div class="chips" id="trTgt"></div><span class="note" style="margin:0">रोक: उल्टा $1</span></div>
  </div>
  <div id="trStat"></div>
  <div class="card trchart"><div class="trtop"><b id="trPx">—</b><span id="trInfo" class="note" style="margin:0;text-align:right"></span></div><div id="trSvg" class="trsvg"></div><div class="note" id="trLeg" style="margin:4px 0 0">🟢🔴 5m candle · <span style="color:#2ec4b6">━ EMA20</span></div></div>
  <button class="big" id="trGo">🔍 ANALYSIS · chart दो</button>
  <div class="trbtns"><button class="trb buy" id="trBuy" disabled>🟢 BUY</button><button class="trb sell" id="trSell" disabled>🔴 SELL</button></div>
  <div class="note" id="trMsg"></div>
  <div id="trNow"></div>
  <div id="trRes"></div>
  <div class="card"><b>📜 पिछले फ़ैसले</b><div class="note">दबाएँ = उस फ़ैसले की जाँच और सबक।</div><div id="trList"></div></div>
  <div class="card"><b>📊 Chart कितना साथ था, तब कितने सही</b><div class="note">⚡ card के 6 वाले नियम (4 हिस्से + order flow + RSI) में से फ़ैसले के समय कितने आपकी तरफ़ थे।</div><div id="trSix"></div></div>`;
  $('trMode').onclick = e => { const b = e.target.closest('[data-k]'); if(!b || TR.busy) return; TR.mode = b.dataset.k; LS.set('trmode', TR.mode); TR.rp = null; TR.last = null; render(); if(TR.mode === 'live') loadLive() };
  $('trPairs').onclick = e => { const b = e.target.closest('[data-p]'); if(!b || TR.busy) return; TR.sym = b.dataset.p; LS.set('trsym', TR.sym); TR.rp = null; TR.rpPool = null; TR.bars5 = null; render(); if(TR.mode === 'live') loadLive() };
  $('trTgt').onclick = e => { const b = e.target.closest('[data-t]'); if(!b) return; TR.tgt = +b.dataset.t; LS.set('trtgt', TR.tgt); render() };
  $('trGo').onclick = () => TR.mode === 'replay' ? newReplay() : loadLive(true);
  $('trBuy').onclick = () => decide('BUY');
  $('trSell').onclick = () => decide('SELL');
}
function render(){
  shell();
  const busyPend = !!(TR.pend && TR.mode === 'live');
  [...$('trMode').children].forEach(b => b.classList.toggle('on', b.dataset.k === TR.mode));
  $('trPairs').innerHTML = PAIRS.map(p => `<button class="chip${p === TR.sym ? ' on' : ''}" data-p="${p}">${SPECS[p].n}</button>`).join('');
  $('trTgt').innerHTML = TRAIN_TGTS.map(t => `<button class="chip${t === TR.tgt ? ' on' : ''}" data-t="${t}">$${t.toFixed(2)}</button>`).join('');
  $('trGo').textContent = TR.mode === 'replay' ? (TR.rp && !TR.rp.done ? '🔄 दूसरा पुराना chart' : '⚡ पुराना chart दो') : '🔍 ANALYSIS · chart दो';
  $('trGo').disabled = TR.busy || (TR.mode === 'replay' && TR.rp && TR.rp.anim);
  const canPick = !TR.busy && (TR.mode === 'replay' ? !!(TR.rp && !TR.rp.dir) : !!(TR.bars5 && !TR.pend && TR.sym === TR.barsSym));
  $('trBuy').disabled = $('trSell').disabled = !canPick;
  $('trMsg').textContent = TR.err ? '⚠ ' + TR.err : busyPend ? '' : canPick ? `${SPECS[TR.sym].n} · ${TR.mode === 'replay' ? 'पुराना chart' : 'live'} · target $${TR.tgt.toFixed(2)} (भाव ${fx(TR.sym, pxOf(TR.sym, TR.tgt))} चलना) · रोक $1 (भाव ${fx(TR.sym, pxOf(TR.sym, TRAIN_LOSS))})` : '';
  statUI(); chartUI(); nowUI(); listUI();
  if(TR.last) $('trRes').innerHTML = resHtml(TR.last, true); else if(!TR.pend) $('trRes').innerHTML = '';
}
function statUI(){
  const st = trainStats(TR.rec), t = st.today, a = st.all, pc = v => v == null ? '—' : v + '%';
  const bar = Math.min(100, Math.round(t.n / st.goal * 100));
  $('trStat').innerHTML = `<div class="stats">
    <div><b>${t.n}/${st.goal}</b>आज के फ़ैसले</div>
    <div><b>${pc(t.pct)}</b>आज सही (${t.right}✅ ${t.wrong}❌${t.to ? ' ' + t.to + '⏱' : ''})</div>
    <div><b>🔥${st.streak}</b>लगातार सही · सबसे ज़्यादा ${st.best}</div></div>
    <div class="trgoal"><i style="width:${bar}%"></i></div>
    <div class="note" style="margin-top:4px">कुल: ${a.n} फ़ैसले · सही ${pc(a.pct)} · Live ${pc(st.live.pct)} (${st.live.n}) · पुराना chart ${pc(st.replay.pct)} (${st.replay.n})</div>`;
  $('trSix').innerHTML = `<div class="trsixt"><div class="h"><span>6 में से साथ</span><span>फ़ैसले</span><span>सही %</span></div>${st.six.map(r => `<div><span>${r.l}</span><span>${r.n}</span><span>${pc(r.pct)}</span></div>`).join('')}</div>
    <div class="note">ज़्यादा फ़ैसले होने पर दिखेगा कि chart साथ होने पर आप कितनी बार सही होते हैं। 20+ फ़ैसले के बाद ही इस पर भरोसा करें।</div>`;
}
function chartUI(){
  const svg = $('trSvg'), sym = TR.sym;
  if(TR.mode === 'replay'){
    const r = TR.rp;
    if(!r){ svg.innerHTML = `<div class="note" style="padding:50px 12px;text-align:center">"⚡ पुराना chart दो" दबाएँ — पिछले घंटों का कोई एक पल आएगा। BUY / SELL चुनते ही अगले 15 मिनट तुरंत खुलेंगे।</div>`; $('trPx').textContent = '—'; $('trInfo').textContent = ''; return }
    const shown = r.dir ? agg5([...r.b1, ...r.after.slice(0, r.k || 0)]) : null;
    const cs = r.dir ? [...r.c5.filter(b => b.t < (shown[0] ? shown[0].t : Infinity)), ...shown] : r.b5;
    const o = r.dir ? {entry: r.live, tp: r.dir === 'BUY' ? r.live + pxOf(sym, r.tgt) : r.live - pxOf(sym, r.tgt), sl: r.dir === 'BUY' ? r.live - pxOf(sym, TRAIN_LOSS) : r.live + pxOf(sym, TRAIN_LOSS), split: r.T, tpT: '+$' + r.tgt.toFixed(2)} : {live: r.live, liveT: fx(sym, r.live)};
    svg.innerHTML = chartSvg(cs, o);
    $('trPx').textContent = fx(sym, r.dir && r.k ? r.after[Math.min(r.k, r.after.length) - 1].c : r.live);
    $('trInfo').textContent = `पुराना chart · ${dmy(r.T)} ${hm(r.T)} IST`;
    return;
  }
  if(!TR.bars5 || TR.barsSym !== sym){ svg.innerHTML = `<div class="note" style="padding:50px 12px;text-align:center">${TR.busy ? 'chart आ रहा है…' : '"🔍 ANALYSIS · chart दो" दबाएँ'}</div>`; $('trPx').textContent = '—'; $('trInfo').textContent = ''; return }
  const cs = TR.bars5.slice(), last = cs[cs.length - 1], live = TR.live;
  if(last && live > 0 && last.t + TF5 > Date.now()){ cs[cs.length - 1] = {...last, c: live, h: Math.max(last.h, live), l: Math.min(last.l, live)} }
  const p = TR.pend && TR.pend.sym === sym ? TR.pend : null;
  const o = p ? {entry: p.entry, tp: p.tp, sl: p.sl, tpT: '+$' + p.tgt.toFixed(2), split: p.at} : {live, liveT: fx(sym, live)};
  svg.innerHTML = chartSvg(cs, o);
  $('trPx').textContent = fx(sym, live);
  const ct = Math.floor(Date.now() / TF5) * TF5;
  $('trInfo').textContent = `${TR.src === 'mt5' ? '● MT5 feed' : 'TwelveData'} · इस 5m candle के ${mmss(ct + TF5 - Date.now())} बाकी`;
}
function nowUI(){
  const p = TR.pend, box = $('trNow');
  if(!p){ box.innerHTML = ''; return }
  const sym = p.sym, j = p.j || {}, left = p.at + TRAIN_MS - Date.now();
  box.innerHTML = `<div class="card final trpend"><div class="fh"><div><div class="lbl">आपका फ़ैसला · ${esc(SPECS[sym].n)} · ${hm(p.at)}</div><div class="dir ${p.dir}">${p.dir}</div></div><div class="badge b-wk blink">⏳ जाँच चालू</div></div>
    <div class="lv"><div><span class="lbl">Entry</span><b>${fx(sym, p.entry)}</b></div><div><span class="lbl">अभी</span><b class="${(j.usd || 0) >= 0 ? 'pos' : 'neg'}">${usd(j.usd || 0)}</b></div>
    <div><span class="lbl">✅ Target ${usd(p.tgt)}</span><b>${fx(sym, p.tp)}</b></div><div><span class="lbl">❌ रोक −$1</span><b>${fx(sym, p.sl)}</b></div></div>
    <div class="timer">⏱ ${mmss(left)} बाकी (15 मिनट) · सबसे ज़्यादा आपकी तरफ़ ${usd(j.mfe || 0)} · उल्टा ${usd(-(j.mae || 0))}</div>
    <div class="note">App बंद कर सकते हैं — खोलने पर MT5 की 1-min candles से जाँच पूरी हो जाएगी। Chart ने क्या दिखाया, वो नतीजे के बाद दिखेगा।</div></div>`;
  if(TR.mode !== 'live' && sym) box.querySelector('.note').insertAdjacentHTML('beforeend', ' (ये Live का फ़ैसला है।)');
}
function ptMark(x, dir){ return x.side === dir ? '<b class="pos">✓ साथ</b>' : x.side === '–' ? '<b>– बराबर</b>' : '<b class="neg">✗ उल्टा</b>' }
function resHtml(e, big){
  const [ic, nm, cl] = RES[e.res] || RES.OPEN, s = e.snap || {}, sym = e.sym, L = lesson(e);
  const took = e.done ? mmss(e.done - e.at) : '';
  const head = e.res === 'RIGHT' ? `${usd(e.tgt)} पहले लगा${took ? ' · ' + took + ' में' : ''}` : e.res === 'WRONG' ? `उल्टा $1 पहले लगा${took ? ' · ' + took + ' में' : ''}${e.both ? ' (एक ही candle में दोनों — गलत गिना)' : ''}` : e.res === 'TIMEOUT' ? `15 मिनट में न target, न $1 · आख़िरी भाव ${fx(sym, e.px)} (${usd(e.usd)})${e.nodata ? ' · candles नहीं मिलीं' : ''}` : '';
  const app = s.app && e.app5 ? `<div class="trapp">⚡ App का 5m: <b class="${s.app.dir === 'BUY' ? 'pos' : 'neg'}">${s.app.even ? 'बराबर' : s.app.dir + ' ' + s.app.conf + '%'}</b>${s.app.even ? '' : ` → ${(RES[e.app5] || RES.OPEN)[0]} ${(RES[e.app5] || RES.OPEN)[1]}`}</div>` : '';
  return `<div class="card ${big ? 'final ' : ''}trres ${e.res}">
    <div class="fh"><div><div class="lbl">${esc(SPECS[sym] ? SPECS[sym].n : sym)} · ${e.mode === 'replay' ? 'पुराना chart ' + dmy(e.at) : e.mode === 'study' ? '📈 STUDY (TradingView)' + (e.by ? ' · ' + esc(e.by) : '') : 'Live'} · ${hm(e.at)}</div><div class="dir ${e.dir}">${e.dir}</div></div><div class="trbig ${cl}">${ic} ${nm}</div></div>
    <div class="trhd">${esc(head)}</div>
    <div class="note" style="margin:4px 0">Entry ${fx(sym, e.entry)} · target ${usd(e.tgt)} · सबसे ज़्यादा आपकी तरफ़ ${usd(e.mfe || 0)} · उल्टा ${usd(-(e.mae || 0))}</div>
    ${app}
    ${L.length ? `<div class="trles"><b>📝 सबक</b>${L.map(x => `<div>• ${esc(x)}</div>`).join('')}</div>` : ''}
    ${(s.pts || []).length ? `<div class="trpts"><div class="lbl">फ़ैसले के समय chart (${e.dir} के लिए) · ⚡ 6 वाला नियम: <b>${s.six}/6 साथ</b></div>${s.pts.map(x => `<div class="trpt"><div><b>${esc(x.n)}</b><span>${esc(x.t)}</span></div>${ptMark(x, e.dir)}</div>`).join('')}</div>` : '<div class="note">इस फ़ैसले के समय की जाँच नहीं बनी (data कम था)।</div>'}
  </div>`;
}
function listUI(){
  const L = TR.rec.slice(0, 20);
  $('trList').innerHTML = L.length ? L.map(e => { const [ic, nm, cl] = RES[e.res] || RES.OPEN;
    return `<details class="trrow"><summary><span>${ic} <b class="${e.dir === 'BUY' ? 'pos' : 'neg'}">${e.dir}</b> ${esc(SPECS[e.sym] ? SPECS[e.sym].n : e.sym)} · $${(+e.tgt).toFixed(2)}${e.mode === 'replay' ? ' · पुराना' : e.mode === 'study' ? ' · 📈 STUDY' : ''}</span><span class="${cl}">${nm} ${e.res === 'TIMEOUT' ? usd(e.usd) : ''}</span><small>${dmy(e.at)} ${hm(e.at)}</small></summary>${resHtml(e, false)}</details>` }).join('')
    : '<div class="note">अभी कोई फ़ैसला नहीं। ऊपर chart लेकर BUY या SELL दबाएँ।</div>';
}

/* ---------- 🔴 Live ---------- */
async function loadLive(force){
  if(TR.busy) return;
  const sym = TR.sym;
  if(!force && TR.bars5 && TR.barsSym === sym && Date.now() - TR.at < 4000) return;
  TR.busy = true; TR.err = ''; render();
  try{ const d = await getBars(sym); if(sym !== TR.sym) return; TR.bars5 = d.b5; TR.bars1 = d.b1; TR.live = d.live; TR.src = d.src; TR.barsSym = sym; TR.at = Date.now() }
  catch(e){ TR.err = `${SPECS[sym].n} का chart नहीं मिला: ${e.message}${sym === 'USOIL' ? ' (USOIL सिर्फ़ MT5 feed से आता है)' : ''}` }
  finally{ TR.busy = false; render() }
}
async function decide(dir, o = {}){
  if(!o.sym && TR.mode === 'replay') return decideReplay(dir);
  if(TR.busy || TR.pend) return false;
  const sym = o.sym || TR.sym; TR.busy = true; TR.err = ''; render();
  try{
    const d = await getBars(sym), now = Date.now(), entry = d.live;
    TR.bars5 = d.b5; TR.bars1 = d.b1; TR.live = entry; TR.barsSym = sym; TR.at = now;
    let snap = null;
    try{ const p = pressure5({b1: d.b1, b5: d.b5, live: entry, now, sym, T: sym === 'XAU/USD' ? await scalpTab() : null}); await addReal(p, sym, now);
      snap = teach(p, d.b5.filter(b => b.t + TF5 <= now), entry, dir) }catch(e){ snap = null }
    const per = usdPer(sym), tp = dir === 'BUY' ? entry + TR.tgt / per : entry - TR.tgt / per, sl = dir === 'BUY' ? entry - TRAIN_LOSS / per : entry + TRAIN_LOSS / per;
    TR.pend = {id: 'T' + now.toString(36), at: now, day: dayIST(now), sym, dir, entry, tgt: TR.tgt, per, tp, sl, snap, mode: o.mode || 'live', by: o.by || '', ticks: [], j: null};
    TR.last = null; save(); return true;
  }catch(e){ TR.err = 'भाव नहीं मिला, फ़ैसला दर्ज नहीं हुआ: ' + e.message; return false }
  finally{ TR.busy = false; render() }
}
/* jaanch: har 2.5 sec bhaav (tick), har 15 sec 1-min candles */
let lastBars = 0, checking = false;
async function check(){
  const p = TR.pend; if(!p || checking) return;
  checking = true;
  try{
    const now = Date.now();
    if(now - p.at < TRAIN_MS + 5000){ const t = await liveTick(p.sym); if(t > 0){ p.ticks.push([now, t]); if(p.ticks.length > 500) p.ticks = p.ticks.slice(-500); if(p.sym === TR.sym) TR.live = t } }
    let bars = p.bars || [];
    if(now - lastBars > 15000 || now >= p.at + TRAIN_MS){
      lastBars = now;
      try{ const g = await series(keys(), p.sym, '1min', 60, false); bars = g.bars.filter(b => b.t >= p.at - TF1).map(b => ({t: b.t, o: b.o, h: b.h, l: b.l, c: b.c})); p.bars = bars }catch(e){}
    }
    const ticks = p.ticks.map(([t, v]) => ({t, p: v}));
    const j = judge({dir: p.dir, entry: p.entry, t0: p.at, tgtUsd: p.tgt, per: p.per, ticks, bars, now});
    /* 15 मिनट पूरे: aakhri minute ki candle aa jaaye tab band karo (90 sec tak intezaar), taaki aakhri minute ka high / low chhoote nahi */
    if(j.res === 'TIMEOUT' && now < p.at + TRAIN_MS + 90e3 && !bars.some(b => b.t + TF1 >= p.at + TRAIN_MS)){ j.res = 'OPEN' }
    p.j = j;
    if(j.res !== 'OPEN') finish(p, j, ticks, bars);
    else save();
  }finally{ checking = false }
  if(visible()){ chartUI(); nowUI() }
}
function finish(p, j, ticks, bars){
  const s = p.snap, a = s && s.app && !s.app.even ? judge({dir: s.app.dir, entry: p.entry, t0: p.at, tgtUsd: p.tgt, per: p.per, ticks, bars, now: Date.now()}).res : '';
  const e = {id: p.id, at: p.at, day: p.day, sym: p.sym, dir: p.dir, entry: p.entry, tgt: p.tgt, mode: p.mode, by: p.by || '', snap: s, res: j.res, done: j.at, px: j.px, usd: j.usd, mfe: j.mfe, mae: j.mae, both: !!j.both, nodata: !!j.nodata, app5: a === 'OPEN' ? 'TIMEOUT' : a};
  TR.rec.unshift(e); TR.pend = null; TR.last = e; save();
  const [ic, nm] = RES[e.res];
  const msg = {title: `${ic} अभ्यास: ${nm} · ${SPECS[e.sym].n} ${e.dir}`, body: e.res === 'TIMEOUT' ? `15 मिनट पूरे, ${usd(e.usd)}` : `${e.res === 'RIGHT' ? usd(e.tgt) : '−$1'} पहले लगा। App खोलकर सबक देखें।`, tag: 'sfp-train-' + e.id};
  if((LS.get('cfg', {}) || {}).alert) notify(msg, TR.ctx.toast); else TR.ctx.toast(msg.title);
  if(visible()) render();
}

/* ---------- ⚡ पुराना chart ---------- */
async function newReplay(){
  if(TR.busy) return;
  const sym = TR.sym; TR.busy = true; TR.err = ''; TR.last = null; render();
  try{
    if(!TR.rpPool || TR.rpPool.sym !== sym || Date.now() - TR.rpPool.at > 5 * 60e3){
      const d = await getBars(sym, 500);
      const b1 = d.b1.filter(b => b.t + TF1 <= Date.now()), b5 = d.b5;
      TR.rpPool = {sym, at: Date.now(), b1, b5, idx: replayIdx(b1, b5), used: []};
    }
    const P = TR.rpPool;
    if(!P.idx.length) throw new Error('पुरानी 1-min candles कम हैं (feed में ' + P.b1.length + ' हैं) — Live chart से अभ्यास करें');
    let free = P.idx.filter(i => !P.used.includes(i)); if(!free.length){ P.used = []; free = P.idx }
    const i = free[Math.floor(Math.random() * free.length)]; P.used.push(i);
    TR.rp = {...replayAt(P.b1, P.b5, i), sym, tgt: TR.tgt, dir: null, k: 0};
  }catch(e){ TR.err = e.message; TR.rp = null }
  finally{ TR.busy = false; render() }
}
function decideReplay(dir){
  const r = TR.rp; if(!r || r.dir || r.anim) return;
  const sym = r.sym; r.dir = dir; r.tgt = TR.tgt; r.anim = true;
  let snap = null;
  try{ const p = pressure5({b1: r.b1, b5: r.b5, live: r.live, now: r.T, sym, T: null}); p.of = ofCombine(p.of, null, 'पुराना chart: Binance नहीं'); snap = teach(p, r.c5, r.live, dir) }catch(e){ snap = null }
  const per = usdPer(sym), j = judge({dir, entry: r.live, t0: r.T, tgtUsd: r.tgt, per, bars: r.after, now: r.T + TRAIN_MS});
  const a = snap && !snap.app.even ? judge({dir: snap.app.dir, entry: r.live, t0: r.T, tgtUsd: r.tgt, per, bars: r.after, now: r.T + TRAIN_MS}).res : '';
  const stopK = j.res === 'TIMEOUT' ? r.after.length : r.after.findIndex(b => Math.min(b.t + TF1, r.T + TRAIN_MS) >= j.at) + 1;
  const e = {id: 'R' + Date.now().toString(36), at: r.T, day: dayIST(Date.now()), sym, dir, entry: r.live, tgt: r.tgt, mode: 'replay', snap, res: j.res, done: j.at, px: j.px, usd: j.usd, mfe: j.mfe, mae: j.mae, both: !!j.both, nodata: !!j.nodata, app5: a};
  render();
  const step = () => {
    r.k++; chartUI();
    if(r.k < Math.max(1, stopK)) return setTimeout(step, 220);
    r.anim = false; r.done = true; TR.rec.unshift(e); TR.last = e; save(); render();
    const rs = $('trRes'); if(rs && rs.scrollIntoView) rs.scrollIntoView({behavior: 'smooth', block: 'start'});
  };
  setTimeout(step, 150);
}

/* ---------- bahar se ---------- */
export function trainUI(){ render(); if(TR.mode === 'live' && !TR.busy) loadLive() }
let booted = false;
export function trainBoot(ctx){
  if(booted) return; booted = true; Object.assign(TR.ctx, ctx || {});
  setInterval(() => { if(TR.pend) check() }, 2500);
  setInterval(() => { if(visible() && TR.mode === 'live' && !TR.pend && TR.bars5 && Date.now() - TR.at > 5000) loadLive() ; else if(visible()) chartUI() }, 5000);
  if(TR.pend) setTimeout(check, 1500);
}
/* v1.0.38 (user 23 Dec: "चार्ट नंबर वन ट्रेडिंग व्यू ... उसके बाजू में एक एनालिसिस या स्टडी वाला एक बटन ... अभ्यास में अपना रिकॉर्ड जुड़ जाएगा। सही है गलत"):
   Chart 1 (असली TradingView) ke paas 📈 STUDY: usi pair par abhi ke live bhaav se ek अभ्यास faisla — wahi 15 मिनट / $0.25-$0.50 / −$1 jaanch,
   record 🎓 अभ्यास page par hi (mode 'study'). by = 'आप' ya '🧠 AI'. -> {ok, why} */
export async function trainStudy(sym, dir, by = 'आप'){
  if(!PAIRS.includes(sym)) return {ok: false, why: `${SPECS[sym] ? SPECS[sym].n : sym} अभ्यास में नहीं है`};
  if(TR.pend) return {ok: false, why: `एक अभ्यास पहले से चल रहा है (${SPECS[TR.pend.sym] ? SPECS[TR.pend.sym].n : TR.pend.sym} ${TR.pend.dir}) — 15 मिनट बाद या उसका नतीजा आने पर`};
  if(TR.busy) return {ok: false, why: 'अभ्यास page अभी भाव ला रहा है, 2 सेकंड बाद दबाएँ'};
  const ok = await decide(dir, {sym, mode: 'study', by});
  return ok ? {ok: true, why: ''} : {ok: false, why: TR.err || 'दर्ज नहीं हुआ'};
}
export const trainBusy = () => !!TR.pend;
/* tests ke liye */
export const _TR = TR;
