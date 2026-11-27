/* Art integration (PREVIEW ONLY): decorative watercolor art layered on top of existing UI. No data, routing or live-transit logic is touched. */
const ART = '/art/';
const ART_RM = matchMedia('(prefers-reduced-motion: reduce)');
const artImg = (src, cls, w, h) => `<img src="${ART}${src}" alt="" aria-hidden="true" loading="lazy" decoding="async" class="${cls}"${w ? ` width="${w}"` : ''}${h ? ` height="${h}"` : ''}>`;
document.head.insertAdjacentHTML('beforeend', `<style id="artint">
.artThumb{width:36px;height:36px;object-fit:contain;flex:0 0 36px;vertical-align:middle;margin-right:6px;border-radius:8px}
.artH{height:28px;width:auto;vertical-align:-7px;margin-right:6px}
.scene .artScene{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}
.scene .artScrim{position:absolute;inset:0;z-index:0;background:linear-gradient(180deg,#0000 30%,#0006)}
.scene.artOn>svg{opacity:0}.scene.artOn .hero,.scene.artOn .topbtns,.scene.artOn .wxbox,.scene.artOn .wxfx{z-index:2}
body.dark .scene .artScrim{background:linear-gradient(180deg,#0003 0%,#000a)}
nav button .artNav{width:24px;height:24px;display:block}
.artEmpty{display:block;margin:0 auto 6px;width:120px;height:auto}
.artBuddy{position:absolute;right:12px;bottom:-4px;width:66px;height:77px;background-repeat:no-repeat;background-size:auto 77px;pointer-events:none;z-index:2}
@media (max-width:599px){.artBuddy{display:none}}
</style>`);

/* 1. nav: line icons (labels kept) */
const NAVMAP = { today: 'today', plan: 'plan', explore: 'explore', money: 'money', docs: 'docs' };
async function artNav() { for (const [v, ic] of Object.entries(NAVMAP)) { const b = document.querySelector(`nav [data-v="${v}"] span`); if (!b || b.dataset.art) continue;
  try { const s = await (await fetch(`${ART}objects/svg/ic_${ic}.svg`)).text(); b.innerHTML = s.replace('<svg ', '<svg class="artNav" '); b.dataset.art = 1; b.dataset.l2 = 1 } catch (e) { } } }
setTimeout(artNav, 400); on('today:render', () => setTimeout(artNav, 300));

/* 2. season header (Settings → Header art) */
const ART_SEASONS = { spring: 'spring_sakura', summer: 'summer_green', autumn: 'autumn_maple', winter: 'winter_snow' };
function artSeason() { const p = localStorage.getItem('ak_season') || 'auto'; if (p === 'classic') return null; if (p !== 'auto') return p;
  const t = trip(), d = t?.start ? new Date(t.start) : new Date(), m = d.getMonth() + 1, south = (t?.base?.lat || 25) < 0;
  let s = m <= 2 || m === 12 ? 'winter' : m <= 5 ? 'spring' : m <= 8 ? 'summer' : 'autumn';
  if (south) s = { winter: 'summer', summer: 'winter', spring: 'autumn', autumn: 'spring' }[s]; return s }
function artHeader() { const sc = document.querySelector('.scene'); if (!sc) return; const s = artSeason(); sc.querySelector('.artScene')?.remove(); sc.querySelector('.artScrim')?.remove(); sc.classList.toggle('artOn', !!s); if (!s) return;
  const n = ART_SEASONS[s]; sc.insertAdjacentHTML('afterbegin', `<picture><source type="image/avif" srcset="${ART}env/web/${n}_16x9.avif"><img class="artScene" src="${ART}env/web/${n}_16x9.webp" alt="" aria-hidden="true" decoding="async"></picture><div class="artScrim"></div>`) }
setTimeout(artHeader, 300); on('today:render', () => setTimeout(artHeader, 200));
function artSettings() { const v = document.getElementById('voicePick')?.closest('.card'); if (!v || document.getElementById('artSeason')) return;
  v.insertAdjacentHTML('beforeend', `<label class="muted" style="display:block;margin-top:10px">Header art<select id="artSeason" style="width:100%">${[['auto', 'Auto (season of my trip)'], ['spring', 'Spring · sakura'], ['summer', 'Summer · green'], ['autumn', 'Autumn · maple'], ['winter', 'Winter · snow'], ['classic', 'Classic (original)']].map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label>`);
  const sel = document.getElementById('artSeason'); sel.value = localStorage.getItem('ak_season') || 'auto'; sel.onchange = () => { localStorage.setItem('ak_season', sel.value); artHeader() } }
setInterval(artSettings, 2000);

/* 3. landmark art by category — only when the place NAME/TYPE says so */
const LM = [[/airport|機場/i, 'lm_hubs_airport_terminal'], [/\bhsr\b|high speed rail|高鐵/i, 'lm_hubs_hsr_station'], [/\bmrt\b|metro|捷運/i, 'lm_hubs_mrt_station'], [/train station|railway|車站|\bstation\b/i, 'lm_hubs_train_station'], [/bus (station|terminal)|轉運站/i, 'lm_hubs_bus_terminal'], [/youbike|bike/i, 'lm_hubs_bike_dock'],
  [/night market|夜市/i, 'lm_city_night_market'], [/temple|寺|宮|廟/i, 'lm_heritage_temple'], [/shrine|torii|神社/i, 'lm_heritage_shrine_torii'], [/pagoda|塔/i, 'lm_heritage_pagoda'], [/castle|城/i, 'lm_heritage_castle'], [/old street|老街/i, 'lm_heritage_machiya_town'],
  [/hostel|guesthouse|民宿/i, 'lm_stay_guesthouse'], [/hotel|inn|飯店|旅館/i, 'lm_stay_hotel'], [/onsen|hot spring|溫泉/i, 'lm_stay_onsen'], [/ryokan/i, 'lm_stay_ryokan'], [/capsule/i, 'lm_stay_capsule_hotel'],
  [/caf[eé]|coffee|咖啡/i, 'lm_food_cafe'], [/tea|茶/i, 'lm_food_tea_house'], [/bakery|麵包/i, 'lm_food_bakery'], [/dessert|sweets|ice/i, 'lm_food_sweets_shop'], [/restaurant|noodle|ramen|dumpling|food|餐/i, 'lm_food_restaurant'],
  [/7-?eleven|familymart|convenience|便利/i, 'lm_services_convenience_store'], [/mall|department|syntrend|百貨|商場/i, 'lm_services_department_store'], [/hospital|clinic|醫院/i, 'lm_services_hospital_clinic'], [/police|警/i, 'lm_services_police_koban'], [/visitor|tourist info/i, 'lm_services_tourist_info'],
  [/waterfall|瀑布/i, 'lm_nature_waterfall'], [/mountain|peak|\bshan\b|山/i, 'lm_nature_mountains'], [/lake|湖/i, 'lm_nature_lakeside'], [/beach|coast|海/i, 'lm_nature_beach_coast'], [/trail|forest|步道/i, 'lm_nature_forest_trail'], [/park|garden|公園/i, 'lm_nature_sakura_spot'], [/bridge|橋/i, 'lm_city_bridge'], [/river|riverside|河/i, 'lm_city_riverside'], [/arcade|market|street|街/i, 'lm_city_shopping_arcade']];
const lmFor = t => { for (const [re, f] of LM) if (re.test(t)) return `landmarks/frames/${f}_s.png`; return null };
function artStops() { document.querySelectorAll('#route .row.sp > span > b:first-child').forEach(b => { const row = b.closest('.row'); if (row.dataset.art) return; row.dataset.art = 1; const nm = b.textContent.replace(/^\d+\.\s*/, ''); const f = lmFor(nm); if (f) b.insertAdjacentHTML('beforebegin', artImg(f, 'artThumb', 36, 36)) }) }
function artAc() { document.querySelectorAll('#ac > *').forEach(el => { if (el.dataset.art || !/📍/.test(el.textContent)) return; el.dataset.art = 1; const f = lmFor(el.querySelector('b')?.textContent || ''); if (f) el.insertAdjacentHTML('afterbegin', artImg(f, 'artThumb', 36, 36)) }) }
function artSaved() { document.querySelectorAll('#walCard button.pill').forEach(b => { if (b.dataset.art || !/^♡/.test(b.textContent.trim())) return; b.dataset.art = 1; const f = lmFor(b.textContent); if (f) b.insertAdjacentHTML('afterbegin', artImg(f, 'artThumb', 28, 28)) }) }
new MutationObserver(() => { artStops(); artAc(); artSaved() }).observe(document.body, { childList: true, subtree: true });

/* 4. objects next to card titles (decorative; titles keep their text) */
const OBJ = [[/^🎟️ Wallet/, 'objects/png/obj_wallet_coin_purse@1x.png'], [/Packing/, 'objects/png/obj_suitcase@1x.png'], [/Checklist/, 'objects/png/obj_passport@1x.png'], [/Wallet$|🔐/, 'objects/png/obj_passport@1x.png'], [/EasyCard/, 'objects/png/badge_mrt@1x.png'], [/Budget/, 'objects/png/ui_round_money@1x.png'], [/Weather/, 'objects/png/obj_umbrella@1x.png'], [/Emergency/, 'objects/png/obj_first_aid_kit@1x.png'], [/Mandarin|phrases/i, 'objects/png/obj_travel_journal@1x.png']];
function artTitles() { document.querySelectorAll('.card > h2').forEach(h => { if (h.dataset.art) return; const t = h.textContent.trim(); const m = OBJ.find(([re]) => re.test(t)); if (!m) return; h.dataset.art = 1;
  h.innerHTML = h.innerHTML.replace(/^[\p{Extended_Pictographic}️‍]+\s*/u, ''); h.insertAdjacentHTML('afterbegin', artImg(m[1], 'artH')) }) }
setInterval(artTitles, 1500);

/* 5. Akari: welcome/empty state + small idle buddy on desktop header */
function artAkari() { const e = document.querySelector('#todayCard .empty svg'); if (e && !e.dataset.art) { e.dataset.art = 1; e.outerHTML = artImg('objects/png/companion_extra_akari_waving@2x.png', 'artEmpty') }
  const sc = document.querySelector('.scene'); if (sc && !sc.querySelector('.artBuddy') && !ART_RM.matches) { const d = document.createElement('div'); d.className = 'artBuddy'; d.style.backgroundImage = `url(${ART}akari/akari_idle.png)`; sc.appendChild(d); let k = 0; setInterval(() => { k = (k + 1) % 4; d.style.backgroundPosition = `-${k * 66}px 0` }, 320) } }
setTimeout(artAkari, 600); on('today:render', () => setTimeout(artAkari, 300));
