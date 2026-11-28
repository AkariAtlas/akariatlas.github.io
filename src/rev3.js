/* Revision 3 (PREVIEW ONLY): 5-tab nav Today · Explore · Plan · Money · Docs. Moves existing cards; no data or feature is removed. */
function r3Nav() { const nav = document.querySelector('nav'); if (!nav) return; const b = k => nav.querySelector(`[data-v="${k}"]`);
  const order = ['today', 'explore', 'plan', 'money', 'docs']; order.forEach(k => { const x = b(k); if (x) nav.appendChild(x) });
  const m = b('money'), d = b('docs');
  if (m) { const t = [...m.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); if (t) t.textContent = 'Money'; else if (!/Money/.test(m.textContent)) m.append('Money'); m.setAttribute('aria-label', 'Money') }
  if (d) { d.style.display = ''; d.setAttribute('aria-label', 'Docs'); const t2 = [...d.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()); if (t2.length) { t2[0].textContent = 'Docs'; t2.slice(1).forEach(n => n.remove()) } else d.append('Docs') }
  nav.style.gridTemplateColumns = 'repeat(5,1fr)' }
/* Tickets & bookings → Docs (top); saved places → Plan; Money keeps budget, EasyCard, expenses, FX, tax refund, gifts */
function r3Move() { const w = $('walCard'), docs = $('v-docs'), plan = $('v-plan'); if (!w || !docs || !plan) return;
  if (docs.firstElementChild !== w) docs.insertBefore(w, docs.firstChild);
  docs.querySelectorAll('.card > h2').forEach(x => { if (x.closest('#walCard') || x.dataset.r3d) return; if (/^\W*Wallet\s*$/.test(x.textContent.trim())) { x.dataset.r3d = 1; [...x.childNodes].filter(n => n.nodeType === 3 && /Wallet/.test(n.textContent)).forEach(n => n.textContent = n.textContent.replace('Wallet', 'Documents')) } });
  const h = w.querySelector('h2'); if (h && !h.dataset.r3) { h.dataset.r3 = 1; h.lastChild.textContent = ' Tickets & bookings' }
  w.querySelectorAll('h3').forEach(x => { if (/Tickets & bookings/.test(x.textContent)) x.remove() });
  const sv = [...w.querySelectorAll('h3')].find(x => /Saved places/.test(x.textContent));
  if (sv) { let n = sv.nextElementSibling; sv.remove(); while (n && !n.matches('.mxTools') && !n.querySelector('[onclick^="goTab"]')) { const nx = n.nextElementSibling; n.remove(); n = nx } }
  let pc = $('r3Saved'); if (!pc) { plan.insertAdjacentHTML('afterbegin', '<div class="card" id="r3Saved"><h2>♡ Saved places</h2><div id="r3SavedList"></div></div>'); pc = $('r3Saved') }
  const S = (typeof WAL === 'function' ? WAL().saved : []) || [];
  $('r3SavedList').innerHTML = S.length ? S.map((p, i) => `<div class="row" style="align-items:center;gap:6px;padding:4px 0;flex-wrap:wrap"><button class="pill" style="flex:1;justify-content:flex-start" onclick="walGo(${i})">♡ ${esc(p.name)}</button><button class="pill" onclick="walToDay(${i})">＋ ${esc(DAYS[curDay] || 'Day ' + (curDay + 1))}</button><button class="pill" aria-label="Remove ${esc(p.name)}" onclick="WAL().saved.splice(${i},1);save();renderWallet()">✕</button></div>`).join('') : '<p class="muted" style="margin:0">Tap ♡ Save on any place in Explore, then add it to a day here.</p>';
  w.querySelectorAll('[onclick="goTab(\'docs\')"]').forEach(x => x.remove()) }
const r3RW = window.renderWallet; if (typeof r3RW === 'function') { window.renderWallet = function () { r3RW.apply(this, arguments); r3Move() } }
/* tax refund: official rules, checked Nov 28 2026 */
function r3Tax() { const c = $('trs')?.closest('.card'); if (!c || c.dataset.r3) return; c.dataset.r3 = 1; const p = c.querySelector('p.muted');
  if (p) p.innerHTML = 'Spend <b>NT$2,000+</b> (VAT incl.) at <b>one</b> shop with the TRS / Tax Refund sign on the <b>same day</b>, show your passport, and take the goods out of Taiwan within <b>90 days</b>. Same-store same-day buys up to NT$48,000 can be refunded on the spot at participating stores. Some department stores ask for NT$3,000. <a target="_blank" rel="noopener" href="https://www.taxrefund.net.tw/">Official tax refund site</a> · <span class="muted">checked Nov 28, 2026</span>' }
/* entry: visa reminder for Philippine passports, official source */
function r3Visa() { const d = $('v-docs'); if (!d || $('r3Visa')) return; const t = trip(); if (!t || !/taiwan|taipei/i.test((t.name || '') + (t.base?.name || '') + (t.country || 'tw'))) return;
  d.insertAdjacentHTML('beforeend', `<div class="card" id="r3Visa"><h2>🛂 Entry rules</h2><p>Philippine passports: <b>visa-free up to 14 days</b> (trial runs Aug 1, 2026 – Jul 31, 2027). Passport valid 6+ months, onward ticket, and fill in the online arrival card before you land.</p><p class="muted" style="margin:0">Rules change. <a target="_blank" rel="noopener" href="https://www.boca.gov.tw/">Bureau of Consular Affairs</a> · <a target="_blank" rel="noopener" href="https://twac.immigration.gov.tw/">Online arrival card</a> · checked Nov 28, 2026</p></div>`) }
function r3All() { r3Nav(); r3Move(); r3Tax(); r3Visa() }
setTimeout(r3All, 900); on('today:render', () => setTimeout(r3All, 500)); setInterval(() => { r3Tax(); r3Move() }, 2500);
