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
// stop: [name, lat, lon, note, time, durMin, lock, kind] — planning windows, not tickets (from your final itinerary)
const H_MICASA = { pay: { on: '2026-12-14', amt: 'NT$1,386', where: 'At the front desk on check-in', how: 'Visa, Mastercard, JCB, UnionPay or cash · deposit already taken from your card' }, checkin: '15:00–24:00',  ref: 'Booking.com 6645222024', tel: '+886 4 2229 5353', price: 'NT$1,386 · pay at hotel · breakfast incl.', cancel: 'Free cancel until Dec 12, 23:59',  name: 'Micasa Hotel (Taichung)', lat: 24.1340, lon: 120.6935, addr: 'No. 8, Alley 5, Lane 149, Sec. 4, Fuxing Rd, East District, Taichung 404', in: 'Dec 14, from 15:00', out: 'Dec 15, by 11:00' };
const H_LOOK = { pay: { on: '2026-12-15', amt: 'NT$1,490', where: 'At the front desk on check-in', how: 'Amex, Visa, Mastercard or JCB · bring photo ID and the credit card' }, checkin: '15:00–16:00 (approved)',  ref: 'Booking.com 6458092398', tel: '+886 5 228 5999', price: 'NT$1,490 · pay at hotel · breakfast incl.', cancel: 'Free cancel until Dec 13, 23:59',  name: 'Chiayi Look Hotel', lat: 23.4822, lon: 120.4458, addr: 'No. 155, Linsen West Road, Chiayi City 600 · 林森西路155號 (pedestrian zone)', in: 'Dec 15, from 15:00', out: 'Dec 16, 07:00–11:00' };
const H_WATER = { pay: { on: '2026-12-12', amt: 'NT$4,738 (charged in PHP)', where: 'Automatic — Klook charges your card ending 2147', how: 'Make sure that card has enough limit on Dec 12' }, checkin: 'after 18:00',  ref: 'Klook BNS324646', tel: '+886 2 2892 8288', price: 'NT$4,738 · card charged Dec 12 · breakfast incl.', cancel: 'Free cancel until Dec 14, 16:00',  name: 'Water House (Beitou)', lat: 25.1366, lon: 121.5077, addr: 'No. 248, Guangming Road, Beitou District, Taipei 112', in: 'Dec 17, after 18:00', out: 'Dec 18, by 12:00' };
const H_PAPA = { pay: { on: '2026-12-09', amt: '₱3,792.55', where: 'Charged automatically by Trip.com (Pay Later) to your Mastercard ending 1175', how: 'Nothing to pay at the hotel · make sure the card has enough balance before Dec 9' }, checkin: 'after 15:00',  ref: 'Trip.com 1521777506533978 · hotel ORD0033488871', tel: '+886 2 2331 1419', price: '₱3,792.55 · Pay Later, card charged Dec 9 · breakfast Dec 19 incl.', cancel: 'Free cancel until Dec 10, 23:59',  name: 'Hotel Papa Whale (Kunming)', lat: 25.04678, lon: 121.50581, addr: '46 Kunming St, Wanhua District, Taipei · 萬華區昆明街46號', in: 'Dec 18, after 15:00', out: 'Dec 19, before 11:00' };
const TW_PLAN = {
  start: '2026-12-12', v: 6, days: [
    { title: 'Arrival and Maokong Gondola', stops: [
      ['Taiwan Taoyuan International Airport (arrival)', 25.0777, 121.2328, 'Immigration, bags, Lucky Land verification & EasyCard/iCash redemption at 7-Eleven', '06:00', 180, 1, 'transport'],
      ['PlainStay Hostel (drop bags)', null, null, 'Ask for luggage drop', '09:30', 30, 0, 'hotel'],
      ['Lunch & rest', null, null, '', '11:00', 90, 0, 'food'],
      ['Taipei Zoo & Maokong Gondola', 24.9958, 121.5767, 'Gondola 1 · ~NT$600 for two with the NT$300 day pass · Sat usually 08:30–22:00 · check weather · backup Dec 18', '13:00', 240, 0, 'attraction'],
      ['Ximending dinner & light shopping', 25.0421, 121.5079, '', '18:00', 150, 0, 'shopping'],
      ['PlainStay Hostel (check-in)', null, null, 'Large suitcases stay here Dec 12–16 (once approved)', '20:45', 30, 0, 'hotel']] },
    { title: 'Jiufen and Shifen', stops: [
      ['Breakfast', null, null, '', '07:10', 30, 0, 'food'],
      ['Leave Taipei — TRA to Ruifang', 25.0478, 121.5170, 'Then Pingxi Line to Shifen', '08:00', 75, 1, 'transport'],
      ['Shifen Old Street & waterfall', 25.0425, 121.7745, '', '09:45', 150, 0, 'attraction'],
      ['Lunch — local food', 25.0425, 121.7745, '', '12:15', 60, 0, 'food'],
      ['Jiufen Old Street, tea houses & lantern streets', 25.1097, 121.8445, 'Bus from Shifen/Ruifang to Jiufen', '13:45', 195, 0, 'attraction'],
      ['Return to Taipei', null, null, '17:00–19:00 · pack small bags for Taichung tonight', '17:00', 90, 0, 'transport']] },
    { title: 'Taichung city and Miyahara', overnight: H_MICASA, stops: [
      ['Breakfast & small bags', null, null, 'Large suitcases stay at PlainStay', '07:00', 30, 0, 'food'],
      ['THSR Taipei → Taichung', 25.0478, 121.5170, '08:00–09:00 · book ahead', '08:00', 60, 1, 'transport'],
      ['Micasa — leave carry-ons', H_MICASA.lat, H_MICASA.lon, 'If early luggage storage is allowed', '09:20', 20, 0, 'hotel'],
      ['Miyahara Ice Cream', 24.1376, 120.6842, '', '10:00', 60, 0, 'food'],
      ['Lyuchuan Canal & Second Market', 24.1418, 120.6806, '', '11:15', 105, 0, 'attraction'],
      ['LaLaport — shopping, Gundam & collectibles', 24.1338, 120.6929, 'Lunch here', '13:15', 210, 0, 'shopping'],
      ['Micasa (check-in)', H_MICASA.lat, H_MICASA.lon, 'Check-in from 15:00', '17:00', 30, 0, 'hotel'],
      ['Dinner & rest', H_MICASA.lat, H_MICASA.lon, 'No rush back to Taipei', '18:30', 90, 0, 'food']] },
    { title: 'Sun Moon Lake and Chiayi', ambitious: 1, overnight: H_LOOK, stops: [
      ['Breakfast at Micasa', H_MICASA.lat, H_MICASA.lon, '', '06:30', 30, 0, 'food'],
      ['Micasa (check-out)', H_MICASA.lat, H_MICASA.lon, '', '07:00', 10, 1, 'hotel'],
      ['To Taichung HSR — store carry-ons in lockers', 24.1121, 120.6157, 'Taichung HSR lockers during Sun Moon Lake', '07:15', 45, 0, 'transport'],
      ['Shuttle 6670B Taichung HSR → Sun Moon Lake', 24.1121, 120.6157, 'EasyCard, iPASS & icash accepted · confirm timetable & seats', '08:10', 110, 1, 'transport'],
      ['Sun Moon Lake Ropeway', 23.8486, 120.9364, 'Gondola 2 · NT$760 return for two · weekdays 10:30–16:00', '10:30', 120, 0, 'attraction'],
      ['Lunch & lake sightseeing', 23.8655, 120.9106, '', '12:30', 75, 0, 'food'],
      ['Shuttle 6670B back to Taichung HSR', 23.8655, 120.9106, 'Target 14:00–14:30', '14:00', 110, 1, 'transport'],
      ['Collect carry-ons · THSR Taichung → Chiayi', 24.1121, 120.6157, 'Late afternoon', '16:20', 40, 1, 'transport'],
      ['To central Chiayi (BRT or taxi)', 23.4594, 120.3236, '', '17:05', 40, 0, 'transport'],
      ['Chiayi Look Hotel (check-in)', H_LOOK.lat, H_LOOK.lon, '', '18:00', 30, 0, 'hotel']] },
    { title: 'Alishan and return to Taipei', special: 'wood', stops: [
      ['Early breakfast · Chiayi Look (check-out)', H_LOOK.lat, H_LOOK.lon, '', '06:45', 45, 1, 'hotel'],
      ['Chiayi HSR — store carry-ons in lockers', 23.4594, 120.3236, 'If lockers are free and bags fit', '07:45', 30, 0, 'transport'],
      ['Shuttle 7329 Chiayi HSR → Alishan', 23.4594, 120.3236, 'NT$283 one way per adult · EasyCard/iPASS/icash · book the return first', '08:20', 160, 1, 'transport'],
      ['Alishan forest walks & viewpoints', 23.5100, 120.8018, 'Admission ~NT$300 for two (check category)', '11:00', 120, 0, 'attraction'],
      ['Zhaoping Line — cypress wooden carriage', 23.5149, 120.8049, 'Wednesday special · NT$100 one way · a bonus, never worth missing the bus', '13:15', 90, 0, 'attraction'],
      ['Back at Alishan Station', 23.5100, 120.8018, '', '15:00', 30, 0, 'transport'],
      ['Shuttle 7329 Alishan → Chiayi HSR', 23.5100, 120.8018, 'Late-afternoon return · confirm Dec 16 timetable', '15:40', 160, 1, 'transport'],
      ['Collect carry-ons · THSR Chiayi → Taipei', 23.4594, 120.3236, 'Book after the bus is confirmed · leave a safe buffer', '18:50', 90, 0, 'transport'],
      ['PlainStay Hostel', null, null, 'Collect your two large suitcases', '20:40', 30, 0, 'hotel']] },
    { title: 'Beitou and Water House', overnight: H_WATER, stops: [
      ['PlainStay Hostel (check-out)', null, null, 'Take all luggage to Beitou', '10:00', 20, 1, 'hotel'],
      ['To Beitou with luggage', 25.1369, 121.5031, 'Taxi is easiest with suitcases', '10:30', 50, 0, 'transport'],
      ['Thermal Valley & Hot Spring Museum', 25.1378, 121.5113, 'Store bags with Water House if they allow', '11:45', 105, 0, 'attraction'],
      ['Lunch & relaxed exploration', 25.1316, 121.5007, 'Recovery day — no need to leave Beitou', '13:45', 210, 0, 'food'],
      ['Water House (check-in)', H_WATER.lat, H_WATER.lon, '18:00 check-in, once confirmed', '18:00', 30, 1, 'hotel'],
      ['Hot spring evening', H_WATER.lat, H_WATER.lon, '', '18:30', 150, 0, 'attraction']] },
    { title: 'Ximending and final shopping', overnight: H_PAPA, stops: [
      ['Breakfast · Water House (check-out)', H_WATER.lat, H_WATER.lon, '', '09:00', 60, 1, 'hotel'],
      ['Taxi to Hotel PaPa Whale', H_PAPA.lat, H_PAPA.lon, 'Ask for early luggage storage', '10:15', 45, 0, 'transport'],
      ['Explore Ximending', 25.0421, 121.5079, '', '11:15', 240, 0, 'shopping'],
      ['Maokong backup slot', 24.9958, 121.5767, 'Only if Dec 12 was cancelled', '15:30', 180, 0, 'attraction'],
      ['DON DON DONKI late-night shopping', 25.0437, 121.5058, '', '20:00', 120, 0, 'shopping'],
      ['Hotel PaPa Whale — finish packing', H_PAPA.lat, H_PAPA.lon, 'Breakfast for two included tomorrow', '22:15', 30, 0, 'hotel']] },
    { title: 'Airport and flight home', stops: [
      ['Breakfast at Hotel PaPa Whale', H_PAPA.lat, H_PAPA.lon, 'Included in your booking', '08:30', 60, 0, 'food'],
      ['Hotel PaPa Whale (check-out)', H_PAPA.lat, H_PAPA.lon, 'Before 11:00 · leave bags at reception', '10:30', 15, 1, 'hotel'],
      ['Lunch & final short walk', 25.0421, 121.5079, '12:00–14:00', '12:00', 120, 0, 'food'],
      ['Pick up bags at Hotel PaPa Whale', H_PAPA.lat, H_PAPA.lon, '', '14:10', 15, 0, 'hotel'],
      ['Private van pickup', H_PAPA.lat, H_PAPA.lon, '14:30–15:00 · needs booking for all six bags · ~NT$1,500–1,900', '14:30', 30, 1, 'transport'],
      ['Taiwan Taoyuan International Airport (departure)', 25.0777, 121.2328, 'Arrive ~17:30 · EVA Air BR261 to Manila ~20:30', '17:30', 0, 1, 'transport']] }]
};
const H_PLAIN = { pay: { on: '2026-12-12', amt: 'NT$9,495 as booked (less if you change the dates)', where: 'At the front desk on check-in', how: 'Visa, Mastercard, JCB or UnionPay' }, checkin: 'from 15:00',  name: 'PlainStay Hostel', ref: 'Booking.com 5322400507', tel: '+886 968 672 961', addr: '2F, No. 4, Lane 21, Zhengzhou Rd, Datong District, Taipei 103 · 鄭州路21巷4號2樓', price: 'NT$9,495 for 7 nights · pay at hotel', cancel: 'Free cancel ended Dec 4 — now 1st night (NT$1,710)', in: 'Dec 12, from 15:00', out: 'Booked to Dec 19, 10:00' };
const TW_STAYS = [[H_PLAIN, 'Need Dec 12–14 & Dec 16', '⚠️ Still booked Dec 12–19 — overlaps your other hotels. Change dates to the nights you need.'], [H_MICASA, 'Dec 14', 'Confirmed · deposit taken Dec 1'], [H_LOOK, 'Dec 15', 'Confirmed · arrival 15:00–16:00 approved'],
  [H_WATER, 'Dec 17', 'Confirmed on Klook (the Booking.com one was cancelled)'], [H_PAPA, 'Dec 18', 'Confirmed · Pay Later, card charged Dec 9']];
const TW_LUGGAGE = [['Dec 12–16', 'Both 23 kg suitcases stay at PlainStay (only once PlainStay approves)'], ['Dec 14–15', 'Carry-ons at Micasa'], ['Dec 15', 'Carry-ons in Taichung HSR lockers during Sun Moon Lake'], ['Dec 15–16', 'Chiayi Look'],
  ['Dec 16', 'Carry-ons in Chiayi HSR lockers during Alishan'], ['Dec 16 evening', 'Collect everything and go back to Taipei'], ['Dec 17–19', 'Water House, then PaPa Whale']];
const TW_CHECK = { Hotels: ['Save PlainStay Dec 12–17 date-change confirmation', 'Written PlainStay approval to leave two 23 kg suitcases', 'Confirm Water House Dec 17 and 18:00 check-in', 'Save Micasa confirmation & breakfast', 'Save Chiayi Look confirmation & breakfast', 'Save PaPa Whale confirmation · payment reminder Dec 9'],
  Transport: ['Book THSR Taipei–Taichung, Dec 14', 'Book THSR Taichung–Chiayi, Dec 15', 'Book THSR Chiayi–Taipei, Dec 16 (after the bus is confirmed)', 'Confirm 6670B timetable & seats, Dec 15', 'Confirm 7329 outbound & return, Dec 16', 'Arrange Taichung & Chiayi luggage storage', 'Reserve Dec 19 airport van for six bags'],
  Attractions: ['Check Maokong Gondola weather & status', 'Confirm Sun Moon Lake Ropeway hours & weather', 'Check the Dec 16 cypress carriage notice', 'Check Alishan park entry requirements', 'Save Jiufen & Shifen transport offline'],
  'Lucky Land': ['Save both winner emails & QR codes', 'Each traveller verifies within 24 h of arrival', 'Redeem each prize separately at 7-Eleven with the right passport', 'Ask for iCash 2.0 (NT$5,000) and EasyCard (NT$3,000)', 'Check both balances before leaving 7-Eleven', 'Keep cards & passports secure'],
  'Luggage & access': ['Confirm PlainStay large-suitcase storage', 'Confirm Micasa holds carry-ons before check-in', 'Confirm Chiayi Look holds carry-ons, or use Chiayi HSR lockers', 'Save the Chinese hearing-access message offline', 'Passports, medicines, electronics & valuables in personal bags'] };
/* your own estimates (TWD, for two) — editable in the budget card later */
const TW_EST = { 0: [['Maokong Gondola day passes', 600]], 2: [['THSR Taipei → Taichung', 1400]], 3: [['Shuttle 6670B return', 584], ['Sun Moon Lake Ropeway', 760], ['THSR Taichung → Chiayi', 760]], 4: [['Shuttle 7329 return', 1132], ['Zhaoping train return', 400], ['Alishan admission', 300], ['THSR Chiayi → Taipei', 2160]], 7: [['Airport private van', 1700]] };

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
  D.manualStops = 1; D.twPlan = 1; D.twV = TW_PLAN.v; try { localStorage.setItem('ak_autotime', '0') } catch (e) { } /* keep the times from your itinerary */ try { save() } catch (e) { } }
function twUndoPlan() { try { const k = JSON.parse(localStorage.getItem('ak_plan_backup') || 'null'); if (!k) return toast('No backup'); D.routes = k.routes; D.stopx = k.stopx; save(); renderPlan(); toast('Restored your previous plan') } catch (e) { } }
window.twLoadPlan = twLoadPlan; window.twUndoPlan = twUndoPlan;

function twUpgrade() { if (!D.twPlan || (D.twV || 1) >= TW_PLAN.v) return; try { localStorage.setItem('ak_plan_backup', JSON.stringify({ at: Date.now(), routes: D.routes, stopx: D.stopx })) } catch (e) { }
  const ok = confirm('Akari found that the times in your plan were shifted by automatic estimates. Put back the times from your final itinerary? A backup is kept.'); if (!ok) { D.twV = TW_PLAN.v; try { save() } catch (e) { } return } twApply(); toast('Revised plan loaded 🌸') }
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
    <p>Shuttle <b>7329</b> both ways, straight between Chiayi HSR and Alishan. <b>Not</b> the long Chiayi–Alishan main-line train.</p>
    <p class="muted">The cypress wooden carriage normally runs on Wednesdays on the Zhaoping Line (NT$100 one way). Dec 16 is <b>not confirmed</b> — check ${twL('afr')}. It's a bonus: never risk the return bus for it.</p>
    <h4>Book first</h4>${twRow('b7329r', 'Shuttle 7329 return · Alishan → Chiayi HSR', 'sets your HSR time')}${twRow('b7329', 'Shuttle 7329 · Chiayi HSR → Alishan', 'NT$283 one way per adult')}${twRow('hsr16', 'THSR Chiayi → Taipei', 'book after the bus · safe buffer')}
    <h4>Special carriage</h4>${twRow('wood', 'Cypress carriage · Dec 16', 'confirm it runs')}
    <h4>Regular services</h4>${twRow('zp_out', 'Zhaoping Line departures')}${twRow('zp_back', 'Return train')}${twRow('shenmu', 'Shenmu Line (backup short ride)', 'alternative forest railway')}
    <h4>Bags</h4>${twRow('lock16', 'Chiayi HSR lockers', 'if free and bags fit')}
    <p class="muted">Mountain road & weather: ${twL('cwa')} · ${twL('shuttle')} · ${twL('hsr')}</p></div>`;
  if (day.ambitious) return `<div class="twsp amb"><div class="twh">⚡ Big day — Sun Moon Lake, then Chiayi</div>
    <p>Times are planning windows from your itinerary, not tickets.</p>
    ${twRow('lock15', 'Taichung HSR lockers', 'carry-ons during Sun Moon Lake')}${twRow('b6670', 'Shuttle 6670B → Sun Moon Lake', 'confirm timetable & seats')}${twRow('rw', 'Sun Moon Lake Ropeway · Dec 15', 'weekdays 10:30–16:00 · check wind')}${twRow('b6670r', 'Shuttle 6670B back', 'target 14:00–14:30')}${twRow('h15', 'THSR Taichung → Chiayi', 'book ahead')}
    <p class="tip">🎯 Prioritise the ropeway and lake views. Dec 15 is a Tuesday, so not the usual first-Wednesday ropeway maintenance day.</p>
    <p class="tip">🛟 If the shuttle back runs late, take a later HSR to Chiayi — the hotel is tonight's only fixed point.</p>
    <p class="muted">${twL('shuttle')} · ${twL('ropeway')} · ${twL('hsr')}</p></div>`;
  if (d === 0 || d === 6) return `<div class="twsp"><div class="twh">🚡 Maokong Gondola ${d === 6 ? '— backup slot' : '— Gondola 1'}</div><p class="muted">${d === 0 ? 'NT$300 day pass each (~NT$600 for two) if you ride more than once. EasyCard is accepted (one card per person) — buy Nae\'s ticket unless iCash is confirmed. If wind, lightning or heavy rain stop it, use Dec 18.' : 'Use only if Dec 12 was cancelled.'} Status: ${twL('gondola')}</p></div>`;
  return '' }
function twStays() { const warn = TW_STAYS.filter(x => /⚠️/.test(x[2])).length; return `<details class="twsp" ${warn ? 'open' : ''}><summary class="twh">🛏 Where you sleep${warn ? ` · <span style="color:#c0573e">${warn} to fix</span>` : ''}</summary>${TW_STAYS.map(([h, n, st]) => `<div class="twstay"><b>${esc(h.name)}</b> · ${esc(n)}<br><small>${esc(h.addr || '')}</small><br><small>🎫 ${esc(h.ref)} · 📞 <a href="tel:${(h.tel || '').replace(/\s/g, '')}">${esc(h.tel || '')}</a></small><br><small>💳 ${esc(h.price || '')} · ${esc(h.cancel || '')}</small><br><small>🕒 In ${esc(h.in || '')} · out ${esc(h.out || '')}</small><div class="${/⚠️/.test(st) ? 'twchk bad' : 'twchk ok'}" style="margin:4px 0 0">${esc(st)}</div></div>`).join('')}<p class="muted">From your Booking.com, Klook and Trip.com emails (Dec 5). Bookings change — check the app of each site.</p></details>` }
function twPayDays(on) { if (!on) return null; return Math.round((new Date(on + 'T00:00:00') - new Date(new Date().toDateString())) / 864e5) }
function twPayments() { const L = TW_STAYS.map(([h]) => h).filter(h => h.pay).sort((a, b) => (a.pay.on || '9') < (b.pay.on || '9') ? -1 : 1);
  return `<details class="twsp" ${L.some(h => { const n = twPayDays(h.pay.on); return n != null && n >= 0 && n <= 3 }) ? 'open' : ''}><summary class="twh">💳 Hotel payments & check-in times</summary>${L.map(h => { const n = twPayDays(h.pay.on), due = n == null ? '✅ Paid' : n < 0 ? 'Done' : n === 0 ? '⏰ Today' : `in ${n} day${n > 1 ? 's' : ''}`;
    return `<div class="twstay"><b>${esc(h.name)}</b> <span class="twpill ${n != null && n >= 0 && n <= 3 ? 'hot' : ''}">${h.pay.on ? new Date(h.pay.on + 'T00:00').toLocaleDateString('en', { month: 'short', day: 'numeric' }) + ' · ' : ''}${due}</span><br><small>💳 ${esc(h.pay.amt)} · ${esc(h.pay.where)}</small><br><small>${esc(h.pay.how)}</small><br><small>🕒 Check-in ${esc(h.checkin || h.in || '')}</small></div>` }).join('')}</details>` }
function twChecklist() { const T = twTrack(), all = Object.values(TW_CHECK).flat(), done = all.filter((_, i) => T['ck' + i]).length; let i = 0;
  return `<details class="twsp"><summary class="twh">✅ Trip readiness · ${done}/${all.length}</summary>${Object.entries(TW_CHECK).map(([g, L]) => `<h4>${g}</h4>${L.map(x => { const k = 'ck' + (i++); return `<label class="twck"><input type="checkbox" ${T[k] ? 'checked' : ''} onchange="twTrackSet('${k}',this.checked?1:0);renderPlan()"> ${esc(x)}</label>` }).join('')}`).join('')}</details>` }
function twLuggage() { return `<details class="twsp"><summary class="twh">🧳 Luggage plan · 6 bags</summary><p class="muted">Two 23 kg suitcases, two 7 kg carry-ons, two personal bags.</p>${TW_LUGGAGE.map(x => `<div class="twr" style="grid-template-columns:110px 1fr"><b>${x[0]}</b><span>${esc(x[1])}</span></div>`).join('')}<p class="tip">Don't take the 23 kg suitcases to Taichung or Chiayi.</p></details>` }
/* ---------- 4) Akari's travel assistant (rule-based, uses only your plan + real forecast) ---------- */
function twNowDay() { const t = trip(); if (!t?.start) return null; const now = new Date(), s = new Date(t.start + 'T00:00:00'); return Math.floor((now - s) / 864e5) }
async function twAssistant() { const vt = $('v-today'); if (!vt || !trip()) return; let el = $('twAsk'); if (!el) { const first = [...vt.children].find(c => !c.classList.contains('scene') && c.offsetHeight); (first || vt).insertAdjacentHTML(first ? 'beforebegin' : 'afterbegin', '<div class="card twask" id="twAsk"></div>'); el = $('twAsk') }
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
  /* payments and check-ins */
  if (D.twPlan) { TW_STAYS.forEach(([h]) => { const n = twPayDays(h.pay?.on); if (n != null && n >= 0 && n <= 3) lines.push(`💳 <b>${esc(h.name)}</b>: ${esc(h.pay.amt)} ${n === 0 ? '<b>today</b>' : 'in ' + n + ' day' + (n > 1 ? 's' : '')} — ${esc(h.pay.where)}.`) });
    if (di != null && di >= 0 && di <= L) { const ds = r5add(t.start, di); TW_STAYS.forEach(([h]) => { if ((h.in || '').startsWith(new Date(ds + 'T00:00').toLocaleDateString('en', { month: 'short', day: 'numeric' }))) lines.push(`🏨 Check in tonight at <b>${esc(h.name)}</b> · ${esc(h.checkin || '')}${h.pay?.on === ds ? ` · pay ${esc(h.pay.amt)} at the desk` : ''}.`) }) } }
  el.innerHTML = `<div class="twah"><img src="/art/master/akari_hd/poses/akari_map_stand.png" alt=""><div><b>Akari's travel assistant</b><small>From your plan and the live forecast · tips, not live bookings</small></div></div>
    <ul>${lines.map(l => `<li>${l}</li>`).join('')}</ul>${act ? `<p class="twact">👉 <b>Suggested:</b> ${esc(act)}</p>` : ''}`;
  if (act && /now/i.test(act) && twA11y().flash) document.body.classList.add('twflash'), setTimeout(() => document.body.classList.remove('twflash'), 1600) }

/* ---------- 5) Lucky Land wallets (separate store; never counted as income) ---------- */
const TW_ACC = { '7-Eleven': { icash: 'yes', easy: 'yes' }, 'MRT / Airport MRT / bus': { icash: 'yes', easy: 'yes' }, 'Shuttle 6670B / 7329': { icash: 'yes', easy: 'yes' }, 'Maokong Gondola': { icash: 'check', easy: 'yes' }, 'Taichung Metro': { icash: 'yes', easy: 'yes' }, 'TRA (eligible)': { icash: 'check', easy: 'check' },
  'Supermarket / shop': { icash: 'check', easy: 'check' }, 'Restaurant': { icash: 'check', easy: 'check' }, 'Gundam / electronics store': { icash: 'check', easy: 'check' }, 'THSR': { icash: 'no', easy: 'no' }, 'Hotel': { icash: 'no', easy: 'no' }, 'Other': { icash: 'check', easy: 'check' } };
const TW_LIM = { easy: { tx: 1500, day: 3000 }, icash: {} };
function twLL() { let W; try { W = JSON.parse(localStorage.getItem('ak_luckyland') || 'null') } catch (e) { } return W || { note: 'Each winner uses their own card; prizes can\'t be combined, refunded to cash, or used for hotels or reserved HSR', cards: [
  { id: 'nae', who: 'Nae', type: 'iCash 2.0', k: 'icash', start: 5000, tx: [] }, { id: 'hub', who: 'Husband', type: 'EasyCard', k: 'easy', start: 3000, tx: [] }] } }
function twLLSave(W) { try { localStorage.setItem('ak_luckyland', JSON.stringify(W)) } catch (e) { } }
function twLLBal(c) { return c.start - c.tx.reduce((a, x) => a + x.amt, 0) }
function twLLAdd(id) { const W = twLL(), c = W.cards.find(x => x.id === id), f = $('twf_' + id); const amt = Math.round(+f.querySelector('[name=a]').value), m = f.querySelector('[name=m]').value, note = f.querySelector('[name=n]').value.trim().slice(0, 80);
  if (!(amt > 0) || amt > 100000) return toast('Enter an amount in NT$'); if (amt > twLLBal(c)) return toast(`Only NT$${twLLBal(c)} left on ${c.type}`);
  const lim = TW_LIM[c.k] || {}, today = Math.max(0, Math.min(DAYS.length - 1, twNowDay() ?? 0)), spentToday = c.tx.filter(x => x.day === today).reduce((a, x) => a + x.amt, 0);
  if (lim.tx && amt > lim.tx) return toast(`${c.type} prize: max NT$${lim.tx} per payment`); if (lim.day && spentToday + amt > lim.day) return toast(`${c.type} prize: max NT$${lim.day} a day (NT$${lim.day - spentToday} left today)`);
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
  <details><summary><b>How to claim</b></summary><ol><li>Keep each winner's email & QR code handy.</li><li>Each traveller verifies within 24 h of arrival using the return-flight details.</li><li>At 7-Eleven, each winner brings their own passport & QR code.</li><li>Ask for iCash 2.0 (Nae, NT$5,000) and EasyCard (NT$3,000) if both are offered.</li><li>Check both balances before leaving.</li></ol><p class="muted">EasyCard prize: max NT$1,500 per payment, NT$3,000 a day. iCash prize: no per-payment cap under the rules. Max stored balance NT$10,000 each.</p></details><p class="muted">Acceptance is general guidance, not a promise — not every shop, THSR or hotel takes stored-value cards. Ask at the counter.</p>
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
  const P = { at: Date.now(), trip: t.name, start: t.start, end: t.end, stay: { name: b.name, addr: b.addrEn || b.addr, zh: b.addr }, night: D.twNight || {}, nights: TW_STAYS.map(([h, n]) => [h.name + ' · ' + n, (h.addr || '') + (h.ref ? ' · ' + h.ref : '') + (h.tel ? ' · ' + h.tel : ''), h.in || '', h.out || '']), days, ids, track: twTrack(),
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
.twstay{padding:8px 0;border-top:1px dashed #cfdad5;font-size:14px}.twpill{display:inline-block;font-size:12px;padding:1px 8px;border-radius:9px;background:#e9f1f4;margin-left:4px}.twpill.hot{background:#fde3e0;color:#a0402c;font-weight:700}.twck{display:block;margin:4px 0;font-size:14px}.twsp summary{cursor:pointer}.twbtns{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}body.twflash{animation:twfl .4s 4}@keyframes twfl{50%{box-shadow:inset 0 0 0 14px #f06a5e}}
body.dark .twask,body.dark .twsp,body.dark .twc{background:#1f3a4a;border-color:#3d6377;color:#e2ecef}body.dark .twr input,body.dark .twr select,body.dark .twzh{background:#163040;color:#e2ecef}`; document.head.appendChild(st);

  /* Plan: load button, special cards, checks */
  const rp = window.renderPlan; if (rp) window.renderPlan = function () { try { twUpgrade() } catch (e) { } const o = rp.apply(this, arguments); try { const route = $('route'); if (!route) return o; route.querySelectorAll('.twsp,.twchk,.twbtns').forEach(e => e.remove());
    route.insertAdjacentHTML('afterbegin', `<div class="twbtns">${D.twPlan ? '' : '<button class="pill" onclick="twLoadPlan()">🌸 Load our Taiwan plan</button>'}${localStorage.getItem('ak_plan_backup') ? '<button class="pill" onclick="twUndoPlan()">↶ Restore previous plan</button>' : ''}<button class="pill" onclick="twA11yShow()">🧏 Hearing access</button><button class="pill" onclick="twPackShow()">📦 Offline pack</button></div>${D.twPlan ? twStays() + twPayments() + twLuggage() + twChecklist() : ''}${twSpecial(curDay)}`);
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

/* your own plan is never replaced by the background auto-planner — only when you tap Suggest yourself */
(function () { let user = 0; document.addEventListener('click', e => { const b = e.target.closest('button'); if (b && /suggest|re-?plan|build my plan/i.test(b.textContent)) { user = Date.now() } }, true);
  window.twAllowAuto = () => Date.now() - user < 4000 && confirm('Replace your loaded Taiwan plan with an auto-suggested one? (A backup is kept.)') && (localStorage.setItem('ak_plan_backup', JSON.stringify({ at: Date.now(), routes: D.routes, stopx: D.stopx })), D.twPlan = 0, true);
  const guard = f => function () { if (D.twPlan && Date.now() - user > 4000) return Promise.resolve(); if (D.twPlan && !confirm('Replace your loaded Taiwan plan with an auto-suggested one? (A backup is kept.)')) return Promise.resolve(); if (D.twPlan) { try { localStorage.setItem('ak_plan_backup', JSON.stringify({ at: Date.now(), routes: D.routes, stopx: D.stopx })) } catch (e) { } D.twPlan = 0 } return f.apply(this, arguments) };
  if (window.autoPlan) window.autoPlan = guard(window.autoPlan);
  const ap = window.autoPlanCore; if (ap) window.autoPlanCore = function () { if (D.twPlan && Date.now() - user > 4000) return Promise.resolve(); if (D.twPlan && !confirm('Replace your loaded Taiwan plan with an auto-suggested one? (A backup is kept.)')) return Promise.resolve(); if (D.twPlan) { try { localStorage.setItem('ak_plan_backup', JSON.stringify({ at: Date.now(), routes: D.routes, stopx: D.stopx })) } catch (e) { } D.twPlan = 0 } return ap.apply(this, arguments) } })();
/* the side-by-side "compare with a suggested plan" view must never change the real plan */
(function () { const cs = window.cmpSuggestAll; if (!cs) return; window.cmpSuggestAll = async function () { const real = D, snap = JSON.stringify({ routes: D.routes, stopx: D.stopx, notes: D.notes, twPlan: D.twPlan, manualStops: D.manualStops });
  try { return await cs.apply(this, arguments) } finally { const s = JSON.parse(snap); if (D === real && JSON.stringify(D.routes) !== JSON.stringify(s.routes)) { Object.assign(D, s); try { save() } catch (e) { } } } } })();
