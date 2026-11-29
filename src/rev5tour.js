/* Revision 5 (PREVIEW ONLY): quick tour — Akari stands beside each highlighted spot and points at it.
   Runs once after the loading screen (per device, preview storage), can be replayed from the Docs sheet.
   Skip / Back / Next, Esc closes, arrow keys move; reduced motion = no bounce. Only highlights; never clicks anything for you. */
const R5T = [   // [selector, title, text, tab to show first]
  ['nav [data-v="today"]', 'Today', 'Your day at a glance: next stop, when to leave, and what to bring.', 'today'],
  ['#r5Home .r5next', 'Your next stop', 'Leave-by time and directions. Tap Directions and I’ll walk you there.', 'today'],
  ['nav [data-v="plan"]', 'Plan', 'Your travel diary. Tap a day stamp, drag stops to reorder, or let me Suggest a day.', 'plan'],
  ['#r5add', 'Add any place', 'Type any place and pick Morning, Midday, Afternoon or Evening. I’ll find the best day and time, and tell you if another day suits it better.', 'plan'],
  ['#atBar', 'Times adjust themselves', 'Set a time on any stop with ✏️ (🔒 = your time) and I re-time the rest of the day. Far trips get early starts and travel back.', 'plan'],
  ['#r5itin', 'Your itinerary page', 'Opens a pretty itinerary in your browser. Save it as a PDF or download it to share.', 'plan'],
  ['nav [data-v="explore"]', 'Explore', 'Search the map, pick a sticker category, and tap a place for directions and live transit.', 'explore'],
  ['nav [data-v="money"]', 'Wallet', 'My backpack: tickets & places, money, shopping and documents.', 'money'],
  ['nav [data-v="docs"]', 'Docs, any time', 'Passport, tickets, packing, phrases and the translator — one tap from anywhere, even offline.', 'today'],
  ['#r5gm', 'Bookings from Gmail', 'Connect once and I’ll keep finding your flights & stays until your trip is over. Read-only, and you can turn it off any time.', 'docs'],
  ['#r5talk', 'Translator', 'Talk with anyone — I translate both ways.', 'today'],
  ['#sync', 'Where your trip is saved', 'This phone, or your Google Drive when you connect it.', 'today'],
  ['#themeBtn', 'Light or dark', 'Switch to the night theme for evening walks.', 'today'],
  ['#setBtn', 'Settings', 'Trip dates, sharing, backups and more. That’s it — let’s go! 🌸', 'today']];
function r5TourTab(t) { if (!t) return; if (t === 'docs') { try { r5ShowDocs() } catch (e) { } return } const b = document.querySelector(`nav [data-v="${t}"]`); if (b && !b.classList.contains('on')) b.click() }
let R5TI = -1;
function r5TourStart() { if (R5TI >= 0) return; if ($('akSplash') || $('akStory') || $('akOn')) return setTimeout(r5TourStart, 800);
  try { localStorage.setItem('ak_tour5', '2') } catch (e) { } document.querySelector('nav [data-v="today"]')?.click(); scrollTo(0, 0);
  document.body.insertAdjacentHTML('beforeend', `<div id="r5Tour" role="dialog" aria-modal="true" aria-live="polite"><div class="r5spot"></div>
    <div class="r5guide"><img class="r5tak" alt=""><div class="r5card"><b></b><p></p><div class="r5tb"><button class="r5skip">Skip</button><span class="r5n"></span><button class="r5prev pill">‹</button><button class="r5next act">Next ›</button></div></div></div></div>`);
  const T = $('r5Tour'); T.querySelector('.r5skip').onclick = r5TourEnd; T.querySelector('.r5prev').onclick = () => r5TourGo(R5TI - 1); T.querySelector('.r5next').onclick = () => r5TourGo(R5TI + 1);
  T.addEventListener('keydown', e => { if (e.key === 'Escape') r5TourEnd(); if (e.key === 'ArrowRight') r5TourGo(R5TI + 1); if (e.key === 'ArrowLeft') r5TourGo(R5TI - 1) });
  addEventListener('resize', r5TourPlace); r5TourGo(0) }
function r5TourGo(i) { const steps = R5T.filter(s => !!document.querySelector(s[0]) || s[3] === 'plan' || s[3] === 'docs');
  if (i >= steps.length) return r5TourEnd(); R5TI = Math.max(0, i); const [sel, h, p, tab] = steps[R5TI], T = $('r5Tour'); r5TourTab(tab);
  T.dataset.sel = sel; T.querySelector('.r5card b').textContent = h; T.querySelector('.r5card p').textContent = p;
  T.querySelector('.r5n').textContent = `${R5TI + 1} / ${steps.length}`; T.querySelector(".r5prev").style.visibility = R5TI === 0 ? "hidden" : "";
  T.querySelector('.r5next').textContent = R5TI === steps.length - 1 ? 'Let’s go! ✨' : 'Next ›';
  const im = T.querySelector(".r5tak"); im.src = `/art/ui/react/${R5TI === steps.length - 1 ? 'jump' : R5TI === 0 ? 'hello' : 'point'}.webp`;
  setTimeout(() => { const el = document.querySelector(sel); if (!el) return r5TourGo(R5TI + 1); const b = el.getBoundingClientRect(); if (b.bottom > innerHeight || b.top < 0) el.scrollIntoView({ block: 'center' }); setTimeout(r5TourPlace, 80) }, tab ? 450 : 0); T.querySelector('.r5next').focus() }
function r5TourPlace() { const T = $('r5Tour'); if (!T) return; const el = document.querySelector(T.dataset.sel); if (!el) return;
  const r = el.getBoundingClientRect(), pad = 8, sp = T.querySelector('.r5spot'), g = T.querySelector('.r5guide'), im = T.querySelector(".r5tak");
  sp.style.cssText = `left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px`;
  const gw = Math.min(330, innerWidth - 24), below = r.top < innerHeight * .45; const cx = r.left + r.width / 2;
  let left = Math.min(Math.max(12, cx - gw / 2), innerWidth - gw - 12);
  g.style.width = gw + 'px'; g.style.left = left + 'px'; g.style.top = below ? (r.bottom + pad + 10) + 'px' : ''; g.style.bottom = below ? '' : (innerHeight - r.top + pad + 10) + 'px';
  g.classList.toggle('up', below);
  // Akari stands on the side away from the target and points toward it (sprite points to her right → mirror when target is to her left)
  const akRight = cx < innerWidth / 2; g.classList.toggle('akr', akRight); im.style.transform = akRight ? 'scaleX(-1)' : 'none' }
function r5TourEnd() { $('r5Tour')?.remove(); r5TourTab('today'); scrollTo(0, 0); R5TI = -1; removeEventListener('resize', r5TourPlace); try { r5React('save', 1500) } catch (e) { } }
window.r5TourStart = r5TourStart;
// first visit after the loading screen; replay button in the Docs sheet
setTimeout(() => { try { if (localStorage.getItem('ak_tour5') !== '2') r5TourStart() } catch (e) { } }, 2500);
setInterval(() => { const d = document.querySelector('#r5Docs .r5all'); if (d && !$('r5TourBtn')) d.insertAdjacentHTML('beforebegin', '<button id="r5TourBtn" class="pill" style="width:100%;margin-top:10px">✨ Quick tour with Akari</button>'), $('r5TourBtn').onclick = () => { r5Docs(false); setTimeout(r5TourStart, 300) } }, 1000);
(function () { const st = document.createElement('style'); st.textContent = `
#r5Tour{position:fixed;inset:0;z-index:9500}
.r5spot{position:fixed;border-radius:18px;box-shadow:0 0 0 3px #E7BD68,0 0 0 9999px #14262fa6;transition:all .35s cubic-bezier(.3,1.2,.5,1);pointer-events:none}
.r5guide{position:fixed;display:flex;align-items:flex-end;gap:6px;transition:top .35s,bottom .35s,left .35s}
.r5guide.akr{flex-direction:row-reverse}
.r5tak{width:84px!important;height:auto;flex:none;filter:drop-shadow(0 6px 10px #0005);animation:r5tb 1.4s ease-in-out infinite}
@keyframes r5tb{50%{translate:0 -5px}}
.r5card{flex:1;background:#fffdf8;border-radius:20px;padding:14px 14px 10px;box-shadow:0 10px 30px #0004;color:#343B3B;position:relative}
.r5card b{display:block;font:700 18px 'Kaisei Decol',serif;color:#28546B;margin-bottom:4px}.r5card p{margin:0 0 10px;font:600 14.5px/1.45 Quicksand,sans-serif}
.r5tb{display:flex;align-items:center;gap:6px}.r5tb .r5n{flex:1;white-space:nowrap;text-align:center;font:700 12px Quicksand,sans-serif;color:#5f6460}
.r5skip{min-height:44px;border:0;background:transparent;color:#3C6E86;font:700 14px Quicksand,sans-serif;padding:0 6px;cursor:pointer}
.r5tb .pill{min-width:44px;justify-content:center}.r5tb .act{min-height:44px}
body.dark .r5card{background:#1f3340;color:#F7F2E8}body.dark .r5card b{color:#F7F2E8}
@media (prefers-reduced-motion:reduce){.r5tak{animation:none}.r5spot,.r5guide{transition:none}}
/* bigger header buttons */
.scene .topbtns>button{width:48px!important;height:48px!important;min-width:48px}.scene .topbtns .r5svg{width:30px!important;height:30px!important}
#sync{height:48px!important;min-height:48px!important;font-size:14px!important}#sync .r5svg{width:28px!important;height:28px!important}
@media (max-width:620px){.scene.r5on .topbtns{gap:5px!important;right:6px!important}.scene.r5on .topbtns>button{width:46px!important;height:46px!important;min-width:46px}.scene.r5on .topbtns .r5svg{width:29px!important;height:29px!important}#sync{height:46px!important;min-height:46px!important;padding:0 10px 0 6px!important;font-size:13px!important}#sync .r5svg{width:27px!important;height:27px!important}}
@media (max-width:359px){#sync span{display:none}#sync{width:46px!important;padding:0!important;justify-content:center}}
`; document.head.appendChild(st) })();
