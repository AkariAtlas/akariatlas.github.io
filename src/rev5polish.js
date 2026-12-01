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

/* ---- Phone header layout: buttons on top, bubble under them, title + rate + 1-line weather bottom-left, Akari bottom-right ---- */
(function () { const st = document.createElement('style'); st.textContent = `
@media (max-width:620px){
 body .scene.r5on{height:212px!important}
 .scene.r5on .topbtns{position:absolute!important;top:10px!important;right:8px!important;left:auto!important;gap:6px!important}
 .scene.r5on .topbtns>button{width:40px!important;height:40px!important;min-width:40px}.scene.r5on .topbtns .r5svg{width:23px;height:23px}
 #sync{height:40px!important;min-height:40px!important;font-size:12px!important}
 .scene.r5on .hero{bottom:12px!important;left:14px!important;max-width:62vw}
 .scene.r5on .hero h1{font-size:24px!important;margin:0!important}
 .scene.r5on .wxbox{position:absolute!important;left:14px!important;right:auto!important;top:auto!important;bottom:66px!important;max-width:58vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12.5px!important;padding:3px 10px!important;line-height:1.4}
 .scene.r5on .wxbox br,.scene.r5on .wxbox br~*{display:none!important}
 .scene.r5on .hero #countdown{font-size:14px}
 .r5akw{height:118px!important;bottom:0!important;right:4px!important;align-items:flex-end}
 .r5ak{max-height:112px!important}.r5walk{--wh:104px!important}
 .r5say{position:absolute!important;right:calc(100% - 18px);top:-6px;margin:0!important;max-width:40vw!important;font-size:12px!important}
 .r5hy{width:112px!important}
}
/* ---- Dark theme: every Rev 5 surface gets a dark version with readable cream text ---- */
body.dark .card,body.dark .r5next,body.dark .r5it,body.dark #r5Docs,body.dark #r5gs,body.dark .r5more>summary,body.dark .tabHint,body.dark #r5Pack .r5it{background:#1f3340!important;color:#F7F2E8!important;box-shadow:0 0 0 1px #3c5666!important}
body.dark .r5next{background:linear-gradient(160deg,#22394a,#1a2f3d)!important}
body.dark h1,body.dark h2,body.dark h3,body.dark .r5next h3,body.dark .r5it b,body.dark #r5PlanHd h1,body.dark #r5WalHd h1,body.dark .r5sec h2,body.dark .r5dh h2,body.dark #placeHead h2,body.dark #placeHead h3{color:#F7F2E8!important}
body.dark .muted,body.dark .r5it span,body.dark .r5spend span,body.dark .r5day,body.dark .r5k,body.dark .r5tl .pl .muted,body.dark #placeHead .muted{color:#c9d4d8!important}
body.dark .r5leave .big,body.dark .r5tl .tm,body.dark .r5spend b,body.dark .r5sec a,body.dark .r5back,body.dark #r5gs,body.dark .r5chip{color:#9fd3e6!important}
body.dark .r5chip{background:#ffffff12!important;box-shadow:inset 0 0 0 1.5px #3c5666!important}
body.dark .r5ess button{color:#F7F2E8!important}body.dark .r5ess button:hover{background:#ffffff14!important}
body.dark .pill,body.dark .r5dg button,body.dark #nearCats>button{background:#28414f!important;color:#F7F2E8!important;border-color:#3c5666!important;box-shadow:none!important}
body.dark .pill.on,body.dark #nearCats>button.on{background:#9fd3e6!important;color:#14262f!important}
body.dark .act{background:#9fd3e6!important;color:#14262f!important;box-shadow:0 3px 0 #5c8fa2!important}
body.dark input:not([type=checkbox]),body.dark select,body.dark textarea,body.dark #v-explore #q{background:#14262f!important;color:#F7F2E8!important;border:1.5px solid #3c5666!important}
body.dark input::placeholder,body.dark textarea::placeholder{color:#9fb0b6!important;opacity:1}
body.dark .tabHint>span{color:#F7F2E8!important}body.dark .tabHint{border-color:#8a7a45!important}
body.dark #daySeg .r5stamp{background:#1f3340!important;color:#9fd3e6!important}body.dark #daySeg .r5stamp.on{color:#f3a48f!important;background:#2a2f36!important}
body.dark #v-plan>.card:has(#route){background:#1f3340!important}
body.dark #route textarea{background:#14262f!important}
body.dark .r5say{background:#1f3340!important;color:#F7F2E8!important}
body.dark #r5DocsDim{background:#00000070}
body.dark .r5tag{background:#4a3f1f!important;color:#f3d991!important}
body.dark .scene.r5on .wxbox{background:#1f3340e6!important;color:#F7F2E8!important}
body.dark .scene.r5on .hero,body.dark .scene.r5on .hero h1{color:#F7F2E8!important;text-shadow:0 0 10px #14262f!important}
body.dark .r5scrim{background:linear-gradient(90deg,#14262fe0 0%,#14262f99 34%,#14262f00 62%),linear-gradient(0deg,#14262f 0%,#14262f00 34%)!important}
body.dark .seg,body.dark .l2seg{background:#14262f!important}
body.dark .seg button,body.dark .l2seg button,body.dark [role=tab]{color:#c9d4d8!important}
`; document.head.appendChild(st) })();
(function () { const st = document.createElement('style'); st.textContent = `
@media (max-width:620px){.scene.r5on .wxbox{display:block!important}.r5say{width:max-content!important;max-width:44vw!important;white-space:normal!important}}
body.dark .l2seg button,body.dark .seg>button,body.dark .l2seg .pill{background:#28414f!important;color:#F7F2E8!important;border:1.5px solid #3c5666!important}
body.dark .l2seg button.on,body.dark .seg>button.on{background:#9fd3e6!important;color:#14262f!important}
`; document.head.appendChild(st) })();
