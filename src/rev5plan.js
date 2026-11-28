/* Revision 5 · PHASE D (PREVIEW ONLY): Plan = travel diary.
   Day pills → passport stamps · stops → journal entries on a dotted timeline (Edit visible; walk/weather/move/delete behind "⋯") ·
   tools as stickers · Saved places + curated day ideas folded into one drawer. Every original button, handler, drag-and-drop,
   auto-retime, anchors, undo, imports and PDF stay exactly as they were — only arranged and styled. */
function r5Plan() { const v = $('v-plan'); if (!v) return;
  // journal header
  if (!$('r5PlanHd')) v.insertAdjacentHTML('afterbegin', `<div id="r5PlanHd"><div><div class="r5k">My travel diary</div><h1>Plan</h1></div></div>`);
  // drawer for ideas + saved places
  let dr = $('r5Ideas'); if (!dr) { v.insertAdjacentHTML('beforeend', '<details id="r5Ideas" class="r5more"><summary><span>Ideas & saved places</span><span class="muted">♡ saved spots · curated nature, café & hobby days</span></summary><div id="r5IdeasIn"></div></details>'); dr = $('r5Ideas') }
  const inn = $('r5IdeasIn'); ['r3Saved'].forEach(id => { const c = $(id); if (c && c.parentNode !== inn) inn.appendChild(c) });
  const cb = $('combos')?.closest('.card'); if (cb && cb.parentNode !== inn) inn.appendChild(cb);
  // day pills as stamps
  document.querySelectorAll('#daySeg>.pill').forEach((p, i) => { if (p.dataset.r5) return; p.dataset.r5 = 1; const t = p.textContent.trim(), m = t.match(/(\w+),?\s+(\w+)\s+(\d+)/);
    if (m) p.innerHTML = `<small>DAY ${i + 1}</small><b>${m[3]}</b><small>${m[2].toUpperCase()}</small>`; p.setAttribute('aria-label', t); p.classList.add('r5stamp'); p.style.setProperty('--r', ((i % 3) - 1) * 4 + 'deg') });
  const on1 = document.querySelector('#daySeg .on'); if (on1 && !on1.dataset.sc) { on1.dataset.sc = 1; on1.scrollIntoView({ inline: 'center', block: 'nearest' }) }
  // stops → journal entries
  document.querySelectorAll('#route>.row.sp').forEach(row => { if (row.dataset.r5) return; const parts = row.children; if (parts.length < 3) return; row.dataset.r5 = 1; row.classList.add('r5stop');
    const acts = parts[parts.length - 1]; acts.classList.add('r5sa'); const edit = acts.querySelector('[onclick^="editStop"]');
    const more = document.createElement('button'); more.className = 'pill r5dots'; more.textContent = '⋯'; more.setAttribute('aria-label', 'More actions'); more.setAttribute('aria-expanded', 'false');
    more.onclick = e => { e.stopPropagation(); const o = row.classList.toggle('open'); more.setAttribute('aria-expanded', String(o)) };
    const keep = document.createElement('span'); keep.className = 'r5keep'; if (edit) keep.appendChild(edit.cloneNode(true)); keep.appendChild(more); row.appendChild(keep);
    keep.querySelector('[onclick^="editStop"]')?.classList.add('r5edit') });
  // tool row
  const sug = [...document.querySelectorAll('#route .act')].find(b => /Suggest itinerary/.test(b.textContent)); if (sug && !sug.dataset.r5) { sug.dataset.r5 = 1; sug.textContent = '✨ Suggest' }
  const it = $('itBtn'); if (it && !it.dataset.r5) { it.dataset.r5 = 1; it.innerHTML = '📥 Import' }
}
on('plan:render', () => setTimeout(r5Plan, 30)); setInterval(() => { if ($('v-plan')?.classList.contains('on')) r5Plan() }, 1200);
document.addEventListener('click', e => { if (e.target.closest('nav [data-v="plan"]')) setTimeout(r5Plan, 80) });
(function () { const st = document.createElement('style'); st.textContent = `
#r5PlanHd{display:flex;min-height:0;align-items:flex-end;justify-content:space-between;margin:4px 2px 6px}#r5PlanHd h1{margin:0;font-family:'Kaisei Decol',serif;color:#28546B;font-size:30px}
.r5k{font:700 12px Quicksand,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#5f6460}#r5PlanHd img{height:84px;width:auto}
#v-plan .card>h2{display:none}
#v-plan>.card:has(#route){background:#fffdf8 linear-gradient(90deg,#f0e6d2 0 7px,transparent 7px)!important;border-radius:8px 24px 24px 8px!important;position:relative}
#v-plan>.card:has(#route):before{content:"";position:absolute;top:-9px;left:44%;width:72px;height:18px;background:#E98B7366;transform:rotate(-4deg);border-radius:2px}
#daySeg{display:flex!important;flex-wrap:nowrap;gap:10px;overflow-x:auto!important;padding:8px 4px 12px;scroll-snap-type:x proximity;scrollbar-width:none}#daySeg::-webkit-scrollbar{display:none}
#daySeg .r5stamp{flex:0 0 auto;scroll-snap-align:start;width:62px;height:62px;min-height:0!important;padding:0!important;border-radius:50%!important;display:flex!important;flex-direction:column;align-items:center;justify-content:center;line-height:1;background:#fffdf8!important;color:#3C6E86!important;border:2.5px dashed currentColor!important;box-shadow:inset 0 0 0 3px #fffdf8,inset 0 0 0 4.5px currentColor!important;transform:rotate(var(--r))}
#daySeg .r5stamp small{font:700 7px Quicksand,sans-serif;letter-spacing:.04em}#daySeg .r5stamp b{font:700 18px 'Kaisei Decol',serif;margin:1px 0}
#daySeg .r5stamp.on{color:#c9624a!important;background:#fff6f1!important;transform:rotate(var(--r)) scale(1.08)}
#itBtn,#route .act[data-r5]{border:2px dashed #E7BD6888!important}
#route>.row.r5stop{display:grid!important;grid-template-columns:28px 1fr auto;align-items:start;gap:8px;padding:12px 0!important;border-bottom:1px dashed #E6DCCB;position:relative}
#route>.row.r5stop>.dndH{grid-row:1/3;background:transparent;border:0;color:#9CAF88;font-size:18px;min-height:44px;cursor:grab}
#route>.row.r5stop>.dndH .skd{position:absolute;left:36px;bottom:4px}
#route>.row.r5stop>span:nth-of-type(1){grid-column:2;padding-bottom:22px}#route>.row.r5stop b{color:#28546B}
#route .r5sa{display:none!important}#route .r5stop.open .r5sa{display:flex!important;flex-wrap:wrap;gap:6px;grid-column:2/4;margin-top:4px;padding-top:8px;border-top:1px dashed #E6DCCB}#route>.row.r5stop.open{padding-bottom:40px!important}
#route .r5keep{grid-column:3;grid-row:1;display:flex;gap:6px}#route .r5keep .pill{min-width:44px;justify-content:center}
#route .r5stop.open .r5sa [onclick^="editStop"]{display:none}
#route textarea{border-style:dashed!important;background:#fffdf8 repeating-linear-gradient(#fffdf8 0 27px,#efe7d6 27px 28px)!important;line-height:28px}
@media (prefers-reduced-motion:reduce){#daySeg .r5stamp{transform:none}}
`; document.head.appendChild(st) })();
