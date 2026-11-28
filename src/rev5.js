/* Revision 5 (PREVIEW ONLY) · Phase A tokens. Approved: darker muted text for AA contrast. */
(function () { const st = document.createElement('style'); st.id = 'rev5Tokens';
  st.textContent = ':root{--mut:#5f6460;--r5-paper:#F7F2E8;--r5-teal:#28546B;--r5-moss:#9CAF88;--r5-gold:#E7BD68;--r5-coral:#E98B73;--r5-text:#343B3B;--r5-muted:#5f6460}.muted{color:#5f6460}';
  document.head.appendChild(st) })();

/* ---- Phase A shell (approved option A): Today · Plan · [Docs passport button] · Explore · Wallet ----
   Docs opens a bottom sheet over any tab with one-tap shortcuts into the Docs view; Wallet = current Money view
   (Tickets/Shopping/Documents collections arrive in Phase E). No feature removed. */
const R5I = '/art/objects/png/';
const R5DOCS = [['🛂', 'Passport & entry', '#r3Visa'], ['🎫', 'Tickets', '#walCard'], ['📬', 'My bookings', 'My bookings'], ['🧳', 'Packing', 'Packing'],
  ['✅', 'Checklist', 'Checklist'], ['🗣', 'Phrases & translator', 'Mandarin phrases'], ['🧭', 'My trips', 'My trips'], ['🔗', 'Official links', 'Official links'], ['⚙️', 'Settings & sync', 'Sync & settings']];
function r5Find(key) { if (key[0] === '#') return document.querySelector(key); return [...document.querySelectorAll('#v-docs .card > h2, #v-docs .card > h3')].find(h => h.textContent.includes(key))?.closest('.card') }
function r5Docs(open) { let s = $('r5Docs');
  if (!s) { document.body.insertAdjacentHTML('beforeend', `<div id="r5DocsDim" hidden></div><div id="r5Docs" role="dialog" aria-modal="true" aria-label="Documents" hidden><div class="grab" aria-hidden="true"></div>
    <div class="r5dh"><img src="${R5I}obj_passport@2x.png" alt=""><h2>Documents</h2><button class="r5x" aria-label="Close">✕</button></div>
    <div class="r5dg">${R5DOCS.map((d, i) => `<button data-i="${i}"><span>${d[0]}</span>${d[1]}</button>`).join('')}</div>
    <button class="r5all">Open all documents ›</button><p class="muted r5n">Saved on this device · works offline</p></div>`);
    s = $('r5Docs'); const close = () => r5Docs(false);
    $('r5DocsDim').onclick = close; s.querySelector('.r5x').onclick = close; addEventListener('keydown', e => { if (e.key === 'Escape' && !s.hidden) close() });
    s.querySelector('.r5all').onclick = () => { close(); r5ShowDocs() };
    s.querySelectorAll('.r5dg button').forEach(b => b.onclick = () => { close(); r5ShowDocs(R5DOCS[+b.dataset.i][2]) });
    let y0 = null; s.addEventListener('touchstart', e => y0 = e.touches[0].clientY, { passive: true }); s.addEventListener('touchend', e => { if (y0 != null && e.changedTouches[0].clientY - y0 > 70) close(); y0 = null }) }
  s.hidden = $('r5DocsDim').hidden = !open; if (open) s.querySelector('.r5dg button').focus() }
function r5ShowDocs(key) { // switch to the Docs view without the tab-bar highlight moving off the user's tab
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === 'v-docs')); document.querySelectorAll('nav button').forEach(x => x.classList.toggle('on', x.dataset.v === 'docs'));
  scrollTo(0, 0); try { rememberView() } catch (e) { }
  if (key) setTimeout(() => { const c = r5Find(key); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'start' }); c.classList.add('r5hl'); setTimeout(() => c.classList.remove('r5hl'), 1600) } }, 60) }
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
.r5dg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}
.r5dg button{min-height:78px;border:0;border-radius:16px;background:#F7F2E8;font:700 13px Quicksand,sans-serif;color:#28546B;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;cursor:pointer;padding:6px}
.r5dg button span{font-size:24px}.r5all{width:100%;min-height:48px;margin-top:10px;border:0;border-radius:999px;background:#28546B;color:#fff;font:700 15px Quicksand,sans-serif;cursor:pointer}
.r5n{text-align:center;font-size:13px;margin:8px 0 0}.r5hl{box-shadow:0 0 0 3px #E7BD68!important;transition:box-shadow .3s}
@media (min-width:900px){nav.r5nav{display:flex!important;flex-direction:column;justify-content:flex-start;align-items:stretch;gap:6px;padding:28px 6px!important;box-shadow:1px 0 0 #D9CFBC!important}nav.r5nav button{flex:0 0 auto;min-height:64px}nav.r5nav .r5fab .r5ic{margin-top:0;width:54px;height:54px}nav.r5nav button.on:not(.r5fab):after{display:none}nav.r5nav button.on{background:#EFE7D6;border-radius:14px}#r5Docs{bottom:auto;top:50%;transform:translateY(-50%);border-radius:24px;padding-bottom:20px}}
/* loading-screen look carried inside: paper, watercolor wash, soft cards */
body{background:#F7F2E8 url(/art/ui/paper_wash.webp) center top/cover fixed!important}
.card{background:#fffdf8f0!important;border:0!important;border-radius:20px!important;box-shadow:0 2px 0 #E6DCCB,0 8px 22px #28546b14!important}
.card>h2{color:#28546B}
`; document.head.appendChild(st) })();
