/* Revision 5 (PREVIEW ONLY): "Bookings from Gmail" settings, inside Docs › Sync & settings.
   Read-only Gmail scope; finds upcoming flights & stays with the app's existing gmSync() parser.
   Real Gmail connect works only for Google accounts listed as test users until Google verifies the app (restricted scope).
   Paste/upload import always works. Token lives in memory only (never stored); settings are device-local. */
const R5G = { get on() { return localStorage.getItem('tw_gm_auto') === 'yes' }, get last() { return +localStorage.getItem('tw_gm_last') || 0 }, get who() { return localStorage.getItem('tw_gm_hint') || '' } };
async function r5GmConnect() { if (typeof gdAvailable === 'function' && !gdAvailable()) return toast('Google sign-in isn’t set up yet');
  try { await loadGIS() } catch (e) { return toast('Couldn’t reach Google — check your connection') }
  const first = !R5G.on, hint = R5G.who;
  const tok = await new Promise(res => { try { google.accounts.oauth2.initTokenClient({ client_id: GOOGLE_CLIENT_ID, scope: 'https://www.googleapis.com/auth/gmail.readonly', prompt: first ? 'select_account' : '', login_hint: hint || undefined, callback: r => res(r.error ? null : r), error_callback: () => res(null) }).requestAccessToken() } catch (e) { res(null) } });
  if (!tok) { toast('Gmail not connected'); return r5GmRender() }
  GMS.tok = tok.access_token; GMS.exp = Date.now() + (tok.expires_in || 3600) * 1000; localStorage.setItem('tw_gm_auto', 'yes');
  $('r5gmSt') && ($('r5gmSt').textContent = 'Checking your inbox…'); try { await gmSync(); toast('Bookings checked ✓') } catch (e) { toast('Couldn’t read Gmail — try again') } r5GmRender() }
function r5GmOff() { localStorage.setItem('tw_gm_auto', 'no'); GMS.tok = null; GMS.exp = 0; try { google?.accounts?.oauth2?.revoke && R5G.tok && google.accounts.oauth2.revoke(R5G.tok) } catch (e) { } toast('Gmail sync turned off'); r5GmRender() }
function r5GmRender() { const c = $('r5gm'); if (!c) return; const live = GMS.tok && Date.now() < GMS.exp;
  const when = R5G.last ? new Date(R5G.last).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'never';
  c.innerHTML = `<h2>📬 Bookings from Gmail</h2>
   <label class="r5gmT"><input type="checkbox" id="r5gmAuto" ${R5G.on ? 'checked' : ''}><span><b>Keep my trip synced from Gmail</b><span class="muted">Finds upcoming flights & stays (read-only) and adds them to your trip.</span></span></label>
   <div class="r5gmS"><span>${R5G.who ? `Account: <b>${esc(R5G.who)}</b>` : 'No account connected'}</span><span id="r5gmSt">Last checked: ${when}${live ? ' · connected' : ''}</span></div>
   <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px"><button class="act" id="r5gmNow">🔄 Check Gmail now</button><button class="pill" onclick="openPasteImport()">📋 Paste a booking email</button>${R5G.on ? '<button class="pill" id="r5gmOff">Turn off</button>' : ''}</div>
   <p class="muted" style="font-size:13px;margin:10px 0 0">While the app is open and connected, it re-checks about every 6 hours; otherwise it asks once a week. Google asks you to sign in again after about an hour. Only emails from the last 13 months that look like bookings are read, on this device. Bookings it finds are added to your trip (and sync wherever your trip syncs).</p>
   <p class="muted" style="font-size:13px;margin:6px 0 0">Note: until Google verifies Akari Atlas for Gmail access, only Google accounts added as test users can connect. Pasting or uploading a booking email always works.</p>`;
  $('r5gmNow').onclick = r5GmConnect; $('r5gmAuto').onchange = e => e.target.checked ? r5GmConnect() : r5GmOff(); $('r5gmOff') && ($('r5gmOff').onclick = r5GmOff) }
function r5GmMount() { if ($('r5gm')) return; const ss = [...document.querySelectorAll('#v-docs .card h2')].find(h => /Sync & settings/.test(h.textContent))?.closest('.card'); if (!ss) return;
  ss.insertAdjacentHTML('afterend', '<div class="card" id="r5gm"></div>'); r5GmRender() }
setInterval(r5GmMount, 1200);
// the banner's "Yes" now uses the real connect flow (it previously jumped straight to paste-import)
gmYes = async function () { document.getElementById('gmBan')?.remove(); return r5GmConnect() };
// Docs sheet shortcut
setInterval(() => { if (typeof R5DOCS !== 'undefined' && !R5DOCS.some(d => d[1] === 'Gmail sync')) R5DOCS.splice(3, 0, ['📬', 'Gmail sync', '#r5gm']) }, 1500);
(function () { const st = document.createElement('style'); st.textContent = `
.r5gmT{display:flex;gap:12px;align-items:flex-start;min-height:44px;cursor:pointer}.r5gmT input{width:24px!important;height:24px!important;margin-top:2px;flex:none}
.r5gmT b{display:block;color:#28546B}.r5gmT .muted{display:block;font-size:13px}
.r5gmS{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:10px;font-size:13.5px;color:#5f6460}
body.dark .r5gmT b{color:#F7F2E8}body.dark .r5gmS{color:#c9d4d8}
`; document.head.appendChild(st) })();
