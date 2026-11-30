/* rev5tw — Taiwan trip pack: plan as data, special-day cards, Akari's assistant, Lucky Land wallets, offline pack, hearing access.
   Every time, fare and service below comes from the travellers' own plan and is labelled "your plan" / "needs confirmation".
   Nothing here claims live availability. */

const TW_OFFICIAL = {
  hsr: ['Taiwan High Speed Rail (THSR)', 'https://www.thsrc.com.tw/'],
  tra: ['Taiwan Railway (TRA)', 'https://tip.railway.gov.tw/'],
  shuttle: ['Taiwan Tourist Shuttle', 'https://www.taiwantrip.com.tw/'],
  afr: ['Alishan Forest Railway', 'https://afrch.forest.gov.tw/'],
  gondola: ['Maokong Gondola', 'https://www.gondola.taipei/'],
  ropeway: ['Sun Moon Lake Ropeway', 'https://www.ropeway.com.tw/'],
  cwa: ['Central Weather Administration', 'https://www.cwa.gov.tw/eng/']
};
const twL = k => `<a href="${TW_OFFICIAL[k][1]}" target="_blank" rel="noopener">${TW_OFFICIAL[k][0]} ↗</a>`;

/* ---------- 1) the plan as structured data ---------- */
// stop: [name, lat, lon, note, time, durMin, lock, kind] — times are suggested; fixed ones (lock) come from your bookings/plan
const WANTAI = { name: 'Wan Tai Hotel (Chiayi)', lat: 23.4800, lon: 120.4475, addr: 'Central Chiayi — check exact address on your booking', in: 'Dec 15', out: 'Dec 16 morning' };
const TW_PLAN = {
  start: '2026-12-12', v: 3, days: [
    { title: 'Arrival in Taipei', stops: [
      ['Taiwan Taoyuan International Airport (arrival)', 25.0777, 121.2328, 'Immigration, bags, EasyCard/iCash, breakfast', '06:00', 150, 1, 'transport'],
      ['PlainStay Hostel (drop bags)', null, null, 'Airport MRT to Taipei Main, then to the hostel', '09:00', 30, 0, 'hotel'],
      ['Maokong Gondola & tea village', 24.9958, 121.5767, 'Weather permitting · NT$720 return for two (your budget) · backup slot Dec 18', '10:30', 120, 0, 'attraction'],
      ['Lunch', 24.9681, 121.5881, 'Tea-house lunch at Maokong', '12:30', 60, 0, 'food'],
      ['Ximending, Animate & shopping', 25.0421, 121.5079, '', '15:00', 180, 0, 'shopping'],
      ['PlainStay Hostel (check-in)', null, null, 'Check in and rest', '18:30', 30, 0, 'hotel']] },
    { title: 'Shifen and Jiufen', stops: [
      ['Leave for Shifen', null, null, 'TRA to Ruifang, then the Pingxi Line — or bus/taxi; check times', '08:00', 0, 1, 'transport'],
      ['Shifen Old Street', 25.0425, 121.7745, 'Sky lanterns', '09:30', 90, 0, 'attraction'],
      ['Shifen Waterfall', 25.0477, 121.7870, '~15 min walk from the old street', '11:00', 75, 0, 'attraction'],
      ['Lunch', 25.0425, 121.7745, '', '12:20', 50, 0, 'food'],
      ['Jiufen Old Street', 25.1097, 121.8445, 'Afternoon & lanterns at dusk · taxi or bus via Ruifang', '14:00', 210, 0, 'attraction'],
      ['Back to PlainStay Hostel', null, null, 'Bus 1062 or 965 to Taipei, or Ruifang → TRA', '17:45', 90, 0, 'transport']] },
    { title: 'Taichung shopping day', stops: [
      ['THSR Taipei → Taichung', 25.0478, 121.5170, 'Early train · reserve seats', '08:00', 60, 1, 'transport'],
      ['LaLaport Taichung', 24.1338, 120.6929, 'From Taichung HSR: TRA Xinwuri → Taichung station, short walk', '09:45', 210, 0, 'shopping'],
      ['Lunch', 24.1338, 120.6929, '', '13:15', 60, 0, 'food'],
      ['Taichung Station area shopping & collectibles', 24.1370, 120.6866, '', '14:30', 180, 0, 'shopping'],
      ['THSR Taichung → Taipei', 24.1121, 120.6157, 'Overnight in Taipei', '18:30', 60, 1, 'transport'],
      ['Back to PlainStay Hostel', null, null, '', '19:45', 30, 0, 'hotel']] },
    { title: 'Sun Moon Lake → Chiayi', ambitious: 1, overnight: WANTAI, stops: [
      ['Leave PlainStay Hostel', null, null, 'Bring overnight bags — tonight is in Chiayi', '06:00', 0, 1, 'transport'],
      ['THSR Taipei → Taichung', 25.0478, 121.5170, 'Early train · reserve', '06:30', 60, 1, 'transport'],
      ['Bus 6670 Taichung HSR → Sun Moon Lake', 24.1121, 120.6157, 'Reserve your departure & return if possible', '08:00', 105, 1, 'transport'],
      ['Sun Moon Lake Ropeway & lake views', 23.8486, 120.9364, 'Prioritise the ropeway & views · NT$760 return for two (your budget)', '10:00', 150, 0, 'attraction'],
      ['Lunch at Shuishe', 23.8655, 120.9106, '', '12:30', 60, 0, 'food'],
      ['Bus 6670 back to Taichung HSR', 23.8655, 120.9106, 'Your reserved return', '14:00', 105, 1, 'transport'],
      ['THSR Taichung → Chiayi', 24.1121, 120.6157, '~25 min', '16:15', 30, 1, 'transport'],
      ['BRT or taxi to central Chiayi', 23.4594, 120.3236, 'Chiayi HSR is outside the city — BRT ~30 min', '16:55', 40, 0, 'transport'],
      ['Wan Tai Hotel (check-in)', WANTAI.lat, WANTAI.lon, 'Check in and rest', '17:45', 30, 1, 'hotel'],
      ['Wenhua Road Night Market', 23.4805, 120.4495, 'Optional dinner', '19:00', 90, 0, 'food']] },
    { title: 'Alishan → Taipei', special: 'wood', stops: [
      ['Wan Tai Hotel (check-out)', WANTAI.lat, WANTAI.lon, 'Breakfast, then check out', '07:00', 60, 1, 'hotel'],
      ['Chiayi TRA — store luggage', 23.4791, 120.4409, 'Station lockers, or hotel storage if confirmed', '08:15', 30, 0, 'transport'],
      ['Bus 7322C Chiayi → Alishan', 23.4791, 120.4409, 'Morning bus · confirm Dec 16 timetable · NOT the main-line train', '09:10', 150, 1, 'transport'],
      ['Alishan forest & scenic trails', 23.5100, 120.8018, 'Entry ~NT$300 for two (your estimate)', '11:45', 105, 0, 'attraction'],
      ['Zhaoping cypress carriage (if operating)', 23.5149, 120.8049, 'Wednesday special — confirm with Alishan Forest Railway', '13:30', 90, 0, 'attraction'],
      ['Back at Alishan Station', 23.5100, 120.8018, '', '15:30', 30, 0, 'transport'],
      ['Bus 7329 Alishan → Chiayi HSR', 23.5100, 120.8018, 'Direct to the HSR · confirm times; luggage is at Chiayi TRA — plan the pickup', '16:10', 150, 1, 'transport'],
      ['THSR Chiayi → Taipei', 23.4594, 120.3236, 'Leave a generous buffer after the bus', '19:20', 90, 0, 'transport'],
      ['Taipei accommodation (verify booking)', null, null, 'Overnight in Taipei', '21:15', 30, 0, 'hotel']] },
    { title: 'Beitou and Water House', overnight: { name: 'Water House (Beitou)', lat: 25.1366, lon: 121.5077, addr: 'No. 248, Guangming Road, Beitou District, Taipei 112', in: 'Dec 17, 18:00', out: 'Dec 18, 12:00' }, stops: [
      ['Relaxed morning & breakfast', null, null, 'Pack an overnight bag', '09:30', 90, 0, 'food'],
      ['Lunch', null, null, '', '12:00', 60, 0, 'food'],
      ['MRT to Xinbeitou', 25.1369, 121.5031, 'Red line to Beitou, change to the Xinbeitou branch', '13:30', 35, 0, 'transport'],
      ['Beitou Public Library & Hot Spring Museum', 25.1365, 121.5066, 'Usually closed Mondays — Thursday is fine', '14:15', 75, 0, 'attraction'],
      ['Thermal Valley', 25.1378, 121.5113, 'Usually closes ~17:00', '15:40', 45, 0, 'attraction'],
      ['Beitou surroundings & snacks', 25.1316, 121.5007, 'Beitou Market or Plum Garden', '16:40', 60, 0, 'food'],
      ['Water House (check-in)', 25.1366, 121.5077, 'Booked · check-in 18:00', '18:00', 30, 1, 'hotel'],
      ['Hot spring stay', 25.1366, 121.5077, '', '18:30', 120, 0, 'attraction']] },
    { title: 'Beitou and Taipei exploration', stops: [
      ['Breakfast & morning around Beitou', 25.1366, 121.5077, '', '08:30', 120, 0, 'food'],
      ['Water House (check-out)', 25.1366, 121.5077, 'Check-out by 12:00', '11:45', 15, 1, 'hotel'],
      ['Local food & attractions', 25.1316, 121.5007, '', '12:15', 90, 0, 'food'],
      ['Taipei shopping (if time)', 25.0449, 121.5322, 'Guanghua / Syntrend or Zhongshan', '14:30', 180, 0, 'shopping'],
      ['Maokong backup slot', 24.9958, 121.5767, 'Only if Dec 12 was cancelled', '17:30', 120, 0, 'attraction'],
      ['Taipei accommodation (verify booking)', null, null, 'Final night', '20:30', 30, 0, 'hotel']] },
    { title: 'Departure', stops: [
      ['Breakfast & packing', null, null, '', '08:00', 90, 0, 'food'],
      ['Check-out (Taipei stay)', null, null, 'Ask to keep bags if you shop after', '09:45', 15, 1, 'hotel'],
      ['Final shopping (if time)', 25.0421, 121.5079, '', '10:15', 165, 0, 'shopping'],
      ['Lunch', 25.0421, 121.5079, '', '13:00', 60, 0, 'food'],
      ['Pick up bags', null, null, '', '14:05', 20, 0, 'hotel'],
      ['Leave Taipei for the airport', null, null, 'Airport MRT ~40–50 min', '14:30', 30, 1, 'transport'],
      ['Taiwan Taoyuan International Airport (departure)', 25.0777, 121.2328, 'Arrive ~17:30 · EVA Air BR261 to Manila ~20:30', '17:30', 0, 1, 'transport']] }]
};
const TW_STAYS = [['PlainStay Taipei', 'Dec 12–14', 'Previously booked — verify checkout'], ['Wan Tai Hotel, Chiayi', 'Dec 15', 'Proposed'], ['Taipei accommodation', 'Dec 16', 'Verify existing booking'],
  ['Water House, Beitou', 'Dec 17', 'Booked · ~₱11,000'], ['Taipei accommodation', 'Dec 18', 'Verify existing booking']];
/* your own estimates (TWD, for two) — editable in the budget card later */
const TW_EST = { 0: [['Maokong Gondola', 720], ['Airport transfer', 320]], 1: [['Jiufen/Shifen transport', 700]], 2: [['THSR Taipei–Taichung return', 1400]], 3: [['THSR Taipei–Taichung', 1400], ['Bus 6670 return', 400], ['Sun Moon Lake Ropeway', 760], ['THSR Taichung–Chiayi', 600], ['Chiayi BRT/taxi', 100]],
  4: [['Bus 7322C', 488], ['Alishan entry', 300], ['Zhaoping train', 250], ['Bus 7329', 566], ['THSR Chiayi–Taipei', 2160]], 5: [['Beitou MRT', 120]], 7: [['Airport transfer', 320]] };

function twLoadPlan() { const t = trip(); if (!t) return toast('Create the trip first');
  if (DAYS.length !== 8 || t.start !== TW_PLAN.start) { if (!confirm(`This plan is for Dec 12–19 (8 days). Your trip is ${t.start} → ${t.end}. Load it anyway?`)) return }
  if (Object.values(D.routes || {}).some(r => r && r.length) && !confirm('Replace your current stops with this plan? A backup is kept and you can undo.')) return;
  try { localStorage.setItem('ak_plan_backup', JSON.stringify({ at: Date.now(), routes: D.routes, stopx: D.stopx })) } catch (e) { }
  twApply(); toast('Your Taiwan plan is loaded 🌸'); try { renderPlan() } catch (e) { } }
function twApply() { const t = trip() || {}; const b = t.base || {}; D.routes = {}; D.stopx = {}; D.twNight = {};
  TW_PLAN.days.forEach((day, d) => { if (d >= DAYS.length) return; const stay = TW_PLAN.days[d - 1]?.overnight || b;
    D.routes[d] = day.stops.map((s, i) => { const st2 = /taipei accommodation|plainstay/i.test(s[0]) ? b : stay, lat = s[1] ?? st2.lat ?? b.lat, lon = s[2] ?? st2.lon ?? b.lon; let nm = s[0]; if (!s[1] && b.name && !TW_PLAN.days[d - 1]?.overnight) nm = nm.replace('PlainStay Hostel', b.name);
      D.stopx[d + ':' + i] = { time: s[4], dur: s[5], ...(s[6] ? { lock: 1 } : {}), note: s[3] || '', kind: s[7] }; return [nm, lat, lon, ''] });
    if (day.overnight) D.twNight[d] = day.overnight });
  D.manualStops = 1; D.twPlan = 1; D.twV = TW_PLAN.v; try { save() } catch (e) { } }
function twUndoPlan() { try { const k = JSON.parse(localStorage.getItem('ak_plan_backup') || 'null'); if (!k) return toast('No backup'); D.routes = k.routes; D.stopx = k.stopx; save(); renderPlan(); toast('Restored your previous plan') } catch (e) { } }
window.twLoadPlan = twLoadPlan; window.twUndoPlan = twUndoPlan;

function twUpgrade() { if (!D.twPlan || (D.twV || 1) >= TW_PLAN.v) return; try { localStorage.setItem('ak_plan_backup', JSON.stringify({ at: Date.now(), routes: D.routes, stopx: D.stopx })) } catch (e) { }
  const ok = confirm('Akari has your revised Dec 12–19 plan (Taichung day, Wan Tai Hotel, 7329 bus). Update your Plan now? A backup is kept.'); if (!ok) { D.twV = TW_PLAN.v; try { save() } catch (e) { } return } twApply(); toast('Revised plan loaded 🌸') }
/* ---------- 2) checks: chronology, airport target, tight connections ---------- */
function twChecks(d) { const r = D.routes[d] || [], out = []; let prevEnd = null;
  r.forEach((x, i) => { const e = (D.stopx || {})[d + ':' + i] || {}, st = itMin(e.time); if (st == null) return;
    if (prevEnd != null && st < prevEnd - 1) out.push(['bad', `${x[0]} starts ${fmtT(st)} but the stop before ends ${fmtT(prevEnd)}`]);
    if (prevEnd != null && e.lock && /bus|thsr|tra|train/i.test(x[0]) && !/bus stop|station|^back at/i.test(r[i - 1]?.[0] || '') && st - prevEnd < 20 && st - prevEnd >= 0) out.push(['warn', `Only ${st - prevEnd} min before ${x[0]} — under the 20 min buffer`]);
    prevEnd = st + (+e.dur || 0) });
  if (d === DAYS.length - 1) { const ai = r.findIndex(x => /\(departure\)/i.test(x[0])), at = ai >= 0 ? itMin((D.stopx[d + ':' + ai] || {}).time) : null;
    r.forEach((x, i) => { if (i >= ai || ai < 0) return; const e = D.stopx[d + ':' + i] || {}, end = itMin(e.time) + (+e.dur || 0); if (/leave taipei|airport/i.test(x[0])) return; if (end > at - 150) out.push(['bad', `${x[0]} ends ${fmtT(end)} — too close to the 17:30 airport target`]) }) }
  return out }

/* ---------- 3) special-day cards ---------- */
function twTrack() { try { return JSON.parse(localStorage.getItem('ak_tw_track') || '{}') } catch (e) { return {} } }
function twTrackSet(k, v) { const T = twTrack(); T[k] = v; try { localStorage.setItem('ak_tw_track', JSON.stringify(T)) } catch (e) { } }
window.twTrackSet = twTrackSet;
const TW_ST = ['Needs confirmation', 'Researching', 'Available', 'Booking window open', 'Reserved', 'Paid', 'Cancelled'];
function twRow(k, label, hint) { const T = twTrack(), v = T[k] || {}; return `<div class="twr"><div><b>${label}</b><small>${hint || ''}</small></div>
  <input placeholder="Time / ref" value="${esc(v.t || '')}" onchange="twTrackSet('${k}',{...(JSON.parse(localStorage.getItem('ak_tw_track')||'{}')['${k}']||{}),t:this.value})">
  <select onchange="twTrackSet('${k}',{...(JSON.parse(localStorage.getItem('ak_tw_track')||'{}')['${k}']||{}),s:this.value});this.className='s'+this.selectedIndex">${TW_ST.map((s, i) => `<option ${(v.s || TW_ST[0]) === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>` }
function twSpecial(d) { const day = TW_PLAN.days[d]; if (!D.twPlan || !day) return '';
  if (day.special === 'wood') return `<div class="twsp wood"><div class="twh">🌲 THE WOODEN TRAIN EXPERIENCE — DECEMBER 16</div>
    <p>Up to Alishan <b>by bus</b>, then the short scenic railway inside Alishan. <b>Not</b> the long Chiayi–Alishan main-line train.</p>
    <p class="muted">The cypress wooden carriage normally runs on Wednesdays on the Zhaoping Line. Dec 16 operation is <b>not confirmed</b> — check ${twL('afr')}.</p>
    <h4>Special carriage</h4>${twRow('wood', 'Cypress carriage · Dec 16', 'confirm it runs')}
    <h4>Regular services</h4>${twRow('zp_out', 'Zhaoping Line departures')}${twRow('zp_back', 'Return train')}${twRow('shenmu', 'Shenmu Line (backup short ride)', 'alternative forest railway')}
    <h4>Getting there and back</h4>${twRow('b7322', 'Bus 7322C Chiayi → Alishan', 'morning bus')}${twRow('b7329', 'Bus 7329 Alishan → Chiayi HSR', 'direct to HSR · confirm times')}${twRow('bags16', 'Luggage at Chiayi TRA / Wan Tai', 'locker or hotel storage')}${twRow('hsr16', 'THSR Chiayi → Taipei', 'leave ≥30 min after the bus')}
    <p class="tip">⏱ 7322 and 7329 end in different places: 7329 goes straight to Chiayi HSR, but your bags are at Chiayi TRA. Either keep only a day bag, or take a bus that ends at TRA and allow time to reach the HSR. Each hour earlier you leave the mountain is an hour less in the forest.</p>
    <p class="muted">Mountain road & weather: check ${twL('cwa')} before 08:00. Links: ${twL('shuttle')} · ${twL('hsr')}</p></div>`;
  if (day.ambitious) return `<div class="twsp amb"><div class="twh">⚡ Ambitious day — Sun Moon Lake, Taichung and Chiayi</div>
    <p>Five legs back to back. Times are from <b>your plan</b> and need confirming; nothing here is live availability.</p>
    ${twRow('h1', 'THSR Taipei → Taichung', 'early train')}${twRow('b6670', 'Bus 6670 → Sun Moon Lake', 'reserve departure')}${twRow('rw', 'Sun Moon Lake Ropeway hours · Dec 15', 'check wind & hours')}${twRow('b6670r', 'Bus 6670 back to Taichung HSR', 'reserve return')}${twRow('h15', 'THSR Taichung → Chiayi', 'then BRT/taxi to the city')}${twRow('wantai', 'Wan Tai Hotel', 'proposed — confirm booking')}
    <p class="tip">🎯 Don't try to see every lake sight — prioritise the ropeway and the views.</p>
    <p class="tip">🛟 If the shuttle back runs late, take a later HSR to Chiayi — the hotel is the only fixed point tonight.</p>
    <p class="tip">🧳 Bags: coin lockers at Taichung HSR — check size and availability on the day.</p>
    <p class="muted">Check: ${twL('hsr')} · ${twL('shuttle')} · ${twL('ropeway')} · ${twL('tra')}</p></div>`;
  if (d === 0 || d === 6) return `<div class="twsp"><div class="twh">🚡 Maokong Gondola ${d === 6 ? 'backup slot' : ''}</div><p class="muted">${d === 0 ? 'If wind, lightning or heavy rain suspend it, move it to Dec 18.' : 'Use this slot if Dec 12 was cancelled.'} Status: ${twL('gondola')}</p></div>`;
  return '' }

function twStays() { return `<details class="twsp"><summary class="twh">🛏 Where you sleep</summary>${TW_STAYS.map((x, i) => twRow('stay' + i, `${x[0]} · ${x[1]}`, x[2])).join('')}</details>` }
/* ---------- 4) Akari's travel assistant (rule-based, uses only your plan + real forecast) ---------- */
function twNowDay() { const t = trip(); if (!t?.start) return null; const now = new Date(), s = new Date(t.start + 'T00:00:00'); return Math.floor((now - s) / 864e5) }
async function twAssistant() { const vt = $('v-today'); if (!vt || !trip()) return; let el = $('twAsk'); if (!el || el.parentNode !== vt) { el?.remove(); const first = [...vt.children].find(c => !c.classList.contains('scene') && c.offsetHeight); (first || vt).insertAdjacentHTML(first ? 'beforebegin' : 'afterbegin', '<div class="card twask" id="twAsk"></div>'); el = $('twAsk') }
  const t = trip(), di = twNowDay(), L = DAYS.length - 1, now = new Date(), nowM = now.getHours() * 60 + now.getMinutes(); const lines = []; let act = '';
  if (di == null) return;
  if (di < 0) { const d0 = -di; lines.push(`<b>${d0} day${d0 > 1 ? 's' : ''} until Taiwan!</b> First up: ${esc(TW_PLAN.days[0]?.title || DAYS[0])}.`);
    const todo = Object.entries(twTrack()).filter(([, v]) => !/Reserved|Paid/.test(v.s || '')).length; lines.push(D.twPlan ? `Check the booking cards on Dec 15 and Dec 16 — ${todo || 'all'} item${todo === 1 ? '' : 's'} still need confirming.` : 'Load your Taiwan plan in Plan to get daily tips.');
    act = 'Save the offline pack before you fly.' }
  else if (di > L) { lines.push('Welcome home! 🌸 Your trip diary is still here.') }
  else { const r = D.routes[di] || [], title = (D.twPlan && TW_PLAN.days[di]?.title) || DAYS[di];
    lines.push(`<b>${now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening'}!</b> Today: ${esc(title)}.`);
    const nx = r.map((x, i) => ({ x, e: (D.stopx || {})[di + ':' + i] || {} })).find(o => itMin(o.e.time) > nowM);
    if (nx) { const m = itMin(nx.e.time) - nowM; lines.push(`Next: <b>${esc(nx.x[0])}</b> at ${nx.e.time} — in ${m >= 60 ? Math.floor(m / 60) + ' h ' : ''}${m % 60} min.`); if (nx.e.lock && m <= 50) act = m <= 20 ? `Leave now for ${nx.x[0]}.` : `Get ready — ${nx.x[0]} is a fixed time.` }
    const est = (TW_EST[di] || []).reduce((a, b) => a + b[1], 0); if (D.twPlan && est) lines.push(`Planned spend today (your estimate): NT$${est.toLocaleString()} for two${R() ? ` · ≈ ${peso(est * (D.twRate || R()))}` : ''}.`);
    try { const k = Object.keys(localStorage).find(x => /^(pv:)?ak_wxc_/.test(x)); } catch (e) { }
    let w = null; try { const b = (D.twNight || {})[di - 1] || t.base; w = (await r5WxFetch(b.lat, b.lon, r5add(t.start, di), r5add(t.start, di))).days[0] } catch (e) { }
    const outdoor = r.some(x => /gondola|ropeway|alishan|waterfall|jiufen|shifen/i.test(x[0]));
    if (w && w.kind === 'fc') { lines.push(`Forecast: ${R5WMO(w.c)} ${Math.round(w.lo)}–${Math.round(w.hi)}°C · 💧${w.p}%.`); if (outdoor && w.p >= 50) { lines.push('Rain may affect today\'s outdoor rides — check operating status before leaving.'); act = act || 'Check the gondola/ropeway status, then decide.' } }
    if (di === L) { const ai = r.findIndex(x => /\(departure\)/i.test(x[0])), lv = r.findIndex(x => /leave taipei/i.test(x[0])), lm = lv >= 0 ? itMin(D.stopx[di + ':' + lv]?.time) : null;
      if (lm != null) { const m = lm - nowM; lines.push(m > 0 ? `⏳ Leave for the airport in ${Math.floor(m / 60)} h ${m % 60} min (by ${fmtT(lm)}).` : '⏳ Time to head to the airport.'); if (m <= 30) act = 'Leave for the airport now to protect your 17:30 target.' } } }
  el.innerHTML = `<div class="twah"><img src="/art/master/akari_hd/poses/akari_map_stand.png" alt=""><div><b>Akari's travel assistant</b><small>From your plan and the live forecast · tips, not live bookings</small></div></div>
    <ul>${lines.map(l => `<li>${l}</li>`).join('')}</ul>${act ? `<p class="twact">👉 <b>Suggested:</b> ${esc(act)}</p>` : ''}`;
  if (act && /now/i.test(act) && twA11y().flash) document.body.classList.add('twflash'), setTimeout(() => document.body.classList.remove('twflash'), 1600) }

/* ---------- 5) Lucky Land wallets (separate store; never counted as income) ---------- */
const TW_ACC = { '7-Eleven': { icash: 'yes', easy: 'yes' }, 'FamilyMart': { icash: 'check', easy: 'yes' }, 'COSMED': { icash: 'check', easy: 'check' }, 'MRT / bus': { icash: 'yes', easy: 'yes' }, 'TRA (local)': { icash: 'check', easy: 'yes' },
  'THSR': { icash: 'no', easy: 'no' }, 'Hotel': { icash: 'no', easy: 'no' }, 'Restaurant': { icash: 'check', easy: 'check' }, 'Gundam / electronics store': { icash: 'check', easy: 'check' }, 'Other': { icash: 'check', easy: 'check' } };
function twLL() { let W; try { W = JSON.parse(localStorage.getItem('ak_luckyland') || 'null') } catch (e) { } return W || { note: 'Proposed allocation — confirm with the official campaign rules', cards: [
  { id: 'nae', who: 'Nae', type: 'iCash 2.0', k: 'icash', start: 5000, tx: [] }, { id: 'hub', who: 'Husband', type: 'EasyCard', k: 'easy', start: 3000, tx: [] }] } }
function twLLSave(W) { try { localStorage.setItem('ak_luckyland', JSON.stringify(W)) } catch (e) { } }
function twLLBal(c) { return c.start - c.tx.reduce((a, x) => a + x.amt, 0) }
function twLLAdd(id) { const W = twLL(), c = W.cards.find(x => x.id === id), f = $('twf_' + id); const amt = Math.round(+f.querySelector('[name=a]').value), m = f.querySelector('[name=m]').value, note = f.querySelector('[name=n]').value.trim().slice(0, 80);
  if (!(amt > 0) || amt > 100000) return toast('Enter an amount in NT$'); if (amt > twLLBal(c)) return toast(`Only NT$${twLLBal(c)} left on ${c.type}`);
  const acc = (TW_ACC[m] || {})[c.k]; if (acc === 'no' && !confirm(`${m} usually doesn't take ${c.type}. Add anyway?`)) return;
  c.tx.unshift({ amt, m, note, at: Date.now(), day: Math.max(0, Math.min(DAYS.length - 1, twNowDay() ?? 0)) }); twLLSave(W); twLLRender() }
function twLLDel(id, i) { const W = twLL(), c = W.cards.find(x => x.id === id); if (!confirm('Delete this transaction?')) return; c.tx.splice(i, 1); twLLSave(W); twLLRender() }
window.twLLAdd = twLLAdd; window.twLLDel = twLLDel;
function twLLRender() { const mz = $('r5WalMoney'), pk = $('r5Pack'); if (!mz && !pk) return; const W0 = twLL(), left = W0.cards.reduce((a, c) => a + twLLBal(c), 0);
  if (pk && !$('twLLchip')) pk.insertAdjacentHTML('afterend', '<button class="pill" id="twLLchip" style="margin:10px 0;width:100%" onclick="r5WalGo(\'money\')"></button>'); if ($('twLLchip')) $('twLLchip').hidden = !!pk?.hidden, $('twLLchip').innerHTML = `🍀 Lucky Land wallets · <b>NT$${left.toLocaleString()}</b> left`;
  let el = $('twLL'); if (!el && mz) { mz.insertAdjacentHTML('afterbegin', '<div class="card" id="twLL"></div>'); el = $('twLL') } if (!el) return;
  const W = twLL(), rate = D.twRate || R() || 1.93, tot = W.cards.reduce((a, c) => a + twLLBal(c), 0);
  el.innerHTML = `<h2>🍀 Lucky Land wallets</h2><p class="muted">NT$8,000 prize on stored-value cards. ${esc(W.note)}. Spending here is already-paid money — it is not added to or taken from your travel budget twice.</p>
  <p><b>Left: NT$${tot.toLocaleString()}</b> · ≈ ${peso(tot * rate)} <small class="muted">@ ₱${(+rate).toFixed(3)}</small></p>
  <div class="twg">${W.cards.map(c => { const bal = twLLBal(c), pct = Math.max(0, bal / c.start * 100); return `<div class="twc ${c.k}"><div class="twct"><b>${esc(c.who)}</b> · ${esc(c.type)}</div>
    <div class="twbal">NT$${bal.toLocaleString()} <small>of ${c.start.toLocaleString()} · ≈ ${peso(bal * rate)}</small></div><div class="twbar"><i style="width:${pct}%"></i></div>
    <form id="twf_${c.id}" onsubmit="event.preventDefault();twLLAdd('${c.id}')"><input name="a" type="number" min="1" inputmode="numeric" placeholder="NT$" required>
    <select name="m" onchange="const a=(${JSON.stringify(TW_ACC).replace(/"/g, '&quot;')})[this.value]?.['${c.k}'];this.nextElementSibling.nextElementSibling.textContent=a==='no'?'⚠️ usually not accepted':a==='check'?'Ask before paying':'✓ usually accepted'">${Object.keys(TW_ACC).map(k => `<option>${k}</option>`).join('')}</select>
    <input name="n" placeholder="What (optional)" maxlength="80"><small class="twacc">✓ usually accepted</small><button class="pill">Add</button></form>
    ${c.tx.length ? `<ul class="twtx">${c.tx.slice(0, 30).map((x, i) => `<li><span>${esc(x.m)}${x.note ? ' · ' + esc(x.note) : ''}<small>${esc(DAYS[x.day] || '')}</small></span><b>−NT$${x.amt.toLocaleString()}</b><button aria-label="Delete" onclick="twLLDel('${c.id}',${i})">×</button></li>`).join('')}</ul>` : '<p class="muted">No spending yet.</p>'}</div>` }).join('')}</div>
  <p class="muted">Acceptance is general guidance, not a promise — not every shop, THSR or hotel takes stored-value cards. Ask at the counter.</p>
  <label class="muted">Rate PHP per TWD <input type="number" step="0.001" value="${(+rate).toFixed(3)}" style="width:90px" onchange="const v=+this.value;if(v>0.5&&v<5){D.twRate=v;save();twLLRender()}"></label>` }

function twSheet(h) { const s = $('sheet'); if (!s) return; s.innerHTML = `<div class="sheetIn" role="dialog" aria-modal="true"><button class="pill" style="float:right" onclick="closeSheet()" aria-label="Close">✕</button>${h}</div>`; s.classList.add('on'); try { history.pushState({ sheet: 1 }, '') } catch (e) { } }
/* ---------- 6) hearing access card ---------- */
function twA11y() { try { return JSON.parse(localStorage.getItem('ak_tw_a11y') || '{"flash":1}') } catch (e) { return { flash: 1 } } }
function twA11yShow() { const T = [['我聽力不好，請寫下來或打字給我看。', 'I have a hearing disability. Please write or type it for me.'], ['請慢慢說，並面對我。', 'Please speak slowly and face me.'],
  ['請問月台或時間有改嗎？可以寫給我嗎？', 'Has the platform or time changed? Could you write it down?'], ['有廣播通知嗎？請告訴我內容。', 'Was there an announcement? Please tell me what it said.'], ['緊急情況，請幫我打 119 / 110。', 'Emergency — please call 119 / 110 for me.']];
  const A = twA11y(); twSheet(`<h2>🧏 Hearing access</h2><p class="muted">Show a card to staff. Tap one to make it big.</p>${T.map(x => `<button class="twzh" onclick="this.classList.toggle('big')"><b lang="zh-Hant">${x[0]}</b><small>${x[1]}</small></button>`).join('')}
    <h3>Tips</h3><ul><li>Stations show platform and time changes on screens — check them, not the announcements.</li><li>Keep this app's alerts visual: <label><input type="checkbox" ${A.flash ? 'checked' : ''} onchange="localStorage.setItem('ak_tw_a11y',JSON.stringify({flash:this.checked?1:0}))"> flash the screen for time-to-leave alerts</label></li>
    <li>Emergency text options exist in Taiwan for people with hearing disabilities — confirm the current number with your hotel when you arrive.</li></ul>`) }
window.twA11yShow = twA11yShow;

/* ---------- 7) offline pack ---------- */
function twPackBuild() { const t = trip() || {}, b = t.base || {}, ids = (() => { try { return JSON.parse(localStorage.getItem('ak_itin_ids') || '{}') } catch (e) { return {} } })();
  const days = DAYS.map((nm, d) => ({ nm, title: (D.twPlan && TW_PLAN.days[d]?.title) || '', stops: (D.routes[d] || []).map((x, i) => { const e = (D.stopx || {})[d + ':' + i] || {}; return [e.time || '', x[0], e.note || ''] }) }));
  const P = { at: Date.now(), trip: t.name, start: t.start, end: t.end, stay: { name: b.name, addr: b.addrEn || b.addr, zh: b.addr }, night: D.twNight || {}, nights: Object.values(D.twNight || {}).map(n => [n.name, n.addr || '', n.in || '', n.out || '']), days, ids, track: twTrack(),
    phones: [['Police', '110'], ['Ambulance / fire', '119'], ['Tourist hotline (24h, English)', '0800-011-765']], ll: twLL() };
  try { localStorage.setItem('ak_offline_pack', JSON.stringify(P)) } catch (e) { return toast('Could not save — storage full') } return P }
function twPackShow() { let P; try { P = JSON.parse(localStorage.getItem('ak_offline_pack') || 'null') } catch (e) { } if (navigator.onLine || !P) P = twPackBuild() || P; if (!P) return;
  twSheet(`<h2>📦 Offline pack</h2><p class="muted">Saved ${new Date(P.at).toLocaleString()} · works with no signal.</p>
   <h3>🏨 Stay</h3><p><b>${esc(P.stay.name || '')}</b><br>${esc(P.stay.addr || '')}${P.stay.zh && P.stay.zh !== P.stay.addr ? `<br><span lang="zh-Hant" style="font-size:20px">${esc(P.stay.zh)}</span>` : ''}</p>
   ${(P.nights || []).length ? `<h3>🛏 Other nights</h3><p>${P.nights.map(n => `<b>${esc(n[0])}</b>${n[1] ? '<br>' + esc(n[1]) : ''}${n[2] ? `<br><small>check-in ${esc(n[2])} · check-out ${esc(n[3])}</small>` : ''}`).join('<br><br>')}</p>` : ''}<h3>📞 Numbers</h3><p>${P.phones.map(p => `${esc(p[0])}: <a href="tel:${p[1]}"><b>${p[1]}</b></a>`).join('<br>')}</p>
   ${Object.keys(P.ids || {}).length ? `<h3>🎫 Booking refs</h3><p>${['outRef', 'backRef', 'hRef', 'hTel'].filter(k => P.ids[k]).map(k => `${{ outRef: 'Flight out', backRef: 'Return flight', hRef: 'Hotel', hTel: 'Hotel phone' }[k]}: <b>${esc(P.ids[k])}</b>`).join('<br>')}</p>` : ''}
   <h3>🗓 Days</h3>${P.days.map(d => `<details><summary><b>${esc(d.nm)}</b> ${esc(d.title)}</summary><ol>${d.stops.map(s => `<li>${esc(s[0])} ${esc(s[1])}${s[2] ? `<br><small class="muted">${esc(s[2])}</small>` : ''}</li>`).join('')}</ol></details>`).join('')}
   <p><button class="pill" onclick="twA11yShow()">🧏 Hearing cards</button> <button class="pill" onclick="twPackBuild();toast('Offline pack updated')">↻ Update pack</button></p>
   <p class="muted">Maps need signal unless you saved map areas earlier; each stop's text above is enough to show a taxi driver.</p>`) }
window.twPackShow = twPackShow; window.twPackBuild = twPackBuild;

/* ---------- wiring ---------- */
(function () {
  const st = document.createElement('style'); st.textContent = `
.twask{border:2px solid #f2c6cf;background:linear-gradient(180deg,#fff8f9,#fffdf8)}.twah{display:flex;gap:10px;align-items:center}.twah img{width:52px;height:52px;object-fit:contain}.twah small{display:block;color:#7a8a90;font-size:12px}.twask ul{margin:8px 0 0;padding-left:20px}.twask li{margin:3px 0}.twact{margin:8px 0 0;padding:8px 10px;border-radius:12px;background:#fdeee8}
.twsp{margin:10px 0;padding:12px 14px;border-radius:16px;background:#f4f9fb;border:1.5px solid #bcd7e2}.twsp.wood{background:#f6f1e7;border-color:#c9a873}.twsp.amb{background:#fff6e8;border-color:#f0c27a}.twh{font:700 17px 'Kaisei Decol',serif;color:#28546B}.twsp h4{margin:10px 0 4px;font-size:13px;color:#3C6E86}.twsp p{margin:6px 0}.twsp .tip{font-size:13.5px}
.twr{display:grid;grid-template-columns:1fr 120px 150px;gap:6px;align-items:center;margin:4px 0}.twr small{display:block;color:#7a8a90;font-size:11.5px}.twr input,.twr select{font-size:13px;padding:5px 7px;border-radius:9px;border:1px solid #cbd8de;background:#fff}.twr select.s4,.twr select.s5{background:#e4f4e4}.twr select.s6{background:#fde3e0}
@media(max-width:560px){.twr{grid-template-columns:1fr 1fr}.twr>div{grid-column:1/-1}}
.twchk{margin:8px 0;padding:8px 10px;border-radius:12px;font-size:13.5px}.twchk.bad{background:#fde3e0}.twchk.warn{background:#fff3d6}.twchk.ok{background:#e9f6e9}
.twg{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px}.twc{border-radius:16px;padding:12px;background:#f2f8f4;border:1.5px solid #bfe0c9}.twc.easy{background:#eef4fb;border-color:#bcd2ea}.twbal{font-size:22px;font-weight:700;margin:4px 0}.twbal small{font-size:12px;font-weight:400;color:#6b7a80}.twbar{height:7px;border-radius:9px;background:#dfe7e3;overflow:hidden}.twbar i{display:block;height:100%;background:#57a773}
.twc form{display:grid;grid-template-columns:90px 1fr;gap:6px;margin-top:10px}.twc form input,.twc form select{padding:6px 8px;border-radius:9px;border:1px solid #cbd8de}.twc form .twacc{grid-column:1/-1;font-size:12px;color:#5d6d73}.twc form button{grid-column:1/-1}.twtx{list-style:none;padding:0;margin:8px 0 0;font-size:13px}.twtx li{display:flex;gap:8px;align-items:center;border-top:1px dashed #cfdad5;padding:5px 0}.twtx span{flex:1}.twtx small{display:block;color:#7a8a90}.twtx button{border:0;background:none;font-size:16px;cursor:pointer;color:#a55}
.twzh{display:block;width:100%;text-align:left;margin:6px 0;padding:12px;border-radius:14px;border:1.5px solid #cbd8de;background:#fff;cursor:pointer}.twzh b{display:block;font-size:20px}.twzh.big{position:fixed;inset:0;z-index:9999;border-radius:0;display:flex;flex-direction:column;justify-content:center;padding:30px}.twzh.big b{font-size:44px;line-height:1.3}.twzh.big small{font-size:20px}
.twbtns{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}body.twflash{animation:twfl .4s 4}@keyframes twfl{50%{box-shadow:inset 0 0 0 14px #f06a5e}}
body.dark .twask,body.dark .twsp,body.dark .twc{background:#1f3a4a;border-color:#3d6377;color:#e2ecef}body.dark .twr input,body.dark .twr select,body.dark .twzh{background:#163040;color:#e2ecef}`; document.head.appendChild(st);

  /* Plan: load button, special cards, checks */
  const rp = window.renderPlan; if (rp) window.renderPlan = function () { try { twUpgrade() } catch (e) { } const o = rp.apply(this, arguments); try { const route = $('route'); if (!route) return o; route.querySelectorAll('.twsp,.twchk,.twbtns').forEach(e => e.remove());
    route.insertAdjacentHTML('afterbegin', `<div class="twbtns">${D.twPlan ? '' : '<button class="pill" onclick="twLoadPlan()">🌸 Load our Taiwan plan</button>'}${localStorage.getItem('ak_plan_backup') ? '<button class="pill" onclick="twUndoPlan()">↶ Restore previous plan</button>' : ''}<button class="pill" onclick="twA11yShow()">🧏 Hearing access</button><button class="pill" onclick="twPackShow()">📦 Offline pack</button></div>${D.twPlan ? twStays() : ''}${twSpecial(curDay)}`);
    const c = twChecks(curDay); route.insertAdjacentHTML('beforeend', c.length ? c.map(x => `<div class="twchk ${x[0]}">${x[0] === 'bad' ? '⛔' : '⚠️'} ${esc(x[1])}</div>`).join('') : (D.routes[curDay] || []).length ? '<div class="twchk ok">✅ Times are in order for this day</div>' : '') } catch (e) { } return o };

  /* Today: assistant; Wallet: Lucky Land */
  const rt = window.renderToday; if (rt) window.renderToday = function () { const o = rt.apply(this, arguments); setTimeout(twAssistant, 0); return o };
  setInterval(() => { if ($('twAsk')?.offsetParent) twAssistant() }, 60e3);
  document.addEventListener('click', e => { if (e.target.closest('nav button')) setTimeout(() => { if ($('v-money')?.offsetParent) twLLRender() }, 150) }, true);
  const wg = window.r5WalGo; if (wg) window.r5WalGo = function () { const o = wg.apply(this, arguments); setTimeout(twLLRender, 0); return o };
  setTimeout(() => { try { twLLRender(); twAssistant() } catch (e) { } }, 1500);

  /* offline: keep the pack fresh while online; clearer indicator */
  const refresh = () => { if (navigator.onLine && trip()) twPackBuild() }; setTimeout(refresh, 4000); addEventListener('beforeunload', refresh); document.addEventListener('visibilitychange', () => { if (document.hidden) refresh() });
  addEventListener('offline', () => { const b = $('mxOff'); if (b) b.innerHTML = '📴 Offline · plan, tickets & your <a href="#" onclick="twPackShow();return false" style="color:#ffe9a8;text-decoration:underline">offline pack</a> still work' });
})();
