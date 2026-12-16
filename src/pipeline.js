/* SAMU FX PRIME — 🔍 EK ANALYSIS, EK FAISLA (pure logic, koi network nahi — tests/pipeline.test.mjs).
   Purane SAMUSIGNAL AI ke alag-alag page yahan ek line me:
     Fib engine (ANALYZE, engine.js)  -> disha + entry zone + Grade
     Smart Order (engine.js)          -> order type LIMIT / STOP / MARKET
     AGENT 10 engine (agentrules.js)  -> vote, wazan apne asli record se (kamzor engine ka vote 0)
     PATTERN 14 (patternrules.js)     -> fit pattern + Backtest Lab ka asli record
     📸 Screenshot (Gemini)           -> ek aur raay (bhaav hamesha live se)
   Hamesha EK trade (user: WAIT nahi). News ke samay ANALYSIS chalta hi nahi (news.js). Saath me ✅ PAKKA / ⚠ KAMZOR. */

export const PIPE_VERSION = '1.0.0';
const sg = d => d === 'BUY' ? 1 : d === 'SELL' ? -1 : 0;
const r2 = v => Math.round(v * 100) / 100;

/* har raay ka wazan */
export function votesOf({eng, ag, pt, shot, p5}){
  const V = [];
  if(p5 && !p5.even) V.push({k: 'p5', n: '⚡ 5m दबाव', dir: p5.dir, w: p5.conf >= 70 ? 0.75 : 0.4, note: p5.conf + '%'});
  if(eng) V.push({k: 'fib', n: 'Fib trend engine', dir: eng.dir, w: eng.grade === 'A' ? 2 : eng.grade === 'B' ? 1.5 : 0.75, note: 'Grade ' + eng.grade});
  if(ag && !ag.err) V.push({k: 'agent', n: '10 engine vote', dir: ag.dir, w: ag.q === 'ok' ? 1.5 : ag.q === 'weak' ? 1 : 0.75, note: `${ag.agree}/${ag.act} साथ`});
  if(pt && pt.best) V.push({k: 'pattern', n: 'Pattern', dir: pt.best.dir, w: pt.q === 'ok' ? 1.5 : pt.q === 'weak' ? 0.5 : 0.3, note: pt.best.k});
  if(shot && (shot.dir === 'BUY' || shot.dir === 'SELL')) V.push({k: 'shot', n: '📸 Screenshot AI', dir: shot.dir, w: shot.grade === 'C' ? 0.5 : 1, note: 'Grade ' + (shot.grade || '—')});
  return V;
}

/* plan ko live bhaav ke hisaab se theek: LIMIT sahi taraf, STOP sahi taraf, warna MARKET (wahi risk) */
export function fixPlan(p, dir, live, a, d = 5){
  const s = sg(dir), rd = v => +(+v).toFixed(d);
  let {type, entry, sl} = p;
  let risk = Math.abs(entry - sl);
  if(!(risk > 0)) risk = a || Math.abs(live) * 0.001;
  const gap = 0.05 * (a || risk);
  if(type === 'LIMIT' && s * (live - entry) < gap) type = 'MARKET';
  if(type === 'STOP' && s * (entry - live) < gap) type = 'MARKET';
  if(type === 'MARKET') entry = live;
  sl = entry - s * risk;
  return {type, entry: rd(entry), sl: rd(sl), tp1: rd(entry + s * risk), tp2: rd(entry + s * 2 * risk), risk};
}

/* in: {eng, ag, pt, shot, live, sp (spread bhaav me, 0 = pata nahi), d, news: {ok, next}, now}
   out: EK faisla */
export function decideFinal(o){
  const {eng, ag, pt, shot, p5, live, sp = 0, d = 5, news = {ok: false}, now = Date.now()} = o;
  if(!eng) throw new Error('Fib engine ka nateeja nahi');
  const V = votesOf({eng, ag, pt, shot, p5});
  const score = r2(V.reduce((p, v) => p + sg(v.dir) * v.w, 0));
  const dir = score > 0 ? 'BUY' : score < 0 ? 'SELL' : eng.dir;
  const s = sg(dir), a = eng.atr || 0;
  /* plan: disha Fib engine wali ho to Smart Order (LIMIT / STOP / MARKET); warna 10 engine ka LIMIT; warna pattern */
  let raw, src;
  if(eng.dir === dir){ const m = eng.smart || {type: 'LIMIT', entry: eng.entry, sl: eng.sl}; raw = {type: m.type, entry: m.entry, sl: m.sl}; src = 'Fib + Smart Order' }
  else if(ag && !ag.err && ag.dir === dir){ raw = {type: 'LIMIT', entry: ag.plan.entry, sl: ag.plan.sl}; src = '10 engine LIMIT' }
  else if(pt && pt.best && pt.best.dir === dir){ raw = {type: pt.best.plan.type, entry: pt.best.plan.entry, sl: pt.best.plan.sl}; src = 'Pattern' }
  else { raw = {type: 'MARKET', entry: live, sl: live - s * (a || live * 0.001)}; src = 'bhaav' }
  const P = fixPlan(raw, dir, live, a, d);
  const same = V.filter(v => v.dir === dir), against = V.filter(v => v.dir !== dir);
  const al = sg(eng.t15 > 0 ? 'BUY' : eng.t15 < 0 ? 'SELL' : '') === s && sg(eng.t1h > 0 ? 'BUY' : eng.t1h < 0 ? 'SELL' : '') === s;
  const recOk = (ag && !ag.err && ag.dir === dir && ag.q === 'ok') || (pt && pt.best && pt.best.dir === dir && pt.q === 'ok');
  const spOk = sp > 0 && a > 0 ? sp <= 0.15 * a : null;
  const nx = news && news.next ? Math.round((news.next.t - now) / 60e3) : null;
  const checks = [
    {ok: al, t: al ? '15m और 1H एक ही दिशा में' : '15m और 1H साथ नहीं'},
    {ok: against.length === 0, t: against.length === 0 ? `सारी ${V.length} राय ${dir} की तरफ़` : `${same.length} राय साथ, ${against.length} उल्टी (${against.map(v => v.n).join(', ')})`},
    {ok: eng.grade !== 'C', t: `Fib engine Grade ${eng.grade}`},
    {ok: !!recOk, t: recOk ? 'असली record वाला नियम साथ में' : 'साथ वाले नियम का record पक्का नहीं'},
    {ok: eng.danger !== 'high', t: eng.danger === 'high' ? 'बाज़ार बहुत तेज़ (ATR आम से 1.6 गुना)' : 'बाज़ार की चाल सामान्य'},
    {ok: !!news.ok, t: news.ok ? (nx !== null ? `News lock के बाहर, अगली बड़ी news ${nx >= 120 ? Math.round(nx / 60) + ' घंटे' : nx + ' मिनट'} बाद` : 'News lock के बाहर, आगे बड़ी news नहीं दिखी') : 'News calendar नहीं मिला, खुद देख लें'}
  ];
  if(p5) checks.push({ok: p5.dir === dir, t: p5.dir === dir ? `⚡ 5m दबाव भी ${dir} (${p5.conf}%)` : `⚡ 5m दबाव उल्टा: ${p5.dir} ${p5.conf}%`});
  if(spOk !== null) checks.push({ok: spOk, t: spOk ? 'Spread ठीक' : 'Spread ज़्यादा है'});
  const q = checks.filter(c => !c.ok).length === 0 || (against.length === 0 && recOk && eng.grade !== 'C' && eng.danger !== 'high' && news.ok && spOk !== false) ? 'ok' : 'weak';
  return {dir, ...P, live, src, score, p5: p5 || null, votes: V, agree: same.length, of: V.length, q, checks, at: now, exp: 60, expiresAt: now + 60 * 60e3};
}

/* ek line ka saaransh (AI jaj ko dene ke liye) */
export const ctxLine = (f, eng, ag, pt) => [
  `Fib engine ${eng.dir} grade ${eng.grade}, regime ${eng.regime}, ADX ${eng.adx}`,
  ag && !ag.err ? `10 engines ${ag.dir} ${ag.agree}/${ag.act}` : '',
  pt && pt.best ? `pattern ${pt.best.k} ${pt.best.dir} record ${pt.q}` : '',
  `final votes ${f.agree}/${f.of} for ${f.dir}`,
  f.p5 ? `5-min pressure ${f.p5.dir} ${f.p5.conf}%` : ''
].filter(Boolean).join('; ');
