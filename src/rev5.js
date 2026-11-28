/* Revision 5 (PREVIEW ONLY) · Phase A tokens. Approved: darker muted text for AA contrast. */
(function () { const st = document.createElement('style'); st.id = 'rev5Tokens';
  st.textContent = ':root{--mut:#5f6460;--r5-paper:#F7F2E8;--r5-teal:#28546B;--r5-moss:#9CAF88;--r5-gold:#E7BD68;--r5-coral:#E98B73;--r5-text:#343B3B;--r5-muted:#5f6460}.muted{color:#5f6460}';
  document.head.appendChild(st) })();

/* ---- Phase A shell (approved option A): Today · Plan · [Docs passport button] · Explore · Wallet ----
   Docs opens a bottom sheet over any tab with one-tap shortcuts into the Docs view; Wallet = current Money view
   (Tickets/Shopping/Documents collections arrive in Phase E). No feature removed. */
const R5I = '/art/objects/png/';
const R5DOCS = [['🛂', 'Passport & entry', '#r3Visa'], ['🎫', 'Tickets', '#walCard'], ['📬', 'My bookings', 'My bookings'], ['🧳', 'Packing', 'Packing'],
  ['✅', 'Checklist', 'Checklist'], ['🗣', 'Phrases', 'phrases'], ['🌐', 'Translator', '!translator'], ['🧭', 'My trips', 'My trips'], ['🔗', 'Official links', 'Official links'], ['⚙️', 'Settings & sync', 'Sync & settings']];
function r5Find(key) { if (key[0] === '#') return document.querySelector(key); const q = key.toLowerCase();
  const h = [...document.querySelectorAll('#v-docs h2, #v-docs h3, #v-docs summary, #v-docs legend')].find(e => e.textContent.toLowerCase().includes(q)); if (!h) return null;
  let d = h.closest('details'); while (d) { d.open = true; d = d.parentElement?.closest('details') } return h.closest('.card') || h }
function r5Docs(open) { let s = $('r5Docs');
  if (!s) { document.body.insertAdjacentHTML('beforeend', `<div id="r5DocsDim" hidden></div><div id="r5Docs" role="dialog" aria-modal="true" aria-label="Documents" hidden><div class="grab" aria-hidden="true"></div>
    <div class="r5dh"><img src="${R5I}obj_passport@2x.png" alt=""><h2>Documents</h2><button class="r5x" aria-label="Close">✕</button></div>
    <div class="r5dg">${R5DOCS.map((d, i) => `<button data-i="${i}"><span>${d[0]}</span>${d[1]}</button>`).join('')}</div>
    <button class="r5all">Open all documents ›</button><p class="muted r5n">Saved on this device · works offline</p></div>`);
    s = $('r5Docs'); const close = () => r5Docs(false);
    $('r5DocsDim').onclick = close; s.querySelector('.r5x').onclick = close; addEventListener('keydown', e => { if (e.key === 'Escape' && !s.hidden) close() });
    s.querySelector('.r5all').onclick = () => { close(); r5ShowDocs() };
    s.querySelectorAll('.r5dg button').forEach(b => b.onclick = () => { close(); const k = R5DOCS[+b.dataset.i][2]; if (k === '!translator') { const f = $('talkFab'); if (f) f.click(); else r5ShowDocs('phrases'); return } r5ShowDocs(k) });
    let y0 = null; s.addEventListener('touchstart', e => y0 = e.touches[0].clientY, { passive: true }); s.addEventListener('touchend', e => { if (y0 != null && e.changedTouches[0].clientY - y0 > 70) close(); y0 = null }) }
  s.hidden = $('r5DocsDim').hidden = !open; if (open) s.querySelector('.r5dg button').focus() }
function r5ShowDocs(key) { // switch to the Docs view without the tab-bar highlight moving off the user's tab
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === 'v-docs')); document.querySelectorAll('nav button').forEach(x => x.classList.toggle('on', x.dataset.v === 'docs'));
  scrollTo(0, 0); try { rememberView() } catch (e) { }
  if (key) { let n = 0; const go = () => { const c = r5Find(key); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'start' }); c.classList.add('r5hl'); setTimeout(() => c.classList.remove('r5hl'), 1600) } else if (++n < 15) setTimeout(go, 150); else toast('Opened Docs — scroll to find it') }; setTimeout(go, 80) } }
r3Nav = function () { const nav = document.querySelector('nav'); if (!nav) return; const b = k => nav.querySelector(`[data-v="${k}"]`);
  ['today', 'plan', 'docs', 'explore', 'money'].forEach(k => { const x = b(k); if (x) nav.appendChild(x) });
  const L = { today: ['Today', 'ui_round_today'], plan: ['Plan', 'ui_round_calendar'], docs: ['Docs', 'obj_passport'], explore: ['Explore', 'ui_round_search'], money: ['Wallet', 'ui_round_bag'] };
  Object.entries(L).forEach(([k, [t, ic]]) => { const x = b(k); if (!x || x.dataset.r5) return; x.dataset.r5 = 1; x.style.display = ''; x.innerHTML = `<span class="r5ic" data-art="1"><img src="${R5I}${ic}@2x.png" alt=""></span>${t}`; x.setAttribute('aria-label', t) });
  const d = b('docs'); if (d) { d.classList.add('r5fab'); d.onclick = e => { e.preventDefault(); r5Docs(true) } }
  nav.classList.add('r5nav'); nav.style.gridTemplateColumns = '' };
(function () { const st = document.createElement('style'); st.textContent = `
nav.r5nav{display:grid!important;grid-template-columns:repeat(5,1fr);align-items:end;background:#fffdf8f2;border-top:0;box-shadow:0 -1px 0 #D9CFBC,0 -8px 20px #28546b12}
nav.r5nav button{min-height:52px;font:700 12px Quicksand,sans-serif;color:#5f6460;gap:2px}nav.r5nav button.on{color:#28546B}
nav.r5nav .r5ic img{width:28px;height:28px;filter:grayscale(.55) opacity(.8)}nav.r5nav button.on .r5ic img{filter:none}
nav.r5nav button.on:not(.r5fab):after{content:"";width:18px;height:3px;border-radius:2px;background:#E98B73}
nav.r5nav .r5fab .r5ic{width:60px;height:60px;margin-top:-28px;border-radius:50%;background:#28546B;display:grid;place-items:center;box-shadow:0 0 0 5px #fffdf8,0 8px 18px #28546b55}
nav.r5nav .r5fab .r5ic img{width:38px;height:38px;filter:none}nav.r5nav .r5fab{color:#28546B}
nav.r5nav button:focus-visible{outline:3px solid #E7BD68;outline-offset:2px;border-radius:12px}
#r5DocsDim{position:fixed;inset:0;background:#28546b40;z-index:69}nav.r5nav{z-index:72!important}
#r5Docs{position:fixed;left:0;right:0;bottom:calc(64px + env(safe-area-inset-bottom));z-index:70;max-height:calc(100vh - 140px);overflow:auto;max-width:560px;margin:auto;background:#fffdf8;border-radius:24px 24px 0 0;box-shadow:0 -10px 30px #28546b33;padding:10px 16px 38px}
#r5Docs .grab{width:42px;height:5px;border-radius:3px;background:#D9CFBC;margin:0 auto 10px}
.r5dh{display:flex;align-items:center;gap:10px}.r5dh img{width:42px}.r5dh h2{margin:0;font-family:'Kaisei Decol',serif;color:#28546B}
.r5x{margin-left:auto;width:44px;height:44px;border-radius:50%;border:0;background:#F7F2E8;font-size:18px;color:#28546B;cursor:pointer}
.r5dg{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;margin-top:12px}
.r5dg button{min-height:78px;border:0;border-radius:16px;background:#F7F2E8;font:700 13px Quicksand,sans-serif;color:#28546B;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;cursor:pointer;padding:6px}
.r5dg button span{font-size:24px}.r5all{width:100%;min-height:48px;margin-top:10px;border:0;border-radius:999px;background:#28546B;color:#fff;font:700 15px Quicksand,sans-serif;cursor:pointer}
.r5n{text-align:center;font-size:13px;margin:8px 0 0}.r5hl{box-shadow:0 0 0 3px #E7BD68!important;transition:box-shadow .3s}
@media (min-width:900px){nav.r5nav{display:flex!important;flex-direction:column;justify-content:flex-start;align-items:stretch;gap:6px;padding:28px 6px!important;box-shadow:1px 0 0 #D9CFBC!important}nav.r5nav button{flex:0 0 auto;min-height:64px}nav.r5nav .r5fab .r5ic{margin-top:0;width:54px;height:54px}nav.r5nav button.on:not(.r5fab):after{display:none}nav.r5nav button.on{background:#EFE7D6;border-radius:14px}#r5Docs{bottom:auto;top:50%;transform:translateY(-50%);border-radius:24px;padding-bottom:20px}}
/* loading-screen look carried inside: paper, watercolor wash, soft cards */
body:not(.dark){background:#F7F2E8 url(/art/ui/paper_wash.webp) center top/cover fixed!important}
body:not(.dark) .card{background:#fffdf8f0!important;border:0!important;border-radius:20px!important;box-shadow:0 2px 0 #E6DCCB,0 8px 22px #28546b14!important}
.card>h2{color:#28546B}
`; document.head.appendChild(st) })();

/* ---- Quick visual refresh (approved): loading-scene watercolor header + Akari per tab, playful buttons & inputs,
   one-line tips, airier cards. Pure presentation: no feature, handler or data path changed. Header-art setting kept. */
const R5W = '/art/loading/web/', R5U = '/art/ui/';
const R5AK = { today: 'wave', plan: 'map_stand', explore: 'cheer_hop', money: 'straps_stand_c', docs: 'happy_stand_a' };
const R5SAY = { today: 'Ready for today?', plan: 'Let’s plan an adventure!', explore: 'Where to next?', money: 'Budget check!', docs: 'All packed?' };
const r5ArtOrig = typeof artHeader === 'function' ? artHeader : null;
function r5Tab() { return document.querySelector('nav button.on')?.dataset.v || 'today' }
artHeader = function () { const sc = document.querySelector('.scene'); if (!sc) return; const pref = localStorage.getItem('ak_season');
  if (pref && pref !== 'auto' && pref !== 'atlas') { sc.querySelector('.r5hd')?.remove(); sc.classList.remove('r5on'); return r5ArtOrig && r5ArtOrig() }
  sc.querySelector('.artScene')?.closest('picture')?.remove(); sc.querySelector('.artScrim')?.remove(); sc.classList.remove('artOn'); sc.classList.add('r5on');
  if (!sc.querySelector('.r5hd')) sc.insertAdjacentHTML('afterbegin', `<div class="r5hd" aria-hidden="true"><picture><source media="(min-width:900px)" srcset="${R5U}header_wide.webp"><img class="r5bg" src="${R5U}header_phone.webp" alt="" decoding="async"></picture><div class="r5scrim"></div><div class="r5akw"><span class="r5say"></span><img class="r5ak" alt="" decoding="async"></div></div>`);
  r5Akari() };
function r5Akari() { const v = r5Tab(), im = document.querySelector('.r5ak'); if (!im) return; const src = `${R5W}p_${R5AK[v] || 'wave'}.webp`;
  if (!im.src.endsWith(src)) { im.src = src; const s = document.querySelector('.r5say'); s.textContent = R5SAY[v] || ''; s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop') } }
document.addEventListener('click', e => { if (e.target.closest('nav button')) setTimeout(r5Akari, 30) });
setInterval(() => { const e = document.querySelector('#todayCard .artEmpty'); if (e && !e.dataset.r5) { e.dataset.r5 = 1; e.src = R5W + 'p_wave.webp'; e.style.height = '120px'; e.style.width = 'auto' } }, 1200);
setTimeout(artHeader, 350); on('today:render', () => setTimeout(artHeader, 260));
// header-art setting: add the new watercolor as the default choice
setInterval(() => { const sel = document.getElementById('artSeason'); if (sel && !sel.querySelector('[value="atlas"]')) { sel.insertAdjacentHTML('afterbegin', '<option value="atlas">Akari Atlas watercolor (new)</option>'); if (!localStorage.getItem('ak_season') || localStorage.getItem('ak_season') === 'auto') sel.value = 'atlas' } }, 1500);
// tips: one line; tap the text to read it all
document.addEventListener('click', e => { const t = e.target.closest('.tabHint > span'); if (t) t.parentNode.classList.toggle('open') });
(function () { const st = document.createElement('style'); st.textContent = `
body:not(.dark) .scene{position:relative!important;height:clamp(150px,22vw,200px)!important;background:#F7F2E8}
.scene.r5on>svg,.scene.r5on .wxfx{display:none}
.r5hd{position:absolute;inset:0;z-index:0}.r5hd picture,.r5bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:0% 60%}
.r5scrim{position:absolute;inset:0;background:linear-gradient(90deg,#F7F2E8f0 0%,#F7F2E8c0 34%,#F7F2E800 62%),linear-gradient(0deg,#F7F2E8 0%,#F7F2E800 34%)}
.r5akw{position:absolute;right:clamp(8px,4vw,64px);bottom:0;height:68%;display:flex;align-items:flex-end;gap:4px}
.r5ak{height:100%;width:auto;max-height:136px;animation:r5bob 3.2s ease-in-out infinite;transform-origin:50% 100%}
@keyframes r5bob{50%{transform:translateY(-4px) rotate(1deg)}}
.r5say{align-self:flex-start;margin-top:12%;background:#fffdf8;color:#28546B;font:700 13px Quicksand,sans-serif;padding:6px 11px;border-radius:16px 16px 4px 16px;box-shadow:0 3px 10px #28546b22;white-space:nowrap}
.r5say.pop{animation:r5pop .45s cubic-bezier(.3,1.6,.5,1)}@keyframes r5pop{from{transform:scale(.4);opacity:0}}
.scene.r5on .hero{z-index:2;color:#28546B!important;text-shadow:0 0 10px #F7F2E8,0 0 2px #F7F2E8!important;left:clamp(14px,3vw,40px)!important;bottom:clamp(12px,2vw,22px)!important}
.scene.r5on .hero h1{color:#28546B!important;font-size:clamp(22px,3.4vw,34px)!important}.scene.r5on .hero .brand{color:#5f6460}
.scene.r5on .wxbox{z-index:2;color:#28546B!important;background:#fffdf8d9;border-radius:14px;padding:4px 10px;text-shadow:none!important}
.scene.r5on .topbtns{z-index:3}.scene.r5on .topbtns>*{background:#fffdf8e6!important;color:#28546B!important;box-shadow:0 2px 8px #28546b1f}
.scene.r5on .artBuddy{display:none!important}
.scene.r5on .wxbox{position:absolute!important;top:58px!important;right:12px!important;bottom:auto!important;left:auto!important;font-size:13px}
@media (min-width:900px){.r5scrim{background:linear-gradient(90deg,#F7F2E8e6 0%,#F7F2E880 22%,#F7F2E800 40%),linear-gradient(0deg,#F7F2E8 0%,#F7F2E800 30%)}.scene.r5on .wxbox{right:clamp(170px,14vw,240px)!important}}
@media (max-width:420px){.r5say{display:none}.scene.r5on .wxbox{display:none}}
/* airier layout */
body:not(.dark) .wrap{max-width:760px}
body:not(.dark) .card{padding:18px!important;margin:16px 0!important;border-radius:24px!important;box-shadow:0 1px 0 #E6DCCB,0 10px 26px #28546b0f!important}
.card>h2{font-size:clamp(18px,2.2vw,21px);letter-spacing:.2px;margin-bottom:10px}
/* playful buttons */
body:not(.dark) .act{min-height:44px;border-radius:999px!important;background:#28546B!important;color:#fff!important;padding:0 20px!important;font:700 15px Quicksand,sans-serif!important;box-shadow:0 3px 0 #1b3b4c!important;transition:transform .12s,box-shadow .12s}
body:not(.dark) .act:active{transform:translateY(2px);box-shadow:0 1px 0 #1b3b4c!important}
body:not(.dark) .pill{min-height:40px;border-radius:999px!important;background:#fffdf8!important;color:#28546B!important;border:1.5px solid #D9CFBC!important;box-shadow:0 2px 0 #E6DCCB!important;padding:0 14px!important;font:700 14px Quicksand,sans-serif!important}
body:not(.dark) .pill.on,body:not(.dark) .pill[aria-pressed="true"]{background:#28546B!important;color:#fff!important;border-color:#28546B!important}
body:not(.dark) input:not([type=checkbox]):not([type=radio]):not([type=range]),body:not(.dark) select,body:not(.dark) textarea{min-height:44px;border-radius:14px!important;border:1.5px solid #D9CFBC!important;background:#fffdf8!important;padding:10px 12px!important;font-size:16px!important}
body:not(.dark) input:focus,body:not(.dark) select:focus,body:not(.dark) textarea:focus,.act:focus-visible,.pill:focus-visible{outline:3px solid #E7BD68!important;outline-offset:1px}
input[type=checkbox]{accent-color:#9CAF88;width:20px;height:20px}
/* tips folded to one line */
.tabHint{min-height:44px;background:#fffdf8!important;border:1.5px dashed #E7BD68;border-radius:999px!important;padding:2px 4px 2px 14px!important;margin:4px 0 12px!important;font-size:14px!important}
.tabHint>span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;color:#343B3B}
.tabHint.open{border-radius:18px!important;align-items:flex-start;padding:10px 6px 10px 14px!important}.tabHint.open>span{white-space:normal}
.tabHint button{width:44px;height:40px;padding:0!important;border-radius:999px!important;background:transparent!important;font-size:0!important;flex:none}
.tabHint button:after{content:"✕";font:700 16px Quicksand,sans-serif;color:#5f6460}
@media (prefers-reduced-motion:reduce){.r5ak,.r5say.pop{animation:none}}
`; document.head.appendChild(st) })();

/* ---- Akari, the reactive mascot (header). She reacts to what the user does; she never shows data or claims status.
   tab → home pose · scrolling → walks (HD walk cycle) · idle 25 s → rests / writes in her journal · saved/added → jumps ·
   offline/error → thinking · photo/scan → camera · back online → excited · tap her → she cheers.
   Sticker poses (≈290 px art) are shown ≤ 96 px tall on phones and ≤ 120 px on desktop so they stay sharp on 3× screens. */
const R5R = '/art/ui/react/';
const R5HOME = { today: ['hello', 'Ready for today?'], plan: ['map', 'Let’s plan an adventure!'], explore: ['point', 'Ooh, what’s over there?'], money: ['phone', 'Checking our budget!'], docs: ['smile', 'Everything’s packed?'] };
const R5REACT = { save: ['jump', 'Yay, saved!'], add: ['excited', 'Added!'], think: ['thinking', 'Hmm… no signal?'], cam: ['camera', 'Say cheese!'], online: ['excited', 'Back online!'], tap: ['wave', 'Hi there!'], tap2: ['jump', 'Wheee!'], tap3: ['excited', 'Let’s explore!'], rest: ['rest', 'Taking a little break…'], journal: ['journal', 'Writing in my journal…'], wake: ['excited', 'Oh! Let’s go!'] };
const R5M = { state: 'home', until: 0, idleT: 0, scrollT: 0, walking: false };
function r5Show(pose, say) { const im = document.querySelector('.r5ak'), sb = document.querySelector('.r5say'), wk = document.querySelector('.r5walk'); if (!im) return;
  if (wk) wk.hidden = true; im.hidden = false; const src = R5R + pose + '.webp';
  if (!im.src.endsWith(src)) { im.classList.remove('hop'); void im.offsetWidth; im.src = src; im.classList.add('hop') }
  if (sb && say != null && sb.textContent !== say) { sb.textContent = say; sb.classList.remove('pop'); void sb.offsetWidth; sb.classList.add('pop') } }
function r5Home() { R5M.state = 'home'; const [p, s] = R5HOME[r5Tab()] || R5HOME.today; r5Show(p, s) }
function r5React(k, ms = 1800) { const r = R5REACT[k]; if (!r) return; if (R5M.walking) { R5M.walking = false; const wk = document.querySelector('.r5walk'); if (wk) wk.hidden = true } R5M.state = k; R5M.until = Date.now() + ms; r5Show(r[0], r[1]); clearTimeout(R5M.rt); R5M.rt = setTimeout(() => { if (Date.now() >= R5M.until) r5Home() }, ms) }
r5Akari = function () { if (R5M.walking || Date.now() < R5M.until || R5M.state === 'rest' || R5M.state === 'journal') return; r5Home() };
function r5Walk(on) { const im = document.querySelector('.r5ak'), wk = document.querySelector('.r5walk'); if (!im || !wk || R5RM) return;
  wk.hidden = !on; im.hidden = on; R5M.walking = on; if (on) { R5M.state = 'walk'; const sb = document.querySelector('.r5say'); if (sb) sb.textContent = 'Off we go!' } else r5Home() }
const R5RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
// add the walk sprite next to the pose image once the header exists
setInterval(() => { const w = document.querySelector('.r5akw'); if (w && !w.querySelector('.r5walk')) { w.insertAdjacentHTML('beforeend', '<div class="r5walk" hidden aria-hidden="true"></div>');
  const im = w.querySelector('.r5ak'); im.setAttribute('role', 'button'); im.setAttribute('aria-label', 'Akari'); im.tabIndex = 0; im.style.pointerEvents = 'auto';
  const tap = () => r5React(['tap', 'tap2', 'tap3'][Math.floor(Math.random() * 3)], 1400); im.onclick = tap; im.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') tap() }; r5Home() } }, 800);
// scrolling = walking; stop = home pose
addEventListener('scroll', () => { r5Idle(); if (!R5M.walking && Date.now() > R5M.until) r5Walk(true); clearTimeout(R5M.scrollT); R5M.scrollT = setTimeout(() => R5M.walking && r5Walk(false), 450) }, { passive: true });
// idle → rest (journal on Plan); any input wakes her
function r5Idle() { if (R5M.state === 'rest' || R5M.state === 'journal') r5React('wake', 1200); clearTimeout(R5M.idleT); R5M.idleT = setTimeout(() => { R5M.state = r5Tab() === 'plan' ? 'journal' : 'rest'; const r = R5REACT[R5M.state]; r5Show(r[0], r[1]) }, 25000) }
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, r5Idle, { passive: true })); r5Idle();
document.addEventListener('click', e => { if (e.target.closest('nav button')) setTimeout(r5Home, 40) });
// reactions to what the app already says (toasts) — wording-based, read-only
(function () { const t0 = window.toast; if (typeof t0 !== 'function') return;
  window.toast = toast = function (m) { const s = String(m || '').toLowerCase();
    if (/offline|unavailable|failed|error|couldn|can.t|no signal|needs internet/.test(s)) r5React('think', 2600);
    else if (/photo|scan|camera|receipt/.test(s)) r5React('cam');
    else if (/saved|logged|added|imported|done|copied|✓|booked/.test(s)) r5React(/added|imported/.test(s) ? 'add' : 'save');
    return t0.apply(this, arguments) } })();
addEventListener('offline', () => r5React('think', 3200)); addEventListener('online', () => r5React('online'));
(function () { const st = document.createElement('style'); st.textContent = `
.r5ak{max-height:96px!important;cursor:pointer;-webkit-tap-highlight-color:transparent}
@media (min-width:900px){.r5ak{max-height:120px!important}}
.r5ak.hop{animation:r5hop .5s cubic-bezier(.3,1.7,.5,1),r5bob 3.2s .5s ease-in-out infinite}@keyframes r5hop{from{transform:translateY(10px) scale(.9)}}
.r5walk{height:96px;width:calc(96px * 232 / 330);background:url(/art/loading/web/akari_walk.webp) 0 0/calc(96px * 232 / 330 * 8) 96px no-repeat;animation:r5wf .88s steps(8) infinite}
@media (min-width:900px){.r5walk{height:120px;width:calc(120px * 232 / 330);background-size:calc(120px * 232 / 330 * 8) 120px}@keyframes r5wf{to{background-position:calc(-120px * 232 / 330 * 8) 0}}}
@keyframes r5wf{to{background-position:calc(-96px * 232 / 330 * 8) 0}}
@media (max-width:520px){.r5say{display:block!important;font-size:12px;max-width:30vw;white-space:normal;margin-top:-6px;padding:5px 9px;line-height:1.25}.scene.r5on .hero .brand{display:none}}
.r5akw{pointer-events:none}
@media (prefers-reduced-motion:reduce){.r5ak.hop,.r5walk{animation:none!important}}
`; document.head.appendChild(st) })();

/* ---- Header garden: sakura branch + hydrangeas (same HD layers as the loading scene) and falling petals ---- */
setInterval(() => { const hd = document.querySelector('.r5hd'); if (!hd || hd.querySelector('.r5br')) return;
  const P = Array.from({ length: 8 }, (_, i) => `<img class="r5pt" src="${R5U}petal_${i % 2 ? 'b' : 'a'}.webp" alt="" style="--x:${(i * 13 + 4) % 92}%;--d:${7 + (i % 4) * 1.6}s;--dl:-${(i * 1.9).toFixed(1)}s;--s:${(.7 + (i % 3) * .18).toFixed(2)};--dx:${i % 2 ? 70 : -40}px">`).join('');
  hd.insertAdjacentHTML('beforeend', `<img class="r5br" src="${R5W}sway_branch.webp" alt=""><img class="r5hy" src="${R5W}sway_hydrangea.webp" alt=""><div class="r5pts">${P}</div>`) }, 700);
(function () { const st = document.createElement('style'); st.textContent = `
.r5br{position:absolute;left:-18px;top:-14px;width:clamp(130px,24vw,300px);height:auto;z-index:1;transform-origin:0 30%;animation:r5sw 4.6s ease-in-out infinite alternate;pointer-events:none}
.r5hy{position:absolute;right:clamp(-30px,-1vw,0px);bottom:-14px;width:clamp(120px,17vw,210px);height:auto;z-index:1;transform-origin:50% 100%;animation:r5sw2 5.2s ease-in-out infinite alternate;pointer-events:none}
.r5akw{z-index:2;right:clamp(40px,7vw,120px)!important}
.scene.r5on .hero{z-index:3!important}
@keyframes r5sw{from{transform:rotate(-1.2deg)}to{transform:rotate(1.4deg)}}@keyframes r5sw2{from{transform:rotate(-.8deg)}to{transform:rotate(.9deg)}}
.r5pts{position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden}
.r5pt{position:absolute;top:-24px;left:var(--x);width:calc(16px * var(--s));height:auto;opacity:.92;animation:r5fall var(--d) linear var(--dl) infinite}
@keyframes r5fall{0%{transform:translate(0,0) rotate(0)}25%{transform:translate(calc(var(--dx) * .3),50px) rotate(90deg)}50%{transform:translate(calc(var(--dx) * -.2),105px) rotate(190deg)}100%{transform:translate(var(--dx),230px) rotate(380deg);opacity:0}}
@media (max-width:360px){.r5akw{right:0!important}.scene.r5on .hero h1{font-size:19px!important;max-width:58vw}.r5hy{width:96px}}
@media (prefers-reduced-motion:reduce){.r5br,.r5hy{animation:none}.r5pts{display:none}}
`; document.head.appendChild(st) })();

/* ---- Akari walks into the header (from the left to her spot) and stops on the tab's pose.
   Petals drift from the branch and trail behind her; a plane crosses the sky.
   Web Animations API (cancellable, seekable). Reduced motion: she simply appears in her pose, no petals or plane. */
let R5E = null;
function r5Enter() { const w = document.querySelector('.r5akw'), hd = document.querySelector('.r5hd'), im = document.querySelector('.r5ak'), wk = document.querySelector('.r5walk');
  if (!w || !hd || !im || !wk) return; if (R5RM) return r5Home();
  if (R5E) { R5E.cancel(); R5E = null }
  // speed follows her stride: one walk cycle (0.88 s) covers about one body height, so feet never slide
  const W = hd.clientWidth, wh = wk.offsetHeight || 96, pxPerMs = wh * 0.95 / 880;
  const dist = Math.round(Math.min(W * .45, pxPerMs * 4500, W >= 700 ? 9999 : 120)), dur = Math.round(dist / pxPerMs);
  wk.hidden = false; im.hidden = true; R5M.walking = true; R5M.state = 'enter'; R5M.until = 0;
  const sb = document.querySelector('.r5say'); if (sb) sb.style.visibility = 'hidden';
  const a = w.animate([{ transform: `translateX(${-dist}px)` }, { transform: 'translateX(0)' }], { duration: dur, easing: 'linear' }); R5E = a;
  a.onfinish = () => { if (R5E !== a) return; R5E = null; R5M.walking = false; wk.hidden = true; im.hidden = false; if (sb) sb.style.visibility = ''; R5M.state = 'home'; r5Home() } }
window.r5Enter = r5Enter;
document.addEventListener('click', e => { if (e.target.closest('nav button:not(.r5fab)')) setTimeout(r5Enter, 50) }, true);
(function waitHdr() { if (document.querySelector('.r5walk')) setTimeout(r5Enter, 150); else setTimeout(waitHdr, 300) })();
// tab-change home pose and scroll-walk must not cut the entrance short
const r5HomeOrig = r5Home; r5Home = function () { if (R5M.state === 'enter') return; return r5HomeOrig() };
const r5WalkOrig = r5Walk; r5Walk = function (on) { if (R5M.state === 'enter') return; return r5WalkOrig(on) };
// petals: some from the branch, more around Akari (she carries the sakura with her)
function r5Petal(nearAkari) { const hd = document.querySelector('.r5hd'), w = document.querySelector('.r5akw'); if (!hd || R5RM) return;
  const r = hd.getBoundingClientRect(); let x, y = -18;
  if (nearAkari && w) { const a = w.getBoundingClientRect(); x = a.left - r.left + Math.random() * a.width * 1.1 - a.width * .25; y = a.top - r.top - 10 + Math.random() * 20 } else x = Math.random() * r.width * .75;
  const p = document.createElement('img'); p.className = 'r5pf'; p.alt = ''; p.src = R5U + (Math.random() < .5 ? 'petal_a' : 'petal_b') + '.webp';
  p.style.cssText = `left:${x}px;top:${y}px;--s:${(nearAkari ? .55 + Math.random() * .45 : .8 + Math.random() * .6).toFixed(2)};--dx:${Math.round((Math.random() - .65) * 110)}px;animation-duration:${(2.6 + Math.random() * 2).toFixed(1)}s`;
  (hd.querySelector('.r5pts') || hd).appendChild(p); p.addEventListener('animationend', () => p.remove()) }
window.r5Petal = r5Petal;
if (!window.R5NOSPAWN) setInterval(() => { if (document.hidden) return; r5Petal(false); if (R5M.walking) r5Petal(true); else if (Math.random() < .35) r5Petal(true) }, 650);
// airplane crossing the sky every ~26 s
setInterval(() => { const hd = document.querySelector('.r5hd'); if (hd && !hd.querySelector('.r5plane')) hd.insertAdjacentHTML('beforeend', `<img class="r5plane" src="${R5U}plane_cruise.webp" alt="">`) }, 900);
(function () { const st = document.createElement('style'); st.textContent = `
.r5pt{width:calc(24px * var(--s))!important}
.r5pf{position:absolute;width:calc(22px * var(--s));height:auto;pointer-events:none;animation-name:r5fall2;animation-timing-function:linear;animation-fill-mode:forwards;opacity:.9}
.r5pts{z-index:1!important}
@keyframes r5fall2{0%{transform:translate(0,0) rotate(0)}30%{transform:translate(calc(var(--dx) * .4),40px) rotate(120deg)}60%{transform:translate(calc(var(--dx) * .7),85px) rotate(240deg)}100%{transform:translate(var(--dx),170px) rotate(400deg);opacity:0}}
.r5plane{position:absolute;top:12%;left:0;width:clamp(64px,7vw,110px);height:auto;z-index:1;animation:r5fly 26s linear infinite;pointer-events:none}
@keyframes r5fly{0%{transform:translate(-150px,26px) rotate(-3deg)}48%{transform:translate(calc(100vw + 40px),-8px) rotate(-3deg)}48.01%,100%{transform:translate(calc(100vw + 300px),-8px)}}
@media (prefers-reduced-motion:reduce){.r5plane,.r5pf{display:none}}
`; document.head.appendChild(st) })();
(function () { const st = document.createElement('style'); st.textContent = `
.r5walk{--wh:96px;--ww:calc(var(--wh) * 232 / 330);height:var(--wh)!important;width:var(--ww)!important;background-size:calc(var(--ww) * 8) var(--wh)!important;animation:r5wfx .88s steps(8) infinite!important}
@media (min-width:900px){.r5walk{--wh:120px}}
@keyframes r5wfx{from{background-position:0 0}to{background-position:calc(var(--ww) * -8) 0}}
@media (prefers-reduced-motion:reduce){.r5walk{animation:none!important}}
`; document.head.appendChild(st) })();

/* Translator: one tap from the header button row instead of a floating button over content (same action, forwarded) */
setInterval(() => { const tb = document.querySelector('.scene .topbtns'), f = $('talkFab'); if (!tb || !f || $('r5talk')) return;
  tb.insertAdjacentHTML('afterbegin', '<button id="r5talk" title="Live translator" aria-label="Live translator">🗣️</button>'); $('r5talk').onclick = () => f.click(); f.classList.add('r5hide') }, 900);
(function () { const st = document.createElement('style'); st.textContent = '#talkFab.r5hide{display:none!important}'; document.head.appendChild(st) })();

/* ---- Header buttons: one cohesive watercolor-style SVG icon set (vector = sharp on every screen) ----
   Same buttons, same handlers; only the icons/labels change. Sync chip keeps the app's own status text. */
const R5SV = {
  phone: '<rect x="7" y="3" width="10" height="18" rx="2.6" fill="#EFE7D6" stroke="#28546B" stroke-width="1.8"/><rect x="9" y="6" width="6" height="10" rx="1" fill="#91CBE0" opacity=".7"/><circle cx="12" cy="18.3" r="1" fill="#28546B"/>',
  cloud: '<path d="M7.5 18.5h9.2a3.8 3.8 0 0 0 .4-7.6 5.2 5.2 0 0 0-9.9-1.3A4.4 4.4 0 0 0 7.5 18.5z" fill="#d9ecf3" stroke="#28546B" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.5 14.5l2 2 3.5-4" fill="none" stroke="#6c8259" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  cloudWarn: '<path d="M7.5 18.5h9.2a3.8 3.8 0 0 0 .4-7.6 5.2 5.2 0 0 0-9.9-1.3A4.4 4.4 0 0 0 7.5 18.5z" fill="#fbe7dd" stroke="#28546B" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 11.5v3" stroke="#c9624a" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.6" r="1.1" fill="#c9624a"/>',
  sync: '<path d="M7.5 18.5h9.2a3.8 3.8 0 0 0 .4-7.6 5.2 5.2 0 0 0-9.9-1.3A4.4 4.4 0 0 0 7.5 18.5z" fill="#f6ead0" stroke="#28546B" stroke-width="1.8" stroke-linejoin="round"/><g fill="#E7BD68"><circle cx="9.5" cy="15" r="1.1"/><circle cx="12" cy="15" r="1.1"/><circle cx="14.5" cy="15" r="1.1"/></g>',
  sound: '<path d="M4.5 9.5h3l4-3.5v12l-4-3.5h-3z" fill="#f6ead0" stroke="#28546B" stroke-width="1.8" stroke-linejoin="round"/><path d="M15 9a4 4 0 0 1 0 6M17.5 6.8a7 7 0 0 1 0 10.4" fill="none" stroke="#E98B73" stroke-width="1.8" stroke-linecap="round"/>',
  moon: '<path d="M16.5 15.8A6.5 6.5 0 0 1 9 6.2a6.6 6.6 0 1 0 7.5 9.6z" fill="#f6ead0" stroke="#28546B" stroke-width="1.8" stroke-linejoin="round"/><circle cx="17.2" cy="6.5" r="1" fill="#E7BD68"/><circle cx="19.2" cy="10" r=".7" fill="#E7BD68"/>',
  sun: '<circle cx="12" cy="12" r="4.2" fill="#E7BD68" stroke="#28546B" stroke-width="1.8"/><g stroke="#E98B73" stroke-width="1.8" stroke-linecap="round"><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6L18 18M6 18l1.4-1.4M16.6 7.4L18 6"/></g>',
  gear: '<path d="M12 3.6l1.5.3.5 2a6 6 0 0 1 1.6.9l2-.6 1 1.2-.9 1.9a6 6 0 0 1 .5 1.8l1.8 1-.3 1.5-2 .5a6 6 0 0 1-.9 1.6l.6 2-1.2 1-1.9-.9a6 6 0 0 1-1.8.5l-1 1.8-1.5-.3-.5-2a6 6 0 0 1-1.6-.9l-2 .6-1-1.2.9-1.9a6 6 0 0 1-.5-1.8l-1.8-1 .3-1.5 2-.5a6 6 0 0 1 .9-1.6l-.6-2 1.2-1 1.9.9a6 6 0 0 1 1.8-.5z" fill="#dfe8d6" stroke="#28546B" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="12" r="2.6" fill="#fffdf8" stroke="#28546B" stroke-width="1.6"/>',
  talk: '<path d="M5 6.5h10.5a2 2 0 0 1 2 2v5.5a2 2 0 0 1-2 2H11l-3.5 3v-3H5a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2z" fill="#fbe1d9" stroke="#28546B" stroke-width="1.8" stroke-linejoin="round"/><path d="M7 10.2h4M7 12.8h6" stroke="#c9624a" stroke-width="1.6" stroke-linecap="round"/><path d="M18.8 9.5H20a1.5 1.5 0 0 1 1.5 1.5v4.5A1.5 1.5 0 0 1 20 17h-.8v2.2L16.8 17" fill="none" stroke="#3C6E86" stroke-width="1.5" stroke-linejoin="round"/>'
};
const r5Svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true" class="r5svg">${R5SV[k]}</svg>`;
function r5SyncIcon(t) { const s = String(t).toLowerCase(); return /reconnect|fail|error|offline|can.t|not/.test(s) ? 'cloudWarn' : /sync|saving|…|\.\.\./.test(s) ? 'sync' : /google|drive|cloud|shared|sync'd|synced/.test(s) ? 'cloud' : 'phone' }
const r5SetSync0 = setSync; setSync = function (t) { r5SetSync0(t); const el = $('sync'); if (!el) return; const txt = String(t).replace(/^[^\p{L}\p{N}]+/u, '').trim(); el.innerHTML = `${r5Svg(r5SyncIcon(t))}<span>${esc(txt)}</span>`; el.title = txt };
function r5Icons() { const tb = document.querySelector('.scene .topbtns'); if (!tb) return;
  const s = $('sync'); if (s && !s.querySelector('.r5svg')) setSync(s.textContent || 'This phone');
  tb.querySelectorAll('button').forEach(b => { const oc = b.getAttribute('onclick') || '', id = b.id;
    const k = id === 'themeBtn' ? (document.body.classList.contains('dark') ? 'sun' : 'moon') : id === 'r5talk' ? 'talk' : /weather\(/.test(oc) ? 'sound' : /settings|openSettings/i.test(oc + id + b.title) || /⚙/.test(b.textContent) ? 'gear' : null;
    if (!k || b.dataset.r5i === k) return; b.dataset.r5i = k; b.innerHTML = r5Svg(k);
    b.setAttribute('aria-label', { sun: 'Light theme', moon: 'Dark theme', talk: 'Live translator', sound: 'Hear the weather', gear: 'Settings' }[k]) }) }
setInterval(r5Icons, 600);
(function () { const st = document.createElement('style'); st.textContent = `
.scene .topbtns{display:flex;align-items:center;gap:8px}
.scene .topbtns>button{width:44px!important;height:44px!important;min-width:44px;padding:0!important;border:0!important;border-radius:50%!important;display:grid!important;place-items:center;background:#fffdf8f2!important;box-shadow:0 0 0 1.5px #E6DCCB,0 4px 12px #28546b1f!important;cursor:pointer;font-size:0!important}
.scene .topbtns>button:active{transform:translateY(1px)}.scene .topbtns>button:focus-visible{outline:3px solid #E7BD68;outline-offset:2px}
.scene .topbtns .r5svg{width:26px;height:26px;display:block}
#sync{display:inline-flex!important;align-items:center;gap:6px;height:36px;padding:0 12px 0 6px!important;border-radius:999px!important;background:#fffdf8f2!important;box-shadow:0 0 0 1.5px #E6DCCB,0 4px 12px #28546b1f!important;font:700 13px Quicksand,sans-serif!important;color:#28546B!important;white-space:nowrap;max-width:44vw;overflow:hidden}
#sync .r5svg{width:24px;height:24px;flex:none}#sync span{overflow:hidden;text-overflow:ellipsis}
body.dark .r5svg [stroke="#28546B"]{stroke:#F7F2E8}body.dark .r5svg [fill="#28546B"]{fill:#F7F2E8}
@media (max-width:359px){#sync span{display:none}#sync{padding:0 6px!important;width:36px;justify-content:center}}
body.dark .scene .topbtns>button,body.dark #sync{background:#1f3340f0!important;box-shadow:0 0 0 1.5px #3c5666!important;color:#F7F2E8!important}
`; document.head.appendChild(st) })();
