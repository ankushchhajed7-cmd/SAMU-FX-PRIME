/* SAMU FX PRIME v1.1.4 — 📡 Screener ka HTML (pure). User 27 Dec 2026: sirf STRONG BULLISH / STRONG BEARISH, baaki WAIT (kuch nahi).
   "सूची की तरह बनाओ": pair dabao -> usi pair ka 🔍 Analysis. Laptop par 3 column (body.desk). */
import {SPECS, fmtS} from './symbols.js';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const SUB = {'XAU/USD': 'Gold', 'BTC/USD': 'Bitcoin', 'US30': 'Dow Jones', 'USOIL': 'US Oil'};
export const subOf = sym => SUB[sym] || sym.replace('/', ' / ');
export const nameOf = sym => SPECS[sym] ? SPECS[sym].n : sym;
function row(r, open){
  const bull = r.st === 'BULL', cls = bull ? 'bull' : 'bear', ok = open(r.sym);
  const ticks = (r.checks || []).map(c => `<span title="${esc(c.n)}"></span>`).join('');
  return `<button class="srow ${cls}"${ok ? ` data-sp="${esc(r.sym)}"` : ' disabled'}><span class="spn">${esc(nameOf(r.sym))}<small>${esc(subOf(r.sym))}</small></span>`
    + `<span class="sbd">${bull ? 'STRONG BULLISH ▲' : 'STRONG BEARISH ▼'}<span class="sticks">${ticks}</span></span>`
    + `<span class="spx">${esc(fmtS(r.sym, r.live))}<small>${ok ? '5/5 ✓ · Analysis ›' : '5/5 ✓'}</small></span></button>`;
}
/* rows = scanAll() ka nateeja; open(sym) = kya ye pair Analysis page par hai */
export function screenerHtml(rows, open = () => true){
  const bull = rows.filter(r => r.st === 'BULL'), bear = rows.filter(r => r.st === 'BEAR'), wait = rows.filter(r => r.st === 'WAIT'), off = rows.filter(r => r.st === 'old' || r.st === 'nodata');
  const empty = t => `<div class="sempty">${t}</div>`;
  return `<div class="scols"><div class="scol"><div class="ssec bull">▲ STRONG BULLISH <i>${bull.length}</i></div>${bull.map(r => row(r, open)).join('') || empty('अभी कोई नहीं')}</div>`
    + `<div class="scol"><div class="ssec bear">▼ STRONG BEARISH <i>${bear.length}</i></div>${bear.map(r => row(r, open)).join('') || empty('अभी कोई नहीं')}</div>`
    + `<div class="scol"><div class="ssec wait">WAIT <i>${wait.length}</i> <span>— अभी कुछ नहीं</span></div><div class="swait">${wait.map(r => `<span>${esc(nameOf(r.sym))}</span>`).join('') || '—'}</div>`
    + (off.length ? `<div class="soff">data नहीं / बाज़ार बंद (${off.length}): ${off.map(r => esc(nameOf(r.sym))).join(', ')}</div>` : '') + `</div></div>`;
}
