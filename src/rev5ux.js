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
let R5RAF = 0; addEventListener('scroll', () => { if (R5RAF) return; R5RAF = requestAnimationFrame(() => { R5RAF = 0; const sc = document.querySelector('.scene'); if (!sc) return; r5BarMount();
  /* hysteresis + frozen header height so moving the buttons can't bounce the page */
  if (!sc.style.minHeight) sc.style.minHeight = sc.offsetHeight + 'px'; const b = sc.getBoundingClientRect().bottom; if (!R5SLIM && b < 30) r5Slim(true); else if (R5SLIM && b > 110) r5Slim(false) }) }, { passive: true });
addEventListener('resize', () => { const sc = document.querySelector('.scene'); if (sc) sc.style.minHeight = '' });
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
  const b = trip()?.base, isStay = x => /^back to|hostel|hotel|check-?in/i.test(x[0]) || (b && dist(x[1], x[2], b.lat, b.lon) < .15);
  const ex = dayX(d), after = r.map((_, i) => i).filter(i => i > di && !isStay(r[i])), order = [...r.map((_, i) => i).filter(i => i < di), ...after, di];
  const nx = {}; order.forEach((i, k) => { const x = ex[i]; if (x && Object.keys(x).length) nx[k] = x });
  Object.keys(D.stopx || {}).forEach(k => { if (k.startsWith(d + ':')) delete D.stopx[k] }); Object.entries(nx).forEach(([k, x]) => D.stopx[d + ':' + k] = x);
  D.routes[d] = order.map(i => r[i]); return true }

/* ---------- last day: hotel check-out locked in; free time before/after; bag pick-up before the airport ---------- */
function r5CoMin(t) { const v = String(t?.base?.checkout || t?.base?.check_out || t?.checkout || ''), m = v.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i); if (!m) return 11 * 60; let h = +m[1]; if (/pm/i.test(m[3] || '') && h < 12) h += 12; return h * 60 + (+m[2] || 0) }
function r5CheckoutFix(d) { const t = trip(), L = DAYS.length - 1; if (d !== L || L < 1 || !t?.base) return false; const r = D.routes[d] || [], b = t.base;
  const di = r.findIndex(x => /\(departure\)/i.test(x[0])); if (di < 0) return false; const atB = x => dist(x[1], x[2], b.lat, b.lon) < .15;
  let ex = dayX(d), ch = false, co = r5CoMin(t), hh = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const rebuild = (order, extra) => { const nx = {}; order.forEach((i, k) => { const x = i < 0 ? extra[i] : ex[i]; if (x && Object.keys(x).length) nx[k] = x }); Object.keys(D.stopx || {}).forEach(k => { if (k.startsWith(d + ':')) delete D.stopx[k] }); D.stopx = D.stopx || {}; Object.entries(nx).forEach(([k, x]) => D.stopx[d + ':' + k] = x); const nr = order.map(i => i < 0 ? extra['r' + i] : r[i]); D.routes[d] = nr; return nr };
  let ci = r.findIndex((x, i) => i < di && /check-?out/i.test(x[0]));
  if (ci < 0) { /* add it where the clock says */ let at = 0; for (let i = 0; i < di; i++) { const m = itMin(ex[i]?.time); if (m != null && m < co) at = i + 1 } const order = r.map((_, i) => i); order.splice(at, 0, -1);
    rebuild(order, { '-1': { time: hh(co), lock: 1, dur: 20, note: 'Check out · ask the front desk to keep your bags' }, 'r-1': [b.name + ' (check-out)', b.lat, b.lon, ''] }); ch = true }
  else { const x = ex[ci] || {}; if (!x.lock || !x.time) { D.stopx[d + ':' + ci] = { ...x, time: x.time || hh(co), lock: 1, dur: x.dur || 20, note: x.note || 'Check out · ask the front desk to keep your bags' }; ch = true } }
  /* bags: if you go somewhere after check-out, swing back for them before the airport */
  const r2 = D.routes[d]; ex = dayX(d); const c2 = r2.findIndex(x => /check-?out/i.test(x[0])), d2 = r2.findIndex(x => /\(departure\)/i.test(x[0])), pk = r2.findIndex(x => /pick up bags/i.test(x[0]));
  const outside = r2.some((x, i) => i > c2 && i < d2 && !atB(x));
  if (outside && pk < 0) { const order = r2.map((_, i) => i); order.splice(d2, 0, -1); const rr = r2; r.length = 0; rr.forEach(x => r.push(x)); rebuild(order, { '-1': { dur: 15, note: 'Collect your bags, then head to the airport' }, 'r-1': ['Pick up bags at ' + b.name, b.lat, b.lon, ''] }); ch = true }
  else if (!outside && pk >= 0) { const order = r2.map((_, i) => i).filter(i => i !== pk); r.length = 0; r2.forEach(x => r.push(x)); rebuild(order, {}); ch = true }
  return ch }
(function () {
  const so = window.smartOrder; if (so) window.smartOrder = function (d) { const o = so.apply(this, arguments); r5DepFix(d); try { r5CheckoutFix(d) } catch (e) { } return o };
  const rt = window.retimeDay; if (rt) window.retimeDay = function (d) { r5DepFix(d); try { r5CheckoutFix(d) } catch (e) { } return rt.apply(this, arguments) };
  const rp = window.renderPlan; if (rp) window.renderPlan = function () { let ch = 0; DAYS.forEach((_, d) => { try { if (r5DepFix(d)) ch = 1; if (r5CheckoutFix(d)) ch = 1 } catch (e) { } }); if (ch) { try { save() } catch (e) { } } return rp.apply(this, arguments) };
})();

/* ---------- saved places: best day with weather, travel and traffic estimates ---------- */
const R5OUT = /park|mountain|trail|beach|view|scenic|forest|gondola|lake|falls|garden|hike|old street|night market/i;
let R5SWX = null, R5SBusy = 0, R5SSig = '';
async function r5SavedWx() { if (R5SWX) return R5SWX; const t = trip(); if (!t) return {}; const b = t.base || { lat: 25.05, lon: 121.52 }; const m = {};
  try { let a = t.start; while (a <= t.end) { const z = r5add(a, 6) > t.end ? t.end : r5add(a, 6); (await r5WxFetch(b.lat, b.lon, a, z)).days.forEach(x => m[x.t] = { ...x, kind: undefined }); a = r5add(z, 1) } } catch (e) { }
  return R5SWX = m }
function r5Traffic(min) { if (min == null) return ''; const h = min / 60; return (h >= 7.5 && h < 9.5) || (h >= 17 && h < 19.5) ? '🚦 rush hour (est.)' : '🟢 light traffic (est.)' }
async function r5SavedBest() { const list = $('r3SavedList'), S = (typeof WAL === 'function' ? WAL().saved : []) || []; if (!list || !S.length || R5SBusy) return;
  const sig = JSON.stringify([S.map(p => p.name), D.routes]); if (sig === R5SSig && list.querySelector('.r5sb')) return; R5SSig = sig; R5SBusy = 1;
  try { const t = trip(), wx = await r5SavedWx(), L = DAYS.length - 1, rows = list.querySelectorAll(':scope > .row');
    for (let i = 0; i < S.length && i < rows.length; i++) { const p = S[i]; if (p.lat == null) continue; let R; try { R = await r5BestDays(p) } catch (e) { continue }
      const iso = d => r5add(t.start, d), out = R5OUT.test(p.name);
      const sc = R.all.filter(o => o.d !== L && !(o.d === 0 && L > 0)).map(o => { const w = wx[iso(o.d)] || {}; const rain = w.p != null ? w.p : w.mm != null ? Math.min(100, w.mm * 15) : 0; return { ...o, w, rain, s: o.score + (out ? rain * 2 : rain * .3) } }).sort((a, b) => a.s - b.s)[0];
      if (!sc) continue; const w = sc.w, arr = sc.arrEst != null ? sc.arrEst : null;
      const wtxt = w.hi != null ? `${R5WMO(w.c)} ${Math.round(w.hi)}°/${Math.round(w.lo)}° · 💧${w.p != null ? w.p + '%' : (w.mm || 0).toFixed(1) + ' mm last yr'}` : 'weather n/a';
      const el = rows[i]; el.querySelector('.r5sb')?.remove();
      el.insertAdjacentHTML('beforeend', `<div class="r5sb"><b>Best: ${esc(DAYS[sc.d])}</b> · ${wtxt} · 🚇 ~${sc.travelMin} min there (est.)${arr != null ? ' · ' + r5Traffic(arr) : ''}${out && sc.rain >= 50 ? ' · ☔ outdoor spot, rain likely' : ''} <button class="pill" onclick="curDay=${sc.d};walToDay(${i})">＋ Add to ${esc(DAYS[sc.d])}</button></div>`) } }
  finally { R5SBusy = 0 } }
(function () { const st = document.createElement('style'); st.textContent = '.r5sb{flex-basis:100%;font-size:12.5px;color:#4a5d66;background:#eef6f8;border-radius:10px;padding:6px 9px;margin-top:2px}.r5sb .pill{margin-left:6px;padding:2px 9px;font-size:12px}body.dark .r5sb{background:#24465a;color:#d6e3e8}'; document.head.appendChild(st);
  document.addEventListener('toggle', e => { if (e.target.id === 'r5Ideas' && e.target.open) r5SavedBest() }, true);
  const rw = window.renderWallet; if (rw) window.renderWallet = function () { const o = rw.apply(this, arguments); R5SSig = ''; if ($('r5Ideas')?.open) setTimeout(r5SavedBest, 50); return o };
  const rp = window.renderPlan; if (rp) window.renderPlan = function () { const o = rp.apply(this, arguments); if ($('r5Ideas')?.open) setTimeout(r5SavedBest, 300); return o } })();

/* ---------- each day: when to leave the stay, and whether to sleep out ---------- */
async function r5LeaveCard() { const d = curDay, el = $('route'), t = trip(); if (!el || !t?.base) return; el.querySelector('.r5leave')?.remove();
  const r = D.routes[d] || []; if (!r.length) return; const b = (D.twNight || {})[d - 1] || t.base, ex = dayX(d);
  if (d === 0 && /airport|arrival/i.test(r[0][0])) return;
  const i0 = r.findIndex(x => dist(x[1], x[2], b.lat, b.lon) >= .15 && !/^back to/i.test(x[0])); if (i0 < 0) return;
  let S; try { S = await buildSched(d) } catch (e) { return } const st = (S.stops || S.rows || [])[i0], arr = st?.arr ?? st?.start ?? itMin(ex[i0]?.time); if (arr == null) return;
  let leg; try { leg = await legInfo([b.name, b.lat, b.lon], r[i0]) } catch (e) { return } const m = leg.mode === 'walk' ? leg.walk : leg.transit || leg.drive || 0;
  if (d !== curDay) return; const how = leg.mode === 'walk' ? `🚶 ${m} min walk` : `🚇 ~${m} min (est.)`;
  el.insertAdjacentHTML('afterbegin', `<div class="r5leave">🏨 <b>Leave ${esc(b.name)} by ${fmtT(Math.max(0, arr - m - 10))}</b> · ${how} to ${esc(r[i0][0])}, 10 min buffer</div>`) }
async function r5StayVerdict() { const el = $('route'); if (!el) return; el.querySelector('.r5verd')?.remove(); const t = trip(); const tn = (D.twNight || {})[curDay]; if (tn) { const ret = el.querySelector('.retLeg'); (ret || el).insertAdjacentHTML('beforeend', `<div class="r5verd">🛏️ <b>Tonight: ${esc(tn.name)}</b>${tn.in ? ' · check-in ' + esc(tn.in) : ''}</div>`); return } let R0; try { R0 = await returnLeg(curDay) } catch (e) { return }
  const ret = el.querySelector('.retLeg'); if (!R0 || R0.bad || !ret) return;
  const far = dist(R0.from[1], R0.from[2], t.base.lat, t.base.lon), book = R0.late || (far > 60 && R0.mins > 75);
  ret.insertAdjacentHTML('beforeend', `<div class="r5verd ${book ? 'bk' : ''}">${book ? `🛏️ <b>Suggest booking a night near ${esc(R0.from[0])}</b>: the ride back is ~${Math.round(R0.mins)} min, arriving ${fmtT(R0.home)}. Next morning starts close by.` : `✅ <b>No extra hotel needed</b>: back at ${esc(t.base.name)} by ${fmtT(R0.home)}.`}</div>`) }
(function () { const st = document.createElement('style'); st.textContent = '.r5leave{margin:0 0 10px;padding:9px 12px;border-radius:14px;background:#eef6f8;font-size:14px;color:#24515f}.r5verd{margin-top:6px;font-size:13px;padding:6px 9px;border-radius:10px;background:#eef7ee}.r5verd.bk{background:#fdeee8}body.dark .r5leave,body.dark .r5verd{background:#24465a;color:#d6e3e8}'; document.head.appendChild(st);
  on('plan:render', () => { r5LeaveCard(); setTimeout(r5StayVerdict, 900) }) })();

/* ---------- empty Today: walking Akari instead of the winged bag ---------- */
(function () { const st = document.createElement('style'); st.textContent = '.r5welk{--h:130px;height:var(--h);width:calc(var(--h)*232/330);margin:0 auto 8px;background:url(/art/loading/web/akari_walk.webp) 0 0/calc(var(--h)*232/330*8) var(--h) no-repeat;animation:r5welk .88s steps(8) infinite}@keyframes r5welk{to{background-position:calc(var(--h)*232/330*-8) 0}}@media (prefers-reduced-motion:reduce){.r5welk{animation:none}}'; document.head.appendChild(st) })();
(function () { const rt = window.renderToday; if (!rt) return; window.renderToday = function () { const o = rt.apply(this, arguments);
  const sv = document.querySelector('#todayCard .empty > svg'); if (sv) { const d = document.createElement('div'); d.className = 'r5welk'; d.setAttribute('aria-hidden', 'true'); sv.replaceWith(d) } return o } })();

/* ---------- place search backup: when OpenStreetMap search can't be reached, answer from ArcGIS in the same shape ---------- */
(function () { const f0 = window.fetch; let osmDown = 0; const CC = { TWN: 'Taiwan', JPN: 'Japan', KOR: 'South Korea', PHL: 'Philippines', HKG: 'Hong Kong', SGP: 'Singapore', THA: 'Thailand', VNM: 'Vietnam', USA: 'United States' };
  async function arc(u) { const q = u.searchParams.get('q') || '', lat = u.searchParams.get('lat'), lon = u.searchParams.get('lon'), n = Math.min(10, +(u.searchParams.get('limit') || 6));
    const a = new URL('https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates'); a.search = new URLSearchParams({ f: 'json', SingleLine: q, maxLocations: n, outFields: 'PlaceName,StAddr,City,Region,Country,Type', ...(lat && lon ? { location: lon + ',' + lat } : {}) });
    const j = await (await f0(a.toString())).json(); return (j.candidates || []).map(c => { const t = c.attributes || {}; return { name: t.PlaceName || c.address.split(',')[0], city: t.City, state: t.Region, country: CC[t.Country] || t.Country, street: t.StAddr, type: t.Type, lat: c.location.y, lon: c.location.x } }) }
  const json = o => new Response(JSON.stringify(o), { status: 200, headers: { 'Content-Type': 'application/json' } });
  async function sub(url) { const u = new URL(url); const L = await arc(u);
    if (/photon/.test(u.host)) return json({ type: 'FeatureCollection', features: L.map(p => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [p.lon, p.lat] }, properties: { name: p.name, city: p.city, state: p.state, country: p.country, street: p.street, osm_value: (p.type || '').toLowerCase() } })) });
    return json(L.map(p => ({ name: p.name, display_name: [p.name, p.street, p.city, p.state, p.country].filter(Boolean).join(', '), lat: String(p.lat), lon: String(p.lon), type: (p.type || '').toLowerCase() }))) }
  window.fetch = function (u, o) { const url = String(u && u.url || u); const osm = /photon\.komoot\.io\/api|nominatim\.openstreetmap\.org\/search/.test(url);
    if (!osm) return f0.apply(this, arguments);
    if (osmDown && Date.now() - osmDown < 10 * 60e3) return sub(url);
    return f0.apply(this, arguments).then(r => r.ok ? r : sub(url)).catch(() => { osmDown = Date.now(); return sub(url) }) }; })();

/* ---------- booking emails → itinerary details (names, booking refs, hotel phone) ---------- */
const R5REF = /(?:booking\s*(?:no\.?|number|reference|ref\.?|code|id)|pnr|confirmation\s*(?:no\.?|number|code|#)|reservation\s*(?:code|number|no\.?)|airline\s*(?:booking\s*)?reference|order\s*(?:no\.?|number|id))\s*[:：#]?\s*([A-Z0-9][A-Z0-9.-]{4,17}[A-Z0-9])\b/i;
const R5PNR = /(?:airline\s*(?:booking\s*)?reference|pnr|airline\s*code|booking\s*code)(?:\s*\(pnr\))?\s*[:：#]?\s*\**\s*([A-Z0-9]{5,8})\b/i;
function r5IdsGet() { try { return JSON.parse(localStorage.getItem('ak_itin_ids') || '{}') } catch (e) { return {} } }
function r5IdsSet(K) { try { localStorage.setItem('ak_itin_ids', JSON.stringify(K)) } catch (e) { } }
function r5Names(t) { const out = []; { const re2 = /([A-Z][A-Z' -]+?)\s*\(First name\)\s*([A-Z][A-Z' -]+?)\s*\(Last name\)/g; let m2; while ((m2 = re2.exec(t))) { const n = (m2[1].trim() + ' ' + m2[2].trim()).toUpperCase(); if (!out.includes(n)) out.push(n) } } const re = /(?:passenger|traveller|traveler|guest)(?:\s*name)?s?\s*(?:\d+)?\s*[:：]\s*([A-Z][A-Za-z'.-]+(?:[\/ ,]+[A-Z][A-Za-z'.-]+){1,3})/gi; let m;
  while ((m = re.exec(t))) { let n = m[1].trim(); if (/\//.test(n)) { const [ln, fn] = n.split('/'); n = (fn || '').replace(/\b(MR|MRS|MS|MISS)\b\.?/i, '').trim() + ' ' + ln.trim() } n = n.replace(/\s+/g, ' ').replace(/\b(MR|MRS|MS|MISS)\.?$/i, '').trim(); if (n.length > 3 && !out.includes(n.toUpperCase())) out.push(n.toUpperCase()) } return out }
(function () { const pf = window.parseFlights, ph = window.parseHotel;
  if (pf) window.parseFlights = function (t) { const o = pf.apply(this, arguments); try { if (o.length) { const K = r5IdsGet(), ref = (String(t).match(R5PNR) || String(t).match(R5REF) || [])[1]; K.refs = K.refs || {}; o.forEach(f => { if (ref && !K.refs[f.no]) K.refs[f.no] = ref }); const N = r5Names(t); if (N.length && !K.names) K.names = N; r5IdsSet(K) } } catch (e) { } return o };
  if (ph) window.parseHotel = function (t) { const o = ph.apply(this, arguments); try { if (o) { const K = r5IdsGet(), ref = (String(t).match(R5REF) || [])[1], tel = (String(t).match(/(?:tel|phone|電話)\s*[:：]?\s*(\+?\d[\d\s\-()]{6,18}\d)/i) || [])[1];
    if (ref && !K.hRef) K.hRef = ref; if (tel && !K.hTel) K.hTel = tel.trim(); const N = r5Names(t); if (N.length && !K.names) K.names = N; r5IdsSet(K) } } catch (e) { } return o };
  /* before opening the itinerary, read the booking emails once if Gmail is connected */
  const io = window.r5ItinOpen; if (io) window.r5ItinOpen = async function () { try { if (typeof GMS !== 'undefined' && GMS.tok && Date.now() < GMS.exp && typeof gmSync === 'function') await Promise.race([gmSync(), new Promise(r => setTimeout(r, 12000))]) } catch (e) { } return io.apply(this, arguments) } })();

/* ---------- Plan ⇄ Explore ⇄ Ideas: one place, one spot in the plan ---------- */
const R5GEN = /^(breakfast|lunch|dinner|brunch|snack|rest|dinner & rest|lunch & rest|free time)\b/i;
const R5UTIL = /\((?:arrival|departure|drop bags|check-?out|check-?in)\)|^back to |^leave |^pick up bags|airport/i;
const r5Norm = s => String(s || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9㐀-鿿]+/g, ' ').trim();
function r5IsUtil(x) { const b = trip()?.base; return R5GEN.test(x[0]) || R5UTIL.test(x[0]) || (b && dist(x[1], x[2], b.lat, b.lon) < .15) }
function r5Same(a, b) { const na = r5Norm(a[0]), nb = r5Norm(b[0]); return (na && na === nb) || (a[1] != null && b[1] != null && dist(a[1], a[2], b[1], b[2]) < .08 && (na.includes(nb) || nb.includes(na) || dist(a[1], a[2], b[1], b[2]) < .03)) }
function r5WhereInPlan(p) { const q = [p.name || p[0], p.lat ?? p[1], p.lon ?? p[2]]; for (let d = 0; d < DAYS.length; d++) { const r = D.routes[d] || []; for (let i = 0; i < r.length; i++) if (!r5IsUtil(r[i]) && r5Same(r[i], q)) return { d, i } } return null }
function r5DropStop(d, i) { const r = D.routes[d]; r.splice(i, 1); const X = D.stopx || {}, nx = {}; Object.keys(X).forEach(k => { const [dd, ii] = k.split(':').map(Number); if (dd !== d) nx[k] = X[k]; else if (ii < i) nx[k] = X[k]; else if (ii > i) nx[d + ':' + (ii - 1)] = X[k] }); D.stopx = nx }
function r5Dedupe() { const seen = [], gone = []; for (let d = 0; d < DAYS.length; d++) { const r = D.routes[d] || []; for (let i = 0; i < r.length; i++) { const x = r[i]; if (r5IsUtil(x)) continue;
  const lock = (D.stopx || {})[d + ':' + i]?.lock, prev = seen.find(s => s.d === d && r5Norm(s.x[0]) === r5Norm(x[0]));
  if (!prev) { seen.push({ x, d, i }); continue }
  /* keep the one with a time you set; otherwise the first */
  const pl = (D.stopx || {})[prev.d + ':' + prev.i]?.lock; if (lock && !pl) { r5DropStop(prev.d, prev.i); gone.push(prev.x[0]); seen.splice(seen.indexOf(prev), 1, { x, d, i: prev.d === d && prev.i < i ? i - 1 : i }); i = prev.d === d && prev.i < i ? i - 1 : i; continue }
  r5DropStop(d, i); gone.push(x[0]); i-- } } return gone }
(function () {
  const rp = window.renderPlan; if (rp) window.renderPlan = function () { try { const g = r5Dedupe(); if (g.length) { try { save() } catch (e) { } toast('Removed duplicate' + (g.length > 1 ? 's' : '') + ': ' + g.slice(0, 3).join(', ')) } } catch (e) { } return rp.apply(this, arguments) };
  /* adding from Explore, Ideas or Add any place: no second copy */
  const pn = window.pin; if (pn) window.pin = function (a) { try { const w = a && r5WhereInPlan(a); if (w && (w.d === curDay || !confirm(`${a[0]} is already in your plan on ${DAYS[w.d]}. Add it to ${DAYS[curDay]} too?`))) { toast(`Already in your plan on ${DAYS[w.d]}`); if (typeof goTab === 'function') { curDay = w.d; goTab('plan'); renderPlan() } return } } catch (e) { } return pn.apply(this, arguments) };
  /* Ideas & saved places: only what isn't planned yet */
  function r5IdeasFilter() { const list = $('r3SavedList'), S = (typeof WAL === 'function' ? WAL().saved : []) || []; if (!list) return; const rows = list.querySelectorAll(':scope > .row'); let n = 0, names = [];
    rows.forEach((el, i) => { const p = S[i], w = p && r5WhereInPlan(p); el.classList.toggle('r5planned', !!w); if (w) { n++; names.push(`${p.name} · ${DAYS[w.d]}`) } });
    list.querySelector('.r5pl')?.remove(); if (n) list.insertAdjacentHTML('beforeend', `<details class="r5pl"><summary>✓ ${n} already in your plan</summary><p class="muted">${names.map(esc).join('<br>')}</p></details>`);
    const left = rows.length - n; let e = list.querySelector('.r5none'); if (!left && rows.length) { if (!e) list.insertAdjacentHTML('afterbegin', '<p class="muted r5none">Every saved place is in your plan 🎉 Save more from Explore.</p>') } else e?.remove() }
  window.r5IdeasFilter = r5IdeasFilter;
  const rw = window.renderWallet; if (rw) window.renderWallet = function () { const o = rw.apply(this, arguments); setTimeout(r5IdeasFilter, 0); return o };
  const rp2 = window.renderPlan; window.renderPlan = function () { const o = rp2.apply(this, arguments); setTimeout(r5IdeasFilter, 0); return o };
  document.addEventListener('toggle', e => { if (e.target.id === 'r5Ideas' && e.target.open) r5IdeasFilter() }, true);
  /* Explore place card: say when it's already planned */
  setInterval(() => { const P = typeof curPlace !== 'undefined' ? curPlace : null; const btn = document.querySelector('[data-l2pin]'); if (btn && !btn.offsetParent) return;
    if (!btn || !P) return; const w = r5WhereInPlan(P); const was = btn.dataset.r5was || btn.innerHTML;
    if (w) { btn.dataset.r5was = was; const h = `<b>✓</b>On ${esc(DAYS[w.d].replace(/^\w+,?\s*/, ''))}`; if (btn.innerHTML !== h) btn.innerHTML = h } else if (btn.dataset.r5was) { btn.innerHTML = btn.dataset.r5was; delete btn.dataset.r5was } }, 1200);
  const st = document.createElement('style'); st.textContent = '#r3SavedList .r5planned{display:none}.r5pl{margin-top:8px;font-size:13px}.r5pl summary{cursor:pointer;color:#3C6E86;font-weight:700}'; document.head.appendChild(st) })();
