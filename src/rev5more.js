/* Rev 5 extras: Taiwan basics, one itinerary button, nights calendar, per-city weather, hot springs, wishlist, ₱50k budget, map layers */
function mxCity(lat, lon) { if (lat == null) return ''; if (lat > 24.85) return lon < 121.4 ? 'Taoyuan' : 'Taipei'; if (lat > 24.0) return lon > 120.8 ? 'Sun Moon Lake' : 'Taichung'; if (lat > 23.85) return 'Sun Moon Lake'; return lon > 120.7 ? 'Alishan' : 'Chiayi' }
window.mxCity = mxCity;

/* 1) Taiwan basics — general, stable tips (not live data) */
function mxBasics() { const lim = typeof TW_LIM !== 'undefined' ? TW_LIM.easy : null;
  const C = [['💳', 'EasyCard & iCash', `Tap in and out on MRT, buses and the gondola. Top up with cash at 7-Eleven, FamilyMart or MRT machines.${lim ? ` Store purchases are capped at about NT$${(lim.tx || 1500).toLocaleString()} per payment and NT$${(lim.day || 3000).toLocaleString()} per day.` : ''} Keep each card with its owner.`],
    ['🏪', 'Convenience stores', 'Open 24 hours. Use them for ATMs, SIM top-ups, snacks, hot water, card top-ups and paying bills. The ibon kiosk at 7-Eleven prints tickets.'],
    ['💵', 'Tipping', 'Tipping isn\'t expected. Sit-down restaurants and hotels often add a 10% service charge to the bill. Taxi drivers don\'t expect a tip; rounding up is fine.'],
    ['🚇', 'Getting around', 'The Taipei MRT runs from about 6:00 to midnight. No eating or drinking past the yellow line, which also covers gum and water. Stand on the right of escalators.'],
    ['🔌', 'Plugs & power', 'Taiwan uses Type A/B plugs at 110 V. Most Philippine plugs fit. Phone and laptop chargers marked 100–240 V are fine. Check hair dryers and straighteners before using them.'],
    ['🚰', 'Water', 'Don\'t drink tap water. Use bottled water or the hot-and-cold dispensers in hotels and stations.'],
    ['🧾', 'Tax refund', 'Stores with the TRS sign can refund VAT when you spend at least NT$2,000 in one store on one day. Bring your passport and ask at the counter.'],
    ['🆘', 'Emergency numbers', '<b>110</b> Police · <b>119</b> Fire & ambulance · <b>0800-011-765</b> 24-hour tourist hotline (English). For texting only, the 119 SMS service works for deaf and hard-of-hearing callers.']];
  twSheet(`<h2>📘 Taiwan basics</h2><p class="muted">General tips that work offline. Rules and prices can change, so check anything important on the spot.</p>${C.map(c => `<div class="mxCard"><span>${c[0]}</span><div><b>${c[1]}</b><p>${c[2]}</p></div></div>`).join('')}
   <div class="row" style="gap:8px;margin-top:10px"><a class="act" href="tel:110">📞 110</a><a class="act" href="tel:119">📞 119</a><a class="pill" href="tel:0800011765">📞 Tourist hotline</a></div>`) }
window.mxBasics = mxBasics;

/* 2) One itinerary button */
function mxItin() { twSheet(`<h2>📄 Itinerary</h2><p class="muted">Same itinerary, two ways to see it.</p>
  <button class="act" style="width:100%;margin:6px 0;padding:14px" onclick="closeSheet();mxItinView()">🌸 View on screen</button>
  <button class="pill" style="width:100%;margin:6px 0;padding:14px" onclick="closeSheet();mxItinView(1)">📥 Download PDF</button>
  <button class="pill" style="width:100%;margin:6px 0;padding:14px" onclick="closeSheet();mxItinView(0,1)">🛂 Immigration copy</button><p class="muted" style="font-size:13px">${twIsMine() ? 'Immigration copy: PlainStay Hostel (Booking.com 5322400507) as your accommodation for Dec 12–19, with your day plans as day trips. The other hotel names are left out. It\'s a real booking, but bring the other confirmations in case an officer asks.' : 'Immigration copy: your main stay only, with every day of your plan — a short printout to show at the airport.'}</p>`) }
window.mxItin = mxItin;
function mxItinMerge() { const r = $('route'); if (!r) return; const pdf = r.querySelector('[onclick="openPdf()"]'), it = $('r5itin');
  if (pdf) pdf.style.display = 'none'; if (it) it.style.display = 'none';
  if (pdf && !$('mxIt')) pdf.insertAdjacentHTML('beforebegin', '<button class="act" id="mxIt" onclick="mxItin()">📄 Itinerary</button>') }

/* 3 + 4) Nights & payments calendar with weather for each city */
async function mxNights() { const t = trip(); const HB = h => h === H_PLAIN && h.lat == null ? { ...h, lat: t?.base?.lat, lon: t?.base?.lon } : h; if (!t || typeof TW_PLAN === 'undefined' || !twIsMine()) return toast('Nights calendar is set up for your Taiwan trip');
  const N = TW_PLAN.days.length - 1, rows = [];
  for (let i = 0; i < N; i++) { const d = r5add(t.start, i), h = HB(TW_PLAN.days[i].overnight || H_PLAIN), pays = [H_PLAIN, H_MICASA, H_LOOK, H_WATER, H_PAPA].filter(x => x.pay?.on === d);
    const overlap = h.name !== H_PLAIN.name && d >= '2026-12-12' && d < '2026-12-19';
    rows.push(`<div class="mxNight" data-d="${d}" data-lat="${h.lat}" data-lon="${h.lon}"><div class="mxD"><b>${new Date(d + 'T00:00').toLocaleDateString('en-US', { weekday: 'short' })}</b><span>${+d.slice(8)}</span></div>
      <div class="mxB"><b>🛏️ ${esc(h.name)}</b><small>${esc(mxCity(h.lat, h.lon))}${h.checkin ? ' · check-in ' + esc(h.checkin) : ''}</small>
      ${pays.map(p => `<em class="pay">💳 Pay ${esc(p.pay.amt)} · ${esc(p.pay.where)}</em>`).join('')}${overlap ? '<em class="warn">⚠️ PlainStay is also booked tonight</em>' : ''}</div><div class="mxW">…</div></div>`) }
  const last = r5add(t.start, N);
  rows.push(`<div class="mxNight"><div class="mxD"><b>${new Date(last + 'T00:00').toLocaleDateString('en-US', { weekday: 'short' })}</b><span>${+last.slice(8)}</span></div><div class="mxB"><b>✈️ Fly home</b><small>Check out of PaPa Whale before 11:00</small></div><div class="mxW"></div></div>`);
  twSheet(`<h2>📅 Nights & payments</h2><p class="muted">Where you sleep each night, what to pay, and that city's forecast (Open-Meteo; shows "—" until the date is within 16 days).</p><div id="mxNights">${rows.join('')}</div>`);
  document.querySelectorAll('#mxNights .mxNight[data-d]').forEach(async el => { const w = el.querySelector('.mxW'); try { const r = await r5WxFetch(+el.dataset.lat, +el.dataset.lon, el.dataset.d, el.dataset.d), x = r.days[0];
    w.innerHTML = x && r.kind === 'forecast' ? `${R5WMO(x.c)}<b>${Math.round(x.hi)}°</b><small>💧${x.p}%</small>` : '—' } catch (e) { w.textContent = '—' } }) }
window.mxNights = mxNights;

/* 5a) Hot springs — general guide, no live prices */
const MX_HS = [['Beitou', 25.1366, 121.5065, 'Closest to the city. Take the MRT to Xinbeitou (change at Beitou). Has a cheap public bath (swimwear needed), Thermal Valley and the free library. Your Water House stay on Dec 17 is here.', 'Easy · ~40 min from Main Station'],
  ['Yangmingshan', 25.1556, 121.5482, 'Sulfur springs up in the mountains with views. Take a bus from Jiantan or Beitou MRT. Can be cool and misty in December.', 'Medium · ~1 h by bus'],
  ['Wulai', 24.8637, 121.5513, 'Riverside springs in an Atayal village with an old street, a mini train and a waterfall. Take the MRT to Xindian, then bus 849.', 'Medium · ~1–1.5 h'],
  ['Jiaoxi (Yilan)', 24.8277, 121.7735, 'A flat spa town with a free foot-bath park and many hotel baths. Take a direct bus from Taipei City Hall.', 'Longer · ~1 h by bus']];
function mxSprings() { twSheet(`<h2>♨️ Hot springs near Taipei</h2><p class="muted">A general guide. Check opening hours and prices before you go.</p>${MX_HS.map(h => `<div class="mxCard"><span>♨️</span><div><b>${h[0]}</b> <small class="muted">${h[4]}</small><p>${h[3]}</p>
   <div class="row" style="gap:6px"><a class="pill" target="_blank" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h[0] + ' hot spring Taiwan')}">🧭 Map</a><button class="pill" onclick="mxWishAdd('${h[0]} hot spring');toast('Added to wishlist')">⭐ Wishlist</button></div></div></div>`).join('')}`) }
window.mxSprings = mxSprings;

/* 5b) Wishlist */
function mxWishAdd(n) { n = String(n || '').trim(); if (!n) return; D.twWish = D.twWish || []; if (!D.twWish.some(x => x.n.toLowerCase() === n.toLowerCase())) D.twWish.push({ n, ok: 0 }); save() }
window.mxWishAdd = mxWishAdd;
function mxWish() { const W = D.twWish || [];
  twSheet(`<h2>⭐ Wishlist</h2><p class="muted">Places you'd like to fit in. Tick them off when you've been.</p>
   <div class="row" style="gap:6px"><input id="mxWi" placeholder="e.g. Raohe Night Market" style="flex:1" onkeydown="if(event.key==='Enter')document.getElementById('mxWb').click()"><button class="act" id="mxWb" onclick="mxWishAdd($('mxWi').value);mxWish()">Add</button></div>
   <div style="margin-top:8px">${W.length ? W.map((w, i) => `<div class="row mxWr"><label style="flex:1"><input type="checkbox" ${w.ok ? 'checked' : ''} onchange="D.twWish[${i}].ok=this.checked?1:0;save()"> ${w.ok ? '<s>' + esc(w.n) + '</s>' : esc(w.n)}</label>
     <a class="pill" target="_blank" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(w.n + ' Taiwan')}">🧭</a><button class="pill" aria-label="Remove" onclick="D.twWish.splice(${i},1);save();mxWish()">✕</button></div>`).join('') : '<p class="muted">Nothing yet.</p>'}</div>`) }
window.mxWish = mxWish;

/* 5c) Trip budget (₱150k): paid so far + every hotel's total + planned rides */
const MX_G = 150000, MX_PAID = [['EVA Air round trip for two (Trip.com 1521774950532403)', 36032], ['Philippine travel tax for two (paid with the flights)', 3240]];
function mxBudget() { const r = typeof R === 'function' ? R() : 0, G = MX_G;
  const spent = (D.exps || []).reduce((s, e) => s + e.a * r, 0), paid = MX_PAID.reduce((s, x) => s + x[1], 0);
  const est = typeof TW_EST !== 'undefined' ? Object.values(TW_EST).flat().reduce((s, x) => s + x[1], 0) : 0;
  const hot = (typeof H_PLAIN !== 'undefined' ? [H_PLAIN, H_MICASA, H_LOOK, H_WATER, H_PAPA] : []).map(h => { const a = String(h.pay?.amt || ''), nt = a.match(/NT\$([\d,]+)/), ph = a.match(/₱([\d,.]+)/);
    const php = nt ? +nt[1].replace(/,/g, '') * r : ph ? +ph[1].replace(/,/g, '') : 0; return { n: h.name, a: nt ? 'NT$' + nt[1] : a, php, on: h.pay?.on, where: h.pay?.where || '' } });
  const hotP = hot.reduce((s, x) => s + x.php, 0), estP = est * r, left = G - hotP - spent, after = left - estP, pc = v => Math.max(0, Math.min(100, v / G * 100));
  const fd = d => d ? new Date(d + 'T00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
  twSheet(`<h2>💰 ₱150,000 trip budget</h2><p class="muted">${r ? `Hotel amounts in NT$ are converted at today's rate, NT$1 = ₱${r.toFixed(3)}, so the peso figures move a little with the rate.` : 'Exchange rate not loaded yet, so the NT$ amounts are not converted.'}</p>
   <div class="mxBar"><i style="width:${pc(hotP)}%;background:#F2C14E"></i><i style="width:${pc(spent)}%;background:#E98B73"></i><i style="width:${pc(estP)}%;background:#8FB9A8"></i></div>
   <div class="mxCard"><span>✅</span><div><b>Already paid before the trip · ${peso(paid)}</b><p>Not counted against the ₱150,000.<br>${MX_PAID.map(x => `${esc(x[0])}: ${peso(x[1])}`).join('<br>')}</p></div></div>
   <div class="mxCard"><span>🏨</span><div><b>Hotels still to pay · ${peso(hotP)}</b><p>${hot.map(h => `<b>${esc(h.n)}</b>: ${esc(h.a)}${h.php && /NT/.test(h.a) ? ` ≈ ${peso(h.php)}` : ''}${h.on ? ` · ${fd(h.on)}` : ''}<br><small class="muted">${esc(h.where)}</small>`).join('<br>')}</p></div></div>
   ${spent ? `<div class="mxCard"><span>🧾</span><div><b>Spent on the trip · ${peso(spent)}</b><p>From your Wallet entries.</p></div></div>` : ''}
   <div class="mxCard"><span>${left >= 0 ? '🌸' : '⚠️'}</span><div><b>${left >= 0 ? 'Remaining after hotels' : 'Over budget by'} · ${peso(Math.abs(left))}</b><p>This is what's left for transport, tickets, food and shopping.</p></div></div>
   <div class="mxCard"><span>🚄</span><div><b>Planned tickets & rides · ${peso(estP)} (estimate)</b><p>NT$${est.toLocaleString()} for two from your plan (trains, buses, the gondola and the ropeway). After these: <b>${peso(after)}</b>, about ${peso(after / Math.max(1, DAYS.length))} a day for food and shopping.</p></div></div>
   ${D.total !== G ? `<button class="act" style="width:100%;margin-top:8px" onclick="D.total=${G};save();toast('Trip budget set to ₱150,000');closeSheet()">Use ₱150,000 as my trip budget in Wallet</button>` : '<p class="muted">✓ ₱150,000 is your trip budget in Wallet.</p>'}`) }
window.mxBudget = mxBudget;

/* 5d) Map layers: street / satellite (Esri) and a hotels layer; auto-switch when OSM tiles are blocked */
function mxLayers() { if (typeof map === 'undefined' || !map || !window.L || map._mx) return; map._mx = 1; let osm = null; map.eachLayer(l => { if (l._url && /openstreetmap/.test(l._url)) osm = l });
  const E = s => L.tileLayer(`https://server.arcgisonline.com/ArcGIS/rest/services/${s}/MapServer/tile/{z}/{y}/{x}`, { maxZoom: 19, attribution: '© Esri' });
  const street = E('World_Street_Map'), sat = E('World_Imagery'), hotels = L.layerGroup();
  if (typeof TW_STAYS !== 'undefined' && twIsMine()) TW_STAYS.forEach(s => L.marker([s[0].lat, s[0].lon], { title: s[0].name }).bindPopup(`🏨 <b>${esc(s[0].name)}</b><br>${esc(s[1])}`).addTo(hotels));
  const base = { 'Street': osm || street, 'Street (Esri)': street, 'Satellite': sat }; if (!osm) street.addTo(map);
  L.control.layers(base, { '🏨 Hotels': hotels }, { position: 'topright' }).addTo(map);
  if (osm) { let bad = 0; osm.on('tileerror', () => { if (++bad === 4 && map.hasLayer(osm)) { map.removeLayer(osm); street.addTo(map); toast('Map switched to Esri tiles') } }) } }

/* Entry chips on Today + Help tile */
function mxChips() { const tl = document.querySelector('#gdNowBox .gdTiles'); if (!tl || $('mxChips')) return;
  tl.insertAdjacentHTML('afterend', `<button id="mxToolsB" class="pill" style="width:100%;margin:0 0 12px;padding:12px" onclick="mxTools()">🧰 Trip tools · basics, nights, budget, payments, TPASS…</button><div id="mxChips" style="display:none"><button onclick="mxBasics()">📘 Taiwan basics</button><button onclick="mxNights()">📅 Nights & payments</button><button onclick="mxBudget()">💰 ₱150k budget</button><button onclick="mxSprings()">♨️ Hot springs</button><button onclick="mxWish()">⭐ Wishlist</button><button onclick="mxItin()">📄 Itinerary</button><button onclick="mxTpass()">🎫 TPASS</button><button onclick="mxPayPop(1)">💳 Payments</button></div>`) }

(function () { const st = document.createElement('style'); st.textContent = `
#sheet{z-index:120!important}#sheet .sheetIn>.row:first-child,#sheet .sheetIn>div:first-child:has(> button){position:sticky;top:-16px;z-index:3;background:var(--inbg,#fffdf8);margin:-16px -16px 8px;padding:14px 16px 8px;border-radius:22px 22px 0 0}#sheet .sheetIn{max-height:calc(100dvh - env(safe-area-inset-top) - 64px)!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch;padding-bottom:calc(24px + env(safe-area-inset-bottom))!important}#mxChips{display:flex;gap:8px;overflow-x:auto;padding:0 2px 12px;scrollbar-width:none}#mxChips button{flex:none;border:0;border-radius:999px;background:#fffdf8;box-shadow:0 2px 0 #E6DCCB;padding:9px 14px;font:700 14px Quicksand,sans-serif;color:#28546B;cursor:pointer}
.mxCard{display:flex;gap:12px;padding:12px;margin:8px 0;background:#fffdf8;border-radius:16px;box-shadow:0 2px 0 #E6DCCB}.mxCard>span{font-size:26px}.mxCard p{margin:4px 0 6px;font-size:14px;line-height:1.45}
.mxNight{display:flex;gap:10px;align-items:center;padding:10px;margin:6px 0;background:#fffdf8;border-radius:16px;box-shadow:0 2px 0 #E6DCCB}.mxD{width:44px;text-align:center;color:#c0573e}.mxD b{display:block;font-size:12px}.mxD span{font:700 22px 'Kaisei Decol',serif}
.mxB{flex:1;min-width:0}.mxB small{display:block;color:#6b7a80}.mxB em{display:block;font-style:normal;font-size:13px;margin-top:3px;padding:3px 8px;border-radius:8px}.mxB em.pay{background:#fdf3d8}.mxB em.warn{background:#fde5df;color:#8a3b2a}.mxW{text-align:center;min-width:48px;font-size:20px}.mxW b{display:block;font-size:15px;color:#28546B}.mxW small{font-size:11px}
.mxBar{display:flex;height:14px;border-radius:8px;background:#eee6d8;overflow:hidden;margin:10px 0}.mxWr{gap:6px;align-items:center;padding:6px 0;border-bottom:1px dashed var(--line)}
body.dark .mxCard,body.dark .mxNight,body.dark #mxChips button{background:#1f3a4a;color:#e2ecef}`; document.head.appendChild(st);
  const ib = window.r5ItinBtn; if (ib) window.r5ItinBtn = function () { const o = ib.apply(this, arguments); mxItinMerge(); return o };
  const im = window.initMap; if (im) window.initMap = function () { const o = im.apply(this, arguments); try { mxLayers() } catch (e) { } return o };
  setInterval(() => { mxChips(); mxItinMerge(); try { mxLayers() } catch (e) { } }, 1200) })();

/* Itinerary inside the app (works in the installed iPhone app): full-screen view with Back, and Save as PDF via the print sheet */
async function mxItinView(print, imm) { window.MXIMM = !!imm; document.getElementById('mxIV')?.remove();
  document.body.insertAdjacentHTML('beforeend', `<div id="mxIV" role="dialog" aria-label="Itinerary"><div class="mxIVbar"><button class="act" onclick="mxItinClose()">‹ Back</button><b>${imm ? '🛂 Immigration copy' : 'Itinerary'}</b><button class="act" id="mxIVpdf" onclick="mxPdf()">📥 PDF</button></div><iframe id="mxIVf" title="Itinerary"></iframe><p id="mxIVwait">Akari is writing your itinerary… 🌸</p></div>`);
  document.body.style.overflow = 'hidden'; history.pushState({ mxIV: 1 }, '');
  try { let h = await r5ItinHtml(); if (imm) h = mxImm(h); const f = $('mxIVf'); f.srcdoc = h.replace('</head>', '<style>body>.bar,.bar:has(button[onclick="print()"]){display:none!important}</style></head>'); f.onload = () => { $('mxIVwait')?.remove(); if (print === 1) setTimeout(mxPdf, 400) } }
  catch (e) { $('mxIVwait').textContent = 'Could not build the itinerary. Check your connection and try again.' } }
function mxItinPrint() { const f = $('mxIVf'); try { f.contentWindow.focus(); f.contentWindow.print() } catch (e) { toast('Use your browser’s Share → Print to save it as a PDF') } }
function mxItinClose() { const o = $('mxIV'); if (!o) return; o.remove(); document.body.style.overflow = ''; if (history.state?.mxIV) history.back() }
addEventListener('popstate', () => { const o = $('mxIV'); if (o) { o.remove(); document.body.style.overflow = '' } });
window.mxItinPrint = mxItinPrint; window.mxItinClose = mxItinClose;
window.r5ItinOpen = mxItinView; window.openPdf = () => mxItinView(1);
(function () { const st = document.createElement('style'); st.textContent = `#mxIV{position:fixed;inset:0;z-index:9999;background:#F7F2E8;display:flex;flex-direction:column}
.mxIVbar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:calc(env(safe-area-inset-top) + 8px) 10px 8px;background:#fffdf8;box-shadow:0 2px 0 #E6DCCB}.mxIVbar b{font:700 17px 'Kaisei Decol',serif;color:#28546B}
#mxIVf{flex:1;width:100%;border:0;background:#fff}#mxIVwait{position:absolute;top:45%;width:100%;text-align:center;font:16px Quicksand,sans-serif}`; document.head.appendChild(st) })();

/* Immigration copy: PlainStay as the accommodation, other hotels removed, overnight stops read as day trips */
function mxImm(h) { if (typeof H_PLAIN === 'undefined' || !twIsMine()) { const d2 = new DOMParser().parseFromString(h, 'text/html'); d2.querySelectorAll('.oth').forEach(e => e.remove()); return '<!DOCTYPE html>' + d2.documentElement.outerHTML } const doc = new DOMParser().parseFromString(h, 'text/html');
  doc.querySelectorAll('.oth').forEach(e => e.remove());
  const refs = [H_MICASA, H_LOOK, H_WATER, H_PAPA].map(x => String(x.ref || '').replace(/^[A-Za-z.]+\s+/, '')).filter(x => x.length > 4);
  const A = [[/(Hotel\s+)?Pa[Pp]a\s+Whale(\s*\(Kunming\))?(\s*Hotel)?/g, 'Ximending'], [/Micasa(\s+Hotel)?(\s*\(Taichung\))?/g, 'Taichung'], [/Chiayi\s+Look(\s+Hotel)?/g, 'Chiayi'], [/Water\s+House(\s*\(Beitou\))?/g, 'Beitou']];
  const w = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { let v = n.nodeValue, o = v;
    A.forEach(([re, c]) => { v = v.replace(re, c) }); refs.forEach(r => { v = v.split(r).join('') });
    v = v.replace(/\b(Taichung|Chiayi|Beitou|Ximending)\s*\((check-in|check-out)\)/g, '$1 (rest stop)').replace(/Breakfast at (Taichung|Chiayi|Beitou|Ximending)/g, 'Breakfast in $1').replace(/Pick up bags at (Ximending)/g, 'Pick up bags in $1').replace(/PlainStay Hostel \(check-out\)/g, 'Leave PlainStay Hostel').replace(/ with luggage/g, '');
    if (v !== o) n.nodeValue = v }
  return '<!DOCTYPE html>' + doc.documentElement.outerHTML }
window.mxImm = mxImm;

/* One-tap PDF: builds a real .pdf file. Android/tablets/laptops: saved to Downloads. iPhone: opens Share → Save to Files */
function mxLoadH2P() { return new Promise((res, rej) => { if (window.html2pdf) return res(); const s = document.createElement('script'); s.src = '/vendor/html2pdf.bundle.min.js'; s.onload = res; s.onerror = () => rej(); document.head.appendChild(s) }) }
async function mxPdf() { const f = $('mxIVf'), b = $('mxIVpdf'); if (!f?.contentDocument?.body) return toast('Itinerary is still loading');
  /* Computers: the browser's own Save as PDF is the most reliable (no canvas), and the print layout keeps each day on one page */
  if (!matchMedia('(pointer: coarse)').matches) { toast('Choose "Save as PDF" as the printer, then Save'); return mxItinPrint() }
  const name = (window.MXIMM ? 'Immigration-itinerary' : 'Itinerary') + '-' + ((trip()?.name || 'trip').replace(/[^\w]+/g, '-')) + '.pdf';
  b.disabled = true; b.textContent = '⏳ Making PDF…';
  try { const d = f.contentDocument, fw = f.contentWindow; if (!fw.html2pdf) await new Promise((res, rej) => { const sc = d.createElement('script'); sc.src = location.origin + '/vendor/html2pdf.bundle.min.js'; sc.onload = res; sc.onerror = rej; d.head.appendChild(sc) }); st = d.createElement('style'); st.textContent = '.bar,button,.hint{display:none!important}.fx:empty::before,.fx:empty::after{content:""!important}html,body{width:800px!important;max-width:800px!important;padding:0 8px!important;margin:0 auto!important;overflow:visible!important}*{box-sizing:border-box}.day,.trv{max-width:100%!important}.day li,.st,.trv p{break-inside:avoid;page-break-inside:avoid}'; d.head.appendChild(st);
    const sy = fw.scrollY; fw.scrollTo(0, 0); const H2 = fw.JSON.parse(JSON.stringify({ scale: 2, useCORS: true, backgroundColor: '#F7F2E8', windowWidth: 816, scrollX: 0, scrollY: 0 }));
    const snap = el => fw.html2pdf().set(fw.JSON.parse(JSON.stringify({ margin: 0, html2canvas: H2 }))).from(el).toCanvas().get('canvas');
    d.body.classList.add('cmp'); const mn = d.querySelector('main'), dys = [...d.querySelectorAll('main > section.day')];
    for (let i = 0; i < dys.length; i += 2) { const row = d.createElement('div'); row.className = 'r2'; row.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start;grid-column:1/-1'; dys[i].before(row); row.appendChild(dys[i]); if (dys[i + 1]) row.appendChild(dys[i + 1]) }
    const blocks = [...d.querySelectorAll('body > header, main > section.trv, main > .r2, main > footer')];
    const pdf0 = await fw.html2pdf().set(fw.JSON.parse(JSON.stringify({ margin: 0, jsPDF: { unit: 'mm', format: 'letter' } }))).from(d.createElement('div')).toPdf().get('pdf');
    const PW = 215.9, PH = 279.4, M = 9, W = PW - 2 * M, TOP = 10, BOT = PH - 10, GAP = 5; let y = TOP;
    const pdf = pdf0, bg = () => { pdf.setFillColor(247, 242, 232); pdf.rect(0, 0, PW, PH, 'F') }; bg();
    const blank = c => { try { const x = c.getContext('2d'), D0 = x.getImageData(0, 0, c.width, Math.min(c.height, 600)).data; for (let i = 0; i < D0.length; i += 4 * 97) if (Math.abs(D0[i] - 247) + Math.abs(D0[i + 1] - 242) + Math.abs(D0[i + 2] - 232) > 40) return false; return true } catch (e) { return false } };
    const snap2 = async el => { let c = await snap(el); if (c && c.width && !blank(c)) return c; const box = d.createElement('div'); box.style.cssText = 'position:absolute;left:0;top:0;width:760px;z-index:99999;background:#F7F2E8'; box.appendChild(el.cloneNode(true)); d.body.appendChild(box); fw.scrollTo(0, 0); try { c = await snap(box) } finally { box.remove() } return c };
    let blanks = 0;
    for (const el of blocks) { let c = await snap2(el); if (!c || !c.width) continue; if (blank(c)) blanks++; { const x = c.getContext('2d'), W0 = c.width, D0 = x.getImageData(0, 0, W0, c.height).data, bgc = [247, 242, 232]; let last = 0;
        for (let yy = c.height - 1; yy > 0; yy -= 2) { let hit = 0; for (let xx = 0; xx < W0; xx += 6) { const i = (yy * W0 + xx) * 4; if (Math.abs(D0[i] - bgc[0]) + Math.abs(D0[i + 1] - bgc[1]) + Math.abs(D0[i + 2] - bgc[2]) > 24) { hit = 1; break } } if (hit) { last = yy + 4; break } }
        if (last > 10 && last < c.height) { const k = d.createElement('canvas'); k.width = W0; k.height = last; k.getContext('2d').drawImage(c, 0, 0); c = k } } const h = c.height * W / c.width;
      if (h <= BOT - TOP) { if (y + h > BOT && y > TOP) { pdf.addPage(); bg(); y = TOP } pdf.addImage(c.toDataURL('image/jpeg', .9), 'JPEG', M, y, W, h); y += h + GAP }
      else { /* taller than a page: slice it */ const pxPerMm = c.width / W; let off = 0; if (y > TOP) { pdf.addPage(); bg(); y = TOP }
        while (off < c.height) { const sh = Math.min(c.height - off, Math.floor((BOT - y) * pxPerMm)), pc = d.createElement('canvas'); pc.width = c.width; pc.height = sh; pc.getContext('2d').drawImage(c, 0, off, c.width, sh, 0, 0, c.width, sh);
          pdf.addImage(pc.toDataURL('image/jpeg', .9), 'JPEG', M, y, W, sh / pxPerMm); off += sh; y += sh / pxPerMm + GAP; if (off < c.height) { pdf.addPage(); bg(); y = TOP } } } }
    d.querySelectorAll('main > .r2').forEach(r => { while (r.firstChild) r.before(r.firstChild); r.remove() }); d.body.classList.remove('cmp');
    if (blanks >= blocks.length - 1) throw new Error('blank render'); const blob = pdf.output('blob'); fw.scrollTo(0, sy);
    st.remove(); const file = new File([blob], name, { type: 'application/pdf' });
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (ios && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: name }) } catch (e) { } }
    else { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); toast('PDF saved to Downloads') } }
  catch (e) { console.warn('mxPdf', e); toast('Could not make the PDF offline. Using the print screen instead.'); mxItinPrint() }
  b.disabled = false; b.textContent = '📥 PDF' }
window.mxPdf = mxPdf;

/* Plan opens on today's day during the trip (once per session) */
(function () { let done = 0; const gt = window.goTab; if (!gt) return; window.goTab = function (t) { const o = gt.apply(this, arguments);
  if (t === 'plan' && !done) { done = 1; try { const i = typeof tripDayIdx === 'function' ? tripDayIdx() : -1; if (i > 0 && i < DAYS.length && curDay === 0) { curDay = i; renderPlan() } } catch (e) { } } return o } })();

/* Two clear buttons to make devices match: send this device's trip up, or replace this device with the shared copy */
async function mxCloudUp() { if (!TRIP.code) return toast('This trip isn’t shared yet'); if (!confirm('Make the shared copy exactly match THIS device? Your other devices will get this version.')) return;
  try { toast('Sending…'); D.t = Date.now(); D.savedBy = mxDev() + ' · ' + new Date().toLocaleString(); localStorage.setItem('tw_state', JSON.stringify(D)); await api({ action: 'save', code: TRIP.code, key: TRIP.key, json: JSON.stringify(D) }); try { setBase(D) } catch (e) { } toast('Sent ✓ Now tap “Get the shared trip” on your other device'); mxCloudInfo() } catch (e) { toast('Could not reach the cloud — check your connection') } }
async function mxCloudDown() { if (!TRIP.code) return toast('This trip isn’t shared yet'); if (!confirm('Replace the trip on THIS device with the shared copy?')) return;
  try { toast('Getting the shared trip…'); const j = await api({ action: 'load', code: TRIP.code, key: TRIP.key }), r = JSON.parse(j.json || '{}'); if (!r.trip) return toast('The shared copy is empty — send it from your other device first');
    try { localStorage.setItem('ak_local_backup', localStorage.getItem('tw_state') || '') } catch (e) { } D = Object.assign({}, DEF, r); localStorage.setItem('tw_state', JSON.stringify(D)); try { setBase(r) } catch (e) { } toast('This device now matches the shared trip ✓'); setTimeout(() => location.reload(), 900) } catch (e) { toast('Could not reach the cloud — check your connection') } }
function mxDev() { const u = navigator.userAgent; return /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows PC' : /Mac/.test(u) ? 'Mac' : 'device' }
async function mxCloudInfo() { const el = $('mxCloudI'); if (!el || !TRIP.code) return; try { const j = await api({ action: 'load', code: TRIP.code, key: TRIP.key }), r = JSON.parse(j.json || '{}'); el.textContent = r.savedBy ? 'Shared copy last sent from: ' + r.savedBy : 'Shared copy last saved: ' + (r.t ? new Date(r.t).toLocaleString() : 'unknown') } catch (e) { el.textContent = '' } }
window.mxCloudUp = mxCloudUp; window.mxCloudDown = mxCloudDown;
setInterval(() => { const c = $('joinCard'); if (!c || $('mxCloud') || !TRIP.code || $('mxDevCard')) return; c.insertAdjacentHTML('beforeend', `<div id="mxCloud" style="margin-top:12px;padding-top:12px;border-top:1px dashed var(--line)"><b>Devices showing different plans?</b><p class="muted" style="margin:4px 0 8px">On the device with the right plan, tap ⬆️. Then on the other device, tap ⬇️.</p><div class="row" style="gap:8px;flex-wrap:wrap"><button class="act" onclick="mxCloudUp()">⬆️ Send this device’s trip</button><button class="pill" onclick="mxCloudDown()">⬇️ Get the shared trip</button></div><p class="muted" id="mxCloudI" style="font-size:13px;margin-top:6px"></p></div>`); mxCloudInfo() }, 1500);
/* every save stamps which device sent it */
(function () { const sv = window.save; if (!sv) return; window.save = function () { try { D.savedBy = mxDev() + ' · ' + new Date().toLocaleString() } catch (e) { } return sv.apply(this, arguments) } })();

/* never auto-plan over a trip that was just joined or is being joined */
(function () { const busy = () => !!localStorage.getItem('tw_joinpending') || Date.now() - (+localStorage.getItem('ak_joined') || 0) < 5 * 60e3 || (D && D.manualStops);
  ['autoPlan', 'autoPlanCore'].forEach(n => { const f = window[n]; if (f) window[n] = function (force) { if (busy() && !window.__mxUserSuggest) return Promise.resolve(); return f.apply(this, arguments) } });
  document.addEventListener('click', e => { const b = e.target.closest('button'); if (b && /suggest|re-?plan|build my plan/i.test(b.textContent)) { window.__mxUserSuggest = 1; setTimeout(() => window.__mxUserSuggest = 0, 4000) } }, true) })();

/* TPASS (Keelung–Taipei–New Taipei–Taoyuan 1200 pass): one card per person, 30 days from first use.
   Covers Taipei/New Taipei MRT, Airport MRT, city buses, TRA Keelung–Xinfu, Pingxi, Shenao and Yilan line Badu–Fulong. Not HSR, not Maokong Gondola, not outside those 4 cities. */
function mxTpIn(lat, lon) { return lat > 24.55 && lat < 25.32 && lon > 120.95 && lon < 122.05 }
function mxTpOk(day) { const t = D.tpass; if (!t || !t.until) return false; const d = typeof day === 'number' && trip()?.start ? r5add(trip().start, day) : r5iso(new Date()); return d <= t.until }
function mxTpLeg(a, b, day, l) { if (!D.tpass?.until || !a || !b || l.mode === 'walk') return ''; const hsr = /HSR|high speed/i.test(b[0] + ' ' + (b[3] || '')), gon = /gondola/i.test(b[0]);
  if (!mxTpOk(day)) return ` · <span style="color:#b04a33">🎫 TPASS expired by this day</span>`;
  if (hsr || gon || !mxTpIn(+a[1], +a[2]) || !mxTpIn(+b[1], +b[2])) return ` · <span style="color:#8a6d1a">🎫 not covered by TPASS${hsr ? ' (HSR)' : gon ? ' (gondola)' : ' (outside Taipei area)'}</span>`;
  return ` · <b style="color:#3d7a4f">🎫 MRT/bus/TRA free with TPASS (${D.tpass.n || 1} card${(D.tpass.n || 1) > 1 ? 's' : ''})</b>` }
function mxTpass() { const t = D.tpass || {}, ppl = (typeof people === 'function' ? people() : []).length || 2;
  twSheet(`<h2>🎫 TPASS (1200 pass)</h2><p class="muted">Keelung · Taipei · New Taipei · Taoyuan. Unlimited rides for <b>one person</b> for 30 days from the day it was first used.</p>
   <div class="mxCard"><span>✅</span><div><b>Covered</b><p>Taipei & New Taipei MRT, the Airport MRT (incl. express to/from Taoyuan Airport), city buses, TRA trains between Keelung and Xinfu (Taoyuan), the Pingxi Line (Shifen) and Ruifang on the Yilan line, YouBike first 30 min.</p></div></div>
   <div class="mxCard"><span>❌</span><div><b>Not covered</b><p>High Speed Rail (Taichung, Chiayi trips), Maokong Gondola, anything in Taichung, Sun Moon Lake, Chiayi or Alishan. Use your EasyCard balance or buy tickets there.</p></div></div>
   ${t.from ? `<p><b>Started ${esc(t.from)}</b> → last day <b>${esc(t.until)}</b> (30 days, counting the first day).</p>` : ''}<label>Valid until (last day)<input type="date" id="mxTpU" value="${esc(t.until || '')}"></label>
   <label>How many TPASS cards do you have?<input type="number" id="mxTpN" min="1" max="6" value="${t.n || 1}"></label>
   ${(t.n || 1) < ppl ? `<p class="muted">You're ${ppl} travellers — each person needs their own card. The other person pays with an EasyCard.</p>` : ''}
   <p class="muted" style="font-size:13px">Not sure of the end date? Tap the card on any MRT ticket / add-value machine (or ask at the MRT info desk) — it shows the pass's last day. It's 30 days counted from your friend's first ride, so it may end in mid-December.</p>
   <button class="act" style="width:100%;margin-top:8px" onclick="D.tpass=Object.assign({},D.tpass||{},{until:$('mxTpU').value,n:+$('mxTpN').value||1});save();toast('TPASS saved — Plan shows which rides it covers');closeSheet();try{renderPlan()}catch(e){}">Save</button>
   ${t.until ? `<button class="pill" style="width:100%;margin-top:6px" onclick="delete D.tpass;save();closeSheet();try{renderPlan()}catch(e){}">Remove TPASS</button>` : ''}`) }
window.mxTpass = mxTpass; window.mxTpLeg = mxTpLeg;

/* Nae's borrowed TPASS: started Nov 22, 2026 -> 30 days incl. that day -> last day Dec 21, 2026 (covers the whole trip) */
setTimeout(() => { try { if (typeof twIsMine === 'function' && twIsMine() && !(D.tpass && D.tpass.from)) { D.tpass = Object.assign({ n: 1 }, D.tpass || {}, { from: '2026-11-22', until: '2026-12-21' }); save() } } catch (e) { } }, 4000);

/* Payments pop-up after the loading screen: what to pay, when, how much and which card — so the card can be funded in time.
   Only card labels / last 4 digits are stored (never full card numbers). */
function mxPayList() { const td = r5iso(new Date()), r = typeof R === 'function' ? R() : 0;
  const own = (D.pays || []).map((p, i) => ({ name: p.name, pay: { on: p.on, amt: p.amt, where: p.where || 'You added this' }, _i: i }));
  return [...(typeof H_PLAIN !== 'undefined' && twIsMine() ? [H_PLAIN, H_MICASA, H_LOOK, H_WATER, H_PAPA] : []), ...own].filter(h => h.pay?.on && h.pay.on >= td).sort((a, b) => a.pay.on < b.pay.on ? -1 : 1).map(h => {
    const a = String(h.pay.amt), nt = a.match(/NT\$([\d,]+)/), ph = a.match(/₱([\d,.]+)/), php = nt ? +nt[1].replace(/,/g, '') * r : ph ? +ph[1].replace(/,/g, '') : 0;
    const auto = (String(h.pay.where).match(/ending (\d{4})/) || [])[1], card = (D.payCard || {})[h.name] || (auto ? (/Mastercard/i.test(h.pay.where) ? 'Mastercard' : 'Card') + ' ••' + auto : '');
    return { h, n: twPayDays(h.pay.on), amt: nt ? 'NT$' + nt[1] : ph ? '₱' + ph[1] : a, php, card, auto: !!auto } }) }
function mxPayPop(force) { const L = mxPayList(); if (!L.length && !force) return; const td = r5iso(new Date());
  if (!force && localStorage.getItem('mx_paypop') === td) return; localStorage.setItem('mx_paypop', td);
  const tot = {}; L.forEach(x => { const k = x.card || 'Card not chosen yet'; tot[k] = (tot[k] || 0) + x.php });
  const when = n => n === 0 ? '<b style="color:#c0573e">TODAY</b>' : n === 1 ? '<b style="color:#c0573e">tomorrow</b>' : `in ${n} days`;
  twSheet(`<h2>💳 Payments coming up</h2><p class="muted">So you can fund the right card in time. Amounts in NT$ are converted at today's rate.</p>
   ${L.map(x => `<div class="mxCard"><span>${x.n <= 1 ? '⏰' : '🏨'}</span><div><b>${esc(x.h.name)}</b> · ${new Date(x.h.pay.on + 'T00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} (${when(x.n)})
     <p><b>${esc(x.amt)}</b>${x.amt.startsWith('NT') && x.php ? ` ≈ ${peso(x.php)}` : ''} · ${esc(x.h.pay.where)}</p>
     <label style="font-size:13px">Card to use <input list="mxCards" placeholder="e.g. BPI Visa ••1234" value="${esc(x.card)}" ${x.auto ? 'readonly' : ''} onchange="D.payCard=D.payCard||{};D.payCard['${esc(x.h.name).replace(/'/g, "\\'")}']=this.value.replace(/\\d{5,}/g,'');save()"></label>${x.auto ? '<small class="muted">Set by the booking site — this card is charged automatically.</small>' : ''}</div></div>`).join('')}
   <datalist id="mxCards">${[...new Set(L.map(x => x.card).filter(Boolean))].map(c => `<option value="${esc(c)}">`).join('')}</datalist>
   <div class="mxCard"><span>🧮</span><div><b>Total per card</b><p>${Object.entries(tot).map(([k, v]) => `${esc(k)}: <b>${peso(v)}</b>`).join('<br>')}</p></div></div>
   ${L.length ? '' : '<p class="muted">No payments yet. Add your hotel or tour payments below so Akari can remind you.</p>'}
   <details style="margin:8px 0"><summary><b>+ Add a payment</b> (hotel, tour, rental…)</summary><div style="display:grid;gap:6px;margin-top:6px"><input id="mxPn" placeholder="What (e.g. Hotel Sakura)"><input id="mxPd" type="date"><input id="mxPa" placeholder="Amount (e.g. NT$2,400 or ₱3,000)"><input id="mxPw" placeholder="Where / how (e.g. at check-in)"><button class="act" onclick="if(!$('mxPn').value||!$('mxPd').value)return toast('Add a name and a date');D.pays=D.pays||[];D.pays.push({name:$('mxPn').value,on:$('mxPd').value,amt:$('mxPa').value,where:$('mxPw').value});save();mxPayPop(1)">Add</button></div></details>
   ${(D.pays || []).length ? `<p class="muted" style="font-size:13px">Your added payments: ${(D.pays || []).map((p, i) => `${esc(p.name)} <a href="#" onclick="event.preventDefault();D.pays.splice(${i},1);save();mxPayPop(1)">remove</a>`).join(' · ')}</p>` : ''}
   <p class="muted" style="font-size:12px">Only a card name or last 4 digits is saved — never the full card number.</p>
   <button class="act" style="width:100%" onclick="closeSheet()">Got it</button>`) }
window.mxPayPop = mxPayPop;
/* show once a day, after the splash/story are gone */
(function wait(n) { if (n > 40) return; const busy = document.getElementById('akSplash')?.offsetParent || document.getElementById('akStory') || document.getElementById('gdStart') || document.getElementById('akTour') || document.querySelector('#sheet.on'); if (busy || typeof twIsMine !== 'function' || !trip()) return setTimeout(() => wait(n + 1), 1500); setTimeout(() => mxPayPop(), 800) })(0);

/* One "Devices & backup" card at the top of Settings: everything for moving / keeping your trip in one place */
function mxDevCard() { const body = $('setBody'); if (!body || !body.offsetParent) return; const ex = $('mxDevCard'); if (ex) { if (ex.parentNode !== body) ex.remove(); else return } const host = { parentNode: body };
  const sh = !!TRIP.code;
  host.parentNode.insertAdjacentHTML('afterbegin', `<div class="card" id="mxDevCard"><h2>📲 Devices & backup</h2>
   <p class="muted">Each browser — and the app on your home screen — keeps its <b>own copy</b>. To see the same trip on another phone, computer or the home-screen app, join it <b>once</b> with a code. After that they stay in sync when online.</p>
   ${sh ? `<button class="act" style="width:100%;margin:4px 0" onclick="showTripQR('device')">📲 Show a code for my other device</button>` : `<button class="act" style="width:100%;margin:4px 0" onclick="createTrip()">📲 Turn on sharing for this trip</button>`}
   <div class="row" style="gap:6px;margin:6px 0"><input id="mxDevIn" placeholder="Got a 4-digit code? Type it here" inputmode="numeric" style="flex:1"><button class="pill" onclick="joinFromText($('mxDevIn').value)">Join</button></div>
   ${sh ? `<div class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0"><button class="pill" onclick="mxCloudUp()">⬆️ Send this device's trip</button><button class="pill" onclick="mxCloudDown()">⬇️ Get the shared trip</button></div><p class="muted" id="mxCloudI" style="font-size:13px;margin:0 0 6px"></p>` : ''}
   <div class="row" style="gap:6px;flex-wrap:wrap"><button class="pill" onclick="openBackups()">🛟 Backups</button><button class="pill" onclick="window.closeSettings&&closeSettings();goTab('docs')">📧 Gmail bookings</button></div></div>`);
  if (sh) mxCloudInfo() }
setInterval(mxDevCard, 1200);

function mxTools() { const c = $('mxChips'); if (!c) return; twSheet(`<h2>🧰 Trip tools</h2><div class="mxTools">${[...c.querySelectorAll('button')].map(b => `<button class="pill" style="width:100%;text-align:left;margin:4px 0;padding:12px" onclick="closeSheet();${b.getAttribute('onclick')}">${b.innerHTML}</button>`).join('')}</div>`) }
window.mxTools = mxTools;
