/* Revision 5 · PHASE C (PREVIEW ONLY): Explore = map-first.
   Phone: Map view by default, tall real Leaflet map, sticker categories, watercolor intro only while map/search load.
   Desktop: existing split (list | sticky map) kept. Uses the existing search (#q), categories (#nearCats), map, place head and
   live transit; nothing is replaced or removed. Real tiles, coordinates and routes stay real. */
const R5X = { intro: false };
const R5CAT = { cafe: 'util_coffee', food: 'util_bento_box', hobby: 'obj_game_console', gifts: 'obj_handbag', clothes: 'obj_hat', nature: 'decor_bonsai', market: 'util_lantern', bike: 'ui_round_bike', stations: 'ui_round_bus' };
function r5Explore() { const v = $('v-explore'); if (!v) return;
  // phone: open on the map (the existing Map/List switch keeps working)
  if (innerWidth < 1100 && !R5X.seg) { R5X.seg = 1; document.body.classList.remove('l2list'); document.querySelector('.l2seg [data-m="map"],.l2seg button:last-child')?.classList.add('on') }
  // a place to start from: the stay (no weather announcement, no voice)
  try { if (!curPlace && trip()?.base?.lat) { const b = trip().base; curPlace = { name: b.name || 'Your stay', lat: b.lat, lon: b.lon, sub: 'Your stay' }; showPlace() } } catch (e) { }
  // sticker categories (art added to the existing buttons)
  document.querySelectorAll('#nearCats>button').forEach(b => { if (b.querySelector('.r5ci')) return; const k = b.dataset.k || (b.getAttribute('onclick') || '').match(/nearCat='(\w+)'/)?.[1]; if (!k || !R5CAT[k]) return;
    b.dataset.r5 = 1; const ic = b.querySelector('.ci'); const img = `<img class="r5ci" src="/art/objects/png/${R5CAT[k]}@2x.png" alt="">`; if (ic) ic.innerHTML = img; else b.insertAdjacentHTML('afterbegin', img) });
  // fold the long helper paragraph into one line
  const ph = $('placeHead')?.querySelector('p.muted'); if (ph && !ph.dataset.r5) { ph.dataset.r5 = 1; ph.classList.add('r5one'); ph.title = ph.textContent }
  try { if (typeof map !== 'undefined' && map && map.invalidateSize && !R5X.inv) { R5X.inv = 1; setTimeout(() => map && map.invalidateSize(), 80); setTimeout(() => { if (!map) return; map.invalidateSize(); if (curPlace) map.setView([curPlace.lat, curPlace.lon], 15) }, 600) } } catch (e) { }
  r5Intro() }
function r5Intro() { if (R5X.intro || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const m = $('map'); if (!m || !$('v-explore').classList.contains('on')) return;
  try { if (sessionStorage.getItem('r5xi')) return; sessionStorage.setItem('r5xi', 1) } catch (e) { } R5X.intro = true;
  const o = document.createElement('div'); o.className = 'r5xi'; o.setAttribute('aria-hidden', 'true');
  o.innerHTML = `<img src="/art/ui/explore_intro.webp" alt=""><div><b>Explore</b><span>Finding places near you…</span><i></i></div>`; o.style.cssText = 'inset:0;z-index:1000'; m.appendChild(o);
  const t0 = Date.now(), done = () => { if (o.classList.contains('out')) return; o.classList.add('out'); setTimeout(() => o.remove(), 700) };
  const chk = setInterval(() => { const ok = typeof map !== 'undefined' && map && document.querySelectorAll('#map .leaflet-tile-loaded').length > 3; if ((ok && Date.now() - t0 > 900) || Date.now() - t0 > 5000) { clearInterval(chk); done() } }, 150) }
document.addEventListener('click', e => { if (e.target.closest('nav [data-v="explore"]')) setTimeout(r5Explore, 120) });
on('nearby:start', () => setTimeout(r5Explore, 50)); setInterval(() => { if ($('v-explore')?.classList.contains('on')) r5Explore() }, 1500);
(function () { const st = document.createElement('style'); st.textContent = `
#v-explore .card:first-child>h2{display:none}
@media (max-width:1099px){
 #v-explore>.card:first-child{display:flex;flex-direction:column}
 #v-explore>.card:first-child>.row:first-of-type{order:0}#ac{order:1}
 #v-explore>.card:first-child>.l2seg{order:2;align-self:flex-start;margin:6px 0}
 #nearCats{order:3}#map{order:4}#gmap{order:4}#near{order:5}
 #placeHead{order:6;margin-top:12px;padding-top:12px;border-top:2px dashed #E6DCCB}
 #v-explore>.card:first-child>.row:has(#gmapBtn){order:7}
}
body:not(.dark) #v-explore #q{min-height:52px!important;border-radius:999px!important;padding-left:44px!important;background:#fffdf8 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='10' cy='10' r='6.5' fill='none' stroke='%2328546B' stroke-width='2.4'/%3E%3Cpath d='M15 15l5 5' stroke='%2328546B' stroke-width='2.4' stroke-linecap='round'/%3E%3C/svg%3E") 16px 50%/20px no-repeat!important;box-shadow:0 3px 0 #E6DCCB,0 8px 18px #28546b14}
#v-explore #q::placeholder{color:#6b706c}
#nearCats>button{background:#fffdf8!important;border:0!important;box-shadow:0 2px 0 #E6DCCB!important;color:#28546B!important}
#nearCats>button.on{background:#28546B!important;color:#fff!important;box-shadow:0 3px 0 #1b3b4c!important}
#nearCats .r5ci{width:34px;height:34px;object-fit:contain}#nearCats>button:nth-child(odd) .r5ci{transform:rotate(-5deg)}#nearCats>button:nth-child(even) .r5ci{transform:rotate(5deg)}
#nearCats>button.on .r5ci{filter:drop-shadow(0 0 2px #fff)}
.r5one{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:6px 2px!important;font-size:13px}
@media (max-width:1099px){body:not(.l2list) #v-explore #map{height:min(54vh,520px)!important;border-radius:22px!important;border:5px solid #fff;box-shadow:0 3px 0 #D9CFBC,0 10px 24px #28546b22}}
#map{position:relative}
.r5xi{position:absolute;z-index:500;inset:auto;left:0;right:0;border-radius:22px;overflow:hidden;transition:opacity .6s ease;pointer-events:none}
#map+.r5xi,#l2pane .r5xi{top:0;bottom:0}
.r5xi img{display:block;width:100%;height:100%;object-fit:cover;object-position:60% 55%}
.r5xi div{position:absolute;left:0;right:0;top:0;padding:18px 20px;background:linear-gradient(#F7F2E8f0,#F7F2E800)}
.r5xi b{display:block;font:700 28px 'Kaisei Decol',serif;color:#28546B}.r5xi span{font:700 15px Quicksand,sans-serif;color:#3C6E86}
.r5xi i{display:block;width:min(220px,55%);height:6px;margin-top:10px;border-radius:9px;background:#ffffffaa;overflow:hidden}.r5xi i:after{content:"";display:block;height:100%;width:40%;background:#E98B73;border-radius:9px;animation:r5bar 1.2s ease-in-out infinite alternate}@keyframes r5bar{to{transform:translateX(150%)}}
.r5xi.out{opacity:0}
#placeHead h2,#placeHead h3{font-family:'Kaisei Decol',serif;color:#28546B}
`; document.head.appendChild(st) })();
