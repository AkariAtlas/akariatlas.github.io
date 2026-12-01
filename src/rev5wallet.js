/* Revision 5 · PHASE E (PREVIEW ONLY): Wallet = Akari's backpack.
   Landing: 4 collections (Tickets & Places · Money · Shopping · Documents) with live counts from existing data.
   Money and Shopping open as their own views here; their existing cards are MOVED (ids/handlers intact) into each view.
   Tickets & Places and Documents open the existing Docs view (tickets/bookings/saved places/EasyCard links kept). Nothing removed. */
const R5WAL = { money: /EasyCard|Budget|Spending|Tax refund|Savings|Currenc|owes/i, shop: /Gundam|TCG|gift|Shopping/i };
function r5Wallet() { const v = $('v-money'); if (!v) return;
  if (!$('r5Pack')) v.insertAdjacentHTML('afterbegin', `<div id="r5WalHd"><div><div class="r5k">My travel essentials</div><h1>Wallet</h1></div></div>
    <div id="r5Pack"></div><div id="r5WalView" hidden><button class="r5back" onclick="r5WalGo()">‹ Wallet</button><h2 id="r5WalTitle"></h2><div id="r5WalMoney" hidden></div><div id="r5WalShop" hidden></div></div>`);
  const mz = $('r5WalMoney'), sz = $('r5WalShop');
  [...v.querySelectorAll(':scope > .card')].forEach(c => { const h = c.querySelector('h2')?.textContent || ''; if (R5WAL.shop.test(h)) sz.appendChild(c); else mz.appendChild(c) });
  // counts from existing data (read-only)
  let left = ''; try { const spent = (D.exps || []).reduce((s, e) => s + e.a * (typeof R === 'function' ? R() : 1), 0); left = typeof peso === 'function' ? peso(Math.max(0, (D.total || 0) - spent)) + ' left' : '' } catch (e) { }
  const gifts = (D.gifts || []).length, bought = (D.gifts || []).filter(g => g.i).length;
  const pk = Object.values(D.pack || {}).flat(), pd = pk.filter(x => x && x.d).length;
  const saved = (typeof WAL === 'function' ? (WAL().saved || []).length : 0);
  const T = [['tickets', 'obj_boarding_passes', 'Tickets & Places', `${saved} saved place${saved === 1 ? '' : 's'} · tickets & bookings`, "r5ShowDocs('#walCard')"],
    ['money', 'obj_wallet_coin_purse', 'Money', left || 'Budget · expenses · converter', "r5WalGo('money')"],
    ['shop', 'obj_handbag', 'Shopping', gifts ? `${gifts} gift${gifts === 1 ? '' : 's'} · ${gifts - bought} to buy` : 'Gifts · Gundam & TCG prices', "r5WalGo('shop')"],
    ['docs', 'obj_passport', 'Documents', pk.length ? `Packing ${pd}/${pk.length}` : 'Passport · packing · phrases', 'r5Docs(true)']];
  const html = T.map((t, i) => `<button class="r5it t${i + 1}" onclick="${t[4]}"><img src="/art/objects/png/${t[1]}@3x.png" alt=""><b>${t[2]}</b><span>${esc(t[3])}</span></button>`).join('');
  if ($('r5Pack').dataset.h !== html) { $('r5Pack').innerHTML = html; $('r5Pack').dataset.h = html } }
function r5WalGo(k) { const land = !k; $('r5Pack').hidden = !land; $('r5WalHd').hidden = !land; $('r5WalView').hidden = land;
  $('r5WalMoney').hidden = k !== 'money'; $('r5WalShop').hidden = k !== 'shop'; $('r5WalTitle').textContent = k === 'money' ? 'Money' : k === 'shop' ? 'Shopping' : ''; scrollTo(0, 0);
  try { r5Show(k === 'shop' ? 'excited' : 'phone', k === 'shop' ? 'Gift hunting!' : k ? 'Counting our coins!' : 'Checking our budget!') } catch (e) { } }
on('money:render', () => setTimeout(r5Wallet, 40)); setInterval(() => { if ($('v-money')?.classList.contains('on')) r5Wallet() }, 1500);
document.addEventListener('click', e => { if (e.target.closest('nav [data-v="money"]')) setTimeout(() => { r5Wallet(); r5WalGo() }, 60) });
(function () { const st = document.createElement('style'); st.textContent = `
#r5Pack[hidden],#r5WalHd[hidden],#r5WalView[hidden],#r5WalMoney[hidden],#r5WalShop[hidden]{display:none!important}
#r5WalHd{margin:4px 2px 10px}#r5WalHd h1{margin:0;font-family:'Kaisei Decol',serif;color:#28546B;font-size:30px}
#r5Pack{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:6px 0 10px}
.r5it{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;padding:16px 10px 14px;min-height:164px;border:0;border-radius:22px;cursor:pointer;box-shadow:0 3px 0 #D9CFBC,0 10px 22px #28546b16;transition:transform .15s}
.r5it img{width:78px;height:78px;object-fit:contain;margin-bottom:4px}.r5it b{font:700 17px 'Kaisei Decol',serif;color:#28546B}.r5it span{font:600 13px Quicksand,sans-serif;color:#5f6460;line-height:1.3}
.r5it.t1{background:#fdf3ec;transform:rotate(-1.5deg)}.r5it.t2{background:#f1f5ec;transform:rotate(1.2deg)}.r5it.t3{background:#fdf6e6;transform:rotate(.8deg)}.r5it.t4{background:#eef5f8;transform:rotate(-1.2deg)}
.r5it:active{transform:scale(.97)}.r5it:focus-visible{outline:3px solid #E7BD68;outline-offset:3px}
#r5WalView h2{font-family:'Kaisei Decol',serif;color:#28546B;font-size:26px;margin:4px 2px 6px}
.r5back{min-height:44px;border:0;background:transparent;color:#3C6E86;font:700 15px Quicksand,sans-serif;padding:0 4px;cursor:pointer}
@media (min-width:900px){#r5Pack{grid-template-columns:repeat(4,1fr)}}
@media (prefers-reduced-motion:reduce){.r5it{transform:none!important}}
`; document.head.appendChild(st) })();
