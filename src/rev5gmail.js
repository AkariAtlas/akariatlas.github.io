/* Revision 5 (PREVIEW ONLY): "Bookings from Gmail" settings, inside Docs › Sync & settings.
   Read-only Gmail scope; finds upcoming flights & stays with the app's existing gmSync() parser.
   Real Gmail connect works only for Google accounts listed as test users until Google verifies the app (restricted scope).
   Paste/upload import always works. Token lives in memory only (never stored); settings are device-local. */
const R5G = { get on() { return localStorage.getItem('tw_gm_auto') === 'yes' }, get last() { return +localStorage.getItem('tw_gm_last') || 0 }, get who() { return localStorage.getItem('tw_gm_hint') || '' } };
async function r5GmConnect() { if (typeof gdAvailable === 'function' && !gdAvailable()) return toast('Google sign-in isn’t set up yet');
  try { await loadGIS() } catch (e) { return toast('Couldn’t reach Google — check your connection') }
  const first = !R5G.on, hint = R5G.who;
  const tok = await new Promise(res => { try { google.accounts.oauth2.initTokenClient({ client_id: GOOGLE_CLIENT_ID, scope: 'https://www.googleapis.com/auth/gmail.readonly', prompt: first ? 'select_account' : '', login_hint: hint || undefined, callback: r => res(r.error ? null : r), error_callback: () => res(null) }).requestAccessToken() } catch (e) { res(null) } });
  if (!tok) { try { twSheet(`<h2>📧 Gmail couldn't connect</h2><p>Gmail import is still being tested, so Google only lets approved test accounts connect. If Google showed “access blocked” or “app not verified”, that's why.</p><p><b>What works for everyone:</b> open a booking email, copy all of it, and paste it here.</p><button class="act" style="width:100%" onclick="closeSheet();try{gdPick('paste')}catch(e){}">📋 Paste a booking email</button>`) } catch (e) { toast('Gmail not connected — paste a booking email instead') } return r5GmRender() }
  GMS.tok = tok.access_token; GMS.exp = Date.now() + (tok.expires_in || 3600) * 1000; localStorage.setItem('tw_gm_auto', 'yes');
  $('r5gmSt') && ($('r5gmSt').textContent = 'Checking your inbox…'); try { await gmSync(); toast('Bookings checked ✓') } catch (e) { toast('Couldn’t read Gmail — try again') } r5GmRender() }
function r5GmOff() { localStorage.setItem('tw_gm_auto', 'no'); GMS.tok = null; GMS.exp = 0; try { google?.accounts?.oauth2?.revoke && R5G.tok && google.accounts.oauth2.revoke(R5G.tok) } catch (e) { } toast('Gmail sync turned off'); r5GmRender() }
function r5GmRender() { const c = $('r5gm'); if (!c) return; const live = GMS.tok && Date.now() < GMS.exp;
  const when = R5G.last ? new Date(R5G.last).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'never';
  c.innerHTML = `<i class="r5tape" aria-hidden="true"></i><img class="r5gmPlane" src="/art/ui/plane_takeoff.webp" alt="" aria-hidden="true">
   <div class="r5gmHd"><img class="r5gmAk" src="/art/ui/react/${R5G.on ? 'excited' : 'phone'}.webp" alt=""><div><div class="r5gmK">Air mail · from your inbox</div><h2>Bookings from Gmail</h2><p class="r5gmSay">${R5G.on ? 'I’ll watch your inbox for new flights & stays! ✈️' : 'Want me to fetch your bookings by air mail?'}</p></div>
     <span class="r5stampM ${R5G.on ? 'on' : ''}" aria-hidden="true"><small>AKARI</small><b>${R5G.on ? 'ON' : 'OFF'}</b><small>POST</small></span></div>
   <label class="r5gmT"><input type="checkbox" role="switch" id="r5gmAuto" ${R5G.on ? 'checked' : ''}><span class="r5sw" aria-hidden="true"><i></i></span><span><b>Keep my trip synced from Gmail</b><span class="muted">Finds upcoming flights & stays (read-only) and adds them to your trip.</span></span></label>
   <div class="r5gmS"><img src="/art/ui/board.webp" alt=""><div><span>${R5G.who ? `✉️ <b>${esc(R5G.who)}</b>` : '✉️ No account connected'}</span><span id="r5gmSt">🕒 Last checked: ${when}${live ? ' · <b class="r5ok">connected</b>' : ''}</span></div></div>
   <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px"><button class="act" id="r5gmNow">🔄 Check Gmail now</button><button class="pill" onclick="openPasteImport()">📋 Paste a booking email</button>${R5G.on ? '<button class="pill" id="r5gmOff">Turn off</button>' : ''}</div>
   <p class="muted" style="font-size:13px;margin:10px 0 0">Akari re-checks about every 6 hours while the app is open. Once you’ve said yes, she reconnects quietly on your next tap after Google’s hourly sign-in expires, as long as you’re still signed in to Google on this browser. Only booking-like emails from the last 13 months are read, on this device; bookings found are added to your trip.</p>
   <p class="muted" style="font-size:13px;margin:6px 0 0">Note: until Google verifies Akari Atlas for Gmail access, only Google accounts added as test users can connect. Pasting or uploading a booking email always works.</p>`;
  $('r5gmNow').onclick = r5GmConnect; $('r5gmAuto').onchange = e => e.target.checked ? r5GmConnect() : r5GmOff(); $('r5gmOff') && ($('r5gmOff').onclick = r5GmOff) }
function r5GmMount() { const v = $('v-docs'); if (!v) return; if (!$('r5gm')) { v.insertAdjacentHTML('afterbegin', '<div class="card" id="r5gm"></div>'); r5GmRender() } r5DocsOrder() }
// Docs order: Bookings from Gmail · My trips · Tickets & bookings · everything else (the Docs tip line is dropped)
function r5DocsOrder() { const v = $('v-docs'); if (!v || v.contains(document.activeElement) && document.activeElement !== document.body) return;
  const trips = [...v.querySelectorAll(':scope > .card')].find(c => /My trips/.test(c.querySelector('h2')?.textContent || ''));
  const want = [$('r5gm'), trips, $('walCard')].filter(Boolean);
  want.forEach((c, k) => { if (v.children[k] !== c) v.insertBefore(c, v.children[k] || null) });
  v.querySelectorAll(':scope > .tabHint').forEach(h => h.remove()); try { localStorage.setItem('ak_hint_docs', '1') } catch (e) { } }
// the older layout module pins Tickets first every few seconds: run it, then restore this order (no jumping)
if (typeof r3Move === 'function') { const r3m0 = r3Move; r3Move = function () { r3m0.apply(this, arguments); r5DocsOrder() } }
setInterval(r5GmMount, 1200);
// the banner's "Yes" now uses the real connect flow (it previously jumped straight to paste-import)
gmYes = async function () { document.getElementById('gmBan')?.remove(); return r5GmConnect() };
// Docs sheet shortcut
setInterval(() => { if (typeof R5DOCS !== 'undefined' && !R5DOCS.some(d => d[1] === 'Gmail sync')) R5DOCS.splice(3, 0, ['📬', 'Gmail sync', '#r5gm']) }, 1500);
(function () { const st = document.createElement('style'); st.textContent = `

#r5gm{position:relative;overflow:hidden;padding:22px 18px 18px!important;background:#fffdf8 url(/art/ui/paper_wash.webp) center/cover!important;
 border:6px solid transparent!important;border-image:repeating-linear-gradient(45deg,#E98B73 0 12px,#fffdf8 12px 20px,#3C6E86 20px 32px,#fffdf8 32px 40px) 12!important;border-radius:6px!important}
#r5gm .r5tape{position:absolute;top:-6px;left:38%;width:84px;height:20px;background:#E7BD6888;transform:rotate(-4deg);border-radius:2px}
#r5gm .r5gmPlane{position:absolute;right:-6px;top:-4px;width:78px;opacity:.95;animation:r5gmFly 6s ease-in-out infinite alternate;pointer-events:none}
@keyframes r5gmFly{from{transform:translate(0,4px) rotate(-2deg)}to{transform:translate(-14px,-4px) rotate(2deg)}}
.r5gmHd{display:flex;gap:12px;align-items:center;position:relative;margin:18px 0 22px;padding-right:66px}
.r5gmAk{width:76px;height:auto;flex:none;filter:drop-shadow(0 4px 6px #28546b22)}
.r5gmK{font:700 10.5px Quicksand,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#c9624a}
#r5gm h2{margin:2px 0 2px!important;font-family:'Kaisei Decol',serif;color:#28546B;font-size:21px}
.r5gmSay{margin:0;font:600 13.5px Quicksand,sans-serif;color:#3C6E86}
.r5stampM{position:absolute;right:0;bottom:-14px;width:64px;height:64px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;color:#9b8c76;border:2.5px dashed currentColor;box-shadow:inset 0 0 0 3px #fffdf8,inset 0 0 0 4.5px currentColor;transform:rotate(-12deg);font:700 8px Quicksand,sans-serif;letter-spacing:.08em;background:#fffdf8cc}
.r5stampM b{font:700 17px 'Kaisei Decol',serif;margin:2px 0}.r5stampM.on{color:#c9624a}
.r5gmT{display:flex;gap:12px;align-items:center;min-height:56px;cursor:pointer;padding:10px 12px;border-radius:16px;background:#fffdf8;box-shadow:0 2px 0 #E6DCCB}
.r5gmT input{position:absolute;opacity:0;width:1px;height:1px}
.r5sw{flex:none;width:52px;height:30px;border-radius:99px;background:#D9CFBC;position:relative;transition:background .2s}.r5sw i{position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 2px 4px #0003;transition:left .2s}
.r5gmT input:checked+.r5sw{background:#9CAF88}.r5gmT input:checked+.r5sw i{left:25px}
.r5gmT input:focus-visible+.r5sw{outline:3px solid #E7BD68;outline-offset:2px}
.r5gmS{display:flex!important;align-items:center;gap:12px;margin-top:12px!important;padding:10px 12px;border-radius:14px;background:#eef5f8;border:1.5px dashed #91CBE0}
.r5gmS img{width:64px;height:auto;flex:none}.r5gmS>div{display:flex;flex-direction:column;gap:2px}.r5ok{color:#6c8259}
body.dark #r5gm{background:#1f3340!important}body.dark .r5gmT,body.dark .r5stampM{background:#14262f!important}body.dark .r5gmS{background:#14262f;border-color:#3c5666}
body.dark #r5gm h2{color:#F7F2E8!important}body.dark .r5gmSay{color:#9fd3e6}
@media (prefers-reduced-motion:reduce){#r5gm .r5gmPlane{animation:none}.r5sw,.r5sw i{transition:none}}

.r5gmT{display:flex;gap:12px;align-items:flex-start;min-height:44px;cursor:pointer}.r5gmT input{width:24px!important;height:24px!important;margin-top:2px;flex:none}
.r5gmT b{display:block;color:#28546B}.r5gmT .muted{display:block;font-size:13px}
.r5gmS{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:10px;font-size:13.5px;color:#5f6460}
body.dark .r5gmT b{color:#F7F2E8}body.dark .r5gmS{color:#c9d4d8}
`; document.head.appendChild(st) })();

/* ---- Stay connected: same pattern the Drive sync already uses (silent token re-request, prompt:'') ----
   After the first consent, Google reissues a token without a popup while the user is still signed in to Google.
   Browsers allow it only right after a tap, so we renew on the user's next tap once the token is (nearly) expired. */
async function r5GmSilent() { if (!R5G.on || (GMS.tok && Date.now() < GMS.exp - 120e3) || R5G.busy) return; R5G.busy = true;
  try { await loadGIS(); const tok = await new Promise(res => { try { google.accounts.oauth2.initTokenClient({ client_id: GOOGLE_CLIENT_ID, scope: 'https://www.googleapis.com/auth/gmail.readonly', prompt: '', login_hint: R5G.who || undefined, callback: r => res(r.error ? null : r), error_callback: () => res(null) }).requestAccessToken() } catch (e) { res(null) } });
    if (tok) { GMS.tok = tok.access_token; GMS.exp = Date.now() + (tok.expires_in || 3600) * 1000; if (Date.now() - R5G.last > 6 * 3600e3) await gmSync() } } catch (e) { } R5G.busy = false; r5GmRender() }
document.addEventListener('pointerup', () => { if (R5G.on && (!GMS.tok || Date.now() > GMS.exp - 120e3) && Date.now() - (R5G.tried || 0) > 15 * 60e3) { R5G.tried = Date.now(); r5GmSilent() } }, { passive: true });

/* ---- Stay connected until the trip is over (via your Apps Script backend) ----
   With a backend set up: one-time consent with offline access → the server keeps an encrypted refresh token and hands the
   app short-lived tokens on demand, until 2 days after the trip's last day (then it revokes and deletes it).
   Without a backend: falls back to the browser-only sign-in above. */
const R5GL = { get: () => { try { return JSON.parse(localStorage.getItem('tw_gm_link') || 'null') } catch (e) { return null } }, set: v => v ? localStorage.setItem('tw_gm_link', JSON.stringify(v)) : localStorage.removeItem('tw_gm_link') };
const r5GmUntil = () => { try { return trip()?.end || '' } catch (e) { return '' } };
const r5HasBackend = () => { try { return !!CFG.API } catch (e) { return false } };
async function r5GmLink() { await loadGIS();
  const code = await new Promise(res => { try { google.accounts.oauth2.initCodeClient({ client_id: GOOGLE_CLIENT_ID, scope: 'https://www.googleapis.com/auth/gmail.readonly', ux_mode: 'popup', select_account: true,
    callback: r => res(r.error ? null : r.code), error_callback: () => res(null) }).requestCode() } catch (e) { res(null) } });
  if (!code) return null;
  const j = await api({ action: 'gmLink', code, until: r5GmUntil() });
  R5GL.set({ id: j.id, secret: j.secret, until: j.until }); if (j.email) localStorage.setItem('tw_gm_hint', j.email);
  GMS.tok = j.access_token; GMS.exp = Date.now() + (j.expires_in || 3600) * 1000; return true }
async function r5GmServerToken() { const L = R5GL.get(); if (!L) return false;
  try { const j = await api({ action: 'gmToken', id: L.id, secret: L.secret }); GMS.tok = j.access_token; GMS.exp = Date.now() + (j.expires_in || 3600) * 1000; if (j.email) localStorage.setItem('tw_gm_hint', j.email); return true }
  catch (e) { if (/expired|removed|not found/i.test(String(e))) { R5GL.set(null); toast(String(e)) } return false } }
const r5GmConnectBrowser = r5GmConnect;
r5GmConnect = async function () { if (!r5HasBackend()) return r5GmConnectBrowser();
  try { if (!R5GL.get() && !(await r5GmLink())) { toast('Gmail not connected'); return r5GmRender() }
    if (!(GMS.tok && Date.now() < GMS.exp) && !(await r5GmServerToken())) return r5GmRender();
    localStorage.setItem('tw_gm_auto', 'yes'); $('r5gmSt') && ($('r5gmSt').textContent = 'Checking your inbox…'); await gmSync(); toast('Bookings checked ✓') }
  catch (e) { toast(/not set up/.test(String(e)) ? 'Gmail sync isn’t set up on your backend yet — using normal sign-in' : 'Couldn’t connect Gmail'); if (/not set up/.test(String(e))) return r5GmConnectBrowser() }
  r5GmRender() };
const r5GmOffBrowser = r5GmOff;
r5GmOff = async function () { const L = R5GL.get(); if (L) { try { await api({ action: 'gmUnlink', id: L.id, secret: L.secret }) } catch (e) { } R5GL.set(null) } r5GmOffBrowser() };
// background: refresh token from the server (no tap needed), re-check every 6 h, keep the expiry in step with the trip end
async function r5GmTick() { if (!R5G.on || !R5GL.get()) return; if (!(GMS.tok && Date.now() < GMS.exp - 120e3)) await r5GmServerToken();
  if (GMS.tok && Date.now() - R5G.last > 6 * 3600e3) { try { await gmSync() } catch (e) { } }
  const L = R5GL.get(), u = r5GmUntil(); if (L && u && L.sentUntil !== u) { try { const j = await api({ action: 'gmUntil', id: L.id, secret: L.secret, until: u }); R5GL.set({ ...L, until: j.until, sentUntil: u }) } catch (e) { } } r5GmRender() }
setTimeout(r5GmTick, 5000); setInterval(r5GmTick, 30 * 60e3);
// status line in the panel
const r5GmRenderBase = r5GmRender; r5GmRender = function () { r5GmRenderBase(); const L = R5GL.get(), st = $('r5gmSt'); if (!st || !L) return;
  st.insertAdjacentHTML('afterend', `<span class="r5gmStay">🗓️ Stays connected until ${new Date(L.until).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>`) };
