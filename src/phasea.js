/* Phase A (redesign): design tokens, compact phone header, full-screen maps, collapsible cards, width safety. Layout only — no data logic. */
document.head.insertAdjacentHTML('beforeend', `<style id="phaseA">
:root{--r-card:18px;--r-ctl:14px;--s1:4px;--s2:8px;--s3:12px;--s4:16px;--tap:44px;--f-h:'Kaisei Decol',serif;--f-b:Quicksand,sans-serif}
html,body{max-width:100%;overflow-x:hidden}
.l2modes{overflow-x:auto;flex-wrap:nowrap;scrollbar-width:none}
img,svg,video,canvas,iframe,table{max-width:100%}
.wrap{padding-left:max(10px,env(safe-area-inset-left));padding-right:max(10px,env(safe-area-inset-right))}
button,.pill,.act,select,input{min-height:var(--tap)}
.act,.pill,#itBtn{max-width:100%;white-space:normal;overflow-wrap:anywhere}
@media (max-width:599px){
 .scene{height:112px}
 .hero{bottom:8px;left:12px}.hero h1{font-size:20px;margin:2px 0}
 .hero .muted,.hero small{font-size:12px}
 .wxbox{font-size:11px;line-height:1.3;max-width:44vw;right:8px!important;bottom:8px!important;background:#0000004d;border-radius:10px;padding:3px 8px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
 .scene svg g:has(> rect[x="262"]){transform:translateX(-90px)}
 .topbtns{top:6px!important;right:8px!important;gap:4px!important}.topbtns button{width:34px;height:34px;min-height:34px}
 .sync{font-size:11px;max-width:44vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 nav button{font-size:12px}
 .card{padding:14px}.card h2{font-size:18px}
}
.paCol>h2{cursor:pointer;display:flex;align-items:center;gap:6px;margin-bottom:0}
.paCol>h2::after{content:'▾';margin-left:auto;font-size:14px;color:var(--mut);transition:transform .2s}
.paCol.shut>h2::after{transform:rotate(-90deg)}
.paCol.shut>*:not(h2){display:none!important}
.paCol:not(.shut)>h2{margin-bottom:10px}
.paFs{position:absolute;top:10px;right:10px;z-index:500;width:40px;height:40px;min-height:40px;border-radius:12px;border:0;background:var(--inbg);color:var(--txt);box-shadow:0 2px 8px #0003;font-size:18px;cursor:pointer}
.paMapFull{position:fixed!important;inset:0!important;z-index:9000!important;height:100dvh!important;width:100vw!important;margin:0!important;border-radius:0!important}
body.paFull .scene,body.paFull nav,body.paFull #talkFab,body.paFull .gHint,body.paFull .view.on>*:not(:has(.paMapFull)){visibility:hidden}
body.paFull .paMapFull,body.paFull .paMapFull *{visibility:visible}
@media (prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;transition-duration:.01ms!important}}
</style>`);

/* collapsible cards on Today and Wallet (remembered per card) */
const PA_KEY = 'ak_collapsed';
function paState() { try { return JSON.parse(localStorage.getItem(PA_KEY) || '{}') } catch (e) { return {} } }
function paCollapse() { const st = paState();
  document.querySelectorAll('#v-today>.card, #v-money>.card').forEach(c => { const h = c.querySelector(':scope>h2'); if (!h || c.id === 'todayCard' || c.id === 'walNext' || c.classList.contains('paCol')) return;
    const k = (c.id || h.textContent.replace(/[^\w ]/g, '').trim().slice(0, 24)); c.classList.add('paCol'); if (st[k]) c.classList.add('shut');
    h.setAttribute('role', 'button'); h.setAttribute('tabindex', '0'); h.setAttribute('aria-expanded', !st[k]);
    const t = () => { const s = paState(); c.classList.toggle('shut'); s[k] = c.classList.contains('shut'); h.setAttribute('aria-expanded', !s[k]); localStorage.setItem(PA_KEY, JSON.stringify(s)) };
    h.addEventListener('click', e => { if (e.target.closest('button,a,input,select,label')) return; t() }); h.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t() } }) }) }
on('today:render', () => setTimeout(paCollapse, 700)); setTimeout(paCollapse, 1500);

/* full-screen map toggle for any Leaflet map */
function paMaps() { document.querySelectorAll('.leaflet-container').forEach(m => { if (m.querySelector('.paFs')) return; const b = document.createElement('button'); b.className = 'paFs'; b.type = 'button'; b.setAttribute('aria-label', 'Full-screen map'); b.textContent = '⤢';
  ['click', 'dblclick', 'mousedown', 'touchstart', 'pointerdown'].forEach(ev => b.addEventListener(ev, e => e.stopPropagation()));
  b.addEventListener('click', () => { const on = !m.classList.contains('paMapFull'); if (on) { m._paHome = document.createComment('map'); m.parentNode.insertBefore(m._paHome, m); document.body.appendChild(m) } else if (m._paHome) { m._paHome.parentNode.insertBefore(m, m._paHome); m._paHome.remove(); m._paHome = null } m.classList.toggle('paMapFull', on); b.textContent = on ? '✕' : '⤢'; b.setAttribute('aria-label', on ? 'Exit full-screen map' : 'Full-screen map'); document.body.style.overflow = on ? 'hidden' : ''; document.body.classList.toggle('paFull', on);
    setTimeout(() => { try { (window.map || window.MAP)?.invalidateSize?.(); m._leaflet_map?.invalidateSize?.() } catch (e) { } window.dispatchEvent(new Event('resize')) }, 80) });
  m.appendChild(b) }) }
addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelector('.paMapFull .paFs')?.click() });
setInterval(paMaps, 1500);

/* width self-check for testing: returns elements wider than the viewport */
window.paOverflow = () => [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && getComputedStyle(e).position !== 'fixed' && !e.closest('.scene,.leaflet-container,.seg,[style*="overflow"],.l2chips,.daybar,#days') }).slice(0, 8).map(e => (e.id ? '#' + e.id : e.className || e.tagName) + ' ' + Math.round(e.getBoundingClientRect().right));
