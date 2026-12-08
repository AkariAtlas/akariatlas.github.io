/* Revision 5 (PREVIEW ONLY): Plan extras.
   1) "Open itinerary" — a watercolor, Akari-themed itinerary page in a new tab (no download); Save as PDF / Download .html from it.
   2) "Add any place" — search anywhere (e.g. Alishan Forest Park); Akari picks the best day + slot from distance to each day's stops,
      how full the day is, and the day's budget, then inserts it. Uses the existing scheduler (auto-retime, legs, fares). */
const R5ORIG = location.origin;
const r5e = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- 1) Itinerary page ---------- */

/* Compact print layout: US Letter, two columns of days, at least 4 days a page */
const R5CMP_RULES = `
header{height:24mm!important;min-height:0!important;padding:0 0 0 5mm!important;align-items:flex-start!important;text-align:left!important;margin:0!important;border-radius:3mm;overflow:hidden;background-size:cover!important;background-position:center 60%!important;display:flex!important;flex-direction:column;justify-content:center}header img{height:28mm!important;bottom:0!important;top:auto!important}
.day::after,.day ol::before,.day ol:before,.bar,footer img,.hint{display:none!important}.day ol{position:static!important}.day{position:relative!important}.day .st{display:flex!important;position:absolute!important;right:3mm!important;left:auto!important;top:2mm!important;width:12mm!important;height:12mm!important;border-width:1.5px!important}.day .st small{font-size:4.5pt!important}.day .st b{font-size:11pt!important}.day .ak{display:block!important;position:absolute!important;right:2mm!important;bottom:2mm!important;height:17mm!important;opacity:.95}.dh{padding-right:15mm!important}.day ol{padding-right:14mm!important}.leg{display:none!important}.lg2{display:inline!important}.sub a{font-size:6.5pt!important}
header h1{font-size:17pt!important;margin:0!important;color:#28546B!important;text-shadow:0 0 4px #fff,0 0 8px #fff!important}header p,header span,header div{font-size:8.5pt!important;color:#28546B!important;text-shadow:0 0 3px #fff,0 0 6px #fff;text-align:left!important}header>*{position:relative;z-index:1}
body{background:#fff!important;font-size:8.5pt!important;line-height:1.25!important}main{max-width:none!important;padding:0!important;margin:0!important;display:grid!important;grid-template-columns:1fr 1fr;gap:3mm 4mm;align-items:start}
main>.trv,main>footer,main>.bar,main>script{grid-column:1/-1}
.trv{padding:2.5mm 3.5mm!important;margin:2mm 0 0!important;border-width:1px!important;border-radius:3mm!important;font-size:8pt!important}.trv h2{font-size:10pt!important;margin:0!important}.trv .g{grid-template-columns:repeat(3,1fr)!important;gap:1.5mm 4mm!important;margin-top:1mm!important}.trv .g>div{break-inside:avoid}.trv b,.trv h3,.trv h4{font-size:8pt!important}
.day{padding:2mm 3mm 2mm 3mm!important;margin:0!important;min-height:0!important;border:1px solid #d9cdb6!important;border-radius:2.5mm!important;box-shadow:none!important;background:#fffdf8!important;break-inside:avoid;page-break-inside:avoid}
.dh{display:flex;align-items:baseline;gap:2mm;margin:0 0 1mm!important;padding:0!important;border-bottom:1px solid #eadfca}.dh h2{font-size:10pt!important;margin:0!important;color:#c0573e!important}.dh span{font-size:7.5pt!important}
.day ol{margin:0!important;padding:0!important}.day li{display:grid!important;grid-template-columns:9mm 1fr;gap:1.5mm;padding:.2mm 0!important;margin:0!important;min-height:0!important;break-inside:avoid}.day li .dot{display:none!important}
.day li .tm{font-weight:700;font-size:8pt!important;color:#28546B;position:static!important;width:auto!important}.day li b{font-size:8.5pt!important}.day li .c{display:block;font-size:7.5pt!important;color:#555;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.day li .sub{font-size:7pt!important;color:#777;margin:0!important}
footer{font-size:7pt!important;margin-top:2mm!important;text-align:center}`;
const R5CMP = `.lg2{display:none}@page{size:letter;margin:9mm}@media print{${R5CMP_RULES}}` + R5CMP_RULES.replace(/(^|})\s*([^{}@]+){/g, (m, a, sel) => a + sel.split(',').map(x => 'body.cmp ' + x.trim()).join(',') + '{');

async function r5ItinHtml() { const t = trip() || {}; const days = [];
  const TO = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);
  const all = await Promise.all(DAYS.map((_, d) => { const r = D.routes[d] || []; return r.length ? TO(buildSched(d).catch(() => null), 20000) : null }));
  DAYS.forEach((lab, d) => days.push({ d, label: lab, r: D.routes[d] || [], S: all[d], note: (D.notes || {})[d] || '' }));
  const A = p => `${R5ORIG}/art/${p}`; const poses = ['wave', 'map_stand', 'cheer_jump', 'happy_stand_a', 'celebrate'];
  const stamp = (lbl, i) => { const m = String(lbl).match(/(\w+),?\s+(\w+)\s+(\d+)/); return `<div class="st" style="--r:${(i % 3 - 1) * 5}deg"><small>DAY ${i + 1}</small><b>${m ? m[3] : i + 1}</b><small>${m ? m[2].toUpperCase() : ''}</small></div>` };
  const leg = L => !L ? '' : `<div class="leg">${L.mode === 'walk' ? '🚶 walk ' + L.walk + ' min' : '🚇 ~' + L.transit + ' min by transit'}${L.km ? ' · ' + (+L.km).toFixed(1) + ' km' : ''}</div>`;
  const body = days.map(({ d, label, r, S, note }, i) => `<section class="day">${stamp(label, i)}<div class="dh"><h2>${r5e(label)}</h2><span>${r.length ? r.length + ' stop' + (r.length > 1 ? 's' : '') : 'Free day'}${S ? ' · ' + fmtT(S.stops[0]?.arr) + '–' + fmtT(S.end) : ''}</span></div>
    ${r.length ? `<ol>${r.map((x, k) => { const s = S?.stops[k]; return `${k && s ? leg(s.leg) : ''}<li><span class="tm">${s ? fmtT(s.arr) : r5e(((D.stopx || {})[d + ':' + k] || {}).time || x[4] || '')}</span><span class="dot"></span><div><b>${r5e(x[0])}</b>${x[3] ? `<span class="c">${r5e(x[3])}</span>` : ''}<div class="sub">${s ? fmtT(s.arr) + '–' + fmtT(s.dep) + ' · ' + Math.round(s.stay / 6) / 10 + ' h' : ''} · <a href="https://www.google.com/maps/search/?api=1&query=${x[1]},${x[2]}" target="_blank">map ↗</a>${k && s && s.leg && (s.leg.mode !== 'walk' || s.leg.walk > 0) ? `<span class="lg2"> · ${s.leg.mode === 'walk' ? '🚶 ' + s.leg.walk + ' min walk' : '🚇 ~' + s.leg.transit + ' min'} to here</span>` : ''}</div></div></li>` }).join('')}</ol>` : '<p class="free">Rest, wander, or let Akari suggest something ✨</p>'}
    ${note ? `<p class="note">📝 ${r5e(note)}</p>` : ''}<img class="ak" src="${A('ui/hd/' + poses[i % poses.length] + '.webp')}" alt=""></section>`).join('');
  const css = `@page{size:A4;margin:12mm}*{box-sizing:border-box}body{margin:0;font:15px/1.5 Quicksand,system-ui,sans-serif;color:#343B3B;background:#F7F2E8 url(${A('ui/paper_wash.webp')}) center/cover fixed}
  header{position:relative;height:230px;background:url(${A('ui/header_wide.webp')}) 0 60%/cover;display:flex;align-items:flex-end;padding:18px 28px}
  header:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#F7F2E8ee,#F7F2E866 50%,#F7F2E800),linear-gradient(0deg,#F7F2E8,#F7F2E800 40%)}
  header>*{position:relative;z-index:1}.trv{background:#fffdf8;border:2px solid #28546B;border-radius:18px;padding:16px 20px;margin:0 0 22px;break-inside:avoid}.trv h2{margin:0;font:700 22px 'Kaisei Decol',serif;color:#28546B}.trv h3{margin:0 0 2px;font-size:14px;color:#3C6E86}.trv .g{display:grid;grid-template-columns:1fr 1fr;gap:12px 22px;margin-top:10px}.trv .oth{grid-column:1/-1}.othL{display:grid;grid-template-columns:1fr 1fr;gap:10px 22px}.othL span{display:block}@media(max-width:600px){.othL{grid-template-columns:1fr}}.trv p,.trv ol{margin:0}.trv ol{padding-left:20px}.trv .hint{font-size:12px;color:#6b7a80}.fx{border-bottom:1px dashed #9bb3bd;min-width:220px;display:inline-block;outline:none}.fx:empty:before{content:attr(data-ph);color:#a9b4b8}@media print{.trv .hint{display:none}.fx{border-bottom-color:#cfd8dc}.fx:empty:before{content:'';}}@media (max-width:600px){.trv .g{grid-template-columns:1fr}}header h1{margin:0;font:700 40px 'Kaisei Decol',serif;color:#28546B}header p{margin:2px 0 0;font-weight:700;color:#3C6E86}
  header img{position:absolute;right:28px;bottom:0;height:200px;z-index:1}
  main{max-width:820px;margin:0 auto;padding:14px 18px 40px}.bar{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 18px}
  .bar button{min-height:44px;border:0;border-radius:999px;padding:0 18px;font:700 14px Quicksand,sans-serif;cursor:pointer;background:#28546B;color:#fff}.bar button+button{background:#fffdf8;color:#28546B;box-shadow:inset 0 0 0 1.5px #D9CFBC}
  .day{position:relative;background:#fffdf8 linear-gradient(90deg,#f0e6d2 0 7px,transparent 7px);border-radius:8px 22px 22px 8px;box-shadow:0 2px 0 #E6DCCB,0 8px 22px #28546b14;padding:18px 18px 18px 98px;margin:0 0 18px;min-height:140px;break-inside:avoid}
  .day:before{content:"";position:absolute;top:-8px;left:46%;width:70px;height:16px;background:#E98B7366;transform:rotate(-4deg)}
  .st{position:absolute;left:18px;top:18px;width:64px;height:64px;border-radius:50%;border:2.5px dashed #3C6E86;box-shadow:inset 0 0 0 3px #fffdf8,inset 0 0 0 4.5px #3C6E86;color:#3C6E86;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;transform:rotate(var(--r))}
  .st small{font:700 8px Quicksand,sans-serif;letter-spacing:.05em}.st b{font:700 20px 'Kaisei Decol',serif}
  .dh{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.dh h2{margin:0;font:700 21px 'Kaisei Decol',serif;color:#28546B}.dh span{color:#6b706c;font-size:13px;font-weight:700}
  ol{list-style:none;margin:10px 0 0;padding:0;position:relative}ol:before{content:"";position:absolute;left:55px;top:6px;bottom:6px;border-left:2px dashed #D9CFBC}
  li{display:grid;grid-template-columns:46px 18px 1fr;gap:6px;padding:5px 0}.tm{font-weight:700;color:#28546B;font-size:14px}.dot{width:13px;height:13px;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 3px #9CAF88;margin-top:4px;position:relative;z-index:1}
  li b{color:#28546B}.c{margin-left:6px;color:#9a7420;font-weight:700;font-size:13px}.sub{font-size:13px;color:#6b706c}.sub a{color:#3C6E86}
  .leg{margin:0 0 0 70px;font-size:12.5px;color:#6b706c}.free{color:#6b706c;margin:8px 0 0}.note{background:#fbf6ec;border-radius:12px;padding:8px 12px;margin:10px 0 0;font-size:14px}
  .ak{position:absolute;right:12px;bottom:10px;height:78px;opacity:.95}
  footer{text-align:center;color:#6b706c;font-size:12px}@page{size:A4;margin:12mm}@media print{*{-webkit-print-color-adjust:exact;print-color-adjust:exact}.bar{display:none}body{background:#fff}header{height:150px;break-after:avoid}header img{height:130px}.trv{break-inside:auto;padding:12px 16px}.trv .g>div{break-inside:avoid}.trv h2,.day h2{break-after:avoid}.day{break-inside:avoid;box-shadow:none;border:1px solid #E6DCCB;margin:0 0 6mm;padding-top:14px!important;padding-bottom:12px!important}.day::before,.day::after{display:none}.othL span{break-inside:avoid}.day li,.day .st{break-inside:avoid}}
  @media (max-width:560px){header{padding-right:120px}header h1{font-size:26px}header img{height:110px;right:8px}.day{padding-left:18px;padding-top:92px}.ak{display:none}}`;
  const stay = t.base?.name ? `Staying at ${r5e(t.base.name)}` : '';
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${r5e(t.name || 'My trip')} · Akari Atlas itinerary</title>
  <link href="https://fonts.googleapis.com/css2?family=Quicksand:wght@500;700&family=Kaisei+Decol:wght@700&display=swap" rel="stylesheet"><style>${css}</style><style>${R5CMP}</style></head><body>
  <header><div><h1>${r5e(t.name || 'My trip')}</h1><p>${r5e(t.start || '')} → ${r5e(t.end || '')}${stay ? ' · ' + stay : ''}</p></div><img src="${A('master/akari_hd/poses/akari_map_stand.png')}" alt=""></header>
  <main><div class="bar"><button onclick="print()">⬇️ Save as PDF</button><button onclick="(()=>{const b=new Blob(['<!DOCTYPE html>'+document.documentElement.outerHTML],{type:'text/html'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=document.title.replace(/[^\\w.-]+/g,'_')+'.html';a.click()})()">💾 Download page</button></div>${r5TravelerBlock(t)}${body}
  <footer>Made with Akari Atlas · times and fares are estimates — check before you go 🌸</footer></main></body></html>` }
function r5TravelerBlock(t) { const b = t.base || {}, ppl = String(t.people || '').split(',').map(x => x.trim()).filter(Boolean);
  let K = {}; try { K = JSON.parse(localStorage.getItem('ak_itin_ids') || '{}') } catch (e) { }
  if (typeof twIsMine === 'function' && twIsMine()) { if (!K.names || !K.names.length) K.names = ['GLAIZA ALIENAE KITAKADO', 'DAICHIRO AIDAN KITAKADO']; if (!K.out) K.out = 'EVA Air BR262 · Sat Dec 12 · 03:40 Manila (NAIA T1) → 06:00 Taoyuan (T2)'; if (!K.back) K.back = 'EVA Air BR261 · Sat Dec 19 · 20:30 Taoyuan (T2) → 22:50 Manila (NAIA T1)'; if (!K.outRef) K.outRef = 'FNGOXV (EVA Air) · Trip.com 1521774950532403'; if (!K.backRef) K.backRef = 'FNGOXV (EVA Air) · Trip.com 1521774950532403' }
  if (typeof H_PLAIN !== 'undefined' && /plainstay/i.test(b.name || '') && typeof twIsMine === 'function' && twIsMine()) { const bad = typeof TW_STAYS !== 'undefined' ? TW_STAYS.map(x => x[0]).filter(h => h !== H_PLAIN) : []; if (!K.hRef || bad.some(h => (h.ref || '').includes(K.hRef))) K.hRef = H_PLAIN.ref; if (!K.hTel || bad.some(h => (h.tel || '').replace(/\D/g, '') === String(K.hTel).replace(/\D/g, ''))) K.hTel = H_PLAIN.tel }
  const f = (k, ph, v) => `<span class="fx" contenteditable="true" data-k="${k}" data-ph="${r5e(ph)}">${r5e(K[k] || v || '')}</span>`;
  const nm = K.names && K.names.length ? K.names : ppl, fno = v => (String(v || '').match(/\b([A-Z0-9]{2}\d{2,4})\b/) || [])[1], R = K.refs || {};
  if (!K.outRef && R[fno(t.out)]) K.outRef = R[fno(t.out)]; if (!K.backRef && R[fno(t.back)]) K.backRef = R[fno(t.back)];
  const names = (nm.length ? nm : ['', '']).map((n, i) => `<li>${f('n' + i, 'Full name as on passport', n)}</li>`).join('');
  return `<section class="trv"><h2>Traveller & booking details</h2><p class="hint">Tap any line to fill in or fix it. Names and booking refs fill in from your booking emails when Gmail is connected. It's kept on this device and prints with the page.</p>
   <div class="g"><div><h3>👥 Travellers</h3><ol>${names}</ol></div>
   <div><h3>🗓 Trip</h3><p>${r5e(t.start || '')} → ${r5e(t.end || '')}${(() => { const n = t.start && t.end ? Math.round((new Date(t.end) - new Date(t.start)) / 864e5) : null; return n != null && n >= 0 ? ` · <b>${n + 1} day${n ? 's' : ''}, ${n} night${n === 1 ? '' : 's'}</b> in ${r5e((() => { const c = b.country || t.country || t.cc || b.cc || ''; try { return c.length === 2 ? new Intl.DisplayNames(['en'], { type: 'region' }).of(c.toUpperCase()) : c } catch (e) { return c } })() || 'country')}` : '' })()}<br>Purpose: ${f('pur', 'e.g. Tourism / holiday', 'Tourism / holiday')}</p></div>
   <div><h3>✈️ Flight out</h3><p>${f('out', 'Flight no. · date · time · route', t.out)}<br>Booking ref: ${f('outRef', 'e.g. ABC123')}</p></div>
   <div><h3>↩️ Return flight</h3><p>${f('back', 'Flight no. · date · time · route', t.back)}<br>Booking ref: ${f('backRef', 'e.g. ABC123')}</p></div>
   <div><h3>🏨 Accommodation</h3><p><b>${r5e(b.name || '')}</b><br>${r5e(b.addrEn || b.addr || '')}${b.addr && b.addrEn && b.addr !== b.addrEn ? '<br>' + r5e(b.addr) : ''}<br>Check-in ${r5e(t.start || '')} · check-out ${r5e(t.end || '')} · ${t.start && t.end ? Math.round((new Date(t.end) - new Date(t.start)) / 864e5) + ' nights' : ''}<br>Booking ref: ${f('hRef', 'e.g. 1234567890', /plainstay/i.test(b.name || '') ? 'Booking.com 5322400507' : '')} · Phone: ${f('hTel', 'Hotel phone', /plainstay/i.test(b.name || '') ? '+886 968 672 961' : '')}</p></div>
   ${Object.values(D.twNight || {}).length ? `<div class="oth"><h3>🛏 Other accommodation</h3><p class="othL">${Object.values(D.twNight).map(n => `<span><b>${r5e(n.name)}</b>${n.addr ? '<br>' + r5e(n.addr) : ''}${n.in ? `<br>Check-in ${r5e(n.in)} · check-out ${r5e(n.out)}` : ''}${n.ref ? `<br>Booking ref: ${r5e(n.ref)}${n.tel ? ' · ' + r5e(n.tel) : ''}` : ''}</span>`).join('')}</p></div>` : ''}<div><h3>📞 Contacts</h3><p>In ${r5e((() => { const c = b.country || t.cc || b.cc || ''; try { return c.length === 2 ? new Intl.DisplayNames(['en'], { type: 'region' }).of(c.toUpperCase()) : c } catch (e) { return c } })() || 'destination')}: ${f('tel', 'Your phone / roaming number')}<br>Emergency contact (PH): ${f('em', 'Name · relationship · number')}</p></div></div></section>
  <script>document.querySelectorAll('.fx').forEach(e=>e.addEventListener('input',()=>{let K={};try{K=JSON.parse(localStorage.getItem('ak_itin_ids')||'{}')}catch(x){}K[e.dataset.k]=e.textContent.trim();try{localStorage.setItem('ak_itin_ids',JSON.stringify(K))}catch(x){}}))<\/script>` }
async function r5ItinOpen(print) { if (typeof mxItinView === 'function') return mxItinView(print); const w = open('', '_blank'); if (!w) return toast('Allow pop-ups to open the itinerary'); w.document.write('<p style="font:16px sans-serif;padding:20px">Akari is writing your itinerary… 🌸</p>');
  try { const h = await r5ItinHtml(); w.document.open(); w.document.write(print === 1 ? h.replace('</body>', '<script>addEventListener("load",()=>setTimeout(()=>print(),700))<\/script></body>') : h); w.document.close() } catch (e) { w.document.body.textContent = 'Could not build the itinerary.' } }
window.r5ItinOpen = r5ItinOpen;
/* one design everywhere: the PDF button prints the same themed itinerary */
window.openPdf = () => r5ItinOpen(1);

/* ---------- 2) Add any place → best day ---------- */
async function r5PlaceSearch(q) { const b = trip()?.base || { lat: 25.05, lon: 121.52 }; let out = [];
  try { const j = await (await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&lat=${b.lat}&lon=${b.lon}&limit=6&lang=en`, { signal: AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined })).json();
    out = (j.features || []).filter(f => f.properties.name).map(f => { const p = f.properties; return { name: p.name, sub: [p.city || p.county, p.state, p.country].filter(Boolean).join(', '), lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0] } }) } catch (e) { }
  if (!out.length) try { const j = await (await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=jsonv2&limit=6&accept-language=en`, { signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined })).json();
    out = j.map(x => ({ name: x.name || x.display_name.split(',')[0], lat: +x.lat, lon: +x.lon, sub: x.display_name.split(',').slice(1, 4).join(',') })) } catch (e) { }
  if (!out.length && /\s/.test(q)) { const q2 = q.split(/\s+/).slice(0, -1).join(' '); if (q2.length >= 3) return r5PlaceSearch(q2) }
  return out }
const R5WIN = { any: null, morning: [8 * 60, 11 * 60 + 30], midday: [11 * 60 + 30, 14 * 60], afternoon: [14 * 60, 17 * 60 + 30], evening: [17 * 60 + 30, 21 * 60] };
const R5EVE = /night ?market|夜市|nightlife|night view|bar\b|izakaya|pub\b|sunset|夕陽|夜景/i;
const r5EveHour = n => /sunset|夕陽/i.test(n) ? 16 * 60 + 30 : 18 * 60;
async function r5BestDays(p, win) { win = win || null; const eve = !win && R5EVE.test(p.name); const base = trip()?.base, km0 = base ? dist(base.lat, base.lon, p.lat, p.lon) : 0, far = km0 > 60, stayMin = far ? 300 : (typeof visitMin === 'function' ? visitMin(p.name) : 90);
  const today = typeof tripDayIndex === 'function' ? Math.max(0, tripDayIndex()) : 0, out = [];
  for (let d = today; d < DAYS.length; d++) { const r = D.routes[d] || []; let S = null; try { S = r.length ? await buildSched(d) : null } catch (e) { }
    const pts = r.length ? r.map(x => [x[1], x[2]]) : base ? [[base.lat, base.lon]] : [[p.lat, p.lon]];
    // best insertion slot = smallest detour
    let pos = r.length, best = 1e9;
    for (let k = 0; k <= r.length; k++) { const a = k ? [r[k - 1][1], r[k - 1][2]] : base ? [base.lat, base.lon] : null, z = k < r.length ? [r[k][1], r[k][2]] : null;
      const add = (a ? dist(a[0], a[1], p.lat, p.lon) : 0) + (z ? dist(p.lat, p.lon, z[0], z[1]) : 0) - (a && z ? dist(a[0], a[1], z[0], z[1]) : 0); if (add < best) { best = add; pos = k } }
    let arrEst = null, winMiss = 0;
    if (win) { const st = S ? S.stops : []; let bp = r.length, bm = 1e9;
      for (let k = 0; k <= r.length; k++) { const prevDep = k ? st[k - 1].dep : win[0], a = k ? [r[k - 1][1], r[k - 1][2]] : base ? [base.lat, base.lon] : [p.lat, p.lon];
        const km = dist(a[0], a[1], p.lat, p.lon), arr = Math.max(win[0], prevDep + (k ? Math.round(km * (km > 60 ? 0.85 : 3) + 15) : 0)), miss = Math.max(0, arr - win[1]) + Math.max(0, win[0] - arr);
        const m = miss * 3 + km * 2; if (m < bm) { bm = m; bp = k; arrEst = arr; winMiss = miss } }
      pos = bp; const a = pos ? [r[pos - 1][1], r[pos - 1][2]] : base ? [base.lat, base.lon] : null, z = pos < r.length ? [r[pos][1], r[pos][2]] : null;
      best = (a ? dist(a[0], a[1], p.lat, p.lon) : 0) + (z ? dist(p.lat, p.lon, z[0], z[1]) : 0) - (a && z ? dist(a[0], a[1], z[0], z[1]) : 0) }
    if (eve) { pos = r.length; best = r.length ? dist(r[r.length - 1][1], r[r.length - 1][2], p.lat, p.lon) : best }   // evening spots go last
    const near = Math.min(...pts.map(q => dist(q[0], q[1], p.lat, p.lon)));
    const travelMin = Math.round(best * (far ? 1.1 : 3) + (far ? 60 : 15)); let end = (S ? S.end : 9 * 60) + travelMin + stayMin;
    if (eve) end = Math.max(end, r5EveHour(p.name) + stayMin);
    if (win && arrEst != null) end = Math.max(end, arrEst + stayMin); const over = Math.max(0, end - 21 * 60);
    const eveGap = eve && S && S.end > r5EveHour(p.name) + 60 ? (S.end - r5EveHour(p.name)) : 0;   // day already runs past the evening slot
    let budgetLeft = null; try { const b = dayBudget(); if (b) budgetLeft = b - ((S?.cost || 0) + (S?.transport || 0)) * (typeof R === 'function' ? R() : 1) } catch (e) { }
    const score = near * 2 + over * 1.5 + eveGap * 1.2 + winMiss * 3 + (far ? r.length * 120 : r.length * 8) + (budgetLeft != null && budgetLeft < 0 ? 200 : 0);
    out.push({ d, pos, near, travelMin, end, over, score, n: r.length, budgetLeft, arrEst, winMiss }) }
  out.sort((a, b) => a.score - b.score); return { far, eve, win, km0, stayMin, all: out, opts: out.slice(0, 3) } }
const r5TripMin = km => Math.round(km < 120 ? km * 1.2 + 25 : km * 0.85 + 45);
function r5Why(o, far) { const bits = []; if (far) bits.push(o.n ? `${o.n} other stop${o.n > 1 ? 's' : ''} that day` : 'a free day — it’s a day trip');
  else bits.push(o.n ? `${o.near.toFixed(1)} km from your nearest stop` : 'a free day');
  if (o.arrEst != null) bits.push(o.winMiss > 20 ? `can’t reach it in that window (earliest ~${fmtT(o.arrEst)})` : `arrive ~${fmtT(o.arrEst)}`);
  bits.push(`finishes ~${fmtT(Math.min(o.end, 23 * 60 + 59))}${o.over ? ' (late)' : ''}`); if (o.budgetLeft != null && o.budgetLeft < 0) bits.push('over the day’s budget'); return bits.join(' · ') }
async function r5AddPick(i) { const p = R5ADD.res[i]; if (!p) return; const el = $('r5addOut'); el.innerHTML = '<p class="muted">Akari is checking each day… 🗺️</p>';
  const B = await r5BestDays(p, R5WIN[R5ADD.when]); R5ADD.p = p; R5ADD.B = B; if (!B.opts.length) { el.innerHTML = '<p class="muted">No trip days left to place it.</p>'; return }
  const o = B.opts[0], cur = B.all.find(x => x.d === curDay), poor = cur && cur !== o && (cur.score - o.score > 30);
  el.innerHTML = `<div class="r5best"><img src="/art/ui/react/point.webp" alt=""><div>${poor ? `<div class="r5warn">⚠️ ${r5e(DAYS[curDay])} isn’t ideal: ${r5Why(cur, B.far)}.</div>` : ''}<b>Best fit: ${r5e(DAYS[o.d])}</b>, as stop ${o.pos + 1}${R5ADD.when !== 'any' ? ' (' + R5ADD.when + ')' : ''}<div class="muted">${r5Why(o, B.far)}${B.far ? ` · ~${Math.round(B.km0)} km from your stay — leave ~07:00, about ${Math.round(r5TripMin(B.km0) / 6) / 10} h each way by ${B.km0 > 120 ? 'HSR + bus/train' : 'train or bus'}` : ''}${B.eve ? ' · best in the evening, so it goes last' : ''}</div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><button class="act" onclick="r5AddDo(0)">＋ Add to ${r5e(DAYS[o.d])}</button>${B.opts.slice(1).map((x, k) => `<button class="pill" onclick="r5AddDo(${k + 1})">${r5e(DAYS[x.d])}</button>`).join('')}${cur && !B.opts.includes(cur) ? `<button class="pill" onclick="r5AddDo(-1)">Add to ${r5e(DAYS[curDay])} anyway</button>` : ''}</div></div></div>` }
function r5AddDo(k) { const p = R5ADD.p, B = R5ADD.B, o = k < 0 ? B?.all.find(x => x.d === curDay) : B?.opts[k]; if (!p || !o) return;
  const d = o.d, r = (D.routes[d] = D.routes[d] || []), base = trip()?.base; D.stopx = D.stopx || {};
  const ins = (pos, stop, ex) => { const nx = {}; Object.entries(D.stopx).forEach(([key, v]) => { const [dd, ii] = key.split(':').map(Number); nx[dd === d && ii >= pos ? dd + ':' + (ii + 1) : key] = v }); D.stopx = nx; r.splice(pos, 0, stop); if (ex) D.stopx[d + ':' + pos] = ex };
  let msg = '';
  if (B.far) { const tm = r5TripMin(B.km0), leave = 7 * 60, arrive = Math.round((leave + tm) / 15) * 15, hh = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    const how = B.km0 > 120 ? 'HSR + bus/train' : 'train or bus', stay = base?.name || 'your stay';
    if (r.length && base) { /* light day: put the trip first and keep existing stops after it */ }
    if (base) ins(0, [`Leave ${stay} → ${p.name}`, base.lat, base.lon, `~${Math.round(tm / 6) / 10} h by ${how}`], { time: hh(leave), dur: 10 });
    ins(base ? 1 : 0, [p.name, p.lat, p.lon, ''], base ? { dur: B.stayMin } : { time: hh(arrive), dur: B.stayMin });   // only the departure is locked; the rest follows it
    if (base && !r.slice(2).length) ins(r.length, [`Back to ${stay}`, base.lat, base.lon, `~${Math.round(tm / 6) / 10} h by ${how}`], { dur: 15 });
    msg = `🚄 Day trip planned: leave ${hh(leave)}, arrive ~${hh(arrive)} · tap ✏️ on “Leave” to change the time` }
  else if (B.eve) { ins(r.length, [p.name, p.lat, p.lon, ''], { time: String(Math.floor(r5EveHour(p.name) / 60)).padStart(2, '0') + ':' + String(r5EveHour(p.name) % 60).padStart(2, '0') }); msg = `🌙 ${p.name} set for the evening` }
  else if (B.win && o.arrEst != null) { const t = Math.round(Math.max(o.arrEst, B.win[0]) / 15) * 15; ins(o.pos, [p.name, p.lat, p.lon, ''], { time: String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0') }); msg = `📌 ${p.name} set for ~${fmtT(t)} — times re-planned` }
  else { ins(o.pos, [p.name, p.lat, p.lon, '']); msg = `📌 ${p.name} added — times re-planned` }
  D.manualStops = 1; save(); curDay = d; renderPlan(); try { renderToday() } catch (e) { } toast(msg + ' · ' + DAYS[d]); try { r5React('add', 2000) } catch (e) { }
  $('r5addOut').innerHTML = ''; $('r5addQ').value = '' }
const R5ADD = { res: [], t: null, when: 'any' };
function r5AddMount() { const v = $('v-plan'), rc = $('route')?.closest('.card'); if (!v || !rc || $('r5add')) return;
  rc.insertAdjacentHTML('beforebegin', `<div class="card" id="r5add"><h3 class="r5addH">🔎 Add any place</h3><p class="muted" style="margin:0 0 8px;font-size:13px">Type a place — Akari finds the best day, slot and route for it.</p>
    <div class="r5when" role="group" aria-label="When">${["any","morning","midday","afternoon","evening"].map(w => `<button class="pill${w === "any" ? " on" : ""}" data-w="${w}">${{ any: "Any time", morning: "🌅 Morning", midday: "☀️ Midday", afternoon: "🌤 Afternoon", evening: "🌙 Evening" }[w]}</button>`).join("")}</div><input id="r5addQ" placeholder="e.g. Alishan Forest Park, Jiufen Old Street…" autocomplete="off"><div id="r5addRes"></div><div id="r5addOut"></div></div>`);
  $('r5add').querySelectorAll('.r5when .pill').forEach(b => b.onclick = () => { R5ADD.when = b.dataset.w; $('r5add').querySelectorAll('.r5when .pill').forEach(x => x.classList.toggle('on', x === b)); if (R5ADD.p) r5AddPick(R5ADD.res.indexOf(R5ADD.p)) });
  $('r5addQ').oninput = e => { clearTimeout(R5ADD.t); const q = e.target.value.trim(); if (q.length < 3) { $('r5addRes').innerHTML = ''; return }
    $('r5addRes').innerHTML = '<p class="muted">🔎 Searching…</p>'; R5ADD.t = setTimeout(async () => { try { R5ADD.res = await r5PlaceSearch(q); $('r5addRes').innerHTML = R5ADD.res.map((p, i) => `<button class="r5ar" onclick="r5AddPick(${i})"><b>${r5e(p.name)}</b><span>${r5e(p.sub)}</span></button>`).join('') || '<p class="muted">No places found. Try the English or Chinese name.</p>' } catch (err) { $('r5addRes').innerHTML = '<p class="muted">Search needs internet.</p>' } }, 350) } }
function r5ItinBtn() { const pdf = document.querySelector('#route [onclick="openPdf()"]'); if (pdf && !$('r5itin')) pdf.insertAdjacentHTML('beforebegin', '<button class="act" id="r5itin" onclick="r5ItinOpen()">🌸 Open itinerary</button>') }
setInterval(() => { if ($('v-plan')?.classList.contains('on')) { r5AddMount(); r5ItinBtn() } }, 800);
(function () { const st = document.createElement('style'); st.textContent = `
.r5when{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px}.r5warn{background:#fbe7dd;color:#8a3b2a;border-radius:10px;padding:6px 10px;margin-bottom:6px;font-size:13.5px;font-weight:700}body.dark .r5warn{background:#4a2a24;color:#f3c3b6}
.r5addH{margin:0 0 4px;font-family:'Kaisei Decol',serif;color:#28546B}#r5addRes{display:grid;gap:6px;margin-top:8px}
.r5ar{display:flex;flex-direction:column;align-items:flex-start;gap:1px;min-height:48px;padding:8px 12px;border:0;border-radius:14px;background:#fffdf8;box-shadow:inset 0 0 0 1.5px #E6DCCB;text-align:left;cursor:pointer;font:600 14px Quicksand,sans-serif;color:#343B3B}
.r5ar b{color:#28546B}.r5ar span{font-size:12.5px;color:#5f6460}
.r5best{display:flex;gap:10px;align-items:flex-start;margin-top:10px;padding:12px;border-radius:16px;background:#fff8e6;border:2px dashed #E7BD68}.r5best img{width:58px;flex:none}.r5best b{color:#28546B}
body.dark .r5ar{background:#28414f;color:#F7F2E8}body.dark .r5ar b,body.dark .r5addH,body.dark .r5best b{color:#F7F2E8}body.dark .r5best{background:#2a2f36}
`; document.head.appendChild(st) })();

/* Intercity legs (> 60 km): the city estimator assumes ~20 km/h. Use HSR/train/bus speeds instead (estimate, labelled as such). */
if (typeof legInfo === 'function') { const leg0 = legInfo;
  legInfo = async function (a, b) { const km = dist(a[1], a[2], b[1], b[2]);
    if (km > 60) { const m = r5TripMin(km); return { km, walk: Math.round(km * 16), drive: Math.round(km * 1.1 + 15), transit: m, mode: 'transit', mins: m, fare: null, intercity: true } }
    return leg0.apply(this, arguments) } }

/* Fit check for stops added from Explore / ＋ Add a stop: after it lands, Akari says if another day suits it better (one tap to move). */
if (typeof pin === 'function') { const pin0 = pin; pin = function (a) { const d = curDay; const r = pin0.apply(this, arguments); setTimeout(() => r5FitCheck(d, a), 400); return r } }
async function r5FitCheck(d, a) { try { const r = D.routes[d] || [], i = r.lastIndexOf(a); if (i < 0) return; const p = { name: a[0], lat: a[1], lon: a[2] };
  r.splice(i, 1); const B = await r5BestDays(p); r.splice(i, 0, a); const best = B.opts[0], here = B.all.find(x => x.d === d); if (!best || !here || best.d === d || here.score - best.score < 40) return;
  let el = $('r5fit'); if (!el) { $('route')?.closest('.card')?.insertAdjacentHTML('beforebegin', '<div id="r5fit"></div>'); el = $('r5fit') } if (!el) return;
  el.innerHTML = `<img src="/art/ui/react/thinking.webp" alt=""><div><b>${r5e(p.name)}</b> fits better on <b>${r5e(DAYS[best.d])}</b> — ${r5Why(best, B.far)}. On ${r5e(DAYS[d])}: ${r5Why(here, B.far)}.<div class="row" style="gap:6px;margin-top:6px"><button class="act" id="r5fitMv">Move to ${r5e(DAYS[best.d])}</button><button class="pill" id="r5fitNo">Keep it</button></div></div>`;
  $('r5fitNo').onclick = () => el.remove();
  $('r5fitMv').onclick = () => { const k = (D.routes[d] || []).lastIndexOf(a); if (k >= 0) D.routes[d].splice(k, 1); (D.routes[best.d] = D.routes[best.d] || []).splice(best.pos, 0, a); save(); curDay = best.d; renderPlan(); toast(`Moved to ${DAYS[best.d]}`); el.remove() } } catch (e) { } }
(function () { const st = document.createElement('style'); st.textContent = `#r5fit{display:flex;gap:10px;align-items:flex-start;margin:0 0 14px;padding:12px;border-radius:16px;background:#fff8e6;border:2px dashed #E7BD68;font-size:14px}#r5fit img{width:54px;flex:none}#r5fit b{color:#28546B}body.dark #r5fit{background:#2a2f36}body.dark #r5fit b{color:#F7F2E8}`; document.head.appendChild(st) })();
