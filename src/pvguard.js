/* PREVIEW GUARD — must be the FIRST module in the preview bundle.
   1) Storage isolation: every localStorage key is read/written under "pv:"; on first run a one-way COPY of the live app's keys is made. The live keys are never written or removed.
   2) No real-data pushes: writes to the Apps Script backend (save/create/pair/claim) and Google Drive uploads/deletes are blocked; reads (load, tdx, tts, proxy, tr) still work. */
(function () {
  const P = 'pv:', LS = window.localStorage, S = Storage.prototype, g = S.getItem, s = S.setItem, r = S.removeItem, k = S.key, c = S.clear;
  if (!g.call(LS, P + '__init')) { const n = LS.length, keys = []; for (let i = 0; i < n; i++) keys.push(k.call(LS, i)); keys.filter(x => x && !x.startsWith(P)).forEach(x => s.call(LS, P + x, g.call(LS, x))); s.call(LS, P + '__init', String(Date.now())) }
  const own = st => st === LS;
  S.getItem = function (x) { return own(this) ? g.call(this, P + x) : g.call(this, x) };
  S.setItem = function (x, v) { return own(this) ? s.call(this, P + x, v) : s.call(this, x, v) };
  S.removeItem = function (x) { return own(this) ? r.call(this, P + x) : r.call(this, x) };
  S.clear = function () { if (!own(this)) return c.call(this); const all = []; for (let i = 0; i < this.length; i++) all.push(k.call(this, i)); all.filter(x => x.startsWith(P)).forEach(x => r.call(this, x)) };
  const BLOCK = /"action"\s*:\s*"(save|create|pair|claim)"|action=(save|create|pair|claim)\b/;
  const f0 = window.fetch; window.PV_BLOCKED = [];
  window.fetch = function (u, o = {}) { const url = String(u && u.url || u), body = typeof o.body === 'string' ? o.body : '', m = (o.method || 'GET').toUpperCase();
    const gas = /script\.google(usercontent)?\.com/.test(url) && (BLOCK.test(body) || BLOCK.test(url));
    const drive = /googleapis\.com\/(upload\/)?drive\//.test(url) && m !== 'GET';
    if (gas || drive) { window.PV_BLOCKED.push({ url: url.slice(0, 80), at: Date.now() }); return Promise.resolve(new Response(JSON.stringify({ ok: true, preview: true, blocked: true }), { status: 200, headers: { 'Content-Type': 'application/json' } })) }
    return f0.apply(this, arguments) };
  if (navigator.sendBeacon) { const b0 = navigator.sendBeacon.bind(navigator); navigator.sendBeacon = (u, d) => /script\.google/.test(u) ? true : b0(u, d) }
  window.PREVIEW_MODE = true;
  addEventListener('DOMContentLoaded', () => document.body.insertAdjacentHTML('afterbegin', '<div style="position:sticky;top:0;z-index:50;background:#E7BD68;color:#343B3B;text-align:center;font:600 12px Quicksand,sans-serif;padding:3px">PREVIEW · a copy of your trip · changes here don’t sync</div>'));
})();
