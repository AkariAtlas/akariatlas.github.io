/* Revision 5 · PHASE B (PREVIEW ONLY): Today = journal home.
   Order: next stop + leave-by (hero) → today's timeline → 5 essentials → spending strip → getting ready → "More for today" drawer.
   Reads existing data only (trip, DAYS, D.routes, buildSched, dayBudget, spentToday). The original cards are MOVED into the drawer
   with their ids/handlers intact; nothing is removed. Times are the plan's own estimates, labelled "est."; nothing is called live. */
const R5O = '/art/objects/png/';
async function r5Today() { const v = $('v-today'); if (!v || typeof trip !== 'function') return; const t = trip();
  let home = $('r5Home'); if (!home) { v.insertAdjacentHTML('afterbegin', '<div id="r5Home"></div><details id="r5More" class="r5more"><summary><span>More for today</span><span class="muted">weather · trip stats · emergency · tools</span></summary><div id="r5MoreIn"></div></details>'); home = $('r5Home') }
  // move every other Today card into the drawer (keeps ids, listeners, and other modules' hooks)
  const inn = $('r5MoreIn'); [...v.children].forEach(c => { if (c.id !== 'r5Home' && c.id !== 'r5More' && !c.classList.contains('tabHint')) inn.appendChild(c) });
  if (!t) { home.innerHTML = ''; $('r5More').open = true; return }
  let d = typeof tripDayIndex === 'function' ? tripDayIndex() : -1; const before = d < 0, after = d >= DAYS.length; if (before) d = 0; if (after) d = DAYS.length - 1;
  const r = D.routes[d] || []; let S = null; try { S = r.length && typeof buildSched === 'function' ? await buildSched(d) : null } catch (e) { }
  if (r.length && !(S && S.stops && S.stops.length)) { if (home.dataset.ok) return; S = { stops: [] } } else if (S) home.dataset.ok = 1;
  const now = new Date().getHours() * 60 + new Date().getMinutes(), stops = S ? S.stops : [];
  let i = before ? 0 : stops.findIndex(s => s.dep > now); if (after) i = -1;
  const dayLbl = before ? `${-tripDayIndex()} day${-tripDayIndex() === 1 ? '' : 's'} to go · first day ${DAYS[0]}` : after ? 'Trip complete' : `Day ${d + 1} of ${DAYS.length} · ${DAYS[d]}`;
  // hero
  let hero;
  if (i >= 0 && stops[i]) { const s = stops[i], x = r[i], leg = s.leg, leave = s.arr - (leg ? leg.mins : 0), late = !before && now > leave;
    const mode = leg ? (leg.mode === 'walk' ? ['badge_signpost', `Walk ${leg.walk} min`] : ['badge_mrt', `Transit ~${leg.transit} min`]) : null;
    hero = `<section class="r5next" aria-label="Next stop"><div class="r5lbl">${before ? 'First stop' : 'Next stop'}</div><h3>${esc(x[0])}</h3>
      <div class="r5leave">${before ? `<span class="muted b">Starts</span><span class="big">${fmtT(s.arr)}</span>` : `<span class="muted b">Leave by</span><span class="big${late ? ' late' : ''}">${fmtT(leave)}</span>${late ? '<span class="r5tag now">now!</span>' : ''}`}<span class="r5tag">est.</span></div>
      <div class="r5meta">${mode ? `<span class="r5chip"><img src="${R5O}${mode[0]}@2x.png" alt="">${mode[1]}</span>` : ''}<span class="r5chip">Arrive ~${fmtT(s.arr)}</span><span class="r5chip">Until ${fmtT(s.dep)}</span></div>
      <div class="r5acts"><button class="act" onclick='dirTo(${JSON.stringify(x[0])},${x[1]},${x[2]},"${leg && leg.mode !== 'walk' ? 'r' : 'w'}")'>🧭 Directions</button><button class="pill" onclick="r5Docs(true)">🎫 Tickets</button><button class="pill" onclick="goTab('explore')">🚇 Live transit ›</button></div></section>` }
  else hero = `<section class="r5next empty"><div class="r5lbl">${after ? 'All done' : 'Today'}</div><h3>${after ? 'What a trip! 🎉' : r.length ? 'All stops done for today' : 'No stops planned yet'}</h3><div class="r5acts"><button class="act" onclick="goTab('plan')">🗺️ ${r.length ? 'See tomorrow' : 'Plan the day'}</button></div></section>`;
  // timeline (max 5 rows, done ones dimmed)
  const tl = stops.length ? `<div class="r5sec"><img src="${R5O}ui_round_calendar@2x.png" alt=""><h2>${before ? 'Day 1 journey' : 'Today’s journey'}</h2><a href="#" onclick="goTab('plan');return false">Open in Plan ›</a></div>
    <ol class="r5tl">${stops.slice(0, 6).map((s, k) => `<li class="${!before && s.dep <= now ? 'done' : k === i ? 'now' : ''}"><span class="tm">${fmtT(s.arr)}</span><span class="dot"></span><span class="pl"><b>${esc(r[k][0])}</b>${s.leg && k ? `<span class="muted">${s.leg.mode === 'walk' ? '🚶 ' + s.leg.walk + ' min walk' : '🚇 ~' + s.leg.transit + ' min'}</span>` : ''}</span></li>`).join('')}</ol>${stops.length > 6 ? `<p class="muted r5mini">+${stops.length - 6} more in Plan</p>` : ''}` : '';
  // essentials
  const ess = [['obj_boarding_passes', 'Tickets', "r5Docs(true)"], ['ui_round_bus', 'Transit', "goTab('explore')"], ['obj_umbrella', 'Weather', "r5Open('wxDays')"], ['ui_round_money', 'Budget', "goTab('money')"], ['obj_first_aid_kit', 'Help', "r5Open('taxiAddr')"]];
  const essH = `<div class="r5ess" role="list">${ess.map(e => `<button role="listitem" onclick="${e[2]}"><img src="${R5O}${e[0]}@2x.png" alt="">${e[1]}</button>`).join('')}</div>`;
  // spending
  let sp = ''; try { const b = typeof dayBudget === 'function' ? dayBudget() : 0, s = typeof spentToday === 'function' ? spentToday() : 0;
    if (b) sp = `<div class="r5sec"><img src="${R5O}obj_wallet_coin_purse@2x.png" alt=""><h2>Today’s spending</h2><a href="#" onclick="goTab('money');return false">Add ›</a></div><div class="r5meter"><i style="width:${Math.min(100, s / b * 100)}%${s > b ? ';background:#E98B73' : ''}"></i></div>
      <div class="r5spend"><div><b>${peso(b)}</b><span>Daily share</span></div><div><b>${peso(s)}</b><span>Spent</span></div><div><b>${peso(Math.max(0, b - s))}</b><span>Left</span></div></div>` } catch (e) { }
  // getting ready: first unchecked items from the checklist / packing data, if any
  let gr = ''; try { const items = Object.values(D.pack || {}).flat().filter(x => x && !x.d && x.n).slice(0, 3).map(x => x.n);
    if (items.length) gr = `<div class="r5sec"><img src="${R5O}obj_travel_journal@2x.png" alt=""><h2>Getting ready</h2><a href="#" onclick="r5Docs(true);return false">All ›</a></div><ul class="r5ck">${items.map(x => `<li>${esc(String(x))}</li>`).join('')}</ul>` } catch (e) { }
  home.innerHTML = `<div class="r5day">${dayLbl}</div>${hero}${tl}${essH}${sp}${gr}` }
function r5Open(id) { const m = $('r5More'); if (m) m.open = true; setTimeout(() => { const el = $(id)?.closest('.card'); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.classList.add('r5hl'); setTimeout(() => el.classList.remove('r5hl'), 1600) } }, 60) }
on('today:render', () => setTimeout(r5Today, 120)); setTimeout(r5Today, 900); setInterval(() => { if ($('v-today')?.classList.contains('on')) r5Today() }, 60000);
// "Getting started" guide folds into the drawer too; the "next up"/summary cards are replaced by the hero
(function () { const st = document.createElement('style'); st.textContent = `
#v-today #nextUp,#v-today #sumCard{display:none}
.r5day{font:700 13px Quicksand,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#5f6460;margin:4px 2px 8px}
.r5next{position:relative;background:linear-gradient(160deg,#fffdf8,#eef6f8);border-radius:24px;box-shadow:0 1px 0 #E6DCCB,0 10px 26px #28546b14;padding:18px}
.r5lbl{font:700 12px Quicksand,sans-serif;color:#c9624a;letter-spacing:.1em;text-transform:uppercase}
.r5next h3{font-family:'Kaisei Decol',serif;color:#28546B;font-size:clamp(22px,5vw,28px);margin:4px 0 2px;line-height:1.2}
.r5leave{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin:8px 0 4px}.r5leave .b{font-weight:700}
.r5leave .big{font:700 clamp(30px,8vw,40px) Quicksand,sans-serif;color:#28546B;line-height:1}.r5leave .big.late{color:#c9624a}
.r5tag{font:700 11px Quicksand,sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:3px 8px;border-radius:6px;background:#f6ead0;color:#7a5a12}.r5tag.now{background:#fbe1d9;color:#a5402c}
.r5meta{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 14px}.r5chip{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 12px;border-radius:999px;background:#fff9;box-shadow:inset 0 0 0 1.5px #D9CFBC;font:700 13px Quicksand,sans-serif;color:#28546B}.r5chip img{width:22px;height:auto}
.r5acts{display:flex;gap:8px;flex-wrap:wrap}
.r5sec{display:flex;align-items:center;gap:10px;margin:24px 2px 10px}.r5sec img{width:30px;height:30px}.r5sec h2{margin:0;font-family:'Kaisei Decol',serif;color:#28546B;font-size:19px}.r5sec a{margin-left:auto;font:700 13px Quicksand,sans-serif;color:#3C6E86;text-decoration:none;min-height:44px;display:flex;align-items:center}
.r5tl{list-style:none;margin:0;padding:0 2px;position:relative}.r5tl:before{content:"";position:absolute;left:57px;top:8px;bottom:8px;border-left:2px dashed #D9CFBC}
.r5tl li{display:grid;grid-template-columns:46px 22px 1fr;gap:6px;align-items:start;min-height:44px;padding:6px 0}
.r5tl .tm{font:700 14px Quicksand,sans-serif;color:#28546B;padding-top:1px}.r5tl .dot{width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 3px #9CAF88;margin:3px 4px;position:relative;z-index:1}
.r5tl .pl b{display:block;font-weight:700}.r5tl .pl .muted{font-size:13px}.r5tl li.done{opacity:.5}.r5tl li.done .dot{background:#9CAF88}.r5tl li.now .dot{box-shadow:inset 0 0 0 3px #E98B73}
.r5mini{font-size:13px;margin:2px 0 0 76px}
.r5ess{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:22px 0 0}
.r5ess button{display:flex;flex-direction:column;align-items:center;gap:4px;min-height:76px;padding:8px 2px;border:0;border-radius:18px;background:transparent;font:700 12.5px Quicksand,sans-serif;color:#343B3B;cursor:pointer}
.r5ess button:hover,.r5ess button:active{background:#EFE7D6}.r5ess img{width:42px;height:42px}
.r5meter{height:10px;border-radius:99px;background:#EFE7D6;overflow:hidden}.r5meter i{display:block;height:100%;background:linear-gradient(90deg,#9CAF88,#b7c79f);border-radius:99px}
.r5spend{display:grid;grid-template-columns:repeat(3,1fr);text-align:center;margin-top:8px}.r5spend b{display:block;font-size:17px;color:#28546B}.r5spend span{font-size:13px;color:#5f6460}
.r5ck{list-style:none;margin:0;padding:0}.r5ck li{display:flex;align-items:center;gap:10px;min-height:44px;border-bottom:1px solid #eee5d3}.r5ck li:before{content:"";width:20px;height:20px;border-radius:7px;box-shadow:inset 0 0 0 2px #9CAF88;flex:none}
.r5more{margin:26px 0 8px}.r5more>summary{list-style:none;display:flex;flex-direction:column;gap:2px;min-height:56px;justify-content:center;padding:10px 16px;border-radius:18px;background:#fffdf8;box-shadow:0 1px 0 #E6DCCB;cursor:pointer;font:700 15px Quicksand,sans-serif;color:#28546B}
.r5more>summary::-webkit-details-marker{display:none}.r5more>summary .muted{font-size:13px;font-weight:600}.r5more>summary:after{content:"▾";position:absolute;right:18px}.r5more{position:relative}.r5more[open]>summary:after{content:"▴"}
@media (min-width:900px){#r5Home{max-width:680px;margin:0 auto}}
`; document.head.appendChild(st) })();
