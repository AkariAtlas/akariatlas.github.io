/* rev5guide — walk me through today, start screen, tidy Plan (Trip setup), Taiwan pack only on its trip,
   plain labels + first-time tips, draggable pins, leave/payment notifications. */

/* ---------- Taiwan pack belongs to one trip ---------- */
function twIsMine() { const t = trip(); if (!t) return false; if (D.twPlan) return true; return t.start === '2026-12-12' && /^(tw|taiwan)$/i.test(t.country || '') }
window.twIsMine = twIsMine;

/* ---------- 1) Walk me through today ---------- */
function gdDayIdx() { const t = trip(); if (!t?.start) return null; return Math.floor((new Date() - new Date(t.start + 'T00:00:00')) / 864e5) }
function gdDoneKey() { return 'ak_gd_' + new Date().toISOString().slice(0, 10) }
function gdDone() { try { return JSON.parse(localStorage.getItem(gdDoneKey()) || '{}') } catch (e) { return {} } }
function gdSetDone(k, v) { const d = gdDone(); d[k] = v ? 1 : 0; try { localStorage.setItem(gdDoneKey(), JSON.stringify(d)) } catch (e) { } }
async function gdSteps() { const t = trip(); if (!t) return []; const L = DAYS.length - 1; let di = gdDayIdx(); const pre = di < 0; if (pre || di > L) di = pre ? 0 : L;
  const r = D.routes[di] || [], X = i => (D.stopx || {})[di + ':' + i] || {}, steps = [], mine = twIsMine();
  const stay = (D.twNight || {})[di - 1] || t.base || {};
  /* weather */
  let w = null; try { w = (await r5WxFetch(stay.lat, stay.lon, r5add(t.start, di), r5add(t.start, di))).days[0] } catch (e) { }
  const outdoor = r.filter(x => /gondola|ropeway|alishan|waterfall|jiufen|shifen|lake|park|trail|valley/i.test(x[0]));
  steps.push({ k: 'wx', icon: '🌤', title: pre ? `First day: ${DAYS[0]}` : 'Morning check', body: w ? `${w.kind === 'forecast' ? 'Forecast' : 'Last year on this date'}: ${R5WMO(w.c)} ${Math.round(w.lo)}–${Math.round(w.hi)}°C · 💧${w.p}% rain.${outdoor.length && w.p >= 50 ? ` Rain may stop ${outdoor.map(x => x[0]).slice(0, 2).join(' / ')} — check before you go.` : ''}` : 'Forecast not available right now.' });
  /* bring */
  const bring = ['Passports', 'Phone + power bank'];
  if (mine) bring.push('Your own Lucky Land card (iCash for Nae, EasyCard for your husband)');
  if ((D.twNight || {})[di] || /check-?out/i.test(r.map(x => x[0]).join(' '))) bring.push('Overnight bag — you change hotels today');
  if (w && w.p >= 40) bring.push('Umbrella');
  steps.push({ k: 'bring', icon: '🎒', title: 'Bring', body: bring.join(' · ') });
  /* leave */
  const first = r.findIndex((x, i) => !/breakfast|check-?out|^lunch|\(arrival\)|drop bags/i.test(x[0]) && X(i).time && dist(x[1], x[2], stay.lat, stay.lon) > .15);
  if (first >= 0) { const e = X(first); let m = 0; try { const lg = await legInfo([stay.name, stay.lat, stay.lon], r[first]); m = lg.mode === 'walk' ? lg.walk : lg.transit || lg.drive || 0 } catch (x) { }
    const lv = Math.max(0, itMin(e.time) - m - 10); steps.push({ k: 'leave', icon: '🚪', title: `Leave by ${fmtT(lv)}`, body: `For ${r[first][0]} at ${e.time}${m ? ` · ~${m} min (estimate) + 10 min buffer` : ''}.`, go: [r[first][1], r[first][2]], at: lv }) }
  /* fixed times */
  const fixed = r.map((x, i) => ({ x, e: X(i) })).filter(o => o.e.lock && o.e.time && !/check-?out/i.test(o.x[0]));
  if (fixed.length) steps.push({ k: 'fixed', icon: '🔒', title: 'Fixed times today', body: fixed.map(o => `${o.e.time} ${o.x[0]}`).join(' · ') });
  /* money + bookings (Taiwan pack data, only on that trip) */
  if (mine && typeof TW_STAYS !== 'undefined') { const ds = r5add(t.start, di);
    TW_STAYS.forEach(([h]) => { if (h.pay?.on === ds) steps.push({ k: 'pay_' + h.name, icon: '💳', title: `Pay ${h.name}`, body: `${h.pay.amt} · ${h.pay.where} · ${h.pay.how}`, tel: h.tel }) });
    const tr = (typeof twTrack === 'function' ? twTrack() : {}), open = [];
    if (TW_PLAN.days[di]?.special === 'wood') ['b7329r', 'b7329', 'hsr16', 'wood'].forEach(k => { if (!/Reserved|Paid/.test(tr[k]?.s || '')) open.push(k) });
    if (TW_PLAN.days[di]?.ambitious) ['b6670', 'b6670r', 'h15', 'rw'].forEach(k => { if (!/Reserved|Paid/.test(tr[k]?.s || '')) open.push(k) });
    if (open.length) steps.push({ k: 'book', icon: '🎫', title: 'Still to confirm', body: `${open.length} booking${open.length > 1 ? 's' : ''} on today's card not marked Reserved/Paid — check them in Plan before you leave.`, plan: 1 });
    TW_STAYS.forEach(([h]) => { if ((h.in || '').startsWith(new Date(ds + 'T00:00').toLocaleDateString('en', { month: 'short', day: 'numeric' }))) steps.push({ k: 'tonight', icon: '🏨', title: `Tonight: ${h.name}`, body: `Check-in ${h.checkin || ''} · ${h.addr || ''}`, tel: h.tel, zh: (h.addr || '').split('·').pop().trim(), go: [h.lat, h.lon] }) }) }
  if (!steps.some(x => x.k === 'tonight')) { if ((D.twNight || {})[di]) { const n = D.twNight[di]; steps.push({ k: 'tonight', icon: '🏨', title: `Tonight: ${n.name}`, body: n.addr || '', go: [n.lat, n.lon] }) }
  else if (stay.name) steps.push({ k: 'tonight', icon: '🏨', title: `Tonight: ${stay.name}`, body: stay.addrEn || stay.addr || '', zh: stay.addr, go: [stay.lat, stay.lon] }); }
  return steps }
let GDW = { i: 0, s: [] };
async function gdOpen() { GDW = { i: 0, s: await gdSteps() }; if (!GDW.s.length) return toast('Plan a day first'); gdRender() }
function gdRender() { const s = GDW.s[GDW.i], n = GDW.s.length, d = gdDone(); const sh = $('sheet'); if (!sh) return;
  sh.innerHTML = `<div class="sheetIn gd" role="dialog" aria-modal="true" aria-label="Today, step by step"><div class="gdTop"><span>${GDW.i + 1} / ${n}</span><button class="pill" onclick="closeSheet()" aria-label="Close">✕</button></div>
   <div class="gdDots">${GDW.s.map((x, i) => `<i class="${i === GDW.i ? 'on' : d[x.k] ? 'ok' : ''}"></i>`).join('')}</div>
   <div class="gdIcon">${s.icon}</div><h2>${esc(s.title)}</h2><p>${esc(s.body)}</p>${s.zh ? `<p class="gdZh" lang="zh-Hant">${esc(s.zh)}</p>` : ''}
   <div class="gdAct">${s.go ? `<button class="pill" onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${s.go[0]},${s.go[1]}','_blank')">🧭 Go</button>` : ''}${s.tel ? `<a class="pill" href="tel:${String(s.tel).replace(/\s/g, '')}">📞 Call</a>` : ''}${s.plan ? `<button class="pill" onclick="closeSheet();goTab('plan')">Open Plan</button>` : ''}<button class="pill" onclick="gdSay()">🔊 Read</button></div>
   <label class="gdDone"><input type="checkbox" ${d[s.k] ? 'checked' : ''} onchange="gdSetDone('${s.k}',this.checked);gdRender()"> Done</label>
   <div class="gdNav"><button class="pill" ${GDW.i ? '' : 'disabled'} onclick="GDW.i--;gdRender()">← Back</button><button class="act" onclick="${GDW.i < n - 1 ? 'GDW.i++;gdRender()' : "closeSheet();toast('All set for today 🌸')"}">${GDW.i < n - 1 ? 'Next →' : 'Finish'}</button></div></div>`;
  sh.classList.add('on') }
function gdSay() { const s = GDW.s[GDW.i]; try { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(s.title + '. ' + s.body)) } catch (e) { } }
Object.assign(window, { gdOpen, gdRender, gdSay, gdSetDone, GDW });

/* ---------- 2) Start screen for a brand-new user ---------- */
function gdStart() { if ($('akOn') || $('akTour') || $('akSplash')?.offsetParent) return setTimeout(gdStart, 1500); if (trip() || $('gdStart') || localStorage.getItem('ak_gd_start') === 'skip') return;
  document.body.insertAdjacentHTML('beforeend', `<div id="gdStart" role="dialog" aria-modal="true" aria-label="Start your trip"><div class="gdS">
   <img src="/art/master/akari_hd/poses/akari_map_stand.png" alt="" width="110"><h2>Let's start your trip</h2><p class="muted">Pick one — you can do the others later.</p>
   <button class="gdC" style="border:2px solid #28546B" onclick="gdPick('device')"><b>📲 My trip is on another device</b><small>Enter the 4-digit code from Share → My other device on your phone or PC</small></button>
   <button class="gdC" onclick="gdPick('gmail')"><b>📧 Connect Gmail</b><small>Akari finds your flights & hotels from booking emails</small></button>
   <button class="gdC" onclick="gdPick('paste')"><b>📋 Paste a booking</b><small>Copy a confirmation email or text and paste it</small></button>
   <button class="gdC" onclick="gdPick('wizard')"><b>✏️ Plan from scratch</b><small>Type where and when — Akari suggests the rest</small></button>
   <div class="row" style="gap:8px;justify-content:center;margin-top:6px"><button class="pill" onclick="gdPick('tour')">👀 Show me around</button><button class="pill" onclick="gdPick('skip')">Just look around</button></div></div></div>`) }
function gdPick(k) { $('gdStart')?.remove(); if (k === 'skip') { localStorage.setItem('ak_gd_start', 'skip'); return }
  if (k === 'tour') { localStorage.setItem('ak_gd_start', 'skip'); try { setTimeout(typeof r5TourStart === 'function' ? r5TourStart : startTour, 300) } catch (e) { } return }
  if (k === 'device') { const c = prompt('On your other device open Share → 📲 My other device. Type the 4-digit code shown there:'); if (c && c.trim()) joinFromText(c.trim()); else setTimeout(gdStart, 300); return }
  if (k === 'wizard') openWizard(); else if (k === 'paste') openPasteImport(); else { goTab('docs'); setTimeout(() => { const g = $('r5gm'); g?.scrollIntoView({ block: 'center' }); g?.querySelector('button')?.focus() }, 400) } }
window.gdPick = gdPick;

/* ---------- 3) Plain labels + one-time tips ---------- */
const GD_TIPS = { auto: 'Times update by themselves when you move or add a stop.', reorder: 'Puts today\'s stops in the shortest order. You can undo.', lock: 'A 🔒 time stays put — like a train or a check-in. Tap a stop\'s ✏️ to lock or unlock.' };
function gdTip(k) { const key = 'ak_tip_' + k; if (localStorage.getItem(key)) return; localStorage.setItem(key, '1'); toast('💡 ' + GD_TIPS[k]) }
window.gdTip = gdTip;
function gdLabels() { const R = $('v-plan') || document; R.querySelectorAll('label,button,span,small').forEach(e => { if (e.children.length > 2) return;
    for (const n of e.childNodes) if (n.nodeType === 3) { const v = n.nodeValue;
      if (/Auto-adjust times/.test(v)) { n.nodeValue = v.replace('Auto-adjust times', 'Update times automatically'); e.title = GD_TIPS.auto; e.addEventListener('click', () => gdTip('auto'), { once: true }) }
      else if (/Re-arrange this day/.test(v)) { n.nodeValue = v.replace('Re-arrange this day', 'Shortest route order'); e.title = GD_TIPS.reorder; e.addEventListener('click', () => gdTip('reorder'), { once: true }) }
      else if (/= a time you set/.test(v)) { n.nodeValue = v.replace('= a time you set', '= fixed time (won\'t move)'); e.title = GD_TIPS.lock } } }) }

/* ---------- 4) Tidy Plan: one "Trip setup" card, one section open at a time ---------- */
function gdTidy() { const route = $('route'); if (!route) return; const parts = [...route.querySelectorAll(':scope > details.twsp')]; if (!parts.length) return; route.querySelector('#gdSetup')?.remove();
  const T = typeof twTrack === 'function' ? twTrack() : {}, ck = Object.keys(T).filter(k => /^ck\d+$/.test(k) && T[k]).length, tot = typeof TW_CHECK !== 'undefined' ? Object.values(TW_CHECK).flat().length : 0;
  const fix = typeof TW_STAYS !== 'undefined' ? TW_STAYS.filter(x => /⚠️/.test(x[2])).length : 0;
  const box = document.createElement('details'); box.id = 'gdSetup'; box.className = 'twsp gdSetup'; if (fix) box.open = true;
  box.innerHTML = `<summary class="twh">🧭 Bookings & checklist <span class="twpill ${fix ? 'hot' : ''}">${fix ? fix + ' to fix · ' : ''}${ck}/${tot} done</span></summary><div class="gdBar"><i style="width:${tot ? Math.round(ck / tot * 100) : 0}%"></i></div>`;
  parts[0].before(box); parts.forEach(p => { p.setAttribute('name', 'gdset'); if (!(fix && /Where you sleep/.test(p.textContent))) p.open = false; box.appendChild(p) }) }

/* ---------- 5) Drag a pin to correct it ---------- */
function gdDrag() { if (typeof routeLayer === 'undefined' || !routeLayer || !routeLayer.eachLayer || !window.L) return; let i = 0; const d = curDay;
  routeLayer.eachLayer(l => { if (!(l instanceof L.Marker)) return; const idx = i++; if (l.dragging && !l._gd) { l._gd = 1; l.dragging.enable();
    l.on('dragend', () => { const p = l.getLatLng(), s = (D.routes[d] || [])[idx]; if (!s) return; if (!confirm(`Move "${s[0]}" to this spot?`)) { l.setLatLng([s[1], s[2]]); return } s[1] = +p.lat.toFixed(6); s[2] = +p.lng.toFixed(6); D.stopx = D.stopx || {}; D.stopx[d + ':' + idx] = { ...(D.stopx[d + ':' + idx] || {}), pinFixed: 1 }; save(); toast('📍 Pin moved — travel times will update'); renderPlan() }) } }) }

/* ---------- 6) Notifications: leave-time and payments ---------- */
function gdNotifOn() { return localStorage.getItem('ak_notif') === '1' && 'Notification' in window && Notification.permission === 'granted' }
async function gdNotifAsk() { if (!('Notification' in window)) return toast(/iPhone|iPad/.test(navigator.userAgent) ? 'On iPhone: Share → Add to Home Screen, open Akari from there, then turn this on' : 'This browser can\'t show notifications');
  const p = await Notification.requestPermission(); if (p === 'granted') { localStorage.setItem('ak_notif', '1'); toast('🔔 Reminders on'); gdNotifPlan() } else toast('Notifications blocked — allow them in your browser settings') }
window.gdNotifAsk = gdNotifAsk;
const GDW_T = []; async function gdNotify(title, body, tag) { const key = 'ak_nt_' + tag; if (localStorage.getItem(key)) return; localStorage.setItem(key, '1');
  try { const reg = await navigator.serviceWorker?.getRegistration(); if (reg) reg.showNotification(title, { body, tag, icon: '/icon-192.png', badge: '/icon-192.png' }); else new Notification(title, { body, tag }) } catch (e) { } }
async function gdNotifPlan() { GDW_T.forEach(clearTimeout); GDW_T.length = 0; if (!gdNotifOn()) return; const s = await gdSteps(), di = gdDayIdx(), now = new Date(), nm = now.getHours() * 60 + now.getMinutes(), today = now.toISOString().slice(0, 10);
  if (di != null && di >= 0 && di < DAYS.length) s.forEach(x => { if (x.at == null) return; const ms = ((x.at - 15) - nm) * 60e3; if (ms > -10 * 60e3 && ms < 18 * 3600e3) GDW_T.push(setTimeout(() => gdNotify('🚪 Time to get ready', `${x.title} — ${x.body}`, today + x.k), Math.max(0, ms))) });
  if (twIsMine() && typeof TW_STAYS !== 'undefined') TW_STAYS.forEach(([h]) => { const n = twPayDays(h.pay?.on); if (n != null && n >= 0 && n <= 1) gdNotify(`💳 ${h.name}: ${n ? 'payment tomorrow' : 'payment today'}`, `${h.pay.amt} · ${h.pay.where}`, 'pay' + h.name + h.pay.on) }) }

/* ---------- wiring ---------- */
(function () {
  const st = document.createElement('style'); st.textContent = `
.gd{max-width:520px;margin:auto;text-align:center}.gdTop{display:flex;justify-content:space-between;align-items:center;color:#6b7a80}.gdDots{display:flex;gap:5px;justify-content:center;margin:6px 0 8px}.gdDots i{width:9px;height:9px;border-radius:9px;background:#d6e0e4}.gdDots i.on{background:#28546B;width:22px}.gdDots i.ok{background:#57a773}
.gdIcon{font-size:46px}.gd h2{margin:4px 0;font:700 22px 'Kaisei Decol',serif;color:#28546B}.gd p{font-size:16px;line-height:1.5}.gdZh{font-size:22px!important;background:#fff8ef;border-radius:12px;padding:8px}.gdAct{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:8px 0}.gdDone{display:block;margin:8px 0;font-size:15px}.gdNav{display:flex;justify-content:space-between;margin-top:10px}
#gdStart{position:fixed;inset:0;z-index:9000;background:rgba(20,40,50,.55);display:flex;align-items:center;justify-content:center;padding:16px}.gdS{background:#fffdf8;border-radius:22px;padding:20px;max-width:420px;width:100%;text-align:center;box-shadow:0 10px 40px #0004}.gdS h2{font:700 24px 'Kaisei Decol',serif;color:#28546B;margin:4px 0}
.gdC{display:block;width:100%;text-align:left;margin:8px 0;padding:14px;border-radius:16px;border:1.5px solid #cbd8de;background:#fff;cursor:pointer}.gdC b{display:block;font-size:17px}.gdC small{color:#6b7a80}.gdC:hover,.gdC:focus{border-color:#28546B}
.gdSetup>.twsp{margin:8px 0 0}.gdBar{height:6px;border-radius:9px;background:#dfe7e3;overflow:hidden;margin:6px 0}.gdBar i{display:block;height:100%;background:#57a773}
.twask .gdGo{margin-top:8px;width:100%}
body.dark .gdS,body.dark .gdC{background:#1f3a4a;color:#e2ecef}`; document.head.appendChild(st);

  /* Taiwan pack only on its own trip */
  const rp = window.renderPlan; if (rp) window.renderPlan = function () { const o = rp.apply(this, arguments); try { if (!twIsMine()) { $('route')?.querySelectorAll('.twsp,.twbtns button[onclick*="twLoadPlan"]').forEach(e => e.remove()) } gdLabels(); gdTidy(); gdDrag() } catch (e) { } return o };
  const ll = window.twLLRender; if (ll) window.twLLRender = function () { if (!twIsMine()) { $('twLL')?.remove(); $('twLLchip')?.remove(); return } return ll.apply(this, arguments) };
  const ta = window.twAssistant; if (ta) window.twAssistant = async function () { const o = await ta.apply(this, arguments); const el = $('twAsk'); if (el && !el.querySelector('.gdGo')) el.insertAdjacentHTML('beforeend', `<button class="act gdGo" onclick="gdOpen()">▶ Walk me through today</button>${'Notification' in window && Notification.permission !== 'granted' || !localStorage.getItem('ak_notif') ? '<button class="pill gdGo" onclick="gdNotifAsk()">🔔 Remind me when to leave & pay</button>' : ''}`); return o };
  setTimeout(gdStart, 2500); setTimeout(gdNotifPlan, 4000); setInterval(gdNotifPlan, 30 * 60e3);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) gdNotifPlan() });
})();

/* ---------- 7) Calm Today: Akari + next stop + quick tiles up top; the rest one tap away ---------- */
function gdCalm() { const home = $('r5Home'), more = $('r5MoreIn') || $('r5More'); if (!home || !more) return;
  /* spending, checklist and trip weather go into "More for today" */
  const mv = []; let grab = 0; [...home.children].forEach(c => { if (c.classList.contains('r5sec')) grab = /spending|getting ready/i.test(c.textContent) ? 1 : 0; if (c.id === 'r5wxH') grab = 1; if (/r5meter|r5spend|r5ck|r5wx\b/.test(c.className) || c.id === 'r5wx' || c.id === 'r5wxCard') grab = grab || 1; if (grab) mv.push(c) });
  if (mv.length) { let box = $('gdLater'); if (!box) { more.insertAdjacentHTML('afterbegin', '<div id="gdLater"></div>'); box = $('gdLater') } box.innerHTML = ''; mv.forEach(c => box.appendChild(c)) }
  document.querySelector('#v-today > .tabHint')?.remove();
  /* Akari's card: three lines, the rest behind "More tips" */
  const ul = $('twAsk')?.querySelector('ul'); if (ul && !ul.dataset.calm) { const li = [...ul.children]; if (li.length > 3) { ul.dataset.calm = 1; const d = document.createElement('details'); d.className = 'gdMore'; d.innerHTML = `<summary>More tips (${li.length - 3})</summary>`; const u2 = document.createElement('ul'); li.slice(3).forEach(x => u2.appendChild(x)); d.appendChild(u2); ul.after(d) } } }
(function () { const st = document.createElement('style'); st.textContent = '.gdMore{margin-top:4px}.gdMore summary{cursor:pointer;color:#3C6E86;font-weight:700;font-size:14px}.gdMore ul{margin:4px 0 0;padding-left:20px}'; document.head.appendChild(st);
  const rt = window.renderToday; if (rt) window.renderToday = function () { const o = rt.apply(this, arguments); setTimeout(gdCalm, 50); setTimeout(gdCalm, 1500); return o };
  const ta = window.twAssistant; if (ta) window.twAssistant = async function () { const o = await ta.apply(this, arguments); gdCalm(); const l = $('gdLater'), a = $('twAsk'); if (l && a && a.parentNode !== l) l.prepend(a); return o } })();

/* ---------- 8) Today "Now" card: one big next action, a slim strip, four big tiles ---------- */
async function gdNow() { const vt = $('v-today'), t = trip(); if (!vt || !t) return; let el = $('gdNowBox');
  if (!el) { vt.insertAdjacentHTML('afterbegin', '<div id="gdNowBox"></div>'); el = $('gdNowBox') } if (vt.firstElementChild !== el) vt.prepend(el);
  const s = await gdSteps().catch(() => []), di = gdDayIdx(), L = DAYS.length - 1, now = new Date(), nm = now.getHours() * 60 + now.getMinutes(), dn = gdDone();
  const get = k => s.find(x => x.k === k || x.k.startsWith(k));
  let lab = '', big = '', sub = '', note = '', go = null, tel = null;
  if (di == null || di < 0) { const d = di == null ? '' : -di; lab = 'COMING UP'; big = d ? `${d} day${d > 1 ? 's' : ''} until ${esc(t.name || 'your trip')}` : esc(t.name || 'Your trip'); sub = `First day ${esc(DAYS[0] || '')}`;
    const b = get('book'); note = twIsMine() && typeof twTrack === 'function' ? 'Check the bookings still to confirm in Plan → Bookings & checklist' : 'Save the offline pack before you fly' }
  else if (di > L) { lab = 'WELCOME HOME'; big = 'Trip complete 🌸'; sub = 'Your diary and photos are still here' }
  else { const r = D.routes[di] || [], X = i => (D.stopx || {})[di + ':' + i] || {}, lv = get('leave');
    const nxi = r.findIndex((x, i) => itMin(X(i).time) > nm), nx = nxi >= 0 ? r[nxi] : null;
    if (lv && lv.at > nm) { const m = lv.at - nm; lab = `NEXT · IN ${m >= 60 ? Math.floor(m / 60) + ' H ' : ''}${m % 60} MIN`; big = esc(lv.title); sub = esc(lv.body); go = lv.go }
    else if (nx) { const m = itMin(X(nxi).time) - nm; lab = `NEXT · ${X(nxi).time} · IN ${m >= 60 ? Math.floor(m / 60) + ' H ' : ''}${m % 60} MIN`; big = esc(nx[0]); sub = esc(X(nxi).note || ''); go = [nx[1], nx[2]]; if (D.tpass?.until && typeof mxTpOk === 'function' && mxTpOk(di) && mxTpIn(+nx[1], +nx[2]) && !/HSR|gondola/i.test(nx[0])) sub = (sub ? sub + ' · ' : '') + '🎫 MRT/bus/TRA free with your TPASS';
      const after = r[nxi + 1]; if (after) note = `then ${esc(after[0])}${X(nxi + 1).time ? ' ' + X(nxi + 1).time : ''}` }
    else { const tn = get('tonight'); lab = 'REST OF TODAY'; big = tn ? esc(tn.title) : 'All done for today'; sub = tn ? esc(tn.body) : ''; go = tn?.go }
    tel = get('tonight')?.tel || get('pay')?.tel }
  const doneN = s.filter(x => dn[x.k]).length;
  const wx = get('wx'), tn = get('tonight'), pay = s.filter(x => x.k.startsWith('pay_'));
  const wxm = (wx?.body || '').match(/(-?\d+)–(-?\d+)°C · 💧(\d+)%/);
  el.innerHTML = `<div class="gdNow"><img src="/art/master/akari_hd/poses/akari_map_stand.png" alt=""><div class="lab">${lab}</div><h2>${big}</h2>${sub ? `<p>${sub}</p>` : ''}${note ? `<p class="muted">${note}</p>` : ''}
    <div class="gdBtns">${go ? `<button class="act" onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${go[0]},${go[1]}','_blank')">🧭 Go</button>` : `<button class="act" onclick="goTab('plan')">📅 Open plan</button>`}${tel ? `<a class="pill" href="tel:${String(tel).replace(/\s/g, '')}">📞 Hotel</a>` : `<button class="pill" onclick="twPackShow?.()">📦 Offline pack</button>`}</div>
    <button class="gdWalk" onclick="gdOpen()">▶ Walk me through today${s.length ? ` · ${doneN} of ${s.length} done` : ''}</button></div>
   <div class="gdStrip"><div>🌤 ${esc(typeof mxCity === 'function' ? (mxCity(((D.twNight || {})[di - 1] || t.base || {}).lat, ((D.twNight || {})[di - 1] || t.base || {}).lon) || 'Weather') : 'Weather')}<b>${wxm ? `${wxm[2]}° · ${wxm[3]}%` : '—'}</b></div><div>🏨 ${di == null || di < 0 ? 'First night' : 'Tonight'}<b>${tn ? esc(tn.title.replace(/^Tonight:\s*/, '')) : '—'}</b></div>${(() => { const td = r5iso(new Date()), H = typeof H_PLAIN !== 'undefined' && twIsMine() ? [H_PLAIN, H_MICASA, H_LOOK, H_WATER, H_PAPA].filter(h => h.pay?.on && h.pay.on >= td).sort((a, b) => a.pay.on < b.pay.on ? -1 : 1) : [], n = H[0]; if (!n) return `<div>💳 To pay<b>${pay.length ? esc(pay[0].body.split('·')[0].trim()) : 'Nothing'}</b></div>`; const amt = String(n.pay.amt).match(/(NT\$[\d,]+|₱[\d,.]+)/)?.[1] || n.pay.amt; return `<div onclick="mxNights?.()" style="cursor:pointer">💳 ${n.pay.on === td ? 'Pay today' : 'Next: ' + new Date(n.pay.on + 'T00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}<b>${esc(amt)} · ${esc(n.name.replace(/ Hotel| Hostel|Hotel /g, ''))}</b></div>` })()}</div>
   <div class="gdTiles"><button onclick="r5Docs(true)"><span>🎫</span>Tickets<small>passes & bookings</small></button><button onclick="goTab('plan')"><span>🗺️</span>Map<small>today's route</small></button><button onclick="goTab('money')"><span>💰</span>Budget<small>spending & wallets</small></button><button onclick="${typeof twA11yShow === 'function' ? 'twA11yShow()' : "r5Open('taxiAddr')"}"><span>🧏</span>Help<small>Chinese cards · SOS</small></button></div>`;
  /* everything else lives in More for today */
  const later = $('gdLater') || (() => { $('r5MoreIn')?.insertAdjacentHTML('afterbegin', '<div id="gdLater"></div>'); return $('gdLater') })(); if (!later) return;
  ['twAsk'].forEach(id => { const n = $(id); if (n && n.parentNode !== later) later.prepend(n) });
  const home = $('r5Home'); if (home) [...home.querySelectorAll(':scope > .r5gs, :scope > .r5day, :scope > .r5next, :scope > .r5ess')].forEach(n => later.appendChild(n));
  document.body.classList.toggle('gdT', !!$('v-today')?.classList.contains('on')) }
window.gdNow = gdNow;
(function () { const st = document.createElement('style'); st.textContent = `
#gdNowBox{padding:0 2px}.gdNow{position:relative;background:#fffdf8;border-radius:24px;padding:16px 16px 14px;box-shadow:0 2px 0 #E6DCCB,0 10px 26px #28546b1a;overflow:hidden;margin:10px 0}
.gdNow img{position:absolute;right:-4px;top:6px;width:88px;pointer-events:none}.gdNow .lab{font-size:12px;letter-spacing:.12em;color:#c0573e;font-weight:700;padding-right:80px}
.gdNow h2{margin:4px 90px 2px 0;font:700 26px/1.15 'Kaisei Decol',serif;color:#28546B}.gdNow p{margin:2px 0;font-size:15px;padding-right:70px}
.gdBtns{display:flex;gap:8px;margin-top:12px}.gdBtns>*{flex:1;text-align:center;padding:12px!important;border-radius:16px!important;font-size:15px!important}
.gdWalk{display:block;width:100%;margin-top:8px;padding:11px;border:0;border-radius:16px;background:#fdeee8;color:#8a3b2a;font:700 15px Quicksand,sans-serif;cursor:pointer}
.gdStrip{display:flex;justify-content:space-between;gap:8px;margin:0 0 12px;font-size:13px;background:#fffdf8;border-radius:16px;padding:10px 12px;box-shadow:0 2px 0 #E6DCCB}.gdStrip>div{min-width:0}.gdStrip b{display:block;font-size:15px;color:#28546B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gdTiles{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}.gdTiles button{background:#fffdf8;border:0;border-radius:20px;padding:14px;text-align:left;font:700 16px Quicksand,sans-serif;color:#28546B;box-shadow:0 2px 0 #E6DCCB;cursor:pointer}.gdTiles span{font-size:28px;display:block}.gdTiles small{display:block;font-weight:500;color:#6b7a80;font-size:12px}
body.dark .gdNow,body.dark .gdStrip,body.dark .gdTiles button{background:#1f3a4a;color:#e2ecef}body.dark .gdNow h2,body.dark .gdStrip b,body.dark .gdTiles button{color:#cfe4ec}`; document.head.appendChild(st);
  const rt = window.renderToday; if (rt) window.renderToday = function () { const o = rt.apply(this, arguments); setTimeout(gdNow, 60); return o };
  setInterval(() => { if ($('v-today')?.offsetParent) gdNow() }, 60e3); setInterval(() => { const v = $('v-today'); if (v?.offsetParent && v.firstElementChild?.id !== 'gdNowBox') gdNow() }, 1200);
  document.addEventListener('click', e => { if (e.target.closest('nav button, .rail button')) setTimeout(() => document.body.classList.toggle('gdT', !!$('v-today')?.classList.contains('on')), 100) }, true) })();
