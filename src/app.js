/* SAMU FX PRIME — app (UI). v1.0.31: 🧠 MASTER AI BRAIN (src/brain.js) — 9 agent गोले में, strict faisla; Chart 2 abhi band (C2_ON). v1.0.27: 📊 chart नंबर 2 (src/chart2.js + src/regime.js). Ek 🔍 ANALYSIS = 8 kadam -> EK faisla (pipeline.js). News lock (news.js). Paper + ✋ मैंने ट्रेड लिया.
   v1.0.6 (user 17 Dec 2026): 🚀 MT5 पर भेजो chalu — sirf button + confirm par, PERSONAL FX EA (Firebase /personalfx/orders), src/mt5.js. */
import {LS, keys, fbUrl, series, quotes, feedStatus, feedDiag, ALIAS, brokerName, binanceKlines, feedAllBars, feedBars, feedLive, feedKey} from './data.js';
import {EX_TF, EX_N, mergeLive, exSvg, ohlcTxt, barAt, feedSource, agoTxt} from './exchart.js';   /* v1.1.11 📈 Exness chart */
import {SPECS, fromName, pipUsd, FEED_ONLY, FX} from './symbols.js';
import {analyze} from './engine.js';
import {analyzeMarket, MKTS, spOf, engName} from './agentrules.js';
import {analyzeAll, pickOne, newTrade, feedTrade, manualClose, tradeStats, patName} from './patternrules.js';
import {aiShot, aiJudge, aiVoice, voiceText} from './ai.js';
import {loadNews, newsLock} from './news.js';
import {decideFinal, ctxLine} from './pipeline.js';
import {pressure5, ofLine, BN_SYM, realFlow, ofCombine, rsiLine, rsiOk, sixCount} from './pressure.js';
import {addEntry, feedLedger, ledgerStats, verify, toCSV} from './ledger.js';
import {msgOf, notify, askPerm, permOf, canNotify, ring, TONES, unlockAudio, cancelRings, sigPlan, sigFresh, SIG_SECS, bgStart, bgStop, bgState, bgResume} from './alerts.js';
import {accounts, chosenAccts, acctName, buildOrder, orderKey, putOrder, getOrder, ORDER_ST, myOrders, hintOf, lotNote } from './mt5.js';
import {trainUI, trainBoot, trainStudy, trainBusy} from './trainui.js';   /* v1.0.26 🎓 रोज़ का अभ्यास (v1.0.38: 📚 STUDY Chart 1 se) */
import {c2Mount, c2Boot, c2Redraw} from './chart2.js';   /* v1.0.27 📊 chart नंबर 2: रंग वाला BUY / SELL — v1.0.31: band (C2_ON), code bacha hai */
import {spreadOf, addBrain, feedBrain, brainStats} from './brain.js';   /* v1.0.31 🧠 (v1.0.38: brain() ka faisla band, code bacha) */
import {brain5} from './brain5.js';   /* v1.0.38: faisla purane 5m card se */
import {brainSvg5} from './brainsvg.js';
import {council} from './council.js';   /* v1.1.0 🏛 AI COUNCIL: 10 agent + Chief AI (user 25 Dec: Design B) */
import {chatHtml, boardHtml, decisionHtml, gridHtml, groupGridHtml, icon as coIcon} from './councilui.js';
import {trendState, trendSvg, trendHead} from './trend.js';   /* v1.1.8 📈 trend line */
import {marketState} from './market.js';   /* v1.1.1 🔒 बाज़ार बंद (छुट्टी / शनि-रवि / gold-oil break / रुका data) */
import {parseKeys, keysLink} from './keyslink.js';   /* v1.1.1 📋 laptop link */
import {chiefHtml, cardsHtml, footHtml} from './deskui.js';   /* v1.1.2 laptop = Design A (Command Center) */
import {usdPer} from './train.js';
import {BC_URL, BC_FB, pageHtml, bcValid, liyaJod, liyaTap} from './badichaal.js';   /* v1.2.0 📈 बड़ी चाल */
import {ED_URL, demoHtml, edValid} from './emademo.js';   /* v1.1.12 📈 EMA Demo */
import {ofInit} from './orderflowpage.js';
import {voInit} from './voicepage.js';   /* v1.1.20 🎙 बोलकर order */   /* v1.1.14 💧 ऑर्डर फ्लो */
import {scanAll} from './screener.js';
import {scanChips} from './screenerui.js';   /* v1.1.4 📡 Screener (user 27 Dec: sirf STRONG BULLISH / STRONG BEARISH) */
import {screenerHtml} from './screenerui.js';
import {IW, INSTAFOREX_MT4, encPw, checkForm, dispatchBody, pickRun, runLine, scanWhy, buildReport, reportHtml, reportText, ghErr, tokenVerdict, isWatched, watchBody, dailyHtml} from './investor.js';

export const VERSION = '1.2.0';
/* v1.2.0 (user 1 Jan 2027: "ये नया पेज बना देना, नया ऑप्शन बना देना"): 📈 बड़ी चाल page (src/badichaal.js) — paper signal + "मैंने लिया / नहीं लिया"; Gold ke 2 link "और" me gaye. */
/* v1.1.24 (user 30 Dec): 🎙 page — Exness chart pe chhoo kar order: popup me sirf sahi types, type dabate hi order (DEMO default, REAL par confirm), bolna bhi saath */
/* v1.1.23 (user 30 Dec, photo): 🎙 page — mic + chart ek nazar me (patli mic line, chart baaki screen, order neeche se sheet me) */
/* v1.1.22 (user 30 Dec): 🎙 page par 📈 Exness | TradingView switch + bolkar chart command (S/R, trend line, EMA, RSI, सब हटाओ) — src/voicechart.js; exSvg me overlay (ov) */
/* v1.1.21 (user 30 Dec, photo): 🎙 page ka TradingView chart bada — baayen tools ki patti + neeche ka note hataya, EMA / RSI wahi */
/* v1.1.20 (user 30 Dec): 🎙 बोलो page — bolkar order (src/voice.js, voicepage.js): padhkar dikhana, jaanch, app ki raay (council), aapka ✓ -> PERSONAL FX (purana raasta, EA ke niyam) */
/* v1.1.14 (user 29 Dec): 💧 ऑर्डर फ्लो · BTC 5m page (src/orderflow.js, orderflowui.js, orderflowpage.js) — pehle minute par 5 check, ANALYSIS / AUTO / TONE, paper record, MT5 DEMO (PERSONAL FX v11.33 Strategy 9) */
/* v1.1.12 (user 29 Dec): 📈 EMA Demo — EA जाँच tab me $100 ke paper khaate (Lab ka GitHub Action, src/emademo.js). Sirf dikhana, koi order nahi. */
/* v1.1.11 (user 28 Dec): Chart नंबर 1 me 📈 Exness / TradingView switch — Exness = VPS ke Exness MT5 (Data Feed EA, Firebase /feed) ki 5m candles + bid / ask / spread se app ka apna chart (US OIL, gold, BTC aur baaki pair) */
const $ = id => document.getElementById(id);
const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const TFS = [['5min', '5m'], ['15min', '15m'], ['1h', '1H']];
const TFMS = {'1min': 60e3, '5min': 300e3, '15min': 900e3, '1h': 3600e3};
const IST = {timeZone: 'Asia/Kolkata'};
const hm = t => new Date(t).toLocaleTimeString('en-IN', {...IST, hour: 'numeric', minute: '2-digit', hour12: true});
/* v1.1.10 (user photo): "अगली बड़ी news ... 8:15 pm" aaj ki nahi thi par din nahi likha tha — ab aaj nahi to din bhi (जैसे "कल 8:15 pm", "31 Dec 8:15 pm") */
const dayKey = t => Math.floor((t + 5.5 * 3600e3) / 864e5);
const dhm = t => { const d = dayKey(t) - dayKey(Date.now()); return (d === 0 ? '' : d === 1 ? 'कल ' : new Date(t).toLocaleDateString('en-IN', {...IST, day: 'numeric', month: 'short'}) + ' ') + hm(t) };
const fx = (sym, v) => isFinite(v) ? (+v).toFixed(SPECS[sym] ? SPECS[sym].d : 5) : '—';
const short = sym => SPECS[sym].n;
/* v1.0.13 (user 17 Dec: US30 ka analysis, trade USOIL par - galti): kaun sa pair, bada aur saaf */
const pairTag = sym => `<div class="ptag">📍 <b>${esc(SPECS[sym].n)}</b><span>${esc(SPECS[sym].title)}</span></div>`;
const closed = (b, tf, now) => (b || []).filter(x => x.t + TFMS[tf] <= now);
function toast(m){ const t = $('toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(toast.h); toast.h = setTimeout(() => t.style.display = 'none', 2800) }
const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') };

const TVI = {'5min': '5', '15min': '15', '1h': '60'};
const UI_PAIRS = ['USOIL', 'XAU/USD', 'BTC/USD', ...FX];   /* v1.1.3 (user 26 Dec: "लैपटॉप वर्जन में BTC का पेयर ऐड करना"): BTCUSD (Exness BTCUSDm) */   /* v1.1.0 (user 25 Dec: "यूएस ऑयल, गोल्ड, सारे पेयर ... ऑल फॉरेक्स पेयर ऐड करना"): 28 forex + gold + oil. Purana: [...MKTS, 'USOIL'] */   /* v1.0.13 (user 17 Dec): US30 hataya (broker min lot 0.05, user ko 0.05 nahi chahiye), USOIL joda. US30 ka purana record waisa hi */
const SPR = {US30: 2, USOIL: 0.04};                 /* v1.0.3: US30 (sirf MT5 feed se) */
const spread = sym => SPR[sym] != null ? SPR[sym] : spOf(sym);
/* v1.0.31 (user 22 Dec: "चार्ट नंबर 2 ... निकाल देना ... बाद में हम अलग से पेज पे देखेंगे"): band, code waisa hi. true = wapas */
const C2_ON = false;
const S = {sym: LS.get('sym', 'XAU/USD'), tf: LS.get('tf', '15min'), busy: false, res: null, bars: null, live: 0,
  news: {ok: false, ev: []}, cfg: Object.assign({auto: true, ai: true, tvSrc: 'OANDA', chart: 'ex', alert: false, tone: false, toneStyle: 'alarm'}, LS.get('cfg', {})), ledger: LS.get('ledger', []), mt5: {accts: [], pick: LS.get('mt5pick', []), at: 0},
  trades: {paper: LS.get('paper', []), mine: LS.get('mine', [])}, seg: 'paper', timer: null, lastAg: null, brain: null, brainL: LS.get('brainL', [])};
const saveBrain = () => LS.set('brainL', S.brainL);
/* v1.0.35 (user 23 Dec: "कल रात से ... वेट ही बता रहा है"): har 🧠 jaanch ka chhota record (aakhri 300) — card par "पिछली जाँचें" */
S.brLog = LS.get('brLog', []);
function logBrain(B, auto){
  const vv = (B.kind === 'council' ? ['trend', 'pa', 'mom', 'of', 'sm', 'vol'] : ['cur', 'm1', 'l3', 'ema']).map(k => { const a = B.agents.find(x => x.k === k); return a && a.v === 'BUY' ? '▲' : a && a.v === 'SELL' ? '▼' : '·' }).join('');
  const bad = (B.gates || []).filter(g => !g.ok).map(g => g.t);
  S.brLog.unshift({at: B.at, sym: B.sym, f: B.final === 'WAIT' ? 'WAIT' : B.final + ' ' + B.type + (B.q === 'weak' ? ' ⚠' : ''), v: vv, sp: B.sp && B.sp.v != null ? B.sp.v : null, w: B.final === 'WAIT' ? (B.why[0] || '') : '', g: bad.join(' · '), a: auto ? 1 : 0});
  if(S.brLog.length > 300) S.brLog.length = 300;
  LS.set('brLog', S.brLog);
}
if(!UI_PAIRS.includes(S.sym)) S.sym = 'XAU/USD';
if(!TFMS[S.tf] || S.tf === '1min') S.tf = '15min';
const saveTrades = () => { LS.set('paper', S.trades.paper.slice(0, 300)); LS.set('mine', S.trades.mine.slice(0, 300)) };
const saveLedger = () => LS.set('ledger', S.ledger);

/* ---------- pairs / TF ---------- */
function chips(){
  $('pairs').innerHTML = UI_PAIRS.map(k => `<button class="chip${k === S.sym ? ' on' : ''}" data-p="${k}">${short(k)}</button>`).join('');
  $('tfs').innerHTML = TFS.map(([k, l]) => `<button class="chip${k === S.tf ? ' on' : ''}" data-t="${k}">${l}</button>`).join('');
  { const on = $('pairs').querySelector('.on'); if(on && !document.body.classList.contains('desk')) $('pairs').scrollLeft = Math.max(0, on.offsetLeft - 60) }   /* v1.1.0: 30 pair — chuna hua dikhe */
}
$('pairs').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if(!b || S.busy) return; setPair(b.dataset.p) });
$('tfs').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if(!b || S.busy) return; S.tf = b.dataset.t; LS.set('tf', S.tf); clearRes(); chips(); mountTV(); peek() });
function setPair(p){ S.sym = p; LS.set('sym', p); clearRes(); chips(); mountTV(); lockUI(); peek(); if(typeof scanBoxUI === 'function') scanBoxUI() }
function clearRes(){ S.res = null; S.bars = null; clearInterval(S.timer); $('pipe').innerHTML = ''; $('res').innerHTML = ''; $('shotBox').innerHTML = '' }

/* ---------- 📈 TradingView live chart (user: "yahan TradingView ka auto chart, setting karke ANALYSIS dabaunga") — sirf dekhne ke liye ---------- */
const TV30 = {OANDA: 'OANDA:US30USD', FOREXCOM: 'FOREXCOM:DJI', PEPPERSTONE: 'PEPPERSTONE:US30'};
const tvSym = sym => sym === 'US30' ? TV30[S.cfg.tvSrc || 'OANDA'] || 'OANDA:US30USD' : sym === 'USOIL' ? 'TVC:USOIL' : sym === 'BTC/USD' ? 'BITSTAMP:BTCUSD' : (S.cfg.tvSrc || 'OANDA') + ':' + SPECS[sym].n;
function mountTV(force){
  if(C2_ON) c2Mount(S.sym, S.tf, force);   /* v1.0.27: chart नंबर 2 bhi usi pair / TF par · v1.0.31: abhi band */
  c1Head();
  if(S.cfg.chart !== 'tv'){ S.tvKey = ''; exMount(force); return }   /* v1.1.11: 📈 Exness chart (default) */
  EX.mounted = false;
  const key = S.sym + '|' + S.tf + '|' + S.cfg.tvSrc; if(!force && S.tvKey === key) return; S.tvKey = key;
  const box = $('tvBox');
  box.innerHTML = '<div class="msg">TradingView chart खुल रहा है…</div><div class="tradingview-widget-container" style="height:100%;width:100%;position:relative"><div class="tradingview-widget-container__widget" style="height:100%;width:100%"></div></div>';
  const sc = document.createElement('script');
  sc.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js'; sc.async = true;
  sc.innerHTML = JSON.stringify({autosize: true, symbol: tvSym(S.sym), interval: TVI[S.tf], timezone: 'Asia/Kolkata', theme: 'dark', style: '1', locale: 'in',
    backgroundColor: '#0b0b0b', gridColor: 'rgba(255,255,255,0.04)', hide_side_toolbar: true,   /* v1.0.27 (user): baayen tools wali patti hatao */
    allow_symbol_change: false, save_image: false, calendar: false,
    support_host: 'https://www.tradingview.com'});
  sc.onerror = () => { const m = box.querySelector('.msg'); if(m) m.textContent = 'TradingView नहीं खुला — internet देखें' };
  box.lastChild.appendChild(sc);
}

/* ---------- v1.1.11 📈 Exness chart (user 28 Dec 2026: "एक्सनेस मेटाटेड पे जो चार्ट चल रहा है ... सेम वही चार्ट, ट्रेडिंग वाला नहीं, एक्सनेस वाला" + "गोल BTC तीनों ... 5 मिनट") ----------
   VPS ke Exness MT5 par SamuSignal Data Feed EA: /feed/bars/5min (band candles) + /feed/live (bann rahi candle, bid, ask, spread).
   App har 3 sec live padhta hai, nayi candle band ho to bars dobara. Feed kis account ka: meta.acct -> PERSONAL FX /personalfx/accounts ka server. Sirf dekhna, koi order nahi. */
const EX = {sym: '', bars: null, barsAt: 0, live: null, meta: null, src: null, err: '', why: '', n: Math.max(EX_N.min, Math.min(EX_N.max, +LS.get('exN', 0) || (innerWidth >= 1100 ? 120 : EX_N.def))), off: 0, sel: null, busy: false, acctAt: 0, accts: [], mounted: false, have: []};
const EX_PAIRS_LINE = 'EURUSD,GBPUSD,USDJPY,USDCHF,USDCAD,AUDUSD,NZDUSD,EURJPY,EURGBP,EURCHF,EURCAD,EURAUD,EURNZD,GBPJPY,GBPCHF,GBPCAD,GBPAUD,GBPNZD,AUDJPY,AUDCHF,AUDCAD,AUDNZD,NZDJPY,NZDCHF,NZDCAD,CADCHF,CADJPY,CHFJPY,XAUUSD,BTCUSD,US30,USOIL';
function c1Head(){
  const t = $('c1T'), w = $('c1Sw'); if(!t || !w) return;
  const ex = S.cfg.chart !== 'tv';
  t.textContent = ex ? '📈 Chart नंबर 1 · Exness 5m' : '📈 Chart नंबर 1 · TradingView';
  [...w.children].forEach(b => b.classList.toggle('on', (b.dataset.c === 'ex') === ex));
}
{ const w = $('c1Sw'); if(w) w.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if(!b) return; S.cfg.chart = b.dataset.c; LS.set('cfg', S.cfg); mountTV(true) }) }
function exMount(force){
  const box = $('tvBox');
  if(!EX.mounted || force || EX.sym !== S.sym){
    if(EX.sym !== S.sym){ EX.bars = null; EX.live = null; EX.off = 0; EX.sel = null; EX.err = ''; EX.why = '' }
    box.innerHTML = '<div class="exhd" id="exHd"></div><div class="explot" id="exPlot"><div class="msg">Exness भाव आ रहे हैं…</div></div>'
      + '<div class="exctl"><button type="button" data-z="-" aria-label="ज़्यादा candle">−</button><button type="button" data-z="+" aria-label="कम candle, बड़ी">+</button><button type="button" data-z="0" id="exNow" aria-label="अभी की candle पर">⟲ अभी</button></div>';
    EX.mounted = true; EX.sym = S.sym;
    exBind();
  }
  exDraw(); exTick(true);
}
function exDraw(){
  const plot = $('exPlot'), hd = $('exHd'); if(!plot || !hd || S.cfg.chart === 'tv') return;
  const sp = SPECS[S.sym], d = sp ? sp.d : 2, nm = sp ? sp.n : S.sym, L = EX.live, now = Date.now();
  const bars = EX.bars ? mergeLive(EX.bars, L) : null;
  /* upar ki line: pair · broker · spread · kitni der pehle */
  const src = EX.src, who = src && src.server ? esc(src.server) + ' · ' + esc(src.acct) : src && src.acct ? 'खाता ' + esc(src.acct) : '';
  const warn = src && src.exness === false ? `<div class="exwarn">⚠ यह feed Exness का नहीं (${esc(src.server)}) — Data Feed EA को Exness वाले MT5 के chart पर लगाएँ</div>` : '';
  const age = L && L.t ? now - L.t * 1000 : null, fAge = EX.meta && EX.meta.at ? now - EX.meta.at * 1000 : null;
  const stale = fAge != null && fAge > 60e3;
  const spTxt = L && L.sp > 0 ? 'spread ' + (+L.sp).toFixed(d) : '';
  const tick = L && L.b > 0 ? `<b class="exbid">${(+L.b).toFixed(d)}</b>` : '';
  const live = stale ? `<span class="exst off">● feed रुका · ${agoTxt(fAge)}</span>` : L ? `<span class="exst${age != null && age > 120e3 ? ' cl' : ''}">● ${age != null && age > 120e3 ? 'बाज़ार रुका · आख़िरी भाव ' + agoTxt(age) : 'live · ' + agoTxt(fAge != null ? fAge : 0)}</span>` : '';
  const selB = bars && EX.sel != null ? bars[EX.sel] : null, lastB = bars && bars.length ? bars[bars.length - 1] : null;
  hd.innerHTML = `<div class="exr1"><b>${esc(nm)} · 5m</b>${tick}<span>${spTxt}</span>${live}</div><div class="exr2">${who ? '🏦 ' + who + ' · ' : ''}${ohlcTxt(selB || lastB, d)}</div>${warn}`;
  const nowBtn = $('exNow'); if(nowBtn) nowBtn.classList.toggle('on', !!EX.off || EX.sel != null);
  if(!bars || !bars.length){
    plot.innerHTML = `<div class="msg">${EX.err ? exErrHtml() : 'Exness भाव आ रहे हैं…'}</div>`; return;
  }
  const W = plot.clientWidth || 400, H = plot.clientHeight || 360;
  plot.innerHTML = exSvg({bars, bid: L && L.b, ask: L && L.a, W, H, n: EX.n, off: EX.off, d, sel: EX.sel}) + (EX.err ? `<div class="exerr">${exErrHtml()}</div>` : '');
}
function exErrHtml(){
  if(EX.err === 'missing') return `Data Feed EA में <b>${esc(SPECS[S.sym] ? SPECS[S.sym].n : S.sym)}</b> नहीं है।<br><small>VPS पर Exness MT5 में Data Feed EA के Inputs (F7) → <b>Pairs</b> में यह line डालें:</small><div class="exline">${EX_PAIRS_LINE}</div><button type="button" class="chip" data-copy="pairs">📋 Line copy करें</button>`;
  if(EX.err === 'nobars') return `${esc(SPECS[S.sym] ? SPECS[S.sym].n : S.sym)} का भाव आ रहा है, पर 5m candles अभी नहीं आईं।<br><small>Data Feed EA band candles हर 5 मिनट में भेजता है — थोड़ी देर में अपने आप दिखेंगी।</small>`;
  if(EX.err === 'auth') return 'Firebase ने मना किया — "और" tab → Keys में Firebase Auth डालें।';
  return 'VPS का Data Feed EA अभी Exness भाव नहीं भेज रहा।<br><small>(' + esc(EX.why || 'feed नहीं मिला') + ')</small><br><small>VPS पर Exness MT5 खुला हो और उसके किसी chart पर SamuSignal Data Feed EA लगा हो। तब तक ऊपर TradingView चुन सकते हैं।</small>';
}
async function exTick(force){
  if(S.cfg.chart === 'tv' || EX.busy || !EX.mounted) return;
  if(!force && (document.visibilityState !== 'visible' || !$('s-an').classList.contains('on'))) return;
  EX.busy = true;
  const sym = S.sym, s = keys();
  try{
    const st = await feedStatus(s); EX.meta = st.meta || EX.meta;
    if(!st.ok && !(st.meta && st.meta.at)){ EX.err = /Auth/.test(st.why) ? 'auth' : 'off'; EX.why = st.why; return }
    if(Date.now() - EX.acctAt > 5 * 60e3){ EX.acctAt = Date.now(); try{ EX.accts = await accounts(s) }catch(e){} }
    EX.src = feedSource(EX.meta, EX.accts.length ? EX.accts : S.mt5.accts);
    const L = await feedLive(s, 2500), k = feedKey(sym, L), q = L[k];
    if(sym !== S.sym) return;
    if(!q){ EX.err = 'missing'; EX.have = Object.keys(L || {}); EX.live = null; return }
    EX.live = q;
    const f = q.f && q.f[EX_TF], lastClosed = EX.bars && EX.bars.filter(b => !b.live).slice(-1)[0];
    const need = !EX.bars || Date.now() - EX.barsAt > 60e3 || (f && lastClosed && f[0] * 1000 > lastClosed.t + 300e3);
    if(need){
      try{ const b = await feedBars(s, sym, EX_TF); if(sym !== S.sym) return; EX.bars = b.map((x, i) => i === b.length - 1 && f && x.t === f[0] * 1000 ? Object.assign({}, x, {live: true}) : x); EX.barsAt = Date.now(); EX.err = '' }
      catch(e){ if(!EX.bars){ EX.err = /nahi|kam/.test(e.message) ? 'nobars' : 'off'; EX.why = e.message } }
    } else EX.err = '';
    if(!st.ok){ EX.why = st.why }
  }catch(e){ EX.err = /40[13]/.test(e.message) ? 'auth' : 'off'; EX.why = e.message }
  finally{ EX.busy = false; if(sym === S.sym) exDraw() }
}
setInterval(() => exTick(false), 3000);
document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible') exTick(true) });
addEventListener('resize', () => { if(EX.mounted && S.cfg.chart !== 'tv') exDraw() });
function exBind(){
  const box = $('tvBox'); if(box.dataset.exb) return; box.dataset.exb = '1';
  box.addEventListener('click', e => {
    const z = e.target.closest('[data-z]'), c = e.target.closest('[data-copy]');
    if(c){ try{ navigator.clipboard.writeText(EX_PAIRS_LINE); toast('Pairs line copy हो गई') }catch(err){} return }
    if(!z) return;
    if(z.dataset.z === '0'){ EX.off = 0; EX.sel = null }
    else{ EX.n = Math.max(EX_N.min, Math.min(EX_N.max, Math.round(EX.n * (z.dataset.z === '+' ? 0.75 : 1.33)))); LS.set('exN', EX.n) }
    exDraw();
  });
  /* ungli / mouse se khiskao = peeche ki candles; chhota tap = us candle ka O H L C */
  let p0 = null;
  box.addEventListener('pointerdown', e => { const pl = e.target.closest('#exPlot'); if(!pl || !EX.bars) return; p0 = {x: e.clientX, off: EX.off, moved: false, left: pl.getBoundingClientRect().left, w: pl.clientWidth} });
  box.addEventListener('pointermove', e => { if(!p0 || !EX.bars) return; const dx = e.clientX - p0.x; if(Math.abs(dx) < 6 && !p0.moved) return; p0.moved = true;
    const cw = (Math.max(200, p0.w) - 62) / EX.n, len = mergeLive(EX.bars, EX.live).length; EX.off = Math.max(0, Math.min(len - Math.min(EX.n, len), Math.round(p0.off + dx / cw))); exDraw() });
  const up = e => { if(!p0) return; if(!p0.moved && EX.bars){ const bars = mergeLive(EX.bars, EX.live), i = barAt(e.clientX - p0.left, p0.w, bars.length, EX.n, EX.off); EX.sel = i === EX.sel ? null : i; exDraw() } p0 = null };
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', () => { p0 = null });
}

/* ---------- chart (SVG) ---------- */
function draw(){
  const svg = $('svg'), cs = (S.bars || []).slice(-48), r = S.res && S.res.sym === S.sym ? S.res.fin : null;
  if(!svg) return;
  if(!cs.length){ svg.innerHTML = ''; return }
  const W = svg.clientWidth || 400, H = svg.clientHeight || 230;
  let lo = Math.min(...cs.map(x => x.l)), hi = Math.max(...cs.map(x => x.h));
  if(r){ lo = Math.min(lo, r.sl, r.tp2, r.entry); hi = Math.max(hi, r.sl, r.tp2, r.entry) }
  const pad = (hi - lo) * 0.08 || 1; lo -= pad; hi += pad;
  const y = v => H - (v - lo) / (hi - lo) * H, cw = (W - 64) / cs.length;
  let g = '';
  cs.forEach((x, i) => { const X = 6 + i * cw + cw / 2, col = x.c >= x.o ? '#3ddc84' : '#ff5d5d';
    g += `<line x1="${X}" x2="${X}" y1="${y(x.h)}" y2="${y(x.l)}" stroke="${col}"/><rect x="${X - cw * 0.32}" y="${Math.min(y(x.o), y(x.c))}" width="${cw * 0.64}" height="${Math.max(1, Math.abs(y(x.o) - y(x.c)))}" fill="${col}"/>` });
  const ln = (v, c, t) => `<line x1="0" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="${c}" stroke-dasharray="5 4"/><text x="${W - 4}" y="${y(v) - 4}" fill="${c}" font-size="11" text-anchor="end">${t} ${fx(S.sym, v)}</text>`;
  if(r) g += ln(r.entry, '#e9c46a', 'Entry') + ln(r.sl, '#ff5d5d', 'SL') + ln(r.tp1, '#3ddc84', 'TP1') + ln(r.tp2, '#3ddc84', 'TP2');
  const lp = S.live || cs[cs.length - 1].c;
  g += `<line x1="0" x2="${W}" y1="${y(lp)}" y2="${y(lp)}" stroke="#c0c4c8" stroke-width=".6"/>`;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = g;
}
const chartRO = new ResizeObserver(() => draw());

/* v1.1.1: data na milne ki wajah saaf Hindi me (laptop photo 25 Dec: "Firebase ne mana kiya (Auth chahiye)" samajh nahi aata) */
const noKeys = s => !s.fbAuth && !s.tdKey;
function whyHi(w, s){
  w = String(w || '');
  if(/Auth chahiye|HTTP 40[13]/.test(w) || (/Live data nahi/.test(w) && noKeys(s))) return 'इस browser में keys नहीं (Firebase Auth / TwelveData) — नीचे "keys डालें" देखें';
  if(/Live data nahi/.test(w)) return 'MT5 feed बंद (VPS का Data Feed EA data नहीं भेज रहा) और TwelveData key नहीं';
  if(/tak nahi pahunche/.test(w)) return 'Internet / Firebase तक नहीं पहुँचे';
  if(/EA .* se band|EA ka data nahi/.test(w)) return 'VPS का Data Feed EA data नहीं भेज रहा (' + w.replace(/^.*?(\d+ (min|ghante)).*$/, '$1') + ')';
  return w;
}
/* pair khulte hi bhaav + chart: sirf MT5 feed se (0 credit). Feed band = TwelveData credit bachane ke liye kuch nahi */
async function peek(){
  const s = keys(), sym = S.sym, tf = S.tf;
  try{
    const st = await feedStatus(s);
    const mk = marketState(Date.now(), sym);
    const shut = mk.closed && (!st.ok || mk.kind === 'weekend');   /* feed chalu ho to chhutti / break ka faisla candle ke samay se (ANALYSIS me) */
    $('src').className = 'src' + (st.ok && !shut ? ' ok' : ''); $('src').textContent = shut ? `${mk.short} · ${mk.tag}` : st.ok ? '● MT5 feed LIVE' : (s.tdKey ? 'TwelveData (feed बंद)' : 'data नहीं: ' + whyHi(st.why, s));
    if(!st.ok) return;
    const q = (await quotes(s, [sym]))[sym]; if(q && q.p > 0 && sym === S.sym){ S.live = q.p; $('px').textContent = fx(sym, q.p) }
  }catch(e){}
}

/* ---------- 📰 news lock ---------- */
async function refreshNews(force){ S.news = await loadNews(keys(), force); lockUI() }
function lockUI(){
  const L = newsLock(S.sym, S.news.ev || [], Date.now()), g = $('goBtn'), sb = $('shotBtn'), n = $('anNote');
  if(S.wasLocked && !L.locked && S.cfg.alert) notify(msgOf('unlock', {sym: S.sym, name: short(S.sym)}), toast);
  S.wasLocked = L.locked; S.lock = L;
  if(L.locked){
    g.disabled = sb.disabled = true; g.textContent = '🔒 ANALYSIS बंद · ' + mmss(L.until - Date.now());
    n.className = 'note lockn';
    n.textContent = `📰 ${L.ev.title} (${L.ev.cur}, ${dhm(L.ev.t)}) — बड़ी news से 30 मिनट पहले और 30 मिनट बाद ANALYSIS बंद रहता है। ${hm(L.until)} पर अपने आप खुलेगा।`;
    return;
  }
  if(!S.busy){ g.disabled = sb.disabled = false }
  g.textContent = '🔍 ANALYSIS';
  n.className = 'note' + (S.news.ok ? '' : ' lockn');
  n.textContent = !S.news.ok ? `⚠ News calendar नहीं मिला (${S.news.why || '—'}) — news का समय खुद देख लें।`
    : L.next ? `अगली बड़ी news: ${L.next.title} (${L.next.cur}) ${dhm(L.next.t)} पर। उससे 30 मिनट पहले ANALYSIS बंद होगा।` : 'एक बटन, पूरी जाँच, एक फ़ैसला।';
}
setInterval(lockUI, 1000);
setInterval(() => refreshNews(false), 5 * 60e3);

/* ---------- 🔍 ANALYSIS (8 kadam) ---------- */
const STEPS = [['📡', 'Data'], ['⚡', '5 मिनट: BUY या SELL'], ['🌦', 'बाज़ार की हालत'], ['⚠', 'ख़तरा जाँच'], ['🗳', '10 engine वोट'], ['🧩', 'Pattern'], ['📐', 'Entry ज़ोन'], ['🎯', 'Order type'], ['🧠', 'AI जज']];
function stepsUI(){
  /* v1.0.39 (user: "old ke jarurat nahi abhi..2 jaghe pe ho gaya sab"): 🧠 gola bane to purane 9 kadam + purani raay (Fib, SL / TP wali) chhupe — ek button se khulti */
  $('pipe').classList.remove('brok');
  $('pipe').innerHTML = `<div class="card brain" id="brBox" style="display:none"></div><div class="card final" id="p5Box" style="display:none"></div><button class="chip oldtg" type="button" id="oldTg">📜 पुरानी जाँच देखें (Fib + 10 engine, सिर्फ़ जानकारी) ›</button><div class="card oldc"><b id="pTitle">जाँच चल रही है…</b><ul class="steps">${STEPS.map((x, i) => `<li id="st${i}"><span class="ic">${x[0]}</span><div><b>${x[1]}</b><span id="sd${i}">—</span></div></li>`).join('')}</ul></div>`;
}
function step(i, cls, txt){ const li = $('st' + i); if(!li) return; li.className = cls; li.querySelector('.ic').textContent = cls === 'done' ? '✓' : cls === 'bad' ? '✗' : cls === 'run' ? '' : STEPS[i][0]; $('sd' + i).textContent = txt }

let STATS = null, SCALP = null;
async function scalpTab(){ if(SCALP) return SCALP; try{ const r = await fetch('data/scalp-prob.json', {cache: 'no-cache'}); SCALP = r.ok ? await r.json() : {} }catch(e){ SCALP = {} } return SCALP }
/* US30: TwelveData free me nahi — sirf MT5 feed. v1.0.4: error par wajah dhoondh ke saaf kadam (help card) */
async function ser(s, sym, tf, n, crit){
  try{ return await series(s, sym, tf, n, crit) }
  catch(e){ if(FEED_ONLY.includes(sym)){ const d = await feedDiag(s, sym).catch(() => ({why: 'net'})), n = SPECS[sym].n; d.sym = sym; throw Object.assign(new Error((US30_MSG[d.why] || US30_MSG.missing).replace(/US30/g, n)), {help: feedHelp(d), short: (US30_SHORT[d.why] || US30_SHORT.missing).replace(/US30/g, n)}) } throw e }
}
const US30_MSG = {
  missing: 'US30 अभी MT5 feed में नहीं है। VPS पर Data Feed EA में US30 जोड़ना है (नीचे कदम)।',
  auth: 'MT5 feed ने मना किया: इस app में Firebase Auth key नहीं है या ग़लत है (नीचे कदम)।',
  eaoff: 'VPS का Data Feed EA अभी data नहीं भेज रहा (नीचे कदम)।',
  nourl: 'Firebase URL ख़ाली है (नीचे कदम)।',
  net: 'Firebase तक नहीं पहुँचे। Internet देखकर फिर ANALYSIS दबाएँ।',
  ok: 'US30 feed में है, पर पूरी candles नहीं आईं। 1-2 मिनट बाद फिर दबाएँ।'};
const US30_SHORT = {missing: 'feed में US30 नहीं', auth: 'Firebase Auth key चाहिए', eaoff: 'Data Feed EA बंद', nourl: 'Firebase URL नहीं', net: 'internet / Firebase नहीं मिला', ok: 'candles कम'};
const PAIRS_LINE = 'EURUSD,GBPUSD,USDJPY,USDCHF,USDCAD,AUDUSD,NZDUSD,EURJPY,EURGBP,EURCHF,EURCAD,EURAUD,EURNZD,GBPJPY,GBPCHF,GBPCAD,GBPAUD,GBPNZD,AUDJPY,AUDCHF,AUDCAD,AUDNZD,NZDJPY,NZDCHF,NZDCAD,CADCHF,CADJPY,CHFJPY,XAUUSD,BTCUSD,US30,USOIL';
/* v1.0.13: US30 aur USOIL dono ke liye (sirf MT5 feed wale pair) */
const FEED_TXT = {US30: {kind: 'Indices', what: 'Dow Jones / Wall Street 30', eg: '<b>WS30</b>, <b>DJ30</b> या <b>USA30</b>', pre: 'US30m, US30.cash, US30Cash'},
  USOIL: {kind: 'Energies / Commodities', what: 'US Oil / WTI Crude', eg: '<b>XTIUSD</b>, <b>WTI</b> या <b>USOUSD</b>', pre: 'USOILm, USOIL.cash'}};
function feedHelp(d){
  const sym = d.sym || 'US30', n = SPECS[sym].n, T = FEED_TXT[sym] || FEED_TXT.US30;
  const authSteps = `<ol class="help"><li>App में नीचे <b>☰ और</b> → <b>Keys</b> खोलें।</li><li><b>Firebase Auth</b> वाले ख़ाने में वही secret डालें जो VPS पर Data Feed EA के <b>FirebaseAuth</b> input में है (या पुराने app का keys code paste करें)।</li><li><b>Save</b> दबाएँ, ऊपर Keys list में <b>Firebase Auth ✓</b> दिखे, फिर ANALYSIS।</li><li>APK वाले app में ये अलग से एक बार डालना है।</li></ol>`;
  if(d.why === 'auth' || d.why === 'nourl') return `<b>Firebase Auth key डालें</b>${authSteps}`;
  if(d.why === 'net' || d.why === 'ok') return '';
  const eaSteps = `<ol class="help">
    <li>VPS पर MT5 खोलें। जिस chart पर <b>SamuSignal Data Feed</b> EA लगा है, उस पर <b>F7</b> दबाएँ (या chart के ऊपर EA के नाम पर double-click) → <b>Inputs</b>।</li>
    <li><b>Pairs</b> वाली line पर double-click करें और आख़िर में <b>,${n}</b> जोड़ें (comma के साथ, बीच में space नहीं)। पूरी line नीचे दी है, चाहें तो उसे ही paste कर दें।</li>
    <li><b>SymbolSuffix</b> ख़ाली रहने दें। EA ख़ुद broker का नाम ढूँढ लेता है: ${T.pre} जैसे जो भी <b>${n}</b> से शुरू हो।</li>
    <li><b>OK</b> दबाएँ। फिर नीचे <b>Toolbox → Experts</b> tab में EA की line देखें: वहाँ <b>NAHI MILE: ${n}</b> लिखा हो तो broker पर इसका नाम अलग है।</li>
    <li>नाम अलग हो तो: <b>Ctrl+U</b> (Symbols) में ${T.kind} खोलकर ${T.what} का असली नाम देखें, जैसे ${T.eg}। Pairs में ${n} की जगह वही नाम लिखें। App इन नामों को भी पहचान लेता है: ${(ALIAS[n] || [n]).join(', ')}।</li>
    <li>1-2 मिनट रुककर यहाँ फिर <b>ANALYSIS</b> दबाएँ।</li></ol>
    <div class="lbl">Pairs में डालने वाली पूरी line</div><div class="code" id="pairsLine">${PAIRS_LINE}</div><button class="chip" id="copyPairs" style="margin-top:6px">📋 line copy करें</button>`;
  if(d.why === 'eaoff') return `<b>Data Feed EA चालू करें</b><ol class="help"><li>VPS पर MT5 खुला हो और ऊपर <b>Algo Trading</b> बटन हरा हो।</li><li>Data Feed EA वाले chart के कोने में EA का नाम और चालू निशान दिखे।</li><li>फिर नीचे वाले कदम से ${n} भी जोड़ दें।</li></ol><b>${n} जोड़ें</b>${eaSteps}`;
  return `<b>VPS पर ${n} कैसे जोड़ें</b>${eaSteps}${d.have && d.have.length ? `<div class="note">अभी feed में ये ${d.have.length} नाम आ रहे हैं: ${esc(d.have.slice(0, 40).join(', '))}</div>` : ''}`;
}
/* v1.0.7 (user 17 Dec 2026): ⚡ 5m card — har point alag rang, zaroori baatein badi aur halki chamak (75%+, ulta point, minute 1) */
const P5C = {cur: ['#e9c46a', '🕯'], m1: ['#4cc9f0', '⏱'], l3: ['#b388ff', '📊'], ema: ['#2ec4b6', '〰']};
function p5UI(p){
  const box = $('p5Box'); if(!box) return; box.style.display = '';
  const strong = !p.even && p.conf >= 75, dcol = p.even ? '#9aa0a6' : p.dir === 'SELL' ? 'var(--dn)' : 'var(--up)';
  const side = v => v > 0.05 ? 'BUY' : v < -0.05 ? 'SELL' : '–';
  const withN = p.parts.filter(x => side(x.v) === p.dir).length;
  const flags = [
    strong ? `<span class="p5f p5-gold blink">🔥 ${p.conf}% · मज़बूत दबाव</span>` : '',
    p.even ? `<span class="p5f p5-grey">⚖ बराबर · दबाव साफ़ नहीं</span>` : '',
    p.m < 2 ? `<span class="p5f p5-amber blink">⏳ ${p.m}/5 मिनट बीते · candle अभी नई, पक्का नहीं</span>` : `<span class="p5f p5-sky">⏱ ${p.m}/5 मिनट बीते</span>`,
    !p.even ? `<span class="p5f" style="--c:${dcol}">${withN}/${p.parts.length} point ${p.dir} की तरफ़</span>` : ''].join('');
  box.innerHTML = `${pairTag(S.p5c ? S.p5c.sym : S.sym)}<div class="lbl">⚡ 5m card का पूरा हिसाब (फ़ैसला ऊपर 🧠 गोले में)</div><div class="p5auto" id="p5Auto"></div>
    <div class="p5top"><div class="p5dir ${strong ? 'glow' : ''}" style="--c:${dcol}">${p.even ? 'बराबर' : p.dir}</div>
      <div class="p5conf ${strong ? 'glow' : ''}" style="--c:${strong ? 'var(--gold)' : dcol}"><b>${p.conf}%</b><span>confidence</span></div></div>
    ${sixHtml(p)}
    ${ofHtml(p.of)}
    ${rsiHtml(p.rsi)}
    ${readyHtml(p)}
    <div class="p5bar"><i style="width:${p.conf}%;background:${dcol}"></i><em style="left:75%"></em></div>
    <div class="p5flags">${flags}</div>
    ${p.parts.map(x => { const [c, ic] = P5C[x.k] || ['#aaa', '•'], sd = side(x.v), opp = !p.even && sd !== '–' && sd !== p.dir;
      return `<div class="p5pt${opp ? ' opp blink' : ''}" style="--c:${c}"><div class="p5h"><span>${ic} ${esc(x.n)}</span><b class="${sd === 'BUY' ? 'pos' : sd === 'SELL' ? 'neg' : ''}">${sd}${opp ? ' · उल्टा' : ''}</b></div>
        <div class="p5b"><i style="width:${Math.round(Math.abs(x.v) * 100)}%"></i></div><div class="p5t">${esc(x.t)} · वज़न ${Math.round(x.w * 100)}%</div></div>` }).join('')}
    `;
  autoUI();
  clearInterval(S.p5timer); S.p5timer = setInterval(p5Tick, 1000); p5Tick();
  if(!p.even && (!S.mt5.at || Date.now() - S.mt5.at > 60e3)) loadAccts().then(() => { const b = $('p5Box2'); if(b && S.p5c && !S.p5c.sent) b.innerHTML = p5SendHtml() });
}
/* ---------- v1.0.31 🧠 MASTER AI BRAIN: 9 agent ek gole me, har ek ke neeche uska faisla, beech me final ---------- */
const BRC = {BUY: 'var(--up)', SELL: 'var(--dn)', WAIT: 'var(--warn)', '70+': 'var(--warn)', '30−': 'var(--warn)', MARKET: 'var(--gold)', LIMIT: 'var(--gold)', OK: '#c9ced3', TREND: '#c9ced3', RANGE: '#c9ced3', '—': '#6b6f74'};
const BRN = {trend: ['Trend'], mom: ['Momentum'], vol: ['Volatility'], smc: ['Smart', 'Money'], volu: ['Volume'], news: ['News'], reg: ['Regime'], exe: ['Execution'], of: ['Order', 'Flow']};
const BRV = v => ({OK: 'ठीक', TREND: 'TREND', RANGE: 'RANGE', '—': '—'}[v] || v);
function brainSvg(B){
  const W = 340, C = 170, R = 126, n = B.agents.length, fin = B.final, fc = BRC[fin];
  const nodes = B.agents.map((a, i) => {
    const ang = -Math.PI / 2 + i * 2 * Math.PI / n, x = C + R * Math.cos(ang), y = C + R * Math.sin(ang), col = BRC[a.v] || '#6b6f74';
    const nm = BRN[a.k] || [a.n], opp = a.opp || (a.vote && fin !== 'WAIT' && (a.v === 'BUY' || a.v === 'SELL') && a.v !== fin);
    return `<line x1="${C}" y1="${C}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${col}" stroke-opacity="${a.v === '—' ? .25 : .55}" stroke-width="${a.vote ? 2 : 1.2}" ${a.vote ? '' : 'stroke-dasharray="3 3"'}/>
      <g class="brn${opp ? ' blink' : ''}" data-k="${a.k}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="31" fill="#0d0c0a" stroke="${col}" stroke-width="${a.vote ? 2.6 : 1.6}"/>
      <text x="${x.toFixed(1)}" y="${(y - 15).toFixed(1)}" class="brno">${a.no}</text>
      ${nm.map((t, j) => `<text x="${x.toFixed(1)}" y="${(y - (nm.length > 1 ? 4 : 0) + j * 9).toFixed(1)}" class="brnm">${esc(t)}</text>`).join('')}
      <text x="${x.toFixed(1)}" y="${(y + 19).toFixed(1)}" class="brv" fill="${col}">${esc(BRV(a.v))}</text></g>`;
  }).join('');
  const sub = fin === 'WAIT' ? `${B.waitMin} मिनट रुकें` : `${B.type} ${fx(B.sym, B.levels.entry)}`;
  return `<svg viewBox="0 0 ${W} ${W}" class="brsvg" role="img" aria-label="MASTER AI BRAIN: ${fin}">
    <defs><linearGradient id="brg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a5a17"/><stop offset=".25" stop-color="#f7e29a"/><stop offset=".5" stop-color="#c8962e"/><stop offset=".65" stop-color="#fff3c4"/><stop offset="1" stop-color="#b07f22"/></linearGradient>
    <linearGradient id="brs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6f7378"/><stop offset=".3" stop-color="#f4f6f8"/><stop offset=".55" stop-color="#9ca2a8"/><stop offset=".7" stop-color="#ffffff"/><stop offset="1" stop-color="#878c92"/></linearGradient></defs>
    <circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="url(#brs)" stroke-opacity=".35" stroke-width="1"/>
    ${nodes}
    <circle cx="${C}" cy="${C}" r="62" fill="#0b0a08" stroke="url(#brg)" stroke-width="3.5"/>
    <circle cx="${C}" cy="${C}" r="55" fill="none" stroke="${fc}" stroke-opacity=".5" stroke-width="1.5"/>
    <text x="${C}" y="${C - 24}" class="brcap">MASTER AI BRAIN</text>
    <text x="${C}" y="${C + 7}" class="brfin" fill="${fc}">${fin}</text>
    <text x="${C}" y="${C + 27}" class="brsub">${esc(sub)}</text></svg>`;
}
function brainUI(B){
  /* v1.0.38 (user 23 Dec): "प्रीव्यू बड़ा परफेक्ट" + "वेट की जगह ... ऑर्डर मिला तो अच्छा" + "सिर्फ एस एल और टी पी की ज़रूरत नहीं ... स्ट्रैटेजी सिक्स वाला वो वर्क करेगा".
     Hamesha BUY / SELL + MARKET / LIMIT / STOP + entry. ✅ पक्का (4/4 + 75%) chamakta; ⚠ कमज़ोर sirf LIMIT / STOP. SL / TP nahi. */
  const box = $('brBox'); if(!box) return; box.style.display = ''; $('pipe').classList.add('brok');
  const sym = B.sym, L = B.levels, st = brainStats(S.brainL.filter(e => e.sym === sym)), go = B.final !== 'WAIT', ok = go && B.q === 'ok';
  const TN = {MARKET: 'अभी के भाव पर', LIMIT: 'भाव वापस इस भाव तक आए तो', STOP: 'भाव इस भाव को तोड़े तो'};
  const lv = go && L ? `<div class="brlv">
      <div><span>${B.final} ${B.type} · ${TN[B.type]}</span><b style="color:var(--gold)">${fx(sym, L.entry)}</b></div></div>
      <div class="note" style="margin:4px 0 0">${esc(B.ty || '')}। ${B.type === 'MARKET' ? 'इसी 5m candle के बंद होने तक' : '5 मिनट में न भरे तो रद्द'}। SL / TP नहीं — MT5 में लगने के बाद PERSONAL FX। ⚠ सिर्फ़ DEMO।</div>` : '';
  const gts = (B.gates || []).length ? `<div class="brgt">${B.gates.map(g => `<span class="${g.ok ? 'ok' : 'no'}">${g.ok ? '✓' : '✗'} ${esc(g.t)}</span>`).join('')}</div>` : '';
  const weakH = go && !ok ? `<div class="brweak">⚠ कमज़ोर order (पक्का = 4/4 point + 75%): ${esc((B.weak || []).join(' · '))}</div>` : '';
  const stopH = !go ? `<div class="brquiet">${esc(B.why.join(' · '))}</div>` : '';
  const lg = S.brLog.filter(e => e.sym === sym).slice(0, 60), nT = lg.filter(e => e.f !== 'WAIT' && !/⚠/.test(e.f)).length;
  const logH = lg.length ? `<details class="brdet"><summary>🧠 पिछली जाँचें (${lg.length}, ${nT} पक्के) · ▲ BUY ▼ SELL · = नहीं (5m candle, 1-min, 3 candle, EMA20)</summary><div class="brlog">${lg.map(e => `<div><b>${hm(e.at)}</b> <code>${e.v}</code> <span class="${e.f === 'WAIT' || /⚠/.test(e.f) ? '' : 'pos'}">${esc(e.f)}</span>${e.sp != null ? ` · sp ${fx(sym, e.sp)}` : ''}${e.w ? ` · ${esc(e.w)}` : ''}${e.a ? '' : ' · हाथ से'}</div>`).join('')}</div></details>` : '';
  const spn = B.sp && B.sp.v != null ? `Spread ${fx(sym, B.sp.v)} (live)` : 'Spread पता नहीं — MT5 में देखें, oil में 0.02 / gold में 0.20 से ज़्यादा हो तो trade न लें';
  const byH = st.by && st.by.length ? `<div class="rec">${st.by.map(g => `${esc(g.k)}: ${g.n} · ${g.pct}% जीत · ${g.sum >= 0 ? '+' : '−'}$${Math.abs(g.sum).toFixed(2)}`).join(' | ')}</div>` : '';
  box.innerHTML = `${pairTag(sym)}<div class="lbl">🧠 AI BRAIN · ${hm(B.at)} · 6 agent (पुराना 5m analysis)</div>
    ${brainSvg5(B, v => fx(sym, v))}
    <div class="brtone"><button class="atm-tone" type="button" data-tone="1"></button><button class="atm-sty" type="button" data-tsty="1"></button><small>tone सिर्फ़ ✅ पक्के order पर · 🤖 AUTO चालू हो तब</small></div>
    <div class="p5auto" id="brAuto"></div>
    ${go ? `<div class="brfinal${ok ? ' glow' : ''}" style="--c:${ok ? BRC[B.final] : 'var(--warn)'}"><b>${(B.final === 'BUY' ? '🟢 ' : '🔴 ') + B.final + ' ' + B.type}${ok ? ' ✅' : ' ⚠'}</b><span id="brLeft"></span></div>` : `<div class="brquiet"><span id="brLeft"></span></div>`}
    ${stopH}${weakH}${lv}${gts}
    ${go ? `<div class="note" style="margin:6px 0 0">${spn}</div>` : ''}
    <div class="acts"${go ? '' : ' style="display:none"'}><button class="mt5 on" id="p5Mt5">${p5BtnTxt()}</button><div id="p5Box2">${p5SendHtml()}</div></div>
    <details class="brdet"><summary>हर agent की वजह (दबाकर देखें)</summary>${B.agents.map(a => `<div class="bra"><span>${a.ic} ${a.no} ${esc(a.n)}${a.vote ? '' : ' <small>(जानकारी)</small>'}</span><b style="color:${BRC[a.v] || '#6b6f74'}">${esc(a.v)}</b><small>${esc(a.t || '')}</small></div>`).join('')}
      <div class="note">✅ पक्का: 01 5m candle, 02 1-min दबाव, 03 पिछली 3 candle, 04 EMA20 चारों एक तरफ़ (4/4) और confidence 75% या ज़्यादा। बाकी ⚠ कमज़ोर (सिर्फ़ LIMIT / STOP)। Order type: चाल इस candle में पहले ही बहुत भाग चुकी = LIMIT (थोड़ा वापस), चाल अभी शुरू नहीं हुई = STOP (पिछली 3 मिनट का high / low टूटने पर), बीच में = MARKET। 05 Order Flow, 06 RSI सिर्फ़ जानकारी। समय का कोई नियम नहीं।</div></details>
    ${logH}
    <div class="rec">🧠 Brain का record (${esc(SPECS[sym].n)}): ${st.n} बंद · ${st.win} जीते · ${st.lock} बार −$2 · कुल ${st.sum >= 0 ? '+' : '−'}$${Math.abs(st.sum).toFixed(2)}${st.nofill ? ` · ${st.nofill} नहीं भरे` : ''}${st.open || st.pend ? ` · ${st.open} चालू, ${st.pend} इंतज़ार` : ''}${st.n < 30 ? ' (30 से कम, अभी भरोसा मत करें)' : ''}</div>
    ${byH}<div class="two" style="margin-top:6px"><button class="chip" id="brCsv">⬇ 🧠 record CSV</button></div>`;
  $('p5Mt5').onclick = () => sendP5();
  $('brCsv').onclick = () => brainCsv();
  autoUI(); toneSync();
  box.querySelectorAll('.brn').forEach(g => g.addEventListener('click', () => { const d = [...box.querySelectorAll('.brdet')].find(x => /हर agent/.test(x.textContent)); if(d){ d.open = true; d.scrollIntoView({behavior: 'smooth', block: 'nearest'}) } }));
  clearInterval(S.p5timer); S.p5timer = setInterval(p5Tick, 1000); p5Tick();
  if(go && (!S.mt5.at || Date.now() - S.mt5.at > 60e3)) loadAccts().then(() => { const b = $('p5Box2'); if(b && !(S.p5c && S.p5c.sent)) b.innerHTML = p5SendHtml() });
}
/* v1.1.0 🏛 AI COUNCIL card (user 25 Dec: Design B — "बी सही है"). Mobile: gola -> taaqat -> faisla -> chat. Laptop (body.desk): baayen gola + faisla, daayen chat.
   Order, MT5 button, tone, record sab purane 🧠 jaise (S.brain = council ka nateeja). */
const desk = () => document.body.classList.contains('desk');
/* v1.1.2 (user 25 Dec: "सेम टू सेम" Design A laptop preview): chart ke daayen CHIEF AI box, neeche 10 agent card 5-5, phir क्यों / Levels / आज का सच */
function deskChief(B){ const dc = $('deskChief'); if(!dc) return; const f = v => fx(B ? B.sym : S.sym, v);
  dc.innerHTML = chiefHtml(B, f, B ? {mt5: p5BtnTxt(), box: p5SendHtml()} : {});
  const m = $('p5Mt5'); if(m) m.onclick = () => sendP5();
  const mark = (me, txt) => { const e = S.brainE; if(!e || !B || e.at !== B.at){ toast('यह फ़ैसला record में नहीं जुड़ा (इसी pair का पिछला order अभी चालू है या बाज़ार बंद)'); return }
    e.me = me; saveBrain(); toast(txt); const t = $('dTook'), k = $('dSkip'); if(t) t.classList.toggle('on', me === 'took'); if(k) k.classList.toggle('on', me === 'skip') };
  const t = $('dTook'), k = $('dSkip'); if(t) t.onclick = () => mark('took', '✓ लिखा: आपने यह order लिया'); if(k) k.onclick = () => mark('skip', '✓ लिखा: आपने यह order छोड़ा');
  if(B && S.brainE && S.brainE.at === B.at && S.brainE.me){ (S.brainE.me === 'took' ? t : k)?.classList.add('on') }
}
function deskUI(B, box){
  const sym = B.sym, f = v => fx(sym, v), go = B.final !== 'WAIT';
  const recL = S.brainL.filter(e => e.sym === sym && e.ck), st = brainStats(recL);
  const d0 = Math.floor((Date.now() + 5.5 * 3600e3) / 864e5) * 864e5 - 5.5 * 3600e3, td = S.brainL.filter(e => e.ck && e.at >= d0), ts = brainStats(td);
  const day = {n: td.length, win: ts.win, lock: ts.lock, rest: ts.open + ts.pend};
  const lg = S.brLog.filter(e => e.sym === sym).slice(0, 60), nT = lg.filter(e => e.f !== 'WAIT' && !/⚠/.test(e.f)).length;
  const logH = lg.length ? `<details class="brdet"><summary>🏛 पिछली जाँचें (${lg.length}, ${nT} पक्के)</summary><div class="brlog">${lg.map(e => `<div><b>${hm(e.at)}</b> <code>${e.v}</code> <span class="${e.f === 'WAIT' || /⚠/.test(e.f) ? '' : 'pos'}">${esc(e.f)}</span>${e.sp != null ? ` · sp ${fx(sym, e.sp)}` : ''}${e.w ? ` · ${esc(e.w)}` : ''}${e.a ? '' : ' · हाथ से'}</div>`).join('')}</div></details>` : '';
  deskChief(B);
  box.innerHTML = `${setupHtml(B)}${B.agents ? `<div class="dsec">🏛 टीम · <span>एक नज़र में कौन किस तरफ़</span></div>${gridHtml(B)}${trendBlock(sym)}` : ''}${cardsHtml(B, f)}${footHtml(B, f, day)}${logH}
   <div class="rec">🏛 Council का record (${esc(SPECS[sym].n)}): ${st.n} बंद · ${st.win} जीते · ${st.lock} बार −$2 · कुल ${st.sum >= 0 ? '+' : '−'}$${Math.abs(st.sum).toFixed(2)}${st.open || st.pend ? ` · ${st.open} चालू, ${st.pend} इंतज़ार` : ''}${st.n < 30 ? ' (30 से कम, अभी भरोसा मत करें)' : ''}</div>
   <div class="two" style="margin-top:6px"><button class="chip" id="brCsv">⬇ 🏛 record CSV</button></div>`;
  $('brCsv').onclick = () => brainCsv();
  box.querySelectorAll('.ag, .cbg').forEach(g => g.addEventListener('click', () => { const m = box.querySelector(`.dag[data-k="${g.dataset.k}"]`); if(m){ m.classList.add('hit'); setTimeout(() => m.classList.remove('hit'), 1600); m.scrollIntoView({behavior: 'smooth', block: 'center'}) } }));   /* v1.1.6: board ka agent dabao to uska card */
  { const ls = $('lkSave'); if(ls) ls.onclick = () => { try{ const k = parseKeys($('lkCode').value); LS.set('ov', Object.assign(LS.get('ov', {}), k)); toast('✅ Keys आ गईं — अब ANALYSIS चल रहा है'); peek(); run(null) }catch(e){ toast('Keys पढ़ी नहीं गईं: ' + e.message) } } }
  autoUI(); toneSync();
  clearInterval(S.p5timer); S.p5timer = setInterval(p5Tick, 1000); p5Tick();
  if(go && (!S.mt5.at || Date.now() - S.mt5.at > 60e3)) loadAccts().then(() => { const b = $('p5Box2'); if(b && !(S.p5c && S.p5c.sent)) b.innerHTML = p5SendHtml() });
}
function councilEmpty(s, sym, now, why){
  const sp = SPECS[sym], lk = S.lock || {}, recL = S.brainL.filter(e => e.sym === sym && e.ck), st = brainStats(recL);
  const B = council({sym, now, d: sp.d, per: usdPer(sym), spDef: spread(sym), news: {ok: !!S.news.ok, why: S.news.why, locked: !!lk.locked, next: lk.next, until: lk.until, ev: lk.ev},
    rec: {n: st.n, win: st.win, sum: st.sum}, mkt: marketState(now, sym), nodata: why});
  B.setup = noKeys(s); S.brain = null; councilUI(B);
}
/* v1.1.1: laptop / doosre phone par ek baar keys — link ya code paste (keys sirf isi browser me, GitHub par kuch nahi) */
function setupHtml(B){
  if(!B.nodata) return '';
  if(!B.setup) return `<div class="cosetup"><b>Data क्यों नहीं आया</b><div>${esc(B.nodata)}</div><div class="note">Keys इस browser में हैं। बाज़ार खुलने पर या VPS का Data Feed EA चालू होने पर 🔍 ANALYSIS फिर दबाएँ।</div></div>`;
  return `<div class="cosetup"><b>🔑 इस laptop पर एक बार keys डालें (2 मिनट)</b>
   <ol><li>Phone पर SAMU FX PRIME खोलें → नीचे <b>☰ और</b> → <b>🔑 Keys और Firebase</b> → <b>📋 Laptop link copy</b> दबाएँ।</li>
   <li>वह link WhatsApp पर <b>अपने ही नंबर</b> पर भेजें (किसी और को नहीं — इसमें आपकी keys हैं)।</li>
   <li>Laptop पर WhatsApp Web में वह link खोलें। "✅ Keys आ गईं" दिखेगा, फिर 🔍 ANALYSIS दबाएँ।</li></ol>
   <div class="note">या link / code यहाँ paste करें:</div>
   <div class="two"><input id="lkCode" autocomplete="off" placeholder="link या SAI1:… code यहाँ paste करें"><button class="ok" id="lkSave" type="button">Save</button></div></div>`;
}
/* v1.1.8: chune pair ki trend line (closed 5m candles, run() me S.tb5) — laal = jaari, palatne ke baad 3 candle hari */
function trendBlock(sym){
  const tb = S.tb5 && S.tb5.sym === sym ? S.tb5.bars : null, T = tb ? trendState(tb) : null, h = trendHead(T);
  return `<div class="trbox"><div class="trh"><b>📈 ${esc(SPECS[sym].n)} · TREND LINE · 5m</b><span class="trp ${h.cls}">${esc(h.t)}</span></div>
   ${tb ? trendSvg(tb, v => fx(sym, v)) : '<div class="note">ANALYSIS के बाद दिखेगा</div>'}
   <div class="trl"><span><i class="r"></i>लाल = trend जारी</span><span><i class="g"></i>हरा = trend बदला (3 candle)</span>${h.s ? `<span class="trs">${esc(h.s)}</span>` : ''}</div></div>`;
}
function councilUI(B){
  const box = $('brBox'); if(!box) return; box.style.display = ''; box.classList.add('council'); $('pipe').classList.add('brok');
  if(desk()) return deskUI(B, box);
  const sym = B.sym, L = B.levels, go = B.final !== 'WAIT', ok = go && B.q === 'ok', f = v => fx(sym, v);
  const recL = S.brainL.filter(e => e.sym === sym && e.ck), st = brainStats(recL);
  const TN = {MARKET: 'अभी के भाव पर', LIMIT: 'भाव वापस इस भाव तक आए तो', STOP: 'भाव इस भाव को तोड़े तो'};
  const side = B.final === 'BUY' ? 'buy' : B.final === 'SELL' ? 'sell' : 'wait';
  const lg = S.brLog.filter(e => e.sym === sym).slice(0, 60), nT = lg.filter(e => e.f !== 'WAIT' && !/⚠/.test(e.f)).length;
  const logH = lg.length ? `<details class="brdet"><summary>🏛 पिछली जाँचें (${lg.length}, ${nT} पक्के) · ▲ BUY ▼ SELL · = नहीं (Trend, Price Action, Momentum, Order Flow, Smart Money, Volume)</summary><div class="brlog">${lg.map(e => `<div><b>${hm(e.at)}</b> <code>${e.v}</code> <span class="${e.f === 'WAIT' || /⚠/.test(e.f) ? '' : 'pos'}">${esc(e.f)}</span>${e.sp != null ? ` · sp ${fx(sym, e.sp)}` : ''}${e.w ? ` · ${esc(e.w)}` : ''}${e.a ? '' : ' · हाथ से'}</div>`).join('')}</div></details>` : '';
  const byH = st.by && st.by.length ? `<div class="rec">${st.by.map(g => `${esc(g.k)}: ${g.n} · ${g.pct}% जीत · ${g.sum >= 0 ? '+' : '−'}$${Math.abs(g.sum).toFixed(2)}`).join(' | ')}</div>` : '';
  /* v1.1.8 (user 27 Dec final plan, "एकदम परफेक्ट"): ek page — faisla + sirf bada MT5 button, 10 agent chhote box, trend line; baaki sab "और देखें" me */
  box.innerHTML = `${setupHtml(B)}${pairTag(sym)}
   ${decisionHtml(B, f, {mt5: p5BtnTxt(), box: p5SendHtml()})}
   <div class="p5auto" id="brAuto"></div>
   ${B.mode === 'group' ? groupGridHtml(B) : gridHtml(B)}
   ${trendBlock(sym)}
   <details class="brdet" id="coMore"><summary>🗨 और देखें: हर agent की बात · क्यों · record</summary>
    ${go ? `<div class="note" style="margin:6px 0 0">${esc(B.ty || '')}। ${B.type === 'MARKET' ? 'इसी 5m candle के बंद होने तक' : '5 मिनट में न भरे तो रद्द'}। SL / TP नहीं — MT5 में लगने के बाद PERSONAL FX। ⚠ सिर्फ़ DEMO।</div>` : ''}
    ${go && !ok ? `<div class="brweak">⚠ कमज़ोर (पक्का = ${B.mode === 'group' ? '5 में से 3+ ग्रुप साथ, कोई उल्टा नहीं' : '6 में से 5 साथ'} + spread ठीक): ${esc((B.weak || []).join(' · '))}</div>` : ''}
    ${go ? `<div class="cowhy"><b>क्यों ${B.final}</b>${B.reasons.map(r => `<div>◆ ${esc(r)}</div>`).join('')}${B.wrong ? `<div class="cowr"><b>कब गलत:</b> ${esc(B.wrong)}</div>` : ''}</div>` : ''}
    <div class="cochat">${chatHtml(B)}</div>
    ${logH}
    <div class="rec">🏛 Council का record (${esc(SPECS[sym].n)}): ${st.n} बंद · ${st.win} जीते · ${st.lock} बार −$2 · कुल ${st.sum >= 0 ? '+' : '−'}$${Math.abs(st.sum).toFixed(2)}${st.nofill ? ` · ${st.nofill} नहीं भरे` : ''}${st.open || st.pend ? ` · ${st.open} चालू, ${st.pend} इंतज़ार` : ''}</div>
    ${byH}<div class="two" style="margin-top:6px"><button class="chip" id="brCsv">⬇ 🏛 record CSV</button></div></details>`;
  $('p5Mt5').onclick = () => sendP5();
  $('brCsv').onclick = () => brainCsv();
  { const ls = $('lkSave'); if(ls) ls.onclick = () => { try{ const k = parseKeys($('lkCode').value); LS.set('ov', Object.assign(LS.get('ov', {}), k)); toast('✅ Keys आ गईं — अब ANALYSIS चल रहा है'); peek(); run(null) }catch(e){ toast('Keys पढ़ी नहीं गईं: ' + e.message) } } }
  autoUI(); toneSync();
  box.querySelectorAll('.ag, .cbg').forEach(g => g.addEventListener('click', () => { const d = $('coMore'); if(d) d.open = true; const m = box.querySelector(`.cmsg[data-k="${g.dataset.k}"]`); if(m){ m.classList.add('hit'); setTimeout(() => m.classList.remove('hit'), 1600); m.scrollIntoView({behavior: 'smooth', block: 'center'}) } }));
  clearInterval(S.p5timer); S.p5timer = setInterval(p5Tick, 1000); p5Tick();
  if(go && (!S.mt5.at || Date.now() - S.mt5.at > 60e3)) loadAccts().then(() => { const b = $('p5Box2'); if(b && !(S.p5c && S.p5c.sent)) b.innerHTML = p5SendHtml() });
}
/* v1.0.38: 🧠 record CSV — type (MARKET / LIMIT / STOP) aur पक्का / कमज़ोर ki jeet baad me Excel me tulna */
function brainCsv(){
  try{
    const ist = t => t ? new Date(t + 5.5 * 3600e3).toISOString().replace('T', ' ').slice(0, 16) : '';
    const rows = [['समय (IST)', 'pair', 'दिशा', 'type', 'पक्का/कमज़ोर', 'entry', '4/4', 'confidence', 'spread', 'हाल', 'नतीजा', '$', 'आपने']]
      .concat(S.brainL.map(e => [ist(e.at), e.name || e.sym, e.dir, e.type, e.q === 'ok' ? 'पक्का' : e.q === 'weak' ? 'कमज़ोर' : '', e.entry, e.n4 != null ? e.n4 + '/4' : '', e.conf != null ? e.conf : '', e.sp, e.st, e.res || '', e.usd != null ? e.usd : '', e.me === 'took' ? 'लिया' : e.me === 'skip' ? 'छोड़ा' : '']));
    const csv = '\ufeff' + rows.map(r => r.map(x => { const v = String(x == null ? '' : x); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v }).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], {type: 'text/csv;charset=utf-8'}));
    a.download = 'SAMU FX PRIME brain ' + new Date().toISOString().slice(0, 10) + '.csv'; document.body.appendChild(a); a.click(); a.remove(); toast('⬇ CSV download हो रही है');
  }catch(e){ toast('Download नहीं हुआ: ' + e.message) }
}
/* v1.0.20: XAU/USD aur USOIL par Binance ka asli taker data line me; na mile to andaaza (chupchaap, record me wajah) */
async function addRealFlow(p, sym, now){
  if(!p || !p.of) return;
  const bs = BN_SYM[sym]; if(!bs){ p.of = ofCombine(p.of, null, 'इस pair का Binance data नहीं'); return }
  try{ const real = realFlow(await binanceKlines(bs), {t0: p.t0, now}); p.of = ofCombine(p.of, real, real ? '' : 'Binance volume 0') }
  catch(e){ p.of = ofCombine(p.of, null, e.message) }
}
/* v1.0.19 (user 18 Dec): order flow ki sirf EK line — baaki jaanch (kharidaar %, absorption) andar, record me darj */
function ofHtml(o){
  if(!o) return '';
  const c = o.side === 'BUY' ? 'var(--up)' : o.side === 'SELL' ? 'var(--dn)' : '#9aa0a6';
  return `<div class="ofl" style="--c:${c}">${ofLine(o)}<small>${o.src === 'binance' ? '✓ असली (Binance)' : 'अंदाज़ा'}</small></div>`;
}
/* v1.0.25 (user 21 Dec: "RSI जोड़ो"): RSI(14) 5m ki ek line, order flow jaisi */
function rsiHtml(r){
  if(!r) return '';
  const c = r.zone === 'BUY' ? 'var(--up)' : r.zone === 'SELL' ? 'var(--dn)' : r.zone ? 'var(--warn)' : '#9aa0a6';
  return `<div class="ofl" style="--c:${c}">${esc(rsiLine(r))}<small>RSI 14 · सिर्फ़ बंद 5m candles · BUY 50–70, SELL 30–50</small></div>`;
}
/* v1.0.25: 6 में से कितने साथ — 6/6 hone par hi user trade leta hai */
function sixHtml(p){
  const x = sixCount(p); if(!x) return '';
  if(p.even) return `<div class="six" style="--c:#9aa0a6">⚖ दबाव बराबर · 6 में से गिनती नहीं</div>`;
  const miss = [...p.parts.filter(q => !(p.dir === 'BUY' ? q.v > 0.05 : q.v < -0.05)).map(q => q.n), ...(x.ofOk ? [] : ['Order flow']), ...(x.rsiOk ? [] : ['RSI'])];
  const c = x.all ? 'var(--gold)' : p.dir === 'SELL' ? 'var(--dn)' : 'var(--up)';
  return `<div class="six${x.all ? ' glow' : ''}" style="--c:${c}"><b>${x.all ? '✅ ' : ''}${x.n}/6 ${p.dir}</b>${x.all ? ' · सब 6 साथ' : ' · साथ नहीं: ' + esc(miss.join(', '))}</div>`;
}
/* 🎯 trade लेने लायक % (pressure.js readiness) — confidence se alag, chhota silver dabba */
function readyHtml(p){
  const r = p.ready || {pct: 0, why: ''}, c = r.pct >= 90 ? 'var(--up)' : r.pct >= 70 ? 'var(--gold)' : r.pct >= 50 ? 'var(--warn)' : 'var(--dn)';
  const lbl = r.pct >= 90 ? 'अभी सही समय' : r.pct >= 70 ? 'ठीक समय' : r.pct >= 50 ? 'रुकें / अगली candle' : 'अभी नहीं';
  return `<div class="rdy" style="--c:${c}"><div class="rdyh"><span>🎯 trade लेने लायक</span><b>${r.pct}%</b></div>
    <div class="rdyb"><i style="width:${r.pct}%"></i></div><div class="rdyt"><b>${lbl}</b> · ${esc(r.why)} <span id="p5Left"></span></div></div>`;
}
/* v1.0.31: MT5 button ab 🧠 ke faisle par: MARKET faisle ke 2 मिनट तक. WAIT = button band.
   v1.0.34 (user 23 Dec: naye niyam PERSONAL FX me): LIMIT bhi MT5 par — LIMIT ki 5 min seema tak; order ke saath "exp" = bache minute,
   PERSONAL FX v11.25 utne min me na bhara pending hata deta (v11.24 60 min me). */
const BR_LIVE = 2 * 60e3;
const limLeft = B => B && B.type && B.type !== 'MARKET' && B.levels && B.levels.exp ? B.levels.exp - Date.now() : 0;   /* v1.0.38: LIMIT + STOP */
const p5Live = () => { const B = S.brain; return !!(B && B.final !== 'WAIT' && (B.type === 'MARKET' ? Date.now() < (B.levels && B.levels.exp ? B.levels.exp : B.at + BR_LIVE) : limLeft(B) > 30e3)) };   /* v1.0.38: MARKET = isi 5m candle tak */
function p5BtnTxt(){ const c = S.p5c, B = S.brain; if(!B) return '';
  if(desk()){   /* v1.1.2: laptop Chief box me chhota (Design A: "MT5 पर भेजो") */
    if(c && c.sent) return 'MT5 पर भेजा ✓';
    if(B.final === 'WAIT') return 'MT5 नहीं';
    return p5Live() ? 'MT5 पर भेजो' : '⏱ समय गया';
  }
  if(c && c.sent) return `🚀 ${SPECS[c.sym].n} MT5 पर भेजा ✓`;
  if(B.final === 'WAIT') return '⏸ 🧠 WAIT — MT5 नहीं';
  if(B.type !== 'MARKET') return p5Live() ? `🚀 ${SPECS[B.sym].n} ${B.final} ${B.type} ${fx(B.sym, B.levels.entry)} → MT5 · PERSONAL FX` : `⏱ ${B.type} का समय गया — अगली जाँच`;
  return p5Live() ? `🚀 ${SPECS[B.sym].n} ${B.final} (MARKET) → MT5 · PERSONAL FX` : '⏱ 5m candle बंद — अगली जाँच';
}
function p5Tick(){
  const c = S.p5c, el = $('p5Left'), b = $('p5Mt5');
  if(c && el){ const left = c.p.t0 + 300e3 - Date.now(); el.textContent = left > 0 ? `· इस candle के ${mmss(left)} बाकी` : '· candle बंद हो गई' }
  if(b){ b.textContent = p5BtnTxt(); b.disabled = !!((c && c.sent) || !p5Live()) }
  const bt = $('brLeft'), B = S.brain;
  if(bt && B){ const L = B.levels && B.levels.exp ? B.levels.exp - Date.now() : (B.final === 'WAIT' ? B.at + B.waitMin * 60e3 - Date.now() : B.at + BR_LIVE - Date.now());
    const an = AU.on ? autoNext() - Date.now() : 0;
    bt.textContent = B.final === 'WAIT' && AU.on ? (S.busy ? '🤖 जाँच चल रही है…' : `🤖 अगली auto जाँच ${mmss(an)} में`)
      : L > 0 ? (B.final === 'WAIT' ? `अगली जाँच ${mmss(L)} में` : B.type !== 'MARKET' ? `${B.type} ${mmss(L)} तक, फिर रद्द` : `MARKET ${mmss(L)} तक मान्य`) : (B.final === 'WAIT' ? 'अब फिर ANALYSIS दबाएँ' : AU.on ? `समय खत्म — 🤖 अगली जाँच ${mmss(an)} में` : 'समय खत्म — फिर ANALYSIS') }
}
function p5SendHtml(){
  const c = S.p5c, x = c && c.sent;
  if(!x) return p5Live() ? acctLine() : '';
  return `<div class="note" style="margin:0">🚀 ${esc(x.txt)}<br>${x.keys.map(k => { const o = x.st[k.key] || {}, st = ORDER_ST[o.status] || ['भेज रहे हैं…', 'gold'];
    const h = o.status ? hintOf(Object.assign({at: x.at}, o), S.mt5.accts) : '';
    return `${esc(k.acct || 'कोई account नहीं')}: <b class="${st[1] === 'pos' ? 'pos' : st[1] === 'neg' ? 'neg' : ''}">${st[0]}</b>${o.msg ? ' · ' + esc(String(o.msg).slice(0, 90)) : ''}${h ? `<br><span class="neg">👉 ${esc(h)}</span>` : ''}` }).join('<br>')}${x.slow ? '<br>⌛ EA ने अभी जवाब नहीं दिया — ☰ और → 🚀 MT5 account में "पिछले order" देखें।' : ''}</div>`;
}
/* ⚡ card se seedha MT5: disha = 5m dabaav, MARKET, sirf usi 5m candle ke andar. Lot / SL / TP = PERSONAL FX ke niyam */
async function sendP5(){
  const c = S.p5c, B = S.brain; if(!c || c.sent) return;
  if(!p5Live()){ toast('🧠 अभी MT5 वाला फ़ैसला नहीं — फिर ANALYSIS दबाएँ'); return }
  if(S.lock && S.lock.locked){ toast('🔒 News का समय — अभी MT5 पर नहीं भेजते'); return }
  const sym = B.sym, sp = SPECS[sym], s = keys(), now = Date.now(), p = Object.assign({}, c.p, {dir: B.final});
  await loadAccts();
  const A = S.mt5.accts, chosen = A.length ? chosenAccts(A, S.mt5.pick) : [], real = chosen.some(a => a.real);
  const bigLot = chosen.filter(a => a.lot != null && +a.lot > 0.01 + 1e-9);
  if(bigLot.length){ alert(`⛔ नहीं भेजा: PERSONAL FX का lot ${bigLot.map(a => acctName(a) + ' = ' + (+a.lot).toFixed(2)).join(', ')} है, 0.01 नहीं।\n\nMT5 में EA के dashboard पर LOT SIZE 0.01 करें (हर chart पर जहाँ PERSONAL FX लगा है) और inputs में FixedLot = 0.01 रखें। 1 मिनट बाद app में फिर देखें।`); return }
  let px = p.px; try{ const q = (await quotes(s, [sym], true))[sym]; if(q && q.p > 0) px = q.p }catch(e){}
  const sg = p.dir === 'BUY' ? 1 : -1, a = p.atr || Math.abs(px) * 0.0005;
  const lim = B.type !== 'MARKET', en = lim ? B.levels.entry : px, expM = lim ? Math.max(1, Math.floor(limLeft(B) / 60e3)) : 0;
  const fin = {dir: p.dir, type: B.type, entry: en, sl: en - sg * a, tp1: en + sg * a, q: B.q || 'weak'};   /* sl / tp1 sirf liveType ki doori ke liye — order me 0 jaata (v1.0.38) */
  const r = p.ready || {pct: 0, why: ''};
  const msg = `🚀 ${B.kind === 'council' ? '🏛 AI COUNCIL' : '🧠 AI BRAIN (5m)'} से PERSONAL FX को trade\n\n📍 PAIR: ${sp.n} — ${sp.title}\n(MT5 पर यही pair लगेगा: ${brokerName(sym)})\n\n${sp.n} ${p.dir} ${lim ? B.type + ' ' + fx(sym, en) + '\n' + expM + ' मिनट में न भरा तो PERSONAL FX (v11.25 से) हटा देगा' : 'MARKET'}\nअभी का भाव ${fx(sym, px)}\n${B.kind === 'council' ? `🏛 ${B.q === 'ok' ? '✅ पक्का' : '⚠ कमज़ोर'} · टीम ${B.team}/6 · Score ${B.score}` : `🧠 ${B.q === 'ok' ? '✅ पक्का' : '⚠ कमज़ोर'} · ${B.n4}/4 point · confidence ${B.conf}%`}\nSL / TP नहीं — लगने के बाद PERSONAL FX सँभालेगा` +
    '\n\n' + (chosen.length ? 'Account: ' + chosen.map(acctName).join(', ') : '⚠ कोई PERSONAL FX account online नहीं — order Firebase में रहेगा') + (lotNote(chosen) ? '\n' + lotNote(chosen) : '') +
    (real ? '\n\n🔴🔴 REAL ACCOUNT — असली पैसा! पक्का?' : '') +
    '\n\nLot (ऊपर लिखा), SL / TP और बाकी नियम PERSONAL FX EA के अपने होंगे। उस pair पर trade पहले से हो तो EA नहीं लगाएगा।\n\nभेजें?';
  if(!confirm(msg)) return;
  const sent = [];
  try{
    for(const ac of (chosen.length ? chosen : [null])){
      const key = orderKey(now + sent.length), o = buildOrder({fin, name: brokerName(sym), d: sp.d, px, now, acct: ac, n: sent.length, src: 'SAMU FX PRIME 🧠'});
      if(lim && o.type !== 'MARKET') o.body.exp = expM;   /* v1.0.34: EA v11.25 isi se pending hatata (v1.0.38: STOP bhi) */
      o.body.sl = 0; o.body.tp = 0; o.body.bq = B.q || '';   /* v1.0.38 user: SL / TP nahi (EA waise bhi 0, 0 lagata) */
      o.body.conf = p.conf; o.body.ready = r.pct; if(p.of){ o.body.ofl = p.of.side; o.body.ofs = p.of.src || 'est'; if(p.of.realBuy != null) o.body.ofrb = p.of.realBuy } if(p.rsi && p.rsi.v != null) o.body.rsi = p.rsi.v; o.body.n6 = sixCount(c.p).n; o.body.brain = B.agents.map(a => a.no + String(a.v)[0]).join(''); if(B.kind === 'council'){ o.body.team = B.team; o.body.score = B.score }
      await putOrder(s, key, o.body);
      sent.push({key, acct: ac ? acctName(ac) : ''});
    }
  }catch(e){ if(!sent.length){ alert('Order नहीं गया — ' + e.message); return } toast('कुछ account पर नहीं गया: ' + e.message) }
  const tt = lim ? `${B.type} ${fx(sym, en)}` : 'MARKET';
  c.sent = {keys: sent, st: {}, at: now, txt: `${sp.n} ${p.dir} ${tt} (${B.kind === 'council' ? '🏛' : '🧠'})`};
  toast(`🚀 गया — ${sp.n} ${p.dir} ${tt}`); p5Tick();
  const draw2 = () => { const box = $('p5Box2'); if(box && S.p5c === c) box.innerHTML = p5SendHtml() };
  draw2();
  for(let i = 0; i < 40; i++){
    for(const k of sent){ try{ const o = await getOrder(s, k.key); if(o) c.sent.st[k.key] = o }catch(e){} }
    draw2();
    if(sent.every(k => c.sent.st[k.key] && c.sent.st[k.key].status && c.sent.st[k.key].status !== 'NEW')){
      if(S.cfg.alert){ const ok = sent.some(k => c.sent.st[k.key].status === 'PLACED'); notify({title: ok ? `🚀 ${c.sent.txt} MT5 पर लगा` : `⚠ ${c.sent.txt} MT5 पर नहीं लगा`, body: sent.map(k => (k.acct || '') + ' ' + ((ORDER_ST[c.sent.st[k.key].status] || [''])[0])).join(' · '), tag: 'sfp-p5-' + now}, toast) }
      return;
    }
    await new Promise(z => setTimeout(z, 3000));
  }
  c.sent.slow = true; draw2();
}
async function patStats(){ if(STATS) return STATS; try{ const r = await fetch('data/pattern-stats.json', {cache: 'no-cache'}); STATS = r.ok ? await r.json() : {rec: {}} }catch(e){ STATS = {rec: {}} } return STATS }

async function run(shot, auto){
  if(S.busy) return;
  await refreshNews(false);
  if(S.lock && S.lock.locked){ toast('🔒 News का समय — ANALYSIS बंद'); return }
  const s = keys(), sym = S.sym, tf = S.tf, sp = SPECS[sym], now = Date.now();
  AU.y = auto ? (window.scrollY || 0) : null;   /* v1.0.32: har minute wale AUTO me page upar-neeche na kude */
  S.busy = true; $('goBtn').disabled = $('shotBtn').disabled = true; clearInterval(S.timer); $('res').innerHTML = ''; stepsUI();
  try{
    /* 1 data */
    step(0, 'run', 'candles ला रहे हैं…');
    await feedStatus(s, true);
    const g15 = await ser(s, sym, '15min', 300, true), g1h = await ser(s, sym, '1h', 300, true);
    const gtf = tf === '15min' ? g15 : await ser(s, sym, tf, 300, true);
    const g5 = tf === '5min' ? gtf : await ser(s, sym, '5min', 300, true);   /* v1.0.31: 🧠 EMA50 ke liye zyada */
    let g1 = null; try{ g1 = await ser(s, sym, '1min', 150, false) }catch(e){ g1 = null }   /* v1.0.31: 🧠 ko 70+ chahiye */
    let live = 0, qsp = 0; try{ const q = (await quotes(s, [sym], true))[sym]; if(q && q.p > 0){ live = q.p; qsp = q.sp || 0 } }catch(e){}
    if(!(live > 0)) live = gtf.bars[gtf.bars.length - 1].c;
    S.live = live; $('px').textContent = fx(sym, live);
    const b15 = closed(g15.bars, '15min', now), b1h = closed(g1h.bars, '1h', now), btf = closed(gtf.bars, tf, now);
    S.bars = gtf.bars; draw();
    S.tb5 = {sym, bars: closed(g5.bars, '5min', now)};   /* v1.1.8 📈 trend line */
    step(0, 'done', `${g15.src === 'mt5' ? 'MT5 feed (Exness)' : 'TwelveData'} · ${btf.length} candle (${TFS.find(x => x[0] === tf)[1]}) + 15m + 1H`);
    /* 2 ⚡ 5 min dabaav (user: pehla diagnosis) */
    step(1, 'run', 'अभी की 5m candle देख रहे हैं…');
    let p5 = null;
    try{ p5 = pressure5({b1: g1 ? g1.bars : [], b5: g5.bars, live, now, sym, T: sym === 'XAU/USD' ? await scalpTab() : null}); await addRealFlow(p5, sym, now); S.p5c = {p: p5, sym, at: now, sent: null}; { const ob = $('p5Box'); if(ob) ob.style.display = 'none' } step(1, 'done', `${p5.even ? 'बराबर' : p5.dir} · confidence ${p5.conf}%`) }
    catch(e){ step(1, 'bad', '5m दबाव नहीं निकला: ' + e.message) }
    /* v1.0.38 🧠 AI BRAIN: faisla purane 5m card se, order hamesha (MARKET / LIMIT / STOP). v1.0.31 ka strict 3/3 brain() band (user: "नए रूल्स बहुत सख्त थे") */
    try{
      /* v1.1.0 🏛 AI COUNCIL (user 25 Dec: Design B): 10 agent apne asli data se, Chief AI ka faisla. Purana brain5 (4/4 + 75%) Price Action agent ke andar 1 vote. */
      let bn = null; const bs = BN_SYM[sym]; if(bs){ try{ bn = await binanceKlines(bs) }catch(e){ bn = null } }
      const recL = S.brainL.filter(e => e.sym === sym && e.ck), st = brainStats(recL), stOk = brainStats(recL.filter(e => e.q === 'ok'));
      const lk = S.lock || {};
      const B = council({p5, b1: g1 ? g1.bars : [], b5: g5.bars, b15: g15.bars, b1h: g1h.bars, live, sym, now, d: sp.d, per: usdPer(sym), sp: spreadOf(qsp, spread(sym)), spDef: spread(sym),
        news: {ok: !!S.news.ok, why: S.news.why, locked: !!lk.locked, next: lk.next, until: lk.until, ev: lk.ev}, bn, rec: {n: st.n, win: st.win, sum: st.sum, ok: {n: stOk.n, win: stOk.win}}, src: {feed: g5.src, at: now},
        mkt: marketState(now, sym, g5.bars.length ? g5.bars[g5.bars.length - 1].t : null, 300e3), grp: !desk()});   /* v1.1.13: phone = 5 ग्रुप वोट, laptop abhi purana (user: "लैपटॉप वर्जन में पेंडिंग रखना") */
      S.brain = B; logBrain(B, auto); S.brainE = null; const be = B.closed ? null : addBrain(S.brainL, B, {name: sp.n, per: usdPer(sym), d: sp.d, spDef: spread(sym)}); if(be){ be.ck = 1; saveBrain(); S.brainE = be }
      councilUI(B); if(auto) autoAlert(B, sym);
      if(B.closed){ const sr = $('src'); sr.className = 'src'; sr.textContent = `🔒 ${B.big} · ${B.sub}` }
    }catch(e){ const bx = $('brBox'); if(bx){ bx.style.display = ''; bx.innerHTML = `<div class="err">🏛 AI Council नहीं चला: ${esc(e.message)}</div>` } }
    /* 3 haalat — Fib engine */
    step(2, 'run', '…');
    const eng = analyze({b15, b1h, live, spec: sp, now});
    const up = eng.dir === 'BUY' ? 'ऊपर' : 'नीचे';
    step(2, 'done', `${eng.regime === 'Trend' ? 'TREND' : eng.regime === 'Range' ? 'RANGE' : 'कमज़ोर trend'} ${up} · ADX ${eng.adx} · 15m ${eng.t15 > 0 ? '↑' : eng.t15 < 0 ? '↓' : '–'} 1H ${eng.t1h > 0 ? '↑' : eng.t1h < 0 ? '↓' : '–'}`);
    /* 3 khatra */
    const nx = S.lock && S.lock.next;
    step(3, eng.danger === 'high' || !S.news.ok ? 'bad' : 'done', `${S.news.ok ? (nx ? 'अगली बड़ी news ' + hm(nx.t) : 'news lock के बाहर') : 'news calendar नहीं मिला'} · चाल ${eng.danger === 'high' ? 'बहुत तेज़' : eng.danger === 'medium' ? 'थोड़ी तेज़' : 'सामान्य'}`);
    /* 4 agent */
    step(4, 'run', '10 engine गिन रहे हैं…'); await new Promise(r => setTimeout(r, 30));
    let ag = null; try{ ag = analyzeMarket(btf, b1h, {tf, px: live, sp: spread(sym)}) }catch(e){ ag = {err: e.message} }
    if(ag && !ag.err){ S.lastAg = {sym, tf, eng: ag.eng, at: now}; step(4, 'done', `${ag.agree} ${ag.dir} · ${ag.against} उल्टा · record ${ag.rec.n} trade, ${ag.rec.pct}% जीत, ${ag.rec.R >= 0 ? '+' : ''}${ag.rec.R}R (spread के बाद)`) }
    else step(4, 'bad', ag ? ag.err : 'नहीं चला');
    /* 5 pattern */
    step(5, 'run', '14 pattern मिला रहे हैं…');
    let pt = null; try{ pt = analyzeAll(btf, {px: live, now}); const st = await patStats(); Object.assign(pt, pickOne(pt, st.rec[sp.n + '|' + tf])) }catch(e){ pt = null }
    if(pt && pt.best){ const rc = pt.best.rec; step(5, pt.q === 'ok' ? 'done' : 'bad', `${patName(pt.best.k)} (${pt.best.dir}) · ${pt.q === 'ok' ? 'record ✅' : pt.q === 'weak' ? 'record कमज़ोर' : 'record नहीं'}${rc ? ` · ${rc.n} trade, ${rc.pct}%, ${rc.R >= 0 ? '+' : ''}${rc.R}R` : ''}`) }
    else step(5, 'bad', 'कोई pattern नहीं मिला');
    /* 6-7 faisla */
    const fin = decideFinal({eng, ag, pt, shot, p5, live, d: sp.d, news: {ok: S.news.ok, next: nx}, now});
    step(6, 'done', eng.fibX ? `Fib ${(eng.fibX * 100).toFixed(1)}% ज़ोन: ${fx(sym, eng.entry)}` : `साफ़ Fib ज़ोन नहीं, भाव से 0.6 ATR: ${fx(sym, eng.entry)}`);
    step(7, 'done', `${fin.type} (${fin.src})${fin.type === 'LIMIT' ? ' · भाव लौटे तो भरेगा' : fin.type === 'STOP' ? ' · भाव टूटे तो भरेगा' : ' · अभी के भाव पर'}`);
    S.res = {sym, tf, fin, eng, ag, pt, shot, ai: null, at: now};
    /* v1.0.5: 📜 सच्चा record — har ANALYSIS yahan apne aap (paper ki setting chahe band ho) */
    S.res.log = addEntry(S.ledger, {fin, sym, name: sp.n, d: sp.d, tf, now}); saveLedger();
    if(S.cfg.auto) addTrade('paper', fin, sym, tf);
    draw(); verdict();
    /* 8 AI jaj */
    if(auto) step(8, 'bad', '🤖 AUTO में AI जज छोड़ा (Gemini की बचत)');
    else if(S.cfg.ai && s.gKey){
      step(8, 'run', 'Gemini से पूछ रहे हैं…');
      try{ const j = await aiJudge(s, sym, fin, b15, ctxLine(fin, eng, ag, pt)); S.res.ai = j; step(8, j.agree ? 'done' : 'bad', `${j.agree ? 'सहमत' : 'असहमत'} · ${j.conf}%`) }
      catch(e){ S.res.ai = {err: e.message}; step(8, 'bad', 'AI नहीं मिला: ' + String(e.message).slice(0, 80)) }
      if(S.res && S.res.fin === fin) verdict();
    }else step(8, 'bad', S.cfg.ai ? 'Gemini key नहीं — छोड़ा' : 'Settings में बंद');
    $('pTitle').textContent = `✓ ${hm(now)} · पुरानी जाँच के 9 कदम (सिर्फ़ जानकारी)`;
  }catch(e){
    /* v1.0.4: spinner roko — chalta kadam ✗, baaki "रुका" */
    let hit = false;
    STEPS.forEach((x, i) => { const li = $('st' + i); if(!li) return;
      if(li.className === 'run'){ step(i, 'bad', e.short || 'रुका: ' + String(e.message || e).slice(0, 70)); hit = true }
      else if(!li.className){ li.className = 'stop'; $('sd' + i).textContent = 'रुका' } });
    if(!hit && $('st0') && $('st0').className === 'stop') step(0, 'bad', e.short || 'रुका');
    $('pTitle').innerHTML = `<span class="err">❌ ${esc(e.message || String(e))}</span>`;
    /* v1.1.1: data na mile tab bhi 🏛 Council ka gola (agents "—") + saaf wajah + laptop par keys dalne ka tareeka */
    try{ councilEmpty(s, sym, now, whyHi(e.short || e.message || String(e), s)) }catch(err){}
    if(e.help){ const h = document.createElement('div'); h.className = 'card helpc'; h.innerHTML = e.help; $('pipe').prepend(h);
      const cb = $('copyPairs'); if(cb) cb.onclick = async () => { try{ await navigator.clipboard.writeText(PAIRS_LINE); toast('✅ Pairs line copy हो गई') }catch(err){ toast('Copy नहीं हुआ — line को दबाकर रखें और copy करें') } } }
  }finally{ S.busy = false; lockUI(); if(auto && AU.y != null){ const y = AU.y; AU.y = null; (window.requestAnimationFrame || setTimeout)(() => window.scrollTo(0, y)) } }
}
$('goBtn').onclick = () => run(null);

/* ---------- 🤖 AUTO ON (v1.0.9, user 17 Dec 2026) ----------
   Ek hi button: chalu = screen jaagti rahe (Screen Wake Lock) + har 5m candle ke 2:30 par apne aap ANALYSIS.
   75%+ = awaaz + vibrate + notification + card chamak; kam = chupchaap "छोड़ें". News lock me ruka. MT5 par KHUD kabhi nahi bhejta.
   Sirf tab tak jab app khula aur saamne ho. AUTO me AI jaj (Gemini) nahi chalta. */
const AUTO_AT = 150e3;   /* MT5 feed band ho tab ka 5m 2:30 wala AUTO slot (TONE ab 🧠 BUY / SELL par, v1.0.33) */
/* v1.0.32 (user 22 Dec: "ऑटो ऑन है तो हर मिनट में ऑटो एनालिसिस स्टार्ट होना चाहिए ... बार बार एनालिसिस का बटन दबाना पड़ रहा है"):
   AUTO = HAR MINUTE, 1-min candle band hone ke AUTO_SEC baad (Data Feed EA naya bar ~10 sec me bhejta). 🧠 1m par chalta hai.
   MT5 feed band ho to har minute TwelveData credit na jale: tab sirf 5m ke 2:30 wala ANALYSIS. */
const AUTO_SEC = 15e3, AUTO_LATE = 55e3;
/* v1.0.40 (user 23 Dec: "Abhi her minute msi analysis ho raha hai..1 st system mai alag tha" -> "पहले वाला समय"): AUTO fir se pehle jaisa —
   har 5m candle ke 2:30 par ek ANALYSIS (v1.0.32 se pehle wala). Har-minute wala band. */
const autoNext = (now = Date.now()) => { const t0 = Math.floor(now / 300e3) * 300e3; return now - t0 < AUTO_AT ? t0 + AUTO_AT : t0 + 300e3 + AUTO_AT };
const toneNext = (now = Date.now()) => { const t0 = Math.floor(now / 300e3) * 300e3; return now - t0 < AUTO_AT ? t0 + AUTO_AT : t0 + 300e3 + AUTO_AT };
let VOP = null;   /* v1.1.20 🎙 बोलो page */
let OFP = null; const ofAuto = () => !!(OFP && OFP.auto());   /* v1.1.14 💧 ऑर्डर फ्लो page */
const AU = {on: false, lock: null, last: 0, res: '', planNx: 0, feedOk: true, y: null, sig: null, sigTill: 0, sigLast: {}};
/* v1.0.24 (user 21 Dec 2026): screen band hone par bhi TONE. AUTO + TONE dono chalu = peeche bahut dheemi (sunai na de) awaaz
   + notification bar me "SAMU FX PRIME चालू" -> Chrome page ko nahi sulata, timer + beep chalte rehte. Koi ek band = ye bhi band.
   Notification ka ⏸ = TONE बंद. Battery thodi zyada lagti hai. */
function bgSync(){
  const want = (AU.on && !!S.cfg.tone) || (ofAuto() && !!S.cfg.tone), st = bgState();   /* v1.1.14: 💧 page ka AUTO bhi */
  if(want && !st.on) bgStart({title: 'SAMU FX PRIME चालू', artist: AU.on ? '🤖 AUTO हर 5 मिनट (2:30) · 🔔 ✅ पक्के order पर TONE' : '💧 ऑर्डर फ्लो AUTO · 🔔 BUY / SELL पर TONE'}, bgStopped).then(() => autoUI());
  else if(!want && st.on) bgStop();
}
function bgStopped(kind){
  if(kind === 'user'){ S.cfg.tone = false; LS.set('cfg', S.cfg); toneReset(); bgSync(); toast('🔕 TONE बंद (notification से)') }
  autoUI();
}
function toneReset(){ cancelRings(); AU.planNx = 0; AU.sigTill = 0; AU.sigOf = false }
async function wake(){
  try{ if((AU.on || ofAuto()) && navigator.wakeLock && document.visibilityState === 'visible' && !AU.lock){ AU.lock = await navigator.wakeLock.request('screen'); AU.lock.addEventListener('release', () => { AU.lock = null; autoUI() }) } }catch(e){ AU.lock = null }
  autoUI();
}
function autoSet(on){
  AU.on = on;
  if(on){ unlockAudio(); const n0 = Date.now(), t00 = Math.floor(n0 / 300e3) * 300e3; AU.last = n0 - t00 >= AUTO_AT ? t00 : t00 - 300e3; wake(); toast('🤖 AUTO चालू — हर 5 मिनट candle के 2:30 पर ANALYSIS') }
  else{ try{ if(AU.lock) AU.lock.release() }catch(e){} AU.lock = null; toneReset(); toast('🤖 AUTO बंद'); if(ofAuto()) wake() }
  bgSync(); autoUI();
}
function autoUI(){
  const b = $('autoBtn'), n = $('autoNote'); if(!b) return;
  b.classList.toggle('on', AU.on);
  b.textContent = AU.on ? '🤖 AUTO चालू' : '🤖 AUTO बंद';
  /* v1.0.14 user: timer card ke andar · v1.0.32: 🧠 card me bhi (ab wahi sabse upar) */
  const inC = $('brAuto') || $('p5Auto'), cardOn = !!(inC && inC.closest('.card') && inC.closest('.card').style.display !== 'none');
  [$('brAuto'), $('p5Auto')].forEach(x => { if(x) x.style.display = AU.on && x === inC && cardOn ? '' : 'none' });
  if(!AU.on){ n.style.display = ''; n.textContent = '🤖 AUTO: हर 5m candle के 2:30 पर ANALYSIS अपने आप · 🔔 TONE: ✅ पक्के order पर'; toneSync(); return }
  const now = Date.now(), nx = autoNext(now);
  /* v1.0.15 user: timer chhota/fika tha — ab bada, bold, gold mirror dabba (pehli nazar me dikhe); aakhri 10 sec chamakta
     v1.0.16 user: isi dabbe me 🔔 TONE चालू / बंद (yaad rehta). Dabba ek baar banta hai, har second sirf ankde badalte — taaki button ka tap na chhoote */
  const left = nx - now, locked = !!(S.lock && S.lock.locked);
  /* v1.0.17 user: "Screen जागती रहेगी" line hatao — sab theek ho to line nahi; sirf ⚠ screen-on na mile ya 🔒 news lock tab dikhe */
  const bg = bgState(), bgw = S.cfg.tone && bg.on && bg.why ? '⚠ screen बंद वाली tone रुकी — app पर एक बार tap करें' : '';
  const st = [AU.lock || document.visibilityState !== 'visible' ? '' : navigator.wakeLock ? '⚠ Screen-on नहीं मिला (app सामने खोलें)' : '⚠ इस phone के browser में screen-on नहीं', bgw, locked ? '🔒 news lock, रुका' : ''].filter(Boolean).join(' · ');
  const ringing = S.cfg.tone && AU.sigTill > now;
  const st2 = [st, !AU.feedOk ? '⚠ MT5 feed बंद — TwelveData से' : ''].filter(Boolean).join(' · ');
  for(const el of [n, inC]){ if(!el) continue; atmFill(el, st2, left, locked, ringing) }
  n.style.display = cardOn ? 'none' : '';
  toneSync();
}
const styName = () => (TONES.find(x => x[0] === S.cfg.toneStyle) || TONES[0])[1];
/* v1.0.39 (user: "tone ka button show nahi ho raha naya chart pe"): 🧠 gole ke card me hamesha 🔔 TONE button (AUTO band ho tab bhi) */
function toneSync(){
  { const t = $('toneTop'); if(t){ t.classList.toggle('on', !!S.cfg.tone); t.textContent = S.cfg.tone ? '🔔 TONE चालू' : '🔕 TONE बंद' } }   /* v1.1.9: TONE upar ki line me */
  { const t = $('ofTone'); if(t){ t.classList.toggle('on', !!S.cfg.tone); t.textContent = S.cfg.tone ? '🔔 TONE चालू' : '🔕 TONE बंद' } }   /* v1.1.14 */
  document.querySelectorAll('.brtone').forEach(r => { const t = r.querySelector('.atm-tone'), y = r.querySelector('.atm-sty'); r.style.display = AU.on ? 'none' : '';   /* AUTO chalu = timer dabbe me wahi button */
    t.classList.toggle('on', !!S.cfg.tone); t.textContent = S.cfg.tone ? '🔔 TONE चालू' : '🔕 TONE बंद'; y.style.display = S.cfg.tone ? '' : 'none'; y.textContent = styName() + ' ›' });
}
function atmFill(el, st, left, locked, ringing){
  if(!el.querySelector('.atm')) el.innerHTML = `<div class="atm"><div class="atm-l"><span class="atm-k">🤖 अगला auto ANALYSIS</span><span class="atm-s"></span><div class="atm-b"><button class="atm-tone" type="button" data-tone="1"></button><button class="atm-sty" type="button" data-tsty="1"></button></div></div><span class="atm-t"></span></div><div class="atm-p"></div>`;
  const q = c => el.querySelector(c);
  q('.atm').classList.toggle('lk', locked);
  q('.atm-s').textContent = st; q('.atm-s').style.display = st ? '' : 'none';
  const tb = q('.atm-tone'); tb.classList.toggle('on', !!S.cfg.tone); tb.style.display = 'none';   /* v1.1.9: TONE ab upar ki line me (user) */
  tb.textContent = S.cfg.tone ? '🔔 TONE चालू' : '🔕 TONE बंद';
  const sb = q('.atm-sty'); sb.style.display = S.cfg.tone ? '' : 'none'; sb.textContent = styName() + ' ›';
  const pt = q('.atm-t'); pt.textContent = (ringing ? '🔔 ' : '⏱ ') + mmss(left);
  pt.classList.toggle('soon', !locked && (left <= 10e3 || ringing));
  const pp = q('.atm-p'); pp.textContent = AU.res ? 'पिछला: ' + AU.res : ''; pp.style.display = AU.res ? '' : 'none';
  let sp = q('.atm-sig'); if(!sp){ sp = document.createElement('button'); sp.type = 'button'; sp.className = 'atm-sig'; sp.dataset.sigstop = '1'; el.appendChild(sp) }
  sp.style.display = ringing ? '' : 'none'; sp.textContent = ringing && AU.sig ? `🔔 ${AU.sig} · tone रोकें` : '';
}
/* v1.0.16 🔔 TONE: AUTO चालू + TONE चालू -> agle auto ANALYSIS se 30 sec pehle se har second beep (aakhri 5 sec tez awaaz), 0 par ruk jaata
   v1.0.24: har second wala timer peeche (screen band) dheema / chhoot jaata tha. Ab 35 sec pehle hi saari 30 beep Web Audio ki ghadi par
   theek samay par laga di jaati hain (tonePlan); TONE / AUTO band ya news lock = turant cancel. */
/* v1.0.33: purani ulti ginti wali tone hata di (user: 3 agent saath hon tab hi tone). Ab sirf: AUTO / TONE band ya news lock = baj rahi tone roko */
function autoTone(){
  if(AU.sigOf && S.cfg.tone && AU.sigTill > Date.now()) return;   /* v1.1.14: 💧 page ki tone — uska apna news lock */
  if((!AU.on || !S.cfg.tone || (S.lock && S.lock.locked)) && AU.sigTill) toneReset();
}
/* 🧠 BUY / SELL par: agle SIG_SECS sec ki saari tone pehle se (screen band me bhi), tap = band */
function sigRing(label){
  cancelRings(); unlockAudio();
  const now = Date.now(); AU.sig = label; AU.sigOf = false; AU.sigTill = now + SIG_SECS * 1000;
  for(const b of sigPlan()) ring(S.cfg.toneStyle, b.lvl, b.off);
}
function sigStop(){ if(AU.sigTill > Date.now()){ cancelRings(); AU.sigTill = 0; autoUI() } }
document.addEventListener('click', e => {
  if(e.target.closest('[data-sigstop]')){ sigStop(); toast('🔕 इस बार की tone रोकी'); return }
  if(e.target.closest('[data-tsty]')){   /* v1.0.18: tone badlo -> agli tone, turant sunao */
    const k = TONES.findIndex(x => x[0] === S.cfg.toneStyle); S.cfg.toneStyle = TONES[(k + 1) % TONES.length][0]; LS.set('cfg', S.cfg);
    toneReset(); unlockAudio(); ring(S.cfg.toneStyle, 1); toast('🎵 TONE: ' + styName()); autoTone(); autoUI(); toneSync(); return;
  }
  if(!e.target.closest('[data-tone]')) return;
  S.cfg.tone = !S.cfg.tone; LS.set('cfg', S.cfg); toneReset();
  const onOf = $('s-of').classList.contains('on'); if(S.cfg.tone && onOf && OFP) OFP.start();   /* v1.1.17: 💧 page par TONE = AUTO bhi (bina jaanch ke tone baj hi nahi sakti) */
  if(S.cfg.tone){ unlockAudio(); ring(S.cfg.toneStyle, 0); toast(onOf ? '🔔 TONE + 🤖 AUTO चालू (' + styName() + ') — BUY / SELL सिग्नल आते ही 1 मिनट बजेगी, स्क्रीन बंद में भी' : '🔔 TONE चालू (' + styName() + ') — ✅ पक्का order (4/4 + 75%) आते ही 1 मिनट बजेगी, screen बंद में भी' + (AU.on ? '' : ' · 🤖 AUTO भी चालू करें')) } else toast('🔕 TONE बंद');
  bgSync(); autoTone(); autoUI(); toneSync();
});
function autoTick(){
  if(!AU.on) return;
  const now = Date.now(), m = Math.floor(now / 300e3) * 300e3;   /* v1.0.40: 5m candle ka 2:30 (4:45 tak der chalegi) */
  if(now - m >= AUTO_AT && now - m < 285e3 && AU.last < m && !S.busy){
    AU.last = m;
    if(S.lock && S.lock.locked) AU.res = `${hm(now)} · 🔒 news lock, नहीं चला`;
    else autoRun(now);
  }
  autoTone();
  autoUI();
}
/* v1.0.32: har minute — par MT5 feed band ho to sirf 5m ke 2:30 wala (TwelveData credit) */
async function autoRun(now){
  let ok = true; try{ ok = !!(await feedStatus(keys())).ok }catch(e){ ok = false }
  AU.feedOk = ok;
  AU.res = `${hm(now)} · चल रहा है…`; autoUI();
  run(null, true);
}
/* v1.0.31: AUTO alert ab 🧠 ke faisle par — sirf BUY / SELL par awaaz; WAIT = chupchaap */
function autoAlert(B, sym){
  /* v1.0.38: order hamesha dikhta, par tone + notification sirf ✅ पक्के (4/4 + 75%) par — warna har minute bajti */
  const go = B.final !== 'WAIT', ok = go && B.q === 'ok';
  AU.res = `${hm(Date.now())} · ${B.kind === 'council' ? '🏛' : '🧠'} ${go ? B.final + ' ' + B.type + ' ' + fx(sym, B.levels.entry) + (ok ? ' ✅' : ' ⚠ कमज़ोर') : (B.why[0] || '')}`;
  if(ok && S.cfg.tone){
    const now = Date.now();
    if(sigFresh(AU.sigLast, sym, B.final, now)){ AU.sigLast[sym] = {dir: B.final, at: now}; sigRing(`${short(sym)} ${B.final}`) }
  }
  if(ok){ notify({title: `🤖 ${short(sym)} ${B.final} ${B.type} ${fx(sym, B.levels.entry)}`, body: B.kind === 'council' ? `🏛 ✅ पक्का: टीम ${B.team}/6 · Score ${B.score}। App खोलकर देखें, MT5 पर भेजना आपके बटन से।` : `🧠 ✅ पक्का: 4/4 point · confidence ${B.conf}%। App खोलकर देखें, MT5 पर भेजना आपके बटन से।`, tag: 'sfp-auto'}, toast); AU.y = null; const bx = $('brBox'); if(bx) bx.scrollIntoView({behavior: 'smooth', block: 'start'}) }
  autoUI();
}
$('autoBtn').onclick = () => autoSet(!AU.on);
document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible'){ bgResume(); wake(); autoTick() } });
/* v1.0.24: dusre app ne awaaz le li (call / YouTube) to peeche wali ruk sakti — agle tap par phir chalu (khud baar-baar nahi, taaki unka gaana na roke) */
document.addEventListener('pointerdown', e => { if((AU.on || ofAuto()) && S.cfg.tone) bgResume(); if(AU.sigTill > Date.now() && !e.target.closest('[data-tsty],[data-tone]')) sigStop() }, true);
/* user: AUTO kabhi yaad nahi rehta — app khulte hi BAND; app band (pagehide) = BAND + screen-lock chhodo + peeche wali awaaz band */
window.addEventListener('pagehide', () => { if(AU.on) autoSet(false); if(OFP) OFP.stop(); bgStop() });
setInterval(autoTick, 1000);

/* ---------- final card ---------- */
function verdict(){
  const R = S.res; if(!R) return;
  const {fin, sym, tf, ag, pt, ai} = R, d = fin.dir;
  const voteRow = v => `<div class="vote"><span>${esc(v.n)}</span><div class="bar"><i style="width:${Math.min(100, v.w / 2 * 100)}%;background:${v.dir === d ? (d === 'SELL' ? '#ff5d5d' : '#3ddc84') : '#777'}"></i></div><span>${v.dir}</span></div>`;
  const engRows = ag && !ag.err ? ag.eng.map(e => `<div class="vote"><span>${esc(engName(e.k))}</span><div class="bar"><i style="width:${e.acc || 4}%;background:${e.v === 0 ? '#555' : (e.v > 0) === (d === 'BUY') ? 'var(--gold)' : '#777'}"></i></div><span>${e.v > 0 ? 'BUY' : e.v < 0 ? 'SELL' : 'चुप'}</span></div><div class="note" style="margin:-2px 0 4px 118px">${e.acc !== null ? e.acc + '% सही' : 'कम data'} · वज़न ${e.w}${e.w === 0 ? ' (वोट बंद)' : ''}</div>`).join('') : '';
  const L5 = ledgerStats(S.ledger), lg = R.log || {};
  $('res').innerHTML = `<div class="card final">${pairTag(sym)}
    <div class="fh"><div><div class="lbl">पुरानी राय (Fib + 10 engine + pattern) · सिर्फ़ जानकारी · ${short(sym)} ${TFS.find(x => x[0] === tf)[1]}${R.shot ? ' · 📸 screenshot के साथ' : ''}</div><div class="dir ${d}">${d} ${fin.type}</div><span class="ot">${fin.type === 'LIMIT' ? 'भाव लौटे तो भरेगा' : fin.type === 'STOP' ? 'भाव टूटे तो भरेगा' : 'अभी के भाव पर'}</span></div>
    <span class="badge ${fin.q === 'ok' ? 'b-ok' : 'b-wk'}">${fin.q === 'ok' ? '✅ पक्का' : '⚠ कमज़ोर'}</span></div>
    <div class="lv"><div><span class="lbl">Entry</span><b style="color:var(--gold)">${fx(sym, fin.entry)}</b></div><div><span class="lbl">SL</span><b class="neg">${fx(sym, fin.sl)}</b></div><div><span class="lbl">TP1 (1R)</span><b class="pos">${fx(sym, fin.tp1)}</b></div><div><span class="lbl">TP2 (2R)</span><b class="pos">${fx(sym, fin.tp2)}</b></div></div>
    <div class="chart mini"><svg id="svg"></svg></div>
    <div class="timer" id="tm"></div>
    ${fin.p5 ? `<div class="p5line ${fin.p5.even ? '' : fin.p5.dir === d ? 'same' : 'opp blink'}${!fin.p5.even && fin.p5.conf >= 75 && fin.p5.dir === d ? ' glow' : ''}">⚡ 5 मिनट दबाव: <b>${fin.p5.even ? 'बराबर' : fin.p5.dir} ${fin.p5.conf}%${fin.p5.even ? '' : ' · ' + sixCount(fin.p5).n + '/6'}</b>${fin.p5.even ? ' · साफ़ नहीं' : fin.p5.dir === d ? ' · फ़ैसले के साथ ✓' : ' · फ़ैसले से उल्टा, ध्यान दें ⚠'}</div>` : ''}
    ${ai ? `<div class="ai">🧠 AI जज: ${ai.err ? '<span class="err">नहीं मिला</span>' : `<b class="${ai.agree ? 'pos' : 'neg'}">${ai.agree ? 'सहमत' : 'असहमत'} ${ai.conf}%</b> · ${esc(ai.reason)}`}</div>` : ''}
    <ul class="chk">${fin.checks.map(c => `<li class="${c.ok ? '' : 'x'}">${esc(c.t)}</li>`).join('')}</ul>
    <div class="rec">📊 असली record: 10 engine नियम ${ag && !ag.err ? `${ag.rec.n} trade · ${ag.rec.pct}% · ${ag.rec.R >= 0 ? '+' : ''}${ag.rec.R}R` : '—'}${pt && pt.best && pt.best.rec ? ` · Pattern ${pt.best.rec.n} trade · ${pt.best.rec.pct}% · ${pt.best.rec.R >= 0 ? '+' : ''}${pt.best.rec.R}R` : ''}<br>📜 SAMU FX PRIME का सच्चा record: ${L5.n} बंद${L5.n ? ` · ${L5.pct}% जीत · औसत ${L5.avg >= 0 ? '+' : ''}${L5.avg}R (TP1) · सबसे बड़ी गिरावट ${L5.dd}R` : ''}${L5.n < 25 ? ' (25 से कम, अभी भरोसा मत करें)' : ''}<br>${lg.entry ? `✓ ये फ़ैसला record में दर्ज (#${S.ledger.length})${lg.why ? ` · <span class="neg">⚠ ${esc(lg.why)}</span>` : ''}` : `○ record में नहीं जोड़ा: ${esc(lg.why || '—')}`}</div>
    <details><summary>क्यों? ${fin.agree}/${fin.of} राय साथ</summary>${fin.votes.map(voteRow).join('')}${engRows ? '<div class="lbl" style="margin-top:8px">10 engine</div>' + engRows : ''}</details>
    <div class="acts"><div class="note" style="margin:0">🚀 MT5 पर भेजना अब ऊपर 🧠 MASTER AI BRAIN से (v1.0.31)।</div><button class="took" id="tookBtn">✋ मैंने ट्रेड लिया</button>
    <button class="ppr" id="pprBtn">${R.paper ? '📝 Paper में जुड़ गया ✓' : '📝 Paper में डालो'}</button></div></div>`;
  chartRO.disconnect(); chartRO.observe($('svg')); draw();
  const tick = () => { const el = $('tm'); if(!el) return; const left = fin.expiresAt - Date.now(); el.textContent = left > 0 ? `⏱ ये फ़ैसला ${mmss(left)} तक मान्य (${hm(fin.expiresAt)})` : '⏱ समय खत्म — फिर ANALYSIS दबाएँ' };
  tick(); clearInterval(S.timer); S.timer = setInterval(tick, 1000);
  $('tookBtn').onclick = () => tookSheet();
  $('pprBtn').onclick = () => { if(!R.paper){ addTrade('paper', fin, sym, tf); verdict() } };
}

/* ---------- 🚀 MT5 · PERSONAL FX (v1.0.6) ---------- */
async function loadAccts(){
  try{ S.mt5.accts = (await accounts(keys())).filter(a => a.online) }catch(e){ S.mt5.accts = [] }
  S.mt5.at = Date.now();
  const box = $('mt5Box'); if(box) box.innerHTML = mt5Html();
  if($('s-more').classList.contains('on')) mt5Set();
}
function acctLine(){
  const A = S.mt5.accts;
  if(!A.length) return `<div class="note" style="margin:0">⚠ कोई PERSONAL FX account अभी online नहीं दिखा। भेजा order Firebase में रहेगा, EA 10 मिनट में चालू हुआ तो लगेगा, उसके बाद पुराना मानकर नहीं लगेगा।</div>`;
  return `<div class="note" style="margin:0">Account: ${chosenAccts(A, S.mt5.pick).map(a => `<b class="${a.real ? 'neg' : ''}">${esc(acctName(a))}</b>${a.lot != null ? ` · lot <b class="${+a.lot > 0.01 + 1e-9 ? 'neg' : ''}">${(+a.lot).toFixed(2)}</b>` : ''}`).join(' + ')}${A.length > 1 ? ' · बदलें: ☰ और → MT5 account' : ''}</div>`;
}
function mt5Html(){
  const R = S.res, x = R && R.sent;
  if(!x) return acctLine();
  return `<div class="note" style="margin:0">🚀 ${esc(x.txt)}<br>${x.keys.map(k => { const o = x.st[k.key] || {}, st = ORDER_ST[o.status] || ['भेज रहे हैं…', 'gold'];
    const h = o.status ? hintOf(Object.assign({at: x.at}, o), S.mt5.accts) : '';
    return `${esc(k.acct || 'कोई account नहीं')}: <b class="${st[1] === 'pos' ? 'pos' : st[1] === 'neg' ? 'neg' : ''}">${st[0]}</b>${o.msg ? ' · ' + esc(String(o.msg).slice(0, 90)) : ''}${h ? `<br><span class="neg">👉 ${esc(h)}</span>` : ''}` }).join('<br>')}${x.slow ? '<br>⌛ EA ने अभी जवाब नहीं दिया — ☰ और → 🚀 MT5 account में "पिछले order" देखें।' : ''}</div>`;
}
async function sendMt5(){
  const R = S.res; if(!R){ toast('पहले ANALYSIS दबाएँ'); return }
  if(R.sent){ toast('ये फ़ैसला पहले ही MT5 पर भेजा जा चुका है'); return }
  const {fin, sym} = R, sp = SPECS[sym], s = keys(), now = Date.now();
  if(now > fin.expiresAt){ toast('फ़ैसले का समय खत्म — फिर ANALYSIS दबाएँ'); return }
  if(S.lock && S.lock.locked){ toast('🔒 News का समय — अभी MT5 पर नहीं भेजते'); return }
  await loadAccts();
  const A = S.mt5.accts, chosen = A.length ? chosenAccts(A, S.mt5.pick) : [], real = chosen.some(a => a.real);
  const bigLot = chosen.filter(a => a.lot != null && +a.lot > 0.01 + 1e-9);
  if(bigLot.length){ alert(`⛔ नहीं भेजा: PERSONAL FX का lot ${bigLot.map(a => acctName(a) + ' = ' + (+a.lot).toFixed(2)).join(', ')} है, 0.01 नहीं।\n\nMT5 में EA के dashboard पर LOT SIZE 0.01 करें (हर chart पर जहाँ PERSONAL FX लगा है) और inputs में FixedLot = 0.01 रखें। 1 मिनट बाद app में फिर देखें।`); return }
  let px = S.live || fin.entry; try{ const q = (await quotes(s, [sym], true))[sym]; if(q && q.p > 0) px = q.p }catch(e){}
  const pre = buildOrder({fin, name: brokerName(sym), d: sp.d, px, now});
  const msg = `🚀 PERSONAL FX को trade\n\n📍 PAIR: ${sp.n} — ${sp.title}\n(MT5 पर यही pair लगेगा: ${brokerName(sym)})\n\n${sp.n} ${fin.dir} ${pre.type}${pre.type === 'MARKET' ? '' : ' @ ' + fx(sym, fin.entry)}\nअभी का भाव ${fx(sym, px)} · ${fin.q === 'ok' ? '✅ पक्का' : '⚠ कमज़ोर'}` +
    (pre.type !== fin.type ? `\n⚠ ${fin.type} का भाव अब ग़लत तरफ़ या बहुत पास है, इसलिए MARKET जाएगा` : '') +
    '\n\n' + (chosen.length ? 'Account: ' + chosen.map(acctName).join(', ') : '⚠ कोई PERSONAL FX account online नहीं — order Firebase में रहेगा') + (lotNote(chosen) ? '\n' + lotNote(chosen) : '') +
    (real ? '\n\n🔴🔴 REAL ACCOUNT — असली पैसा! पक्का?' : '') +
    `\n\nLot (ऊपर लिखा), SL / TP और बाकी नियम PERSONAL FX EA के अपने होंगे, इस app का SL / TP EA पर नहीं लगता। उस pair पर trade पहले से हो तो EA नहीं लगाएगा।${pre.type === 'MARKET' ? '' : '\nLIMIT / STOP 60 मिनट में न भरे तो EA हटा देगा।'}\n\nभेजें?`;
  if(!confirm(msg)) return;
  const sent = [], logId = R.log && R.log.entry ? R.log.entry.id : (S.ledger.length ? S.ledger[S.ledger.length - 1].id : 0);
  try{
    for(const a of (chosen.length ? chosen : [null])){
      const key = orderKey(now + sent.length), o = buildOrder({fin, name: brokerName(sym), d: sp.d, px, now, acct: a, n: sent.length, logId});
      await putOrder(s, key, o.body);
      sent.push({key, acct: a ? acctName(a) : ''});
    }
  }catch(e){ if(!sent.length){ alert('Order नहीं गया — ' + e.message); return } toast('कुछ account पर नहीं गया: ' + e.message) }
  R.sent = {keys: sent, st: {}, at: now, txt: `${sp.n} ${fin.dir} ${pre.type}`};
  const le = S.ledger.find(e => e.id === logId); if(le){ le.mt5 = sent.map(k => k.key).join(','); saveLedger() }
  toast(`🚀 गया — ${sp.n} ${fin.dir} ${pre.type}`); if(S.res === R) verdict();
  for(let i = 0; i < 40; i++){
    for(const k of sent){ try{ const o = await getOrder(s, k.key); if(o) R.sent.st[k.key] = o }catch(e){} }
    const box = $('mt5Box'); if(box && S.res === R) box.innerHTML = mt5Html();
    if(sent.every(k => R.sent.st[k.key] && R.sent.st[k.key].status && R.sent.st[k.key].status !== 'NEW')){
      if(S.cfg.alert){ const ok = sent.some(k => R.sent.st[k.key].status === 'PLACED'); notify({title: ok ? `🚀 ${R.sent.txt} MT5 पर लगा` : `⚠ ${R.sent.txt} MT5 पर नहीं लगा`, body: sent.map(k => (k.acct || '') + ' ' + ((ORDER_ST[R.sent.st[k.key].status] || [''])[0])).join(' · '), tag: 'sfp-mt5-' + now}, toast) }
      return;
    }
    await new Promise(z => setTimeout(z, 3000));
  }
  R.sent.slow = true; const box = $('mt5Box'); if(box && S.res === R) box.innerHTML = mt5Html();
}
/* ☰ और → MT5 account chunna (REAL sirf yahan khud chunne par) */
async function mt5Hist(){
  const el = $('mt5Hist'); if(!el) return; el.innerHTML = '<div class="note">पिछले order देख रहे हैं…</div>';
  try{ const L = await myOrders(keys(), 10);
    el.innerHTML = L.length ? L.map(o => { const st = ORDER_ST[o.status] || [o.status || '?', 'mu'], h = hintOf(o, S.mt5.accts);
      return `<div class="tr" style="display:block"><b>${esc(o.pair)} ${esc(o.type)}</b> · ${new Date(o.at).toLocaleString('en-IN', {...IST, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'})} · ${esc(o.acct ? 'account ' + o.acct : 'account नहीं')}<br><b class="${st[1] === 'pos' ? 'pos' : st[1] === 'neg' ? 'neg' : ''}">${esc(st[0])}</b>${o.msg ? ' · ' + esc(String(o.msg).slice(0, 120)) : ''}${h ? `<br><span class="neg">👉 ${esc(h)}</span>` : ''}</div>` }).join('')
      : '<div class="note">इस app से अभी कोई order नहीं गया।</div>';
  }catch(e){ el.innerHTML = `<div class="note neg">पिछले order नहीं पढ़ पाए: ${esc(e.message)}</div>` }
}
function mt5Set(){
  const A = S.mt5.accts, el = $('mt5Acc'); if(!el) return;
  el.innerHTML = A.length ? A.map(a => `<div class="row"><span><b class="${a.real ? 'neg' : ''}">${esc(acctName(a))}</b><br><small class="note">${esc(a.server || '')}${a.bal ? ' · $' + (+a.bal).toFixed(2) : ''}${a.lot ? ` · lot <b class="${+a.lot > 0.01 + 1e-9 ? 'neg' : ''}">${(+a.lot).toFixed(2)}${+a.lot > 0.01 + 1e-9 ? ' ⚠ 0.01 करें' : ''}</b>` : ''}</small></span><button class="sw${S.mt5.pick.includes(a.login) ? '' : ' off'}" data-acc="${esc(a.login)}" aria-label="${esc(acctName(a))}"></button></div>`).join('') +
    `<div class="note">कुछ न चुना हो तो पहला DEMO अपने आप। अभी: ${chosenAccts(A, S.mt5.pick).map(acctName).join(', ') || '—'}</div>`
    : '<div class="note">कोई PERSONAL FX account अभी online नहीं दिखा। VPS पर PERSONAL FX EA चालू हो और Algo Trading हरा हो।</div>';
}
$('mt5HistBtn').onclick = () => mt5Hist();
$('mt5Acc').addEventListener('click', e => { const b = e.target.closest('[data-acc]'); if(!b) return; const l = b.dataset.acc;
  S.mt5.pick = S.mt5.pick.includes(l) ? S.mt5.pick.filter(x => x !== l) : [...S.mt5.pick, l]; LS.set('mt5pick', S.mt5.pick); mt5Set() });

/* ---------- paper / ✋ liya ---------- */
function addTrade(kind, fin, sym, tf, entry, lot){
  if(Date.now() > fin.expiresAt){ toast('समय खत्म — फिर ANALYSIS दबाएँ'); return null }
  const sp = SPECS[sym], lots = +lot > 0 ? +lot : 0.01, e = +entry > 0 ? +entry : fin.entry, s = fin.dir === 'BUY' ? 1 : -1, risk = Math.abs(fin.entry - fin.sl);
  const mineType = kind === 'mine' ? 'MARKET' : fin.type;
  const T = newTrade({id: Date.now() + Math.floor(Math.random() * 1000), kind, sym, name: sp.n, d: sp.d, dir: fin.dir, type: mineType, k: 'PRIME',
    entry: e, sl: kind === 'mine' ? e - s * risk : fin.sl, tp: kind === 'mine' ? e + s * risk : fin.tp1,
    usdU: pipUsd(sym, lots) / sp.pip, at: Date.now(), expMin: 60, tf, q: fin.q});
  T.lot = lots;
  if(fin.p5 && fin.p5.of){ T.ofl = fin.p5.of.side; T.ofs = fin.p5.of.src || 'est'; T.ofe = fin.p5.of.est || fin.p5.of.side; T.ofr = fin.p5.of.real || '' }   /* v1.0.19: order flow line bhi trade ke saath */
  if(fin.p5){ const x = sixCount(fin.p5, fin.dir); T.rsi = fin.p5.rsi ? fin.p5.rsi.v : null; T.rsk = fin.p5.rsi && fin.p5.rsi.v != null ? (rsiOk(fin.p5.rsi.v, fin.dir) ? 'साथ' : 'उल्टा') : ''; T.n6 = x.n; T.n5 = x.n5 }   /* v1.0.25 */
  S.trades[kind].unshift(T); saveTrades();
  if(kind === 'paper' && S.res && S.res.fin === fin) S.res.paper = true;
  return T;
}
function tookSheet(){
  const R = S.res; if(!R) return;
  const {fin, sym, tf} = R;
  openSheet(`<h3>✋ मैंने ट्रेड लिया</h3><div class="note">${short(sym)} · ${fin.dir} · आपने जिस भाव पर लिया वो भरें। SL / TP इसी फ़ैसले की दूरी से, नतीजा live candles से अपने आप।</div>
    <div class="fld"><label class="lbl" for="tkE">किस भाव पर</label><input id="tkE" inputmode="decimal" value="${fx(sym, S.live || fin.entry)}"></div>
    <div class="fld"><label class="lbl" for="tkL">Lot</label><input id="tkL" inputmode="decimal" value="0.01"></div>
    <div class="two"><button class="cancel" id="c3">Cancel</button><button class="ok" id="o3">Save</button></div>`);
  $('c3').onclick = closeSheet;
  $('o3').onclick = () => { const e = parseFloat($('tkE').value), l = parseFloat($('tkL').value);
    if(!(e > 0)){ toast('भाव सही भरें'); return }
    const T = addTrade('mine', fin, sym, tf, e, l); closeSheet(); if(T) toast('✋ आपका trade Trades में जुड़ गया') };
}

/* nateeja: khule trade ke pair ki 1-min candles (feed ho to 0 credit; TwelveData par ek baar me 2 pair tak) */
async function updateTrades(){
  const s = keys(), all = [...S.trades.paper, ...S.trades.mine].filter(t => !t.done), led = S.ledger.filter(e => !e.done), brn = S.brainL.filter(e => !e.done);
  if(!all.length && !led.length && !brn.length) return;
  const before = new Map(S.trades.mine.filter(t => !t.done).map(t => [t.id, t.status]));
  const syms = [...new Set([...brn.map(e => e.sym), ...led.map(e => e.sym), ...all.map(t => t.sym)])].slice(0, (await feedStatus(s)).ok ? 8 : 2);
  const ev = [];
  for(const sym of syms){
    try{ const got = await series(s, sym, '1min', 300);
      all.filter(t => t.sym === sym).forEach(t => feedTrade(t, got.bars, 60e3));
      ev.push(...feedLedger(S.ledger, sym, got.bars, 60e3));
      feedBrain(S.brainL, sym, got.bars) }catch(e){}
  }
  saveTrades(); saveLedger(); saveBrain();
  /* 🔔 alert: har entry ka sirf aakhri event (purani candles ek saath aayein to bhi ek hi alert); 26 ghante se purani entry par nahi */
  if(S.cfg.alert){
    const now = Date.now(), last = new Map();
    ev.forEach(x => last.set(x.e.id, x));
    for(const {k, e} of last.values()){
      if(now - e.at > 26 * 3600e3) continue;
      const t = k === 'fill' ? e.fillT : e.endT || now;
      await notify(msgOf(k, e, Math.max(0, Math.round((now - t) / 60e3) - 1)), toast);
    }
    for(const t of S.trades.mine) if(before.has(t.id) && t.done && (t.res === 'TP' || t.res === 'SL')) await notify(msgOf(t.res === 'TP' ? 'mtp' : 'msl', t), toast);
  }
  if($('s-tr').classList.contains('on')) trades();
}
setInterval(updateTrades, 60e3);

function trades(){
  if(S.seg === 'ledger'){ ledgerUI(); return }
  $('trExtra').innerHTML = '';
  const L = S.trades[S.seg], st = tradeStats(L);
  $('trStats').innerHTML = `<div><b>${st.n}</b>बंद trade</div><div><b>${st.pct}%</b>जीत</div><div><b class="${st.sum >= 0 ? 'pos' : 'neg'}">${st.sum >= 0 ? '+' : '−'}$${Math.abs(st.sum).toFixed(2)}</b>कुल</div>`;
  const tag = t => t.status === 'PENDING' ? '⌛ इंतज़ार' : t.status === 'OPEN' ? '● चालू' : t.res === 'TP' ? `TP +$${t.pl}` : t.res === 'SL' ? `SL −$${Math.abs(t.pl)}` : t.res === 'EXPIRED' ? 'नहीं भरा' : t.res === 'CANCEL' ? 'Cancel' : `${t.res} ${t.pl >= 0 ? '+' : '−'}$${Math.abs(t.pl)}`;
  $('trList').innerHTML = L.length ? L.slice(0, 60).map(t => `<div class="tr"><span><b>${esc(t.name)}</b> ${t.dir} ${t.type} @ ${(+t.entry).toFixed(t.d)}${t.q === 'ok' ? ' ✅' : ' ⚠'}<br><small class="note" style="margin:0">${new Date(t.at).toLocaleString('en-IN', {...IST, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'})} · SL ${(+t.sl).toFixed(t.d)} · TP ${(+t.tp).toFixed(t.d)}</small></span>
    <span style="text-align:right"><span class="${t.pl > 0 ? 'pos' : t.pl < 0 ? 'neg' : ''}">${tag(t)}</span>${t.done ? '' : `<br><button class="x" data-id="${t.id}" aria-label="बंद करो">✖</button>`}</span></div>`).join('') : '<div class="note">अभी कोई trade नहीं</div>';
  $('trNote').textContent = st.open || st.pend ? `${st.open} चालू · ${st.pend} इंतज़ार में — नतीजा हर मिनट 1-min candles से।` : '';
  const A = S.lastAg;
  $('rc').innerHTML = A ? `<div class="note">${short(A.sym)} ${TFS.find(x => x[0] === A.tf)[1]} · ${hm(A.at)}</div>` + A.eng.map(e => `<div class="vote"><span>${esc(engName(e.k))}</span><div class="bar"><i style="width:${e.acc || 3}%;background:${e.w > 0 ? 'var(--goldm)' : '#555'}"></i></div><span>${e.acc !== null ? e.acc + '%' : '—'}</span></div>`).join('') : '<div class="note">पहले ANALYSIS दबाएँ</div>';
}
/* ---------- 📜 सच्चा record (v1.0.5) ---------- */
const sg = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + 'R';
function ledgerUI(){
  const L = S.ledger, st = ledgerStats(L), vf = verify(L);
  $('trStats').innerHTML = `<div><b>${st.n}</b>बंद (TP1)</div><div><b>${st.pct}%</b>जीत</div><div><b class="${st.avg >= 0 ? 'pos' : 'neg'}">${sg(st.avg)}</b>औसत / trade</div>
    <div><b class="${st.sum >= 0 ? 'pos' : 'neg'}">${sg(st.sum)}</b>कुल</div><div><b class="neg">${st.dd}R</b>सबसे बड़ी गिरावट</div><div><b>${st.streak}</b>लगातार हार (सबसे लंबी)</div>`;
  const tbl = (t, arr) => arr.length ? `<div class="lbl" style="margin-top:8px">${t}</div>` + arr.map(x => `<div class="vote"><span>${esc(x.k)}</span><div class="bar"><i style="width:${x.pct}%;background:${x.avg >= 0 ? '#3ddc84' : '#ff5d5d'}"></i></div><span>${x.n} · ${x.pct}% · ${sg(x.avg)}</span></div>`).join('') : '';
  $('trExtra').innerHTML = `<div class="card"><b>📜 सच्चा record क्या है</b><div class="note">हर ANALYSIS का फ़ैसला यहाँ अपने आप दर्ज होता है, भले आपने trade न लिया हो। यहाँ से कुछ मिटाया नहीं जा सकता। नतीजा R में (1R = entry से SL की दूरी), ✖ से बंद करना नहीं, सिर्फ़ candles से।</div>
    <div class="row"><span>🔗 record जुड़ा है?</span><span class="${vf.ok ? 'pos' : 'neg'}">${vf.ok ? '✓ हाँ, कोई entry बदली या हटी नहीं' : `✗ entry #${vf.bad + 1} पर कड़ी टूटी`}</span></div>
    <div class="row"><span>TP2 (2R) वाला हिसाब</span><span>${st.r2.n} बंद · ${st.r2.pct}% · औसत ${sg(st.r2.avg)}</span></div>
    <div class="row"><span>अभी</span><span class="note">${st.open} चालू · ${st.pend} इंतज़ार · ${st.exp} नहीं भरे · ${st.flips} बार राय पलटी</span></div>
    ${st.n < 25 ? `<div class="note lockn">अभी ${st.n} बंद trade हैं। 25 से पहले इन आँकड़ों पर भरोसा मत करें, MT5 बटन भी तभी खुलेगा।</div>` : ''}
    ${tbl('Pair के हिसाब से', st.bySym)}${tbl('Session के हिसाब से (IST: Asia सुबह, London दोपहर, NY शाम-रात)', st.bySess)}${tbl('TF के हिसाब से', st.byTf.map(x => ({...x, k: TFS.find(y => y[0] === x.k) ? TFS.find(y => y[0] === x.k)[1] : x.k})))}${tbl('✅ पक्का बनाम ⚠ कमज़ोर', st.byQ)}${tbl('⚡ 5m दबाव फ़ैसले के साथ या उल्टा', st.byP5)}${tbl('🟢🔴 Order flow अंदाज़ा फ़ैसले के साथ या उल्टा (v1.0.19 से)', st.byOF)}${tbl('✓ Order flow असली (Binance) फ़ैसले के साथ या उल्टा (v1.0.20 से)', st.byOFR)}${tbl('📈 RSI साथ या उल्टा (v1.0.25 से)', st.byRSI)}${tbl('⚡ 6/6 बनाम 5/5 (फ़ैसले की दिशा में, v1.0.25 से)', st.bySix)}
    <div class="two" style="margin-top:10px"><button class="ok" id="csvBtn">⬇ CSV (Excel) download</button></div></div>`;
  const tag = e => e.status === 'PENDING' ? '⌛ इंतज़ार' : e.status === 'OPEN' ? `● चालू${e.r1 !== null ? ' · TP1 ✓' : ''}` : e.status === 'EXPIRED' ? 'नहीं भरा' : `${e.res1} ${sg(e.r1)} · ${e.res2} ${sg(e.r2)}`;
  $('trList').innerHTML = L.length ? [...L].reverse().slice(0, 80).map(e => `<div class="tr"><span><b>${esc(e.name)}</b> ${e.dir} ${e.type} @ ${(+e.entry).toFixed(e.d)}${e.q === 'ok' ? ' ✅' : ' ⚠'}${e.flip ? ' 🔄' : ''}<br><small class="note" style="margin:0">${new Date(e.at).toLocaleString('en-IN', {...IST, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'})} · ${TFS.find(x => x[0] === e.tf) ? TFS.find(x => x[0] === e.tf)[1] : e.tf} · ${e.sess} · SL ${(+e.sl).toFixed(e.d)} · TP1 ${(+e.tp1).toFixed(e.d)}</small></span>
    <span style="text-align:right" class="${e.r1 > 0 ? 'pos' : e.r1 < 0 ? 'neg' : ''}">${tag(e)}</span></div>`).join('') : '<div class="note">अभी कोई entry नहीं — ANALYSIS दबाते ही यहाँ आएगी</div>';
  $('trNote').textContent = st.open || st.pend ? `${st.open} चालू · ${st.pend} इंतज़ार में — नतीजा हर मिनट 1-min candles से (app खुला हो तब)।` : '';
  $('csvBtn').onclick = () => { try{ const b = new Blob([toCSV(L)], {type: 'text/csv;charset=utf-8'}), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = 'SAMU FX PRIME record ' + new Date().toISOString().slice(0, 10) + '.csv'; document.body.appendChild(a); a.click(); a.remove(); toast('⬇ CSV download हो रही है') }catch(e){ toast('Download नहीं हुआ: ' + e.message) } };
}
$('trSeg').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if(!b) return; S.seg = b.dataset.k; [...$('trSeg').children].forEach(x => x.classList.toggle('on', x === b)); trades() });
$('trList').addEventListener('click', async e => {
  const b = e.target.closest('[data-id]'); if(!b) return;
  const t = S.trades[S.seg].find(x => String(x.id) === b.dataset.id); if(!t) return;
  let px = 0; try{ const q = (await quotes(keys(), [t.sym], true))[t.sym]; px = q && q.p > 0 ? q.p : 0 }catch(e){}
  if(t.status === 'OPEN' && !(px > 0)){ toast('भाव नहीं मिला — थोड़ी देर में'); return }
  manualClose(t, px); saveTrades(); trades();
});

/* ---------- 📸 screenshot ---------- */
$('shotBtn').onclick = () => { if(S.busy || (S.lock && S.lock.locked)) return; $('file').click() };
$('file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if(!f) return;
  const s = keys(), box = $('shotBox');
  if(!s.gKey){ box.innerHTML = '<div class="card err">Gemini key नहीं — ☰ और → Keys में डालें (या SamuSignal में)।</div>'; return }
  const url = URL.createObjectURL(f);
  box.innerHTML = `<div class="card"><b>📸 AI चार्ट पढ़ रहा है</b><div class="shot"><img alt="आपका screenshot" src="${url}"><div class="note" id="shotTxt" style="margin:0">पढ़ रहा है…</div></div></div>`;
  try{
    const b64 = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(f) });
    const j = await aiShot(s, b64, f.type || 'image/png', UI_PAIRS.map(short).join(', '));
    if(!j || j.dir === 'UNREADABLE' || !(j.dir === 'BUY' || j.dir === 'SELL')) throw new Error('ये चार्ट पढ़ा नहीं जा सका — साफ़ price chart का screenshot डालें');
    const p = fromName(j.symbol);
    const used = p && UI_PAIRS.includes(p) ? p : S.sym;
    $('shotTxt').innerHTML = `चार्ट से AI: <b class="${j.dir === 'BUY' ? 'pos' : 'neg'}">${j.dir}</b> · ${esc(j.symbol || '?')} ${esc(j.timeframe || '')} · Grade ${esc(j.grade || '—')}<br>${esc(j.reason || '')}<br><span class="lbl">${p && UI_PAIRS.includes(p) ? '' : 'Pair नहीं पहचाना, चुना हुआ pair लिया। '}भाव हमेशा live data से।</span>`;
    if(used !== S.sym){ S.sym = used; LS.set('sym', used); chips(); lockUI() }
    S.res = null; $('pipe').innerHTML = '';
    await run({dir: j.dir, grade: j.grade});
  }catch(err){ const t = $('shotTxt'); if(t) t.innerHTML = `<span class="err">${esc(err.message || String(err))}</span>` }
};

/* ---------- sheets / nav / settings ---------- */
function openSheet(h){ $('sheet').innerHTML = h; $('mask').classList.add('on') }
function closeSheet(){ $('mask').classList.remove('on') }
$('mask').onclick = e => { if(e.target.id === 'mask') closeSheet() };
$('nav').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if(!b) return;
  [...$('nav').children].forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('.scr').forEach(x => x.classList.toggle('on', x.id === b.dataset.s));
  if(b.dataset.s === 's-tr'){ trades(); updateTrades() } if(b.dataset.s === 's-an'){ draw(); if(C2_ON) c2Redraw(); if(S.cfg.chart !== 'tv'){ exDraw(); exTick(true) } } if(b.dataset.s === 's-more'){ more(); mt5Set(); loadAccts().then(mt5Hist) } if(b.dataset.s === 's-inv') invShow(); if(b.dataset.s === 's-scr') scrShow(); if(b.dataset.s === 's-bc') bcShow(); if(b.dataset.s === 's-of') OFP.show(); if(b.dataset.s === 's-vo') VOP.show(); if(b.dataset.s === 's-train') trainUI(); scrollTo(0, 0) });
/* ---------- v1.1.19 (user 30 Dec 2026: "गोल्ड ऑप्शन में जाने के बाद बैक आने के लिए बटन नहीं है") ----------
   🥇 Gold के link (Gold Killer, AI Gold) अब app ke andar (iframe), upar "← वापस". Phone ka back bhi wapas laata hai (history entry).
   Band karne par iframe hata dete hain: peeche kuch nahi chalta, aur uske andar ki history bhi saaf. Gold Killer ka kaam waisa hi. */
const INA = {on: false};
function inOpen(url, title){
  inClose(); const f = document.createElement('iframe'); f.id = 'inFrame'; f.title = title; f.src = url; f.setAttribute('allow', 'screen-wake-lock; autoplay; clipboard-write; fullscreen');
  $('inTitle').textContent = title; $('inapp').appendChild(f); $('inapp').hidden = false; INA.on = true;
  try{ history.pushState({inapp: 1}, '') }catch(e){}
}
function inClose(){ INA.on = false; const f = $('inFrame'); if(f) f.remove(); $('inapp').hidden = true }
document.addEventListener('click', e => { const a = e.target.closest('a[data-inapp]'); if(!a) return; e.preventDefault(); inOpen(a.href, a.dataset.inapp) });
$('inBack').onclick = () => { inClose(); if(history.state && history.state.inapp) history.back() };
window.addEventListener('popstate', () => { if(INA.on) inClose() });
/* ---------- v1.1.4 📡 SCREENER (user 27 Dec 2026: "सारी पेयर्स ... सिर्फ स्ट्रॉन्ग बुलिश या स्ट्रॉन्ग बेरिश", phir "सूची की तरह बनाओ") ----------
   Ek dabaav = MT5 feed se 32 pair ki 15m + 1H band candles (2 fetch), niyam src/screener.js (Lab v0.9.76). Pair dabao -> 🔍 Analysis usi pair par. */
const SCR_LIST = ['XAU/USD', 'BTC/USD', 'USOIL', 'US30', ...FX].map(sym => ({sym, keys: ALIAS[SPECS[sym].n] || [SPECS[sym].n]}));
const SCR = {rows: LS.get('scr', null), busy: false};
const scrTime = t => new Date(t).toLocaleString('en-IN', {day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata'}) + ' IST';
function scrShow(){
  const R = SCR.rows;
  if(!R || !R.rows){ $('scrOut').innerHTML = ''; scanBoxUI(); return }
  const n = R.rows.filter(r => r.st !== 'old' && r.st !== 'nodata').length;
  $('scrMeta').innerHTML = `<span>आख़िरी जाँच: ${esc(scrTime(R.at))}</span><span>MT5 feed ✓ · ${n}/${R.rows.length}</span>`;
  $('scrOut').innerHTML = screenerHtml(R.rows, sym => UI_PAIRS.includes(sym));
  scanBoxUI();
}
/* v1.1.8: Analysis page ke SCAN chip (chuna pair ✓) */
function scanBoxUI(){ const b = $('scanBox'); if(b) b.innerHTML = SCR.rows && SCR.rows.rows ? scanChips(SCR.rows, S.sym, sym => UI_PAIRS.includes(sym)) : '' }
async function scrRun(){
  if(SCR.busy) return; SCR.busy = true; const btn = $('scrGo'), sb = $('scanBtn'); btn.disabled = true; btn.textContent = '⏳ 32 pairs जाँच रहा हूँ…'; if(sb){ sb.disabled = true; sb.textContent = '⏳ SCAN…' }
  try{
    const s = keys(), st = await feedStatus(s, true);
    if(!st.ok) throw new Error('MT5 feed बंद: ' + whyHi(st.why, s) + '। Screener को VPS वाला Data Feed EA चाहिए (32 pairs एक साथ वहीं से आते हैं)।');
    const [a15, a1h] = await Promise.all([feedAllBars(s, '15min'), feedAllBars(s, '1h')]);
    const now = Date.now(), rows = scanAll(a15, a1h, SCR_LIST, now).map(r => ({sym: r.sym, st: r.st, live: r.live, why: r.why, checks: (r.checks || []).map(c => ({k: c.k, n: c.n, v: c.v}))}));
    SCR.rows = {at: now, rows}; LS.set('scr', SCR.rows); scrShow();
    const nb = rows.filter(r => r.st === 'BULL').length, ns = rows.filter(r => r.st === 'BEAR').length;
    toast(nb + ns ? `📡 ${nb} STRONG BULLISH · ${ns} STRONG BEARISH` : '📡 अभी कोई STRONG नहीं — सब WAIT');
  }catch(err){ $('scrMeta').innerHTML = `<span class="err">${esc(err.message || String(err))}</span>`; const b = $('scanBox'); if(b) b.innerHTML = `<div class="err">📡 SCAN नहीं चला: ${esc(err.message || String(err))}</div>` }
  finally{ SCR.busy = false; btn.disabled = false; btn.textContent = '🔍 ANALYSIS — सारे pairs जाँचो'; if(sb){ sb.disabled = false; sb.textContent = '📡 SCAN' } }
}
$('scrGo').onclick = scrRun;
/* v1.1.8: अभ्यास / Trades page hate, record "और" me CSV se */
const dlCsv = (name, txt) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], {type: 'text/csv;charset=utf-8'})); a.download = 'SAMU FX PRIME ' + name + ' ' + new Date().toISOString().slice(0, 10) + '.csv'; document.body.appendChild(a); a.click(); a.remove(); toast('⬇ CSV download') };
const objCsv = rows => { const K = [...new Set(rows.flatMap(r => Object.keys(r || {})))], q = v => { const t = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t }; return '\ufeff' + [K.join(','), ...rows.map(r => K.map(k => q(r[k])).join(','))].join('\n') };
{ const b = $('csvCo'); if(b) b.onclick = () => brainCsv() }
{ const b = $('csvTr'); if(b) b.onclick = () => { if(!S.ledger.length) return toast('Trades record ख़ाली है'); dlCsv('trades record', toCSV(S.ledger)) } }
{ const b = $('csvAb'); if(b) b.onclick = () => { const r = LS.get('train', []); if(!r.length) return toast('अभ्यास record ख़ाली है'); dlCsv('abhyas record', objCsv(r)) } }
{ const b = $('scanBtn'); if(b) b.onclick = scrRun }
/* v1.1.8: SCAN chip chhuo = usi pair ka poora ANALYSIS (isi page par) */
{ const b = $('scanBox'); if(b) b.addEventListener('click', e => { const c = e.target.closest('[data-sp]'); if(!c || S.busy) return; setPair(c.dataset.sp); scanBoxUI(); run(null) }) }
$('scrOut').addEventListener('click', e => { const b = e.target.closest('[data-sp]'); if(!b || S.busy) return;
  setPair(b.dataset.sp); const an = $('nav').querySelector('[data-s="s-an"]'); if(an) an.click() });
trainBoot({toast});   /* v1.0.26: chalu abhyaas ki jaanch app khulte hi (tab koi bhi ho) */
/* v1.0.38 📚 STUDY (Chart 1 TradingView ke paas): aap BUY / SELL chunein (ya 🧠 ka), record 🎓 अभ्यास page par — 15 मिनट में सही / गलत */
function studyRow(){
  const r = $('studyRow'); if(!r) return;
  if(r.style.display !== 'none'){ r.style.display = 'none'; return }
  const B = S.brain && S.brain.sym === S.sym && S.brain.final !== 'WAIT' && Date.now() - S.brain.at < 5 * 60e3 ? S.brain : null;
  r.innerHTML = trainBusy() ? '<span>⏳ एक अभ्यास पहले से चल रहा है — नतीजा 🎓 अभ्यास page पर</span>'
    : `<span>📚 ${esc(SPECS[S.sym].n)} अभी के भाव पर अभ्यास (15 मिनट में सही / गलत):</span><button class="ok" data-d="BUY">🟢 BUY</button><button class="bad" data-d="SELL">🔴 SELL</button>${B ? `<button class="chip" data-d="${B.final}" data-by="🧠 AI">🧠 AI: ${B.final}</button>` : ''}`;
  r.style.display = '';
  r.querySelectorAll('button[data-d]').forEach(b => b.onclick = async () => {
    r.querySelectorAll('button').forEach(x => x.disabled = true);
    const x = await trainStudy(S.sym, b.dataset.d, b.dataset.by || 'आप');
    if(x.ok){ r.innerHTML = `<span>✅ ${esc(SPECS[S.sym].n)} ${b.dataset.d} अभ्यास में जुड़ा — 15 मिनट में सही / गलत, 🎓 अभ्यास page पर</span>`; toast('📚 STUDY अभ्यास में जुड़ा') }
    else{ r.innerHTML = `<span class="neg">${esc(x.why)}</span>` }
    setTimeout(() => { r.style.display = 'none' }, 6000);
  });
}
{ const sb = $('studyBtn'); if(sb) sb.onclick = studyRow }
document.addEventListener('click', e => { if(e.target.closest('#oldTg')){ const on = document.body.classList.toggle('oldon'); e.target.closest('#oldTg').textContent = on ? '📜 पुरानी जाँच छुपाएँ ‹' : '📜 पुरानी जाँच देखें (Fib + 10 engine, सिर्फ़ जानकारी) ›' } });
/* v1.0.38 (user 23 Dec: "बाजू में एक छोटा सा बारीक सा बटन ... 5 मिनट की ... कैंडल ... बाय प्रेशर ज़्यादा है या सेल ... सिर्फ ... बाय या सेल" +
   "जब मैं वो बटन प्रेस करूँगा तब बताना ... मेरा डायग्नोसिस और आपका डायग्नोसिस दोनों का हम रिकॉर्ड" + "कौन सा सच था ... 100 ट्रेड के बाद ... डिस्कशन"):
   ⚖ dabao -> pehle AAP BUY / SELL chuno -> phir app ka jawab (chal rahi 5m candle me kharidaar ya bechne wale zyada).
   App: Gold / USOIL par Binance taker data (asli), na mile ya dusra pair to 1-min candles ka andaaza. Sirf ek shabd BUY / SELL.
   Sach: wahi 5m candle band hone par close dabane ke bhaav se upar = BUY sahi, neeche = SELL sahi (barabar = koi nahi). Record `sfp_prsLog`. */
S.prs = LS.get('prsLog', []);
const prsSave = () => { if(S.prs.length > 1000) S.prs.length = 1000; LS.set('prsLog', S.prs) };
function prsTally(){
  const D = S.prs.filter(e => e.truth), n = D.length, me = D.filter(e => e.me === e.truth).length, ap = D.filter(e => e.app === e.truth).length;
  return {n, me, ap, pend: S.prs.filter(e => !e.truth && !e.skip).length};
}
function prsLine(){ const t = prsTally(); return `⚖ रिकॉर्ड: ${t.n} जाँचे · आप ${t.me} सही · App ${t.ap} सही${t.pend ? ` · ${t.pend} candle बंद होने का इंतज़ार` : ''}${t.n >= 100 ? ' · ✅ 100 पूरे — अब बात करें' : ` · 100 तक ${100 - t.n} बाकी`}` }
async function appPressure(sym, t0, now){
  const bs = BN_SYM[sym];
  if(bs){ try{ const r = realFlow(await binanceKlines(bs), {t0, now}); if(r) return {side: r.buy >= 50 ? 'BUY' : 'SELL', src: 'Binance', buy: r.buy} }catch(e){} }
  const g = await ser(keys(), sym, '1min', 15, false), L = g.bars.filter(x => x.t >= t0 && x.t <= now), U = L.length ? L : g.bars.slice(-3);
  let sw = 0, sd = 0; U.forEach(x => { const r = x.h - x.l; if(r > 0){ const w = x.v > 0 ? x.v : r; sw += w; sd += w * (2 * x.c - x.h - x.l) / r } });
  return sw > 0 ? {side: sd >= 0 ? 'BUY' : 'SELL', src: 'अंदाज़ा', buy: Math.round(50 + 50 * sd / sw)} : null;
}
function pressNow(){
  const r = $('prsRow'); if(!r) return;
  if(r.style.display !== 'none' && !r.dataset.res){ r.style.display = 'none'; return }
  delete r.dataset.res;
  r.innerHTML = `<span>⚖ ${esc(SPECS[S.sym].n)} की अभी की 5m candle — पहले आप बताएँ:</span><button class="ok" data-d="BUY">BUY</button><button class="bad" data-d="SELL">SELL</button><small style="width:100%">${prsLine()}</small>`;
  r.style.display = '';
  r.querySelectorAll('button[data-d]').forEach(b => b.onclick = () => prsPick(b.dataset.d));
}
async function prsPick(me){
  const r = $('prsRow'), sym = S.sym, now = Date.now(), t0 = Math.floor(now / 300e3) * 300e3;
  r.querySelectorAll('button').forEach(x => x.disabled = true);
  let px = 0; try{ const q = (await quotes(keys(), [sym], true))[sym]; if(q && q.p > 0) px = q.p }catch(e){}
  if(!(px > 0)) px = S.sym === sym ? S.live : 0;
  let ap = null; try{ ap = await appPressure(sym, t0, now) }catch(e){ ap = null }
  const pb = $('prsBtn');
  if(!ap || !(px > 0)){ r.innerHTML = `<span class="neg">App का दबाव नहीं मिला (data नहीं) — थोड़ी देर बाद फिर ⚖ दबाएँ</span>`; r.dataset.res = 1; return }
  S.prs.unshift({id: now.toString(36), at: now, t0, sym, px, me, app: ap.side, src: ap.src, buy: ap.buy, truth: '', close: null}); prsSave();
  if(pb){ pb.textContent = ap.side; pb.className = 'prs ' + ap.side; clearTimeout(pressNow.t); pressNow.t = setTimeout(() => { pb.textContent = '⚖'; pb.className = 'prs' }, 15e3) }
  r.innerHTML = `<span>आप <b class="${me === 'BUY' ? 'pos' : 'neg'}">${me}</b> · App <b class="${ap.side === 'BUY' ? 'pos' : 'neg'}">${ap.side}</b> <small>(${esc(ap.src)})</small> · ${me === ap.side ? 'दोनों एक' : 'अलग-अलग'} — candle ${hm(t0 + 300e3)} पर बंद होते ही सही कौन, record में</span><small style="width:100%">${prsLine()}</small>`;
  r.dataset.res = 1;
}
/* candle band hone ke baad sach (har 30 sec, jo pending ho) */
async function prsCheck(){
  const now = Date.now(), P = S.prs.filter(e => !e.truth && !e.skip && now >= e.t0 + 300e3 + 20e3);
  if(!P.length) return;
  for(const sym of [...new Set(P.map(e => e.sym))]){
    let bars = null; try{ bars = (await ser(keys(), sym, '1min', 60, false)).bars }catch(e){ continue }
    for(const e of P.filter(x => x.sym === sym)){
      const W = bars.filter(b => b.t >= e.t0 && b.t < e.t0 + 300e3), last = W.find(b => b.t === e.t0 + 240e3) || null;
      if(!last){ if(now > e.t0 + 3 * 3600e3) e.skip = 1; continue }
      e.close = last.c; e.truth = last.c > e.px ? 'BUY' : last.c < e.px ? 'SELL' : 'बराबर';
    }
  }
  prsSave();
  const r = $('prsRow'); if(r && r.style.display !== 'none'){ const sm = r.querySelector('small'); if(sm) sm.textContent = prsLine() }
}
setInterval(prsCheck, 30e3); setTimeout(prsCheck, 5000);
{ const pb = $('prsBtn'); if(pb) pb.onclick = pressNow }
function sw(id, k){ const b = $(id); b.classList.toggle('off', !S.cfg[k]); b.onclick = () => { S.cfg[k] = !S.cfg[k]; LS.set('cfg', S.cfg); b.classList.toggle('off', !S.cfg[k]) } }
sw('swAuto', 'auto'); sw('swAi', 'ai');
/* 🔔 alert switch: chalu karte waqt phone se ijazat */
function alertUI(){ const b = $('swAlert'); b.classList.toggle('off', !S.cfg.alert);
  const p = permOf(); $('alertNote').textContent = !canNotify() ? 'इस browser में notification नहीं — app के अंदर awaaz + vibrate + सूचना ही।' : p === 'denied' ? 'Phone में notification बंद हैं: Chrome → Site settings → Notifications → Allow करें।' : p === 'granted' ? 'Notification की इजाज़त ✓ · app खुला हो या अभी-अभी पीछे गया हो तब alert आता है।' : 'चालू करने पर phone इजाज़त माँगेगा।' }
$('swAlert').onclick = async () => { if(!S.cfg.alert){ const p = await askPerm(); S.cfg.alert = true; if(p === 'denied') toast('Notification की इजाज़त नहीं मिली — सिर्फ़ app के अंदर alert') } else S.cfg.alert = false; LS.set('cfg', S.cfg); alertUI() };
$('alertTest').onclick = () => notify({title: '🔔 SAMU FX PRIME test alert', body: 'ऐसे ही TP / SL / भरने पर alert आएगा।', tag: 'sfp-test'}, toast);
alertUI();
function more(){
  const k = keys(), from = f => f === 'manual' ? 'इस app की Settings' : f === 'sai' ? 'पुराने SAMUSIGNAL AI से' : f === 'samu' ? 'SamuSignal से' : f === 'default' ? 'पुराने app वाला (code में)' : 'नहीं मिली';
  $('keys').innerHTML = `<div class="row"><span>TwelveData</span><span class="note">${k.tdKey ? '✓ ' : '✗ '}${from(k.from.tdKey)}</span></div>
    <div class="row"><span>Gemini</span><span class="note">${k.gKey ? '✓ ' : '✗ '}${from(k.from.gKey)}</span></div>
    <div class="row"><span>Firebase</span><span class="note">✓ ${from(k.from.fbUrl)}</span></div>
    <div class="row"><span>Firebase Auth</span><span class="note">${k.fbAuth ? '✓ ' + from(k.from.fbAuth) : '✗ नहीं मिली (MT5 feed / news HTTP 401)'}</span></div>`;
  const ov = LS.get('ov', {}); $('kTd').value = ov.tdKey || ''; $('kG').value = ov.gKey || ''; $('kFb').value = ov.fbUrl || ''; $('kFa').value = ''; $('kCode').value = '';
  $('tvSrc').innerHTML = ['OANDA', 'FOREXCOM', 'PEPPERSTONE'].map(x => `<button class="chip${S.cfg.tvSrc === x ? ' on' : ''}" data-src="${x}" style="min-height:34px;font-size:12px;padding:0 9px;margin-left:4px">${x}</button>`).join('');
  feedStatus(k).then(st => { $('dataInfo').textContent = (st.ok ? '● MT5 feed (Exness असली भाव) चालू' : '○ MT5 feed बंद: ' + st.why) + ' · न मिले तो TwelveData · News: ' + (S.news.ok ? 'MT5 calendar मिला' : 'calendar नहीं मिला') });
}
/* purane app jaisa keys code: "SAI1:<base64 JSON>" / "...#keys=<code>" / JSON {fbUrl, fbAuth, tdKey, gKey} */
$('kSave').onclick = () => {
  const ov = LS.get('ov', {});
  [['tdKey', 'kTd'], ['gKey', 'kG'], ['fbUrl', 'kFb']].forEach(([k, id]) => { ov[k] = $(id).value.trim() });
  const fa = $('kFa').value.trim(); if(fa) ov.fbAuth = fa;
  const code = $('kCode').value.trim();
  if(code){ try{ Object.assign(ov, parseKeys(code)) }catch(e){ toast('Keys code पढ़ा नहीं गया: ' + e.message); return } }
  LS.set('ov', ov); toast('✓ Save'); more(); refreshNews(true); peek();
};
/* v1.1.1 📋 Laptop link: isi phone ki keys ek link me (sirf apne laptop par kholna). Link ka #keys=… hissa server tak jaata hi nahi (browser ke andar). */
{ const kl = $('kLink'); if(kl) kl.onclick = async () => {
  let u = ''; try{ u = keysLink(keys(), location.origin + location.pathname) }catch(e){ toast(e.message); return }
  try{ await navigator.clipboard.writeText(u); toast('✅ Laptop link copy हो गया — WhatsApp पर सिर्फ़ अपने नंबर पर भेजें') }
  catch(e){ const t = $('kCode'); t.value = u; t.select(); toast('Copy नहीं हुआ — box में link है, दबाकर रखें और copy करें') } } }
$('tvSrc').addEventListener('click', e => { const b = e.target.closest('[data-src]'); if(!b) return; S.cfg.tvSrc = b.dataset.src; LS.set('cfg', S.cfg); more(); mountTV(true) });
/* link me #keys=... ho to keys apne aap (purane app ka share link) */
try{ if(location.hash.includes('keys=')){ const k = parseKeys(location.hash); LS.set('ov', Object.assign(LS.get('ov', {}), k)); history.replaceState(null, '', location.pathname + location.search); setTimeout(() => toast('✅ Keys आ गईं'), 500) } }catch(e){}


/* ---------- v1.0.21 🕵 EA जाँच: Investor ID se, bina VPS (INVESTOR-ID ka Strategy Scan workflow, src/investor.js) ----------
   User 19 Dec 2026: "sirf app me investor ID password daalun to apne aap check kare ki ye kis tarah chal raha hai ... same ye main phir bana sakun"
   + "VPS pe login nahi karna". Token + secret key: Investor Watch (isi github.io par) ka 'iw_scan' apne aap, ya yahan ek baar. */
const IV = {pf: 'MT5', busy: false, timer: null, run: LS.get('invrun', null), list: LS.get('invlist', []), cur: LS.get('invcur', ''), rep: null, msg: ''};
function ivCfg(){
  const own = LS.get('inv', {});
  if(own.pat && own.key) return {pat: own.pat, key: own.key, from: 'app'};
  try{ const iw = JSON.parse(localStorage.getItem('iw_scan') || 'null'); if(iw && iw.pat && iw.key) return {pat: String(iw.pat).trim(), key: iw.key, from: 'iw'} }catch(e){}
  return {pat: own.pat || '', key: own.key || '', from: ''};
}
const ivApi = (path, opt = {}) => fetch('https://api.github.com/repos/' + IW.owner + '/' + IW.repo + path, Object.assign({cache: 'no-store'}, opt, {
  headers: Object.assign({'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'Authorization': 'Bearer ' + ivCfg().pat}, opt.headers || {})}));
async function ivFile(login, file){
  if(ivCfg().pat){ try{ const r = await ivApi('/contents/data/' + login + '/' + file + '?ref=' + IW.branch + '&t=' + Date.now(), {headers: {'Accept': 'application/vnd.github.raw+json'}}); if(r.ok) return r.json(); if(r.status === 404) return null }catch(e){} }
  const r = await fetch(`https://raw.githubusercontent.com/${IW.owner}/${IW.repo}/${IW.branch}/data/${login}/${file}?t=${Date.now()}`, {cache: 'no-store'});
  return r.ok ? r.json() : null;
}
async function ivRoot(file){
  const r = await fetch(`https://raw.githubusercontent.com/${IW.owner}/${IW.repo}/${IW.branch}/${file}?t=${Date.now()}`, {cache: 'no-store'});
  return r.ok ? r.json() : null;
}
function ivMsg(h){ IV.msg = h; const m = $('ivMsg'); if(m) m.innerHTML = h }
function ivSetupUI(){
  const c = ivCfg(), own = LS.get('inv', {});
  $('ivSetup').innerHTML = `<b>🔐 एक बार setup</b>
   <div class="note">${c.from === 'iw' ? '✓ Investor Watch app वाला GitHub token और secret key इसी phone से अपने आप मिल गए।' : c.from === 'app' ? '✓ Token और secret key इस app में भरे हैं (सिर्फ़ इस phone में)।' : '✗ अभी token / secret key नहीं मिली। Investor Watch में पहले से भरी हो तो वो अपने आप आ जाती है; वरना यहाँ भरें।'}</div>
   <ol class="help"><li>GitHub → Settings → Developer settings → Fine-grained token → सिर्फ़ <b>INVESTOR-ID</b> repo → <b>Actions: Read and write</b> + <b>Contents: Read</b>।</li>
   <li>INVESTOR-ID repo → Settings → Secrets and variables → Actions → secret <b>IW_KEY</b> (पहले से बना है तो वही key नीचे डालें)।</li><li>नया token बनाया? पुराना मिटाकर नया नीचे paste करें, Save दबाएँ, फिर 🔑 Token जाँचें।</li></ol>
   <div class="fld"><label class="lbl" for="ivPat">GitHub token</label><input id="ivPat" type="password" autocomplete="off" placeholder="${c.from === 'iw' ? 'ख़ाली = Investor Watch वाला' : 'github_pat_…'}" value="${esc(own.pat || '')}"></div>
   <div class="fld"><label class="lbl" for="ivKey">Secret key (IW_KEY वाली)</label><input id="ivKey" type="password" autocomplete="off" placeholder="${c.from === 'iw' ? 'ख़ाली = Investor Watch वाली' : 'IW_KEY जैसी'}" value="${esc(own.key || '')}"></div>
   <div class="two"><button class="ok" id="ivSave">Save</button><button class="cancel" id="ivChk">🔑 Token जाँचें</button></div><div class="note" id="ivChkOut"></div>`;
  $('ivChk').onclick = ivCheck;
  $('ivSave').onclick = () => { LS.set('inv', {pat: $('ivPat').value.trim(), key: $('ivKey').value}); toast('✓ Save (सिर्फ़ इस phone में)'); ivSetupUI() };
}
async function ivCheck(){
  const c = ivCfg(), out = $('ivChkOut'); if(out) out.textContent = 'जाँच रहे हैं…';
  const v = {has: !!c.pat, from: c.from, tail: c.pat.slice(-4)};
  if(c.pat){
    try{ const r = await fetch('https://api.github.com/user', {cache: 'no-store', headers: {'Authorization': 'Bearer ' + c.pat, 'Accept': 'application/vnd.github+json'}}); v.user = r.status === 401 ? 401 : r.ok ? await r.json() : null }catch(e){}
    if(v.user !== 401){ try{ const r = await ivApi('/actions/workflows/' + IW.wf); v.wf = r.status; v.need = r.headers.get('x-accepted-github-permissions') || '' }catch(e){} }
  }
  const html = tokenVerdict(v).map(esc).join('<br>');
  if(out) out.innerHTML = html; else ivMsg(html);
  $('ivSetup').scrollIntoView({behavior: 'smooth'});
}
function ivListUI(){
  $('ivList').innerHTML = IV.list.length ? IV.list.map(x => `<button class="chip${x.login === IV.cur ? ' on' : ''}" data-iv="${esc(x.login)}">${esc(x.pf || 'MT5')} ···${esc(String(x.login).slice(-3))} · ${esc(x.server || '')}</button>`).join('') : '<div class="note">अभी कोई नहीं — ऊपर से पहली जाँच शुरू करें।</div>';
}
$('ivList').addEventListener('click', e => { const b = e.target.closest('[data-iv]'); if(!b) return; IV.cur = b.dataset.iv; LS.set('invcur', IV.cur); ivListUI(); ivLoad(IV.cur) });
$('ivPf').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if(!b) return; IV.pf = b.dataset.k; [...$('ivPf').children].forEach(x => x.classList.toggle('on', x === b)); if(IV.pf === 'MT4') $('ivMore').open = true });
$('ivInsta').onclick = () => { $('ivInst').value = INSTAFOREX_MT4; IV.pf = 'MT4'; [...$('ivPf').children].forEach(x => x.classList.toggle('on', x.dataset.k === 'MT4')); toast('InstaForex MT4 link भर दिया') };
async function ivLoad(login, since){
  $('ivRep').innerHTML = '<div class="card"><div class="note">ब्योरा ला रहे हैं…</div></div>';
  let st = null, sc = null, dw = null, wl = null;
  try{ [st, sc, dw, wl] = await Promise.all([ivFile(login, 'strategy.json'), ivFile(login, 'scan.json'), ivFile(login, 'daily.json').catch(() => null), ivRoot('watch.json').catch(() => null)]) }catch(e){}
  if(login !== IV.cur) return;
  const daily = dailyHtml(dw, isWatched(wl, login), login);
  const warn = sc && sc.state !== 'done' && (!since || sc.at * 1000 >= since - 60e3) ? `<div class="card"><b class="ivbad">⚠ आख़िरी जाँच नहीं हुई</b><div class="note">${esc(scanWhy(sc))}${sc.run ? ` · <a href="${esc(sc.run)}" target="_blank" rel="noopener">log देखें</a>` : ''}</div>${st ? '<div class="note">नीचे पिछली सफल जाँच का ब्योरा है।</div>' : ''}</div>` : '';
  if(!st){ $('ivRep').innerHTML = daily + (warn || '<div class="card"><div class="note">इस खाते का ब्योरा अभी नहीं मिला। जाँच पूरी होने के 1–2 मिनट बाद फिर दबाएँ।</div></div>'); return }
  IV.rep = buildReport(st);
  $('ivRep').innerHTML = daily + warn + `<div class="two" style="margin-top:12px"><button class="ok" id="ivCopy">📋 पूरा ब्योरा copy</button></div>` + reportHtml(IV.rep);
  $('ivCopy').onclick = async () => { const t = reportText(IV.rep); try{ await navigator.clipboard.writeText(t); toast('📋 Copy हो गया — chat में paste करें') }catch(e){ const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast('📋 Copy हो गया') } };
}
async function ivStart(){
  if(IV.busy) return;
  if(IV.run){ toast('एक जाँच पहले से चल रही है — पूरी होने दें'); return }
  IV.busy = true; $('ivGo').disabled = true;
  try{
    const f = {platform: IV.pf, login: $('ivLogin').value.trim(), server: $('ivServer').value.trim(), pw: $('ivPw').value, installer: $('ivInst').value.trim(), days: $('ivDays').value};
    const bad = checkForm(f); if(bad){ ivMsg('⚠️ ' + esc(bad)); return }
    const c = ivCfg(); if(!c.pat || !c.key){ ivMsg('⚠️ पहले नीचे "एक बार setup" में GitHub token और secret key भरें'); $('ivSetup').scrollIntoView({behavior: 'smooth'}); return }
    ivMsg('🔒 Password encrypt हो रहा है…');
    let enc; try{ enc = await encPw(f.pw, c.key) }catch(e){ ivMsg('⚠️ Encrypt नहीं हुआ: ' + esc(e.message)); return }
    const since = Date.now(); let r;
    try{ r = await ivApi('/actions/workflows/' + IW.wf + '/dispatches', {method: 'POST', body: JSON.stringify(dispatchBody(f, enc))}) }catch(e){ ivMsg('⚠️ Internet / GitHub से बात नहीं हुई: ' + esc(e.message)); return }
    if(r.status !== 204){
      const t = await r.text().catch(() => '');
      const E = ghErr(r.status, t, r.headers.get('x-accepted-github-permissions'));
      ivMsg(esc(E.txt) + (E.tips.length ? '<ol class="help">' + E.tips.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol>' : '') + '<button class="chip" id="ivChk2">🔑 Token जाँचें</button>');
      const b2 = $('ivChk2'); if(b2) b2.onclick = ivCheck;
      return;
    }
    $('ivPw').value = ''; f.pw = '';
    IV.list = [{login: f.login, server: f.server, pf: f.platform}, ...IV.list.filter(x => x.login !== f.login)].slice(0, 20); LS.set('invlist', IV.list);
    IV.cur = f.login; LS.set('invcur', IV.cur); ivListUI();
    IV.run = {login: f.login, since}; LS.set('invrun', IV.run);
    ivMsg('✅ जाँच शुरू — GitHub पर MT install → investor login → पूरी history → analysis (5–15 मिनट)। App बंद भी कर सकते हैं।');
    $('ivRep').innerHTML = ''; ivPoll();
  }finally{ IV.busy = false; $('ivGo').disabled = false }
}
$('ivGo').onclick = ivStart;
/* v1.0.23 📅 रोज़ की अपने-आप जाँच — INVESTOR-ID daily-watch.yml (password = repo secret WATCH_PASS_<login>, app me nahi) */
$('ivRep').addEventListener('click', async e => {
  const b = e.target.closest('[data-dw]'); if(!b || IV.busy) return;
  const act = b.dataset.dw, login = IV.cur, x = IV.list.find(a => a.login === login) || {};
  if(!login) return;
  if(!ivCfg().pat){ toast('पहले नीचे "एक बार setup" में GitHub token भरें'); $('ivSetup').scrollIntoView({behavior: 'smooth'}); return }
  if(act === 'add' && !x.server){ toast('इस खाते का server नहीं मिला — ऊपर से एक बार जाँच चलाएँ'); return }
  if(act === 'remove' && !confirm('इस खाते की रोज़ वाली जाँच बंद करें?')) return;
  IV.busy = true; b.disabled = true;
  try{
    const r = await ivApi('/actions/workflows/' + IW.dwf + '/dispatches', {method: 'POST', body: JSON.stringify(watchBody(act, {login, server: x.server, platform: x.pf}))});
    if(r.status !== 204){ const E = ghErr(r.status, await r.text().catch(() => ''), r.headers.get('x-accepted-github-permissions')); toast(E.txt); return }
    toast(act === 'add' ? '📅 चालू — पहली जाँच अभी शुरू (10–15 मिनट), फिर दिन में 4 बार' : act === 'remove' ? 'रोज़ वाली जाँच बंद' : '▶ जाँच शुरू — 10–15 मिनट बाद यहाँ नतीजा');
    setTimeout(() => { if(IV.cur === login) ivLoad(login) }, 8000);
  }catch(err){ toast('GitHub से बात नहीं हुई: ' + err.message) }
  finally{ IV.busy = false; b.disabled = false }
});
async function ivPoll(){
  clearTimeout(IV.timer);
  const R = IV.run; if(!R || !ivCfg().pat) return;
  if(Date.now() - R.since > 60 * 60e3){ IV.run = null; LS.set('invrun', null); ivMsg('⌛ 1 घंटे में नतीजा नहीं आया — "जाँचे गए खाते" में दबाकर देखें'); return }
  try{
    const r = await ivApi('/actions/workflows/' + IW.wf + '/runs?event=workflow_dispatch&per_page=10');
    if(r.ok){
      const run = pickRun((await r.json()).workflow_runs, R.login, R.since), L = runLine(run);
      ivMsg(esc(L.txt) + (run ? ` · <a href="${esc(run.html_url)}" target="_blank" rel="noopener">log देखें</a>` : ''));
      if(L.done){ IV.run = null; LS.set('invrun', null); IV.cur = R.login; LS.set('invcur', IV.cur); ivListUI(); setTimeout(() => ivLoad(R.login, R.since), 3000); return }
    }
  }catch(e){}
  IV.timer = setTimeout(ivPoll, 12000);
}
function invUI(){ ivSetupUI(); ivListUI(); if(IV.msg) ivMsg(IV.msg); if(IV.cur && !IV.run && !$('ivRep').innerHTML) ivLoad(IV.cur) }
if(IV.run) ivPoll();

/* ---------- v1.2.0 📈 बड़ी चाल (user 1 Jan 2027) ---------- GitHub Action ka paper hisaab + "मैंने लिया / नहीं लिया" (phone + Firebase). Koi order nahi. */
const BC = {d: LS.get('bcst', null), seg: LS.get('bcseg', 'badi'), liya: LS.get('bcliya', {}), sab: {}, live: null, busy: false, err: '', fb: false};
const bcOn = () => $('s-bc').classList.contains('on') && document.visibilityState === 'visible';
function bcDraw(){ $('s-bc').innerHTML = BC.d ? (BC.err ? `<div class="edwarn">⚠ ${esc(BC.err)}</div>` : '') + pageHtml(BC.d, Date.now(), BC) : `<div class="card"><div class="note">${BC.err ? '⚠ ' + esc(BC.err) : 'हिसाब ला रहे हैं…'}</div><button class="chip" id="bcRef" type="button">⟳ ताज़ा करो</button></div>` }
async function bcLive(){ try{ const s = keys(), st = await feedStatus(s, true); if(!st || !st.ok){ BC.live = null; return } const L = await feedLive(s), o = {}; for(const k of ['XAU/USD', 'BTC/USD']){ const f = L[feedKey(k, L)]; if(f && f.b > 0) o[k.replace('/', '')] = +f.b } BC.live = o }catch(e){ BC.live = null } }
async function bcFb(id){   /* id ho to wahi likho, warna sab padho. Firebase na ho / mana kare to phone ka hi chalta hai */
  const u = fbUrl(keys(), BC_FB + (id ? '/' + id : '')); if(!u) return;
  try{ const r = await fetch(u, id ? {method: 'PUT', body: JSON.stringify(BC.liya[id])} : {cache: 'no-store'}); BC.fb = r.ok; if(!r.ok || id) return;
    const far = (await r.json()) || {}, mix = liyaJod(far, BC.liya), put = Object.keys(mix).filter(k => !far[k] || far[k].at < mix[k].at); BC.liya = mix; LS.set('bcliya', mix); for(const k of put.slice(0, 40)) await bcFb(k) }catch(e){ BC.fb = false } }
async function bcLoad(say){ if(BC.busy) return; BC.busy = true;
  try{ const r = await fetch(BC_URL + '?t=' + Date.now(), {cache: 'no-store'}); if(!r.ok) throw new Error('HTTP ' + r.status); const j = await r.json(); if(!bcValid(j)) throw new Error('file अधूरी है'); BC.d = j; BC.err = ''; LS.set('bcst', j); if(say) toast('✓ ताज़ा हो गया') }
  catch(e){ BC.err = 'नया हिसाब नहीं आया (' + e.message + ')' + (BC.d ? '। पुराना दिख रहा है।' : '। Internet देखकर ⟳ दबाएँ।') }
  await Promise.all([bcLive(), bcFb()]); BC.busy = false; bcDraw() }
function bcShow(){ bcDraw(); bcLoad() }
$('s-bc').addEventListener('click', e => {
  if(e.target.closest('#bcRef')){ bcLoad(true); return }
  const g = e.target.closest('#bcSeg [data-g]'); if(g){ BC.seg = g.dataset.g; LS.set('bcseg', BC.seg); bcDraw(); return }
  const m = e.target.closest('[data-more]'); if(m){ BC.sab[m.dataset.more] = !BC.sab[m.dataset.more]; bcDraw(); return }
  const l = e.target.closest('.bcb [data-l]'); if(l){ const id = l.parentNode.dataset.id; BC.liya = liyaTap(BC.liya, id, +l.dataset.l, Date.now()); LS.set('bcliya', BC.liya); bcDraw(); const v = BC.liya[id].v; toast(v === 1 ? '✓ लिखा: मैंने लिया' : v === 0 ? '✓ लिखा: नहीं लिया' : 'निशान हटाया'); bcFb(id) } });
setInterval(() => { if(bcOn()) bcLoad() }, 90e3);
setInterval(async () => { if(bcOn() && BC.d && !BC.busy){ await bcLive(); if(bcOn() && BC.live) bcDraw() } }, 15e3);

/* ---------- v1.1.12 📈 EMA Demo (user 29 Dec 2026): Lab ka GitHub Action hisaab karta hai, app branch ema-demo-data ki state.json padhta hai ----------
   Khule trade ka nafa: MT5 feed chalu ho to Exness ke live bid se, warna GitHub wale aakhri bhaav se. */
const ED = {d: LS.get('edst', null), grp: LS.get('edgrp', 'roz'), v: LS.get('edv', 'ed'), live: null, busy: false, err: ''};
const edOn = () => $('s-inv').classList.contains('on') && ED.v === 'ed' && document.visibilityState === 'visible';
function edDraw(){
  const box = $('edBox'), open = [...box.querySelectorAll('details[open]')].map(x => x.closest('[data-ed]').dataset.ed);
  box.innerHTML = ED.d ? (ED.err ? `<div class="edwarn">⚠ ${esc(ED.err)}</div>` : '') + demoHtml(ED.d, Date.now(), ED.live, ED.grp) : `<div class="card"><div class="note">${ED.err ? '⚠ ' + esc(ED.err) : 'Demo का हिसाब ला रहे हैं…'}</div><button class="chip" id="edRef">⟳ ताज़ा करो</button></div>`;
  open.forEach(k => { const t = box.querySelector(`[data-ed="${k}"] details`); if(t) t.open = true });
}
async function edLive(){   /* feed 60 sec se purana ho to live bhaav nahi dikhana */
  try{ const s = keys(), st = await feedStatus(s, true); if(!st || !st.ok){ ED.live = null; return }
    const L = await feedLive(s), o = {}; for(const k of ['USOIL', 'XAU/USD', 'BTC/USD']){ const f = L[feedKey(k, L)]; if(f && f.b > 0) o[k === 'USOIL' ? 'USOIL' : k.replace('/', '')] = +f.b } ED.live = o }catch(e){ ED.live = null }
}
async function edLoad(say){
  if(ED.busy) return; ED.busy = true;
  try{ const r = await fetch(ED_URL + '?t=' + Date.now(), {cache: 'no-store'}); if(!r.ok) throw new Error('HTTP ' + r.status); const j = await r.json(); if(!edValid(j)) throw new Error('file अधूरी है'); ED.d = j; ED.err = ''; LS.set('edst', j); if(say) toast('✓ ताज़ा हो गया') }
  catch(e){ ED.err = 'नया हिसाब नहीं आया (' + e.message + ')' + (ED.d ? '। पुराना दिख रहा है।' : '। Internet देखकर ⟳ दबाएँ।') }
  await edLive(); ED.busy = false; edDraw();
}
function invShow(){ $('edBox').hidden = ED.v !== 'ed'; $('ivBox').hidden = ED.v !== 'iv'; [...$('edSw').children].forEach(x => x.classList.toggle('on', x.dataset.v === ED.v)); if(ED.v === 'iv') invUI(); else { edDraw(); edLoad() } }
$('edSw').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if(!b) return; ED.v = b.dataset.v; LS.set('edv', ED.v); invShow() });
$('edBox').addEventListener('click', e => { if(e.target.closest('#edRef')){ edLoad(true); return } const g = e.target.closest('[data-g]'); if(g){ ED.grp = g.dataset.g; LS.set('edgrp', ED.grp); edDraw() } });
setInterval(() => { if(edOn()) edLoad() }, 120e3);
setInterval(async () => { if(edOn() && ED.d && ED.d.accounts.some(a => a.open)){ await edLive(); if(edOn()) edDraw() } }, 15e3);

/* ---------- v1.1.14 💧 ऑर्डर फ्लो · BTC 5m (user 29 Dec 2026) ---------- */
OFP = ofInit({LS, esc, toast, csv: (n, rows) => dlCsv(n, objCsv(rows)), news: () => S.news, unlock: unlockAudio,
  acctList: () => S.mt5.accts, pick: () => S.mt5.pick, accts: async () => { if(Date.now() - S.mt5.at > 20e3) await loadAccts() }, orderKey, putOrder: (k, b) => putOrder(keys(), k, b), getOrder: k => getOrder(keys(), k),
  feedBtc: async () => { const s = keys(), st = await feedStatus(s); if(!st.ok) return null; const f = (await feedLive(s, 2500)).BTCUSD; return f && f.b > 0 ? {bid: +f.b, ask: +f.a, sp: spreadOf(+f.a > +f.b ? +f.a - +f.b : f.sp, spread('BTC/USD')).v} : null },
  signal: (label, n) => { if(S.cfg.tone){ sigRing(label); AU.sigOf = true } notify(n, toast) }, ringing: () => !!(S.cfg.tone && AU.sigOf && AU.sigTill > Date.now()),
  bg: () => { const b = bgState(); return {tone: !!S.cfg.tone, playing: b.playing, why: b.why} },
  autoChanged: () => { if(ofAuto()) wake(); else { toneReset(); if(!AU.on){ try{ if(AU.lock) AU.lock.release() }catch(e){} AU.lock = null } } bgSync() }});

/* ---------- v1.1.20 🎙 बोलकर order (user 30 Dec 2026) ---------- */
async function voQuote(sym){
  const s = keys();
  try{ const st = await feedStatus(s); if(st.ok){ const L = await feedLive(s, 2500), q = L[feedKey(sym, L)]; if(q && q.b > 0) return {bid: +q.b, ask: +q.a > 0 ? +q.a : +q.b, src: 'mt5'} } }catch(e){}
  try{ const q = (await quotes(s, [sym], true))[sym]; if(q && q.p > 0) return {bid: q.p, ask: q.p + (q.sp || 0), src: 'td'} }catch(e){}
  return null;
}
/* wahi council (phone = 5 ग्रुप) jo ANALYSIS chalata hai — sirf raay, koi order / record nahi */
async function voAnalyze(sym){
  await refreshNews(false);
  const s = keys(), sp = SPECS[sym], now = Date.now();
  await feedStatus(s, true);
  const [g15, g1h, g5] = await Promise.all([ser(s, sym, '15min', 300, true), ser(s, sym, '1h', 300, true), ser(s, sym, '5min', 300, true)]);
  let g1 = null; try{ g1 = await ser(s, sym, '1min', 150, false) }catch(e){ g1 = null }
  let live = 0, qsp = 0; try{ const q = (await quotes(s, [sym], true))[sym]; if(q && q.p > 0){ live = q.p; qsp = q.sp || 0 } }catch(e){}
  if(!(live > 0)) live = g5.bars[g5.bars.length - 1].c;
  let p5 = null; try{ p5 = pressure5({b1: g1 ? g1.bars : [], b5: g5.bars, live, now, sym, T: sym === 'XAU/USD' ? await scalpTab() : null}); await addRealFlow(p5, sym, now) }catch(e){ p5 = null }
  let bn = null; const bs = BN_SYM[sym]; if(bs){ try{ bn = await binanceKlines(bs) }catch(e){ bn = null } }
  const recL = S.brainL.filter(e => e.sym === sym && e.ck), st = brainStats(recL), stOk = brainStats(recL.filter(e => e.q === 'ok')), lk = S.lock || {};
  const B = council({p5, b1: g1 ? g1.bars : [], b5: g5.bars, b15: g15.bars, b1h: g1h.bars, live, sym, now, d: sp.d, per: usdPer(sym), sp: spreadOf(qsp, spread(sym)), spDef: spread(sym),
    news: {ok: !!S.news.ok, why: S.news.why, locked: !!lk.locked, next: lk.next, until: lk.until, ev: lk.ev}, bn, rec: {n: st.n, win: st.win, sum: st.sum, ok: {n: stOk.n, win: stOk.win}}, src: {feed: g5.src, at: now},
    mkt: marketState(now, sym, g5.bars.length ? g5.bars[g5.bars.length - 1].t : null, 300e3), grp: true});
  return {B, b5: g5.bars, live};
}
VOP = voInit({LS, esc, toast, defSym: () => S.sym, tvSym, brokerName, quote: voQuote, analyze: voAnalyze, hint: o => hintOf(o, S.mt5.accts),
  gem: {has: () => !!keys().gKey, ask: (b64, mime, px, sel) => aiVoice(keys(), b64, mime, px, sel), text: voiceText},   /* v1.1.22 🎯 Gemini आवाज़ (VOICE RATE jaisa) */
  pxMap: async sym => { const s = keys(), o = {}, nm = k => SPECS[k] ? SPECS[k].n : k;
    try{ const st = await feedStatus(s); if(st.ok){ const L = await feedLive(s, 2500); for(const k of [...new Set(['XAU/USD', 'BTC/USD', 'USOIL', sym])]){ const q = SPECS[k] ? L[feedKey(k, L)] : null; if(q && q.b > 0) o[nm(k)] = +q.b } } }catch(e){}
    if(!o[nm(sym)]){ const q = await voQuote(sym).catch(() => null); if(q && q.bid > 0) o[nm(sym)] = +q.bid } return o },
  feed: {status: () => feedStatus(keys()), live: () => feedLive(keys(), 2500), bars: sym => feedBars(keys(), sym, '5min'), key: feedKey},   /* v1.1.22 📈 Exness chart 🎙 page par */
  acctList: () => S.mt5.accts, pick: () => S.mt5.pick, accts: async () => { if(Date.now() - S.mt5.at > 20e3) await loadAccts() }, orderKey, putOrder: (k, b) => putOrder(keys(), k, b), getOrder: k => getOrder(keys(), k)});

/* ---------- refresh: purana cache hatao, naya version lo ---------- */
$('refBtn').onclick = async () => {
  toast('⟳ नया version ला रहे हैं…');
  try{ const regs = navigator.serviceWorker ? await navigator.serviceWorker.getRegistrations() : []; await Promise.all(regs.map(r => r.update().catch(() => {}))) }catch(e){}
  try{ const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))) }catch(e){}
  setTimeout(() => location.reload(), 400);
};

/* ---------- start ---------- */
$('ver').textContent = 'v' + VERSION;
/* v1.1.0 (user 25 Dec: "लैपटॉप का एक लिंक"): ?desk=1 ya chaudi screen = laptop layout (ek page: chart + gola + chat) */
if(/[?&]desk\b/.test(location.search) || window.innerWidth >= 1100){ document.body.classList.add('desk'); deskChief(null) }
chips(); if(C2_ON) c2Boot(); mountTV(); lockUI(); refreshNews(true); peek(); updateTrades(); autoUI();
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
