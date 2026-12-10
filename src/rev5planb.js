/* Rev 5 Plan B: rain plans, opening-day checks and tight-connection cards for the Taiwan trip.
   Nothing changes the plan unless the person taps — except Dec 17's museum stop, which the person asked to be chosen by weather + opening day. */
const PB_CHECKED = '2026-12-10';
const PB_CLOSE = [
  { re: /Hot Spring Museum/i, from: '2026-11-09', msg: 'Beitou Hot Spring Museum closed since Nov 9, 2026 — no reopening date', src: 'https://beitoumuseum.org.tw/press/event/222' },
  { re: /Maokong|Gondola(?! 2)/i, dow: [1], msg: 'Maokong Gondola is closed on Mondays (except holidays and the first Monday of the month)', src: 'https://www.travel.taipei/en/news/details/41611' },
  { re: /Thermal Valley/i, dow: [1], msg: 'Thermal Valley is closed on Mondays', src: 'https://travel.taipei/en/attraction/details/536' },
  { re: /Beitou Museum/i, dow: [1], msg: 'Beitou Museum is closed on Mondays (10:00–18:00 other days)', src: 'https://travel.taipei/en/attraction/details/465' },
  { re: /Plum Garden/i, dow: [1], msg: 'Plum Garden is open Tue–Sun 09:30–16:30, closed Mondays & public holidays', src: 'https://beitoumuseum.org.tw/press/event/222' },
  { re: /Ropeway/i, firstWed: 1, warn: 'Sun Moon Lake Ropeway stops when there is lightning risk', msg: 'Sun Moon Lake Ropeway is closed on the first Wednesday of each month', src: 'https://www.lonelyplanet.com/points-of-interest/sun-moon-lake-ropeway/1358358' },
  { re: /Zhaoping/i, warn: 'Cypress carriage runs on Wednesdays; a standard carriage may be used instead', msg: '', src: 'https://afrch.forest.gov.tw/EN/0000300' }];
function pbDate(d) { const t = trip(); return t && t.start ? r5add(t.start, d) : '' }
function pbCheckStop(name, date) { const out = []; if (!date) return out; const dt = new Date(date + 'T00:00'), dow = dt.getDay();
  for (const c of PB_CLOSE) { if (!c.re.test(name)) continue;
    if (c.from && date >= c.from && (!c.to || date <= c.to)) out.push({ s: 'closed', m: c.msg, src: c.src });
    else if (c.dow && c.dow.includes(dow)) out.push({ s: 'closed', m: c.msg, src: c.src });
    else if (c.firstWed && dow === 3 && dt.getDate() <= 7) out.push({ s: 'closed', m: c.msg, src: c.src });
    if (c.warn) out.push({ s: 'warn', m: c.warn, src: c.src }) } return out }
function pbDayIssues(d) { const date = pbDate(d); return (D.routes[d] || []).flatMap(x => pbCheckStop(x[0], date).map(i => Object.assign({ stop: x[0] }, i))) }

/* rain versions: rules applied to the CURRENT day (so your own edits stay) */
const PB_RAIN = {
  0: { title: 'Gondola paused or heavy rain', rules: [[/Taipei Zoo & Maokong Gondola/, ['Taipei Zoo — indoor houses (pandas, penguins, nocturnal)', 24.9983, 121.5809, 'Gondola skipped in heavy rain or wind — ride it on Dec 18 instead', '13:00', 180, 0, 'attraction']]] },
  1: { title: 'Wet day in Shifen & Jiufen', rules: [[/Shifen Old Street/, ['Shifen Old Street (short visit)', 25.0425, 121.7745, 'Waterfall trail skipped in rain · sky lanterns may pause', '09:45', 60, 0, 'attraction']],
      [/Lunch — local food/, ['Jiufen tea house lunch (indoors)', 25.1097, 121.8445, 'Bus to Jiufen first — queues grow after 12:00', '11:30', 90, 0, 'food']],
      [/Jiufen Old Street/, ['Jiufen Old Street & covered lantern lanes', 25.1097, 121.8445, 'Covered alleys · views even in mist', '13:00', 210, 0, 'attraction']]] },
  3: { title: 'Lightning or heavy rain at Sun Moon Lake', rules: [[/Sun Moon Lake Ropeway/, ['Sun Moon Lake boat to Ita Thao & Xuanguang', 23.8655, 120.9106, 'Ropeway stops when there is lightning — boats usually still run; check at the pier', '10:30', 120, 0, 'attraction']]] },
  4: { title: 'Alishan rained out', rules: [[/Shuttle 7329 Chiayi HSR → Alishan/, ['HSR shuttle bus to Chiayi city', 23.4594, 120.3236, 'Free HSR shuttle with your HSR ticket, or taxi', '08:30', 30, 0, 'transport']],
      [/Alishan forest walks/, ['Hinoki Village', 23.4851, 120.4566, 'Japanese-era wooden houses · mostly covered', '09:30', 120, 0, 'attraction']],
      [/Zhaoping Line/, ['Turkey rice lunch · Wenhua Road', 23.4790, 120.4490, 'Chiayi\'s famous dish', '12:00', 75, 0, 'food']],
      [/Back at Alishan Station/, ['Chiayi Art Museum', 23.4795, 120.4426, 'Indoors', '14:00', 120, 0, 'attraction']],
      [/Shuttle 7329 Alishan → Chiayi HSR/, ['Back to Chiayi HSR', 23.4594, 120.3236, 'Taxi or HSR shuttle', '17:30', 40, 0, 'transport']]] },
  5: { title: 'Rain in Beitou', rules: [[/Plum Garden/, ['Thermal Valley & Beitou Museum (indoors)', 25.1396, 121.5158, 'Beitou Museum 10:00–18:00 · tea room inside', '11:45', 105, 0, 'attraction']]] } };
const PB_DRY5 = ['Thermal Valley & Plum Garden', 25.1367, 121.5083, 'Plum Garden 09:30–16:30 · Thermal Valley next door · if it rains, Beitou Museum instead', '11:45', 105, 0, 'attraction'];
function pbIsRain(d) { return !!(D.pbBase && D.pbBase[d]) }
function pbSwap(d, on) { D.pbBase = D.pbBase || {};
  if (on) { if (!D.pbBase[d]) D.pbBase[d] = JSON.parse(JSON.stringify(D.routes[d] || [])); const P = PB_RAIN[d]; if (!P) return;
    const r = JSON.parse(JSON.stringify(D.pbBase[d])); P.rules.forEach(([re, rep]) => { const i = r.findIndex(x => re.test(x[0])); if (i >= 0) r[i] = rep.slice() }); D.routes[d] = r; toast('☔ Rain plan on — tap “Sunny plan” to go back') }
  else if (D.pbBase[d]) { D.routes[d] = D.pbBase[d]; delete D.pbBase[d]; toast('☀️ Back to your sunny plan') }
  save(); try { renderPlan() } catch (e) { } }
window.pbSwap = pbSwap;
/* Dec 17: museum is closed → Plum Garden by default (open Thu); Beitou Museum when rain is forecast */
function pbFixDec17() { if (!twIsMine()) return; const r = D.routes[5]; if (!r) return; const i = r.findIndex(x => /Hot Spring Museum/.test(x[0])); if (i < 0) return;
  r[i] = PB_DRY5.slice(); save() }
const PB_WX = {};
async function pbWx(d) { if (PB_WX[d] !== undefined) return PB_WX[d]; const date = pbDate(d), r = D.routes[d] || [], s = r.find(x => x[1] != null) || []; PB_WX[d] = null;
  if (!date || s[1] == null) return null; try { const w = await r5WxFetch(+s[1], +s[2], date, date); PB_WX[d] = w.kind === 'forecast' ? w.days[0] : null } catch (e) { } return PB_WX[d] }
const pbWet = w => w && (w.p >= 60 || w.c >= 95);
async function pbAutoDec17() { if (!twIsMine() || !D.routes[5] || D.pbAuto17 === 'done') return; const td = r5iso(new Date()), d17 = pbDate(5); if (!d17 || td < r5add(d17, -1) || td > d17) return;
  const w = await pbWx(5); if (!w) return; const wet = pbWet(w);
  if (wet && !pbIsRain(5) && D.routes[5].some(x => /Plum Garden/.test(x[0]))) { pbSwap(5, true); toast(`🌧️ Rain ${w.p}% in Beitou — switched Plum Garden to Beitou Museum (indoors)`) }
  if (!wet && pbIsRain(5)) pbSwap(5, false); D.pbAuto17 = 'done'; save() }

/* risky-day cards */
const PB_RISK = {
  3: { t: 'Tight connection: Sun Moon Lake → HSR to Chiayi', items: ['The 6670B bus back is planned for 14:00 and your HSR to Chiayi for 16:20. The ride is about 1 h 50 min, so a later bus leaves no buffer.', 'If you want a slower lake visit, take a later bus and a later HSR — HSR tickets can be changed before departure.'], links: [['🔗 Taiwan Tourist Shuttle timetables', 'https://www.taiwantrip.com.tw/']] },
  4: { t: 'Risky day: 2 timed connections', items: ['Bus 7329 Chiayi HSR → Alishan runs only a few times a day. Your plan says 08:20 — confirm the real departure on the official timetable.', 'Return bus 15:40 → HSR 18:50: the mountain road can run late. Keep the later HSR, or move it later if the bus time changes.', 'Since May 1, 2026 FamilyMart no longer sells these bus tickets — book online.'], links: [['🔗 Official 7329 timetable & live bus', 'https://www.taiwantrip.com.tw/line/10'], ['🎟️ Book the Alishan bus', 'https://cyhg.fontour.com/en']] } };
window.pbMarkChecked = d => { D.pbChecked = D.pbChecked || {}; D.pbChecked[d] = r5iso(new Date()); save(); try { renderPlan() } catch (e) { } };

async function pbDayCard() { const host = $('route'); if (!host || !twIsMine()) return; const d = curDay; let el = $('pbDay'); if (!el) { host.insertAdjacentHTML('afterbegin', '<div id="pbDay"></div>'); el = $('pbDay') }
  const iss = pbDayIssues(d), rain = PB_RAIN[d], risk = PB_RISK[d], on = pbIsRain(d), date = pbDate(d), td = r5iso(new Date());
  let h = '';
  if (rain) h += `<div class="pbTabs"><button class="${on ? '' : 'on'}" onclick="pbSwap(${d},false)">☀️ Sunny plan</button><button class="${on ? 'on' : ''}" onclick="pbSwap(${d},true)">☔ Rain plan</button></div><div id="pbWxLine" class="muted" style="font-size:13px;margin:-4px 2px 8px"></div>`;
  const cl = iss.filter(i => i.s === 'closed'), wn = iss.filter(i => i.s === 'warn');
  if (cl.length) h += `<div class="pbCard pbRed"><b>⛔ Closed on ${new Date(date + 'T00:00').toLocaleDateString('en-US', { weekday: 'long' })}</b>${cl.map(i => `<p>${esc(i.stop)} — ${esc(i.m)} <a href="${i.src}" target="_blank">source</a></p>`).join('')}</div>`;
  if (wn.length) h += `<div class="pbCard pbYel">${wn.map(i => `<p>⚠️ ${esc(i.m)} <a href="${i.src}" target="_blank">source</a></p>`).join('')}</div>`;
  if (risk) { const ck = (D.pbChecked || {})[d]; h += `<div class="pbCard ${ck ? 'pbGrn' : 'pbRed'}"><b>⏱️ ${esc(risk.t)}</b>${risk.items.map(x => `<p>• ${esc(x)}</p>`).join('')}<div class="row" style="gap:6px;flex-wrap:wrap">${risk.links.map(l => `<a class="pill" target="_blank" href="${l[1]}">${l[0]}</a>`).join('')}${ck ? `<span class="muted">✓ Checked ${esc(ck)}</span>` : `<button class="pill" onclick="pbMarkChecked(${d})">Mark as checked ✓</button>`}</div></div>` }
  el.innerHTML = h;
  if (rain) { const w = await pbWx(d), L = $('pbWxLine'); if (L) L.textContent = w ? `${pbWet(w) ? '🌧️' : '🌤'} Forecast for this day: rain ${w.p}% · ${Math.round(w.lo)}–${Math.round(w.hi)}°C${pbWet(w) && !on ? ' — the rain plan may be better' : ''}` : (date > r5add(td, 15) ? 'Forecast appears about 2 weeks before the day.' : 'Forecast not available offline.') } }

/* Today banner: tomorrow/today looks wet and a rain plan exists */
async function pbBanner() { const box = $('gdNowBox'); if (!box || !twIsMine() || $('pbBan')) return; const td = r5iso(new Date()), t = trip(); if (!t?.start) return;
  for (const off of [0, 1]) { const date = r5add(td, off), d = Math.round((new Date(date) - new Date(t.start)) / 864e5); if (d < 0 || d >= DAYS.length || !PB_RAIN[d] || pbIsRain(d) || d === 5) continue;
    const w = await pbWx(d); if (!pbWet(w)) continue;
    box.insertAdjacentHTML('afterbegin', `<div id="pbBan" class="pbCard pbYel"><b>🌧️ Rain ${w.p}% ${off ? 'tomorrow' : 'today'} · ${esc(PB_RAIN[d].title)}</b><p>Akari has a rain plan ready for ${new Date(date + 'T00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}.</p><div class="row" style="gap:6px"><button class="act" onclick="pbSwap(${d},true);$('pbBan')?.remove()">☔ Switch to rain plan</button><button class="pill" onclick="$('pbBan')?.remove()">Keep plan</button></div></div>`); return } }

/* whole-trip opening check (Trip tools) */
function pbTripCheck() { const rows = DAYS.map((_, d) => { const date = pbDate(d), iss = pbDayIssues(d), c = iss.filter(i => i.s === 'closed'), w = iss.filter(i => i.s === 'warn');
  return `<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--line)"><span>${new Date(date + 'T00:00').toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' })} · ${esc((D.routes[d] || []).filter(x => !/breakfast|lunch|dinner|hostel|hotel|check-?in|check-?out|shuttle|thsr|tra |hsr|airport|back at|return|leave|collect|to taichung|to beitou|to central|pick up|private van|rest$/i.test(x[0])).map(x => x[0].split(/ [—(·]/)[0]).slice(0, 2).join(', ') || '—')}</span><span class="pbB ${c.length ? 'r' : w.length ? 'y' : 'g'}">${c.length ? 'closed' : w.length ? 'check' : 'open'}</span></div>` }).join('');
  twSheet(`<h2>✅ Opening-day check</h2><p class="muted">Each stop is checked against its weekly closed days and known closures (last checked ${PB_CHECKED}). Tap a day in Plan for details and swaps.</p>${rows}`) }
window.pbTripCheck = pbTripCheck;

(function () { const st = document.createElement('style'); st.textContent = `.pbCard{background:#fffdf8;border-radius:16px;padding:10px 12px;margin:8px 0;box-shadow:0 2px 0 #E6DCCB;border-left:5px solid #ccc}.pbCard p{margin:4px 0;font-size:14px}.pbRed{border-left-color:#c0573e}.pbYel{border-left-color:#e0a82e}.pbGrn{border-left-color:#3d7a4f}
.pbTabs{display:flex;gap:6px;margin:4px 0 8px}.pbTabs button{flex:1;border:0;border-radius:12px;padding:9px;font:700 14px Quicksand,sans-serif;background:#efe6d6;color:#28546B;cursor:pointer}.pbTabs button.on{background:#28546B;color:#fff}
.pbB{font-size:12px;font-weight:700;border-radius:999px;padding:2px 9px}.pbB.g{background:#e6f2e8;color:#2f6b43}.pbB.y{background:#fdf3d8;color:#7a5a12}.pbB.r{background:#fde5df;color:#8a3b2a}
body.dark .pbCard{background:#1f3a4a;color:#e2ecef}`; document.head.appendChild(st);
  const rp = window.renderPlan; if (rp) window.renderPlan = function () { const o = rp.apply(this, arguments); setTimeout(pbDayCard, 50); return o };
  setTimeout(() => { try { pbFixDec17(); pbAutoDec17() } catch (e) { } }, 5000);
  setInterval(() => { try { pbBanner() } catch (e) { } }, 4000);
  setInterval(() => { const c = $('mxChips'); if (c && !c.querySelector('[data-pb]')) c.insertAdjacentHTML('beforeend', '<button data-pb onclick="pbTripCheck()">✅ Opening-day check</button>') }, 1500) })();
