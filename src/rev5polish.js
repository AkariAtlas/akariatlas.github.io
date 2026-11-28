/* Revision 5 · PHASE F (PREVIEW ONLY): polish.
   1 Welcome slides in the paper/watercolor style with HD Akari poses · 2 empty states with Akari ·
   3 larger passport-stamp labels · 4 "Getting started" as a one-line progress chip on Today (full checklist stays in the drawer). */
const R5HD = '/art/ui/hd/';
const R5OB = ['wave', 'idle_hold_straps_a', 'map_stand', 'cheer_jump'];
function r5Welcome() { const el = $('akOn'); if (!el) return; const sl = el.querySelector('.sl'); if (!sl) return;
  const k = [...el.querySelectorAll('.dots i')].findIndex(x => x.classList.contains('on')); const pose = R5OB[k] || 'wave';
  const art = sl.firstElementChild; if (art && art.tagName !== 'H2' && !art.classList.contains('r5ob')) { const im = document.createElement('img'); im.className = 'r5ob'; im.alt = ''; im.src = R5HD + pose + '.webp'; art.replaceWith(im) } }
new MutationObserver(() => r5Welcome()).observe(document.documentElement, { childList: true, subtree: true });
// empty states
function r5Empty() {
  const h = document.querySelector('#r5Home .r5next.empty'); if (h && !h.querySelector('.r5ea')) h.insertAdjacentHTML('afterbegin', `<img class="r5ea" src="${R5HD}${/done|trip/i.test(h.textContent) ? 'celebrate' : 'map_stand'}.webp" alt="">`);
  const tr = $('transit'); if (tr && /Pick a place first/.test(tr.textContent) && !tr.querySelector('.r5ea')) tr.insertAdjacentHTML('afterbegin', `<img class="r5ea sm" src="${R5HD}map_walk_a.webp" alt="">`);
  const sv = $('r3SavedList'); if (sv && sv.querySelector('p.muted') && !sv.querySelector('.r5ea')) sv.insertAdjacentHTML('afterbegin', `<img class="r5ea sm" src="${R5HD}happy_stand_a.webp" alt="">`) }
// getting started chip
function r5GS() { const g = $('gsCard'), home = $('r5Home'); if (!home) return; let c = $('r5gs'); if (!g) { c?.remove(); return }
  const m = (g.querySelector('h2')?.textContent || '').match(/(\d+)\s*\/\s*(\d+)/); if (!m) return;
  const html = `<button id="r5gs" onclick="r5Open('gsCard')"><span>👋 Getting started</span><i><b style="width:${(+m[1] / +m[2] * 100).toFixed(0)}%"></b></i><span class="n">${m[1]}/${m[2]} ›</span></button>`;
  if (!c) home.insertAdjacentHTML('afterbegin', html); else if (c.outerHTML !== html) c.outerHTML = html }
setInterval(() => { r5Empty(); r5GS() }, 1200);
(function () { const st = document.createElement('style'); st.textContent = `
#akOn{background:#F7F2E8 url(/art/ui/paper_wash.webp) center/cover!important;color:#343B3B!important}
#akOn:before{content:"";position:absolute;inset:0 0 auto 0;height:34vh;background:url(/art/ui/header_phone.webp) center 70%/cover;-webkit-mask:linear-gradient(#000 40%,transparent);mask:linear-gradient(#000 40%,transparent);opacity:.9;pointer-events:none}
#akOn .sl{position:relative;z-index:1}
#akOn .r5ob{display:block;height:min(200px,26vh);width:auto;margin:0 auto 6px;filter:drop-shadow(0 8px 14px #28546b26);animation:r5obIn .5s cubic-bezier(.3,1.5,.5,1)}
@keyframes r5obIn{from{transform:translateY(14px) scale(.92);opacity:0}}
#akOn h2{color:#28546B!important}#akOn p{color:#343B3B!important}
#akOn .dots i{background:#D9CFBC!important}#akOn .dots i.on{background:#E98B73!important}
#akOn .go{background:#28546B!important;color:#fff!important;min-height:48px;box-shadow:0 3px 0 #1b3b4c}
#akOn .sk{color:#3C6E86!important;min-height:44px}
.r5ea{display:block;height:120px;width:auto;margin:0 auto 6px}.r5ea.sm{height:84px}
.r5next.empty{text-align:center}.r5next.empty .r5acts{justify-content:center}
#daySeg .r5stamp{width:68px!important;height:68px!important;padding-top:2px!important}
#daySeg .r5stamp small:first-child{display:none}#daySeg .r5stamp small{font-size:9px!important;letter-spacing:.06em!important}#daySeg .r5stamp b{font-size:22px!important}
#r5gs{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;margin:0 0 12px;padding:0 14px;border:1.5px dashed #9CAF88;border-radius:999px;background:#fffdf8;font:700 14px Quicksand,sans-serif;color:#28546B;cursor:pointer}
#r5gs i{flex:1;height:8px;border-radius:9px;background:#EFE7D6;overflow:hidden}#r5gs i b{display:block;height:100%;background:#9CAF88;border-radius:9px}#r5gs .n{color:#6c8259}
#sync{min-height:44px!important;height:44px!important}
.l2seg button,.seg>button{min-height:44px!important}
#gsCard .row button,#atBar .pill,#route .pill{min-height:44px!important}
#route>.row.r5stop>.dndH{min-width:44px}
@media (max-width:359px){#sync{width:44px!important}}
@media (prefers-reduced-motion:reduce){#akOn .r5ob{animation:none}}
`; document.head.appendChild(st) })();
