/* Revision 5 (PREVIEW ONLY): navigation polish + trip weather.
   1) Shrinking header: full watercolor scene at the top; past it, a slim sticky bar (mini Akari, trip name, the same header
      buttons moved in — same handlers). 2) Back: "‹ Back" in the slim bar for sub-views, and the phone's own back gesture
      steps back one view (history API) instead of leaving the app. 3) Trip weather: pick a date range → 7-day strip with
      rain chance and high/low. Open-Meteo forecast (≤16 days ahead); further out shows last year's actuals, labelled. */

/* ---------- 1) shrinking header ---------- */
function r5BarMount() { if ($('r5bar')) return; const sc = document.querySelector('.scene'); if (!sc) return;
  document.body.insertAdjacentHTML('afterbegin', `<div id="r5bar" aria-hidden="true"><button id="r5back" aria-label="Back" hidden>‹ Back</button><img id="r5barAk" src="/art/ui/react/hello.webp" alt=""><b id="r5barT"></b><span id="r5barW"></span><div id="r5barBtns"></div></div>`);
  $('r5back').onclick = () => history.back(); setTimeout(r5BackUI, 0); $('r5barAk').onclick = () => { try { r5React(['tap', 'tap2', 'tap3'][Math.floor(Math.random() * 3)], 1400) } catch (e) { } } }
let R5SLIM = false;
function r5Slim(on) { const bar = $('r5bar'), tb = document.querySelector('.scene .topbtns') || $('r5barBtns').firstElementChild; if (!bar || on === R5SLIM) return; R5SLIM = on;
  const btns = document.querySelector('.topbtns'); if (btns) (on ? $('r5barBtns') : document.querySelector('.scene')).appendChild(btns);
  bar.classList.toggle('on', on); bar.setAttribute('aria-hidden', String(!on)); document.body.classList.toggle('r5slim', on);
  if (on) { $('r5barT').textContent = (typeof trip === 'function' && trip()?.name) || 'Akari Atlas'; const w = $('wx')?.textContent || ''; $('r5barW').textContent = (w.match(/-?\d+°C?[^·]*/) || [''])[0].trim().slice(0, 22) } }
addEventListener('scroll', () => { const sc = document.querySelector('.scene'); if (!sc) return; r5BarMount(); r5Slim(sc.getBoundingClientRect().bottom < 40) }, { passive: true });
// mini Akari mirrors the big one's pose
setInterval(() => { const big = document.querySelector('.r5ak'), m = $('r5barAk'); if (big && m && R5SLIM && big.src && !big.hidden && m.src !== big.src) m.src = big.src }, 700);

setInterval(r5BarMount, 1000);
/* ---------- 2) back: one step per sub-view, phone back gesture included ---------- */
const R5NAV = [];
function r5Push(label, undo) { R5NAV.push(undo); history.pushState({ r5: R5NAV.length }, ''); r5BackUI() }
function r5BackUI() { r5BarMount(); const b = $('r5back'); if (b) b.hidden = !R5NAV.length; if (R5NAV.length && !R5SLIM) { const bar = $('r5bar'); if (bar) bar.classList.add('deep') } else $('r5bar')?.classList.remove('deep'); document.body.classList.toggle('r5deep', !!R5NAV.length) }
addEventListener('popstate', () => { const u = R5NAV.pop(); if (u) { R5NAV.inPop = true; try { u() } catch (e) { } R5NAV.inPop = false } r5BackUI() });
if (typeof r5WalGo === 'function') { const g0 = r5WalGo; r5WalGo = function (k) { const r = g0.apply(this, arguments); if (k && !R5NAV.inPop) r5Push('Wallet', () => g0()); return r } }
if (typeof r5ShowDocs === 'function') { const d0 = r5ShowDocs; r5ShowDocs = function () { const from = document.querySelector('nav button.on')?.dataset.v; const r = d0.apply(this, arguments);
  if (!R5NAV.inPop && from && from !== 'docs') r5Push('Docs', () => document.querySelector(`nav [data-v="${from}"]`)?.click()); return r } }
document.addEventListener('toggle', e => { const d = e.target; if (d.id === 'r5Ideas' || d.id === 'r5More') { if (d.open && !R5NAV.inPop) r5Push(d.id, () => { d.open = false }) } }, true);
// switching main tab clears sub-view history (tabs are top level)
document.addEventListener('click', e => { if (e.target.closest('nav button:not(.r5fab)') && R5NAV.length) { const n = R5NAV.length; R5NAV.length = 0; R5NAV.inPop = true; history.go(-n); setTimeout(() => { R5NAV.inPop = false; r5BackUI() }, 50) } }, true);

/* ---------- 3) trip weather ---------- */
const R5WMO = c => c == null ? '·' : c === 0 ? '☀️' : c <= 2 ? '🌤' : c === 3 ? '☁️' : c <= 48 ? '🌫' : c <= 57 ? '🌦' : c <= 67 ? '🌧' : c <= 77 ? '🌨' : c <= 82 ? '🌧' : c <= 86 ? '🌨' : '⛈';
const r5iso = d => d.toISOString().slice(0, 10), r5add = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return r5iso(d) };
async function r5WxFetch(lat, lon, a, b) { const today = r5iso(new Date()), max = r5add(today, 15);
  if (a <= max) { const end = b > max ? max : b, u = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&start_date=${a < today ? today : a}&end_date=${end}`;
    const j = await (await fetch(u)).json(); return { kind: 'forecast', days: (j.daily?.time || []).map((t, i) => ({ t, c: j.daily.weather_code[i], hi: j.daily.temperature_2m_max[i], lo: j.daily.temperature_2m_min[i], p: j.daily.precipitation_probability_max[i] })) } }
  const ly = s => String(+s.slice(0, 4) - 1) + s.slice(4), u = `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto&start_date=${ly(a)}&end_date=${ly(b)}`;
  const j = await (await fetch(u)).json(); return { kind: 'lastyear', days: (j.daily?.time || []).map((t, i) => ({ t: String(+t.slice(0, 4) + 1) + t.slice(4), c: j.daily.weather_code[i], hi: j.daily.temperature_2m_max[i], lo: j.daily.temperature_2m_min[i], mm: j.daily.precipitation_sum[i] })) } }
async function r5WxRender() { const c = $('r5wx'); if (!c) return; const t = trip() || {}, b = t.base || { lat: 25.05, lon: 121.52, name: 'Taipei' };
  const a = $('r5wxA').value, z = $('r5wxB').value, out = $('r5wxOut'); if (!a || !z || z < a) { out.innerHTML = '<p class="muted">Pick a start and end date.</p>'; return }
  out.innerHTML = '<p class="muted">Checking the sky… ☁️</p>';
  try { const R = await r5WxFetch(b.lat, b.lon, a, z > r5add(a, 6) ? r5add(a, 6) : z); if (!R.days.length) throw 0;
    const fmt = s => new Date(s + 'T12:00:00').toLocaleDateString([], { weekday: 'short', day: 'numeric' });
    out.innerHTML = `<div class="r5wxS">${R.days.map(d => { const rain = R.kind === 'forecast' ? (d.p ?? null) : null, wet = R.kind === 'forecast' ? rain >= 50 : d.mm >= 2;
      return `<div class="r5wxD${wet ? ' wet' : ''}"><span class="dd">${fmt(d.t)}</span><span class="ic">${R5WMO(d.c)}</span><b>${Math.round(d.hi)}°</b><span class="lo">${Math.round(d.lo)}°</span><span class="rp">${R.kind === 'forecast' ? '💧' + (rain ?? '–') + '%' : '💧' + (d.mm ?? 0).toFixed(1) + 'mm'}</span></div>` }).join('')}</div>
      <p class="muted r5wxN">${R.kind === 'forecast' ? 'Forecast for ' + esc(b.name || 'your stay') + ' · 💧 = chance of rain' : 'Too far ahead for a forecast — showing what the weather was on these dates last year (💧 = rain that fell). Check again within 16 days of your trip.'}${z > r5add(a, 6) ? ' · showing the first 7 days' : ''}</p>` }
  catch (e) { out.innerHTML = '<p class="muted">Weather needs internet — try again when you’re online.</p>' } }
function r5WxMount() { const home = $('r5Home'); if (!home || $('r5wx')) return; const t = trip() || {}, today = r5iso(new Date());
  const a = t.start && t.start > today ? t.start : today, z = t.end && t.end > a ? (t.end < r5add(a, 6) ? t.end : r5add(a, 6)) : r5add(a, 6);
  home.insertAdjacentHTML('beforeend', `<div class="r5sec" id="r5wxH"><img src="/art/objects/png/obj_umbrella@2x.png" alt=""><h2>Trip weather</h2></div><div id="r5wx"><div class="r5wxR"><label>From<input type="date" id="r5wxA" value="${a}"></label><label>To<input type="date" id="r5wxB" value="${z}"></label></div><div id="r5wxOut"></div></div>`);
  $('r5wxA').onchange = () => { if ($('r5wxB').value < $('r5wxA').value) $('r5wxB').value = r5add($('r5wxA').value, 6); r5WxRender() }; $('r5wxB').onchange = r5WxRender; r5WxRender() }
setInterval(() => { if ($('v-today')?.classList.contains('on')) r5WxMount() }, 1500);

(function () { const st = document.createElement('style'); st.textContent = `
#r5bar{position:fixed;left:0;right:0;top:0;z-index:60;height:calc(58px + env(safe-area-inset-top));padding:env(safe-area-inset-top) 8px 0;display:flex;align-items:center;gap:8px;
 background:#F7F2E8f2 url(/art/ui/header_phone.webp) 0 62%/cover;box-shadow:0 1px 0 #E6DCCB,0 6px 16px #28546b1a;transform:translateY(-110%);transition:transform .25s ease}
#r5bar:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#F7F2E8f0 0%,#F7F2E8d9 55%,#F7F2E880);pointer-events:none}#r5bar>*{position:relative}
#r5bar.on,#r5bar.deep{transform:none}#r5barAk{height:46px;width:auto;cursor:pointer}#r5barT{font:700 17px 'Kaisei Decol',serif;color:#28546B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1}
#r5barW{font:700 12.5px Quicksand,sans-serif;color:#3C6E86;white-space:nowrap}#r5barBtns{display:flex;margin-left:auto}#r5barBtns .topbtns{position:static!important;display:flex;gap:4px!important}
#r5barBtns .topbtns>button{width:40px!important;height:40px!important;min-width:40px}#r5barBtns .r5svg{width:24px!important;height:24px!important}#r5barBtns #sync{height:40px!important;min-height:40px!important}#r5barBtns #sync span{display:none}#r5barBtns #sync{width:40px!important;padding:0!important;justify-content:center}
#r5back{min-height:44px;padding:0 10px;border:0;border-radius:999px;background:#28546B;color:#fff;font:700 14px Quicksand,sans-serif;cursor:pointer;flex:none}
@media (max-width:430px){#r5barW{display:none}}@media (min-width:900px){#r5bar{left:var(--r5rail,96px);background-image:url(/art/ui/header_wide.webp)}#r5barBtns #sync span{display:inline}#r5barBtns #sync{width:auto!important;padding:0 10px 0 6px!important}}
body.dark #r5bar{background-color:#14262ff2}body.dark #r5bar:before{background:linear-gradient(90deg,#14262ff0,#14262fd9 55%,#14262f88)}body.dark #r5barT{color:#F7F2E8}body.dark #r5barW{color:#9fd3e6}
@media (prefers-reduced-motion:reduce){#r5bar{transition:none}}
#r5wx{background:#fffdf8;border-radius:20px;box-shadow:0 1px 0 #E6DCCB;padding:12px}.r5wxR{display:flex;gap:10px;flex-wrap:wrap}.r5wxR label{flex:1;min-width:130px;font:700 12px Quicksand,sans-serif;color:#5f6460;display:flex;flex-direction:column;gap:4px}
.r5wxS{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-top:10px}.r5wxD{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 2px;border-radius:14px;background:#F7F2E8;text-align:center;min-width:0}
.r5wxD.wet{background:#e3f0f6;box-shadow:inset 0 0 0 1.5px #91CBE0}.r5wxD .dd{font:700 11px Quicksand,sans-serif;color:#5f6460;white-space:nowrap}.r5wxD .ic{font-size:22px}.r5wxD b{font-size:15px;color:#28546B}.r5wxD .lo{font-size:12px;color:#5f6460}.r5wxD .rp{font:700 11.5px Quicksand,sans-serif;color:#3C6E86;white-space:nowrap}
.r5wxN{font-size:12.5px;margin:8px 2px 0}
body.dark #r5wx{background:#1f3340}body.dark .r5wxD{background:#28414f}body.dark .r5wxD.wet{background:#24465a}body.dark .r5wxD b{color:#F7F2E8}body.dark .r5wxD .rp{color:#9fd3e6}body.dark .r5wxD .dd,body.dark .r5wxD .lo,body.dark .r5wxR label{color:#c9d4d8}
`; document.head.appendChild(st) })();

/* ---------- departure day: nothing goes after the airport ---------- */
function r5DepFix(d) {
  const r = D.routes[d] || []; const di = r.findIndex(x => /\(departure\)/i.test(x[0])); if (di < 0 || di === r.length - 1) return false;
  const ex = dayX(d), idx = r.map((_, i) => i), order = [...idx.filter(i => i !== di), di];
  D.routes[d] = order.map(i => r[i]); order.forEach((i, k) => { const x = ex[i]; if (x && Object.keys(x).length) D.stopx[d + ':' + k] = x; else delete D.stopx[d + ':' + k] });
  return true }
(function () {
  const so = window.smartOrder; if (so) window.smartOrder = function (d) { const o = so.apply(this, arguments); r5DepFix(d); return o };
  const rt = window.retimeDay; if (rt) window.retimeDay = function (d) { r5DepFix(d); return rt.apply(this, arguments) };
  const rp = window.renderPlan; if (rp) window.renderPlan = function () { let ch = 0; (D.routes || []).forEach((_, d) => { if (r5DepFix(d)) ch = 1 }); if (ch) { try { save() } catch (e) { } } return rp.apply(this, arguments) };
})();
