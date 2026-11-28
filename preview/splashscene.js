/* Akari Atlas · watercolor walking scene for the loading screen (PREVIEW ONLY).
   Builds on splash.js: the painted SVG splash shows instantly; this scene fades in over it once its
   key images are ready, and goes away with the splash (same close logic, so app loading is never delayed).
   Layouts: 1536 (3:2), 1820 (16:9), 2390 (21:9) scene widths; portrait phones get a camera that follows Akari.
   Reduced motion: one still frame, no animation. No progress steps are shown, so nothing pretends to be real status. */
(function () {
  // Rev 5: retire the old painted splash art — only the watercolor scene (or plain paper while it loads) is shown
  (function () { const st = document.createElement('style'); st.textContent = `#akSplash{background:#F7F2E8 url(/art/loading/web/base_1536.webp) center 62%/cover!important}
#akSplash>svg.sc,#akSplash>.akT,#akSplash .akSat{display:none!important}
#akSplash .akGuide{background:#fffdf8f5!important}#akSplash .akGuide h3{color:#28546B!important}`; (document.head || document.documentElement).appendChild(st) })();
  const B = '/art/loading/web/', GROUND = 680, SEAT_Y = 641, J_T = 18.5, X0 = -160;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TL = [[0, 2.2, 'walk', null, 1], [2.2, 4.6, 'cycle', ['map_walk_a', 'map_walk_h', 'map_walk_b', 'map_walk_i', 'map_walk_c', 'map_walk_d', 'map_walk_e'], 1], [4.6, 5.3, 'pose', 'map_stand', 0],
    [5.3, 6.8, 'walk', null, 1], [6.8, 7.5, 'pose', 'wave', 0], [7.5, 9.2, 'cycle', ['cheer_walk', 'cheer_hop', 'cheer_skip'], 1], [9.2, 9.8, 'pose', 'cheer_jump', 0],
    [9.8, 11.2, 'walk', null, 1], [11.2, 11.8, 'pose', 'celebrate', 0], [11.8, 12.3, 'pose', 'cheer_both', 0], [12.3, 12.8, 'pose', 'arms_open', 0],
    [12.8, 14.4, 'cycle', ['happy_stand_a', 'straps_stand_c', 'happy_stand_b', 'straps_stand_d'], 0], [14.4, 15.1, 'walk', null, 1], [15.1, 99, 'sit', 'sit_bench', 0]];
  const CAT_TL = [[0, 14.2, 'sleep'], [14.2, 14.9, 'stretch'], [14.9, 15.5, 'calm'], [15.5, 16.7, 'happy'], [16.7, 17.7, 'lick'], [17.7, 99, 'happy']];
  const MOVE = TL.reduce((a, s) => a + (s[4] ? s[1] - s[0] : 0), 0);

  function start(splash) {
    fetch(B + 'scene.json').then(r => r.json()).then(M => build(splash, M)).catch(() => { /* keep the painted splash */ });
  }
  function pickW() { const a = innerWidth / innerHeight; return a > 2.0 ? 2390 : a > 1.62 ? 1820 : 1536 }
  function img(src) { return new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = src }) }

  async function build(splash, M) {
    const W = pickW(), Lay = M.layouts[W], DX = Lay.dx, X1 = 1290 + DX, CAT_X = 1418 + DX;
    // critical images first; poses stream in afterwards
    try { await Promise.all([img(B + `base_${W}.webp`), img(B + 'akari_walk.webp'), img(B + 'dog_walk.webp'), img(B + 'cat_sleep.webp')]) } catch (e) { return }
    if (!splash.isConnected || splash.classList.contains('out')) return;
    (splash.id === 'akStory' ? Object.keys(M.poses) : ['map_walk_a', 'map_walk_h', 'map_walk_b', 'map_stand']).forEach(n => img(B + 'p_' + n + '.webp').catch(() => { }));   // full set only for the once-a-day story
    ['wag'].forEach(n => img(B + 'dog_wag.webp').catch(() => { })); Object.keys(M.cat).forEach(n => img(B + 'cat_' + n + '.webp').catch(() => { }));

    const css = `#akScene{position:absolute;inset:0;overflow:hidden;background:#F7F2E8;opacity:0;transition:opacity .6s ease;z-index:1}
#akScene.on{opacity:1}#akStage{position:absolute;left:0;top:0;width:${W}px;height:1024px;transform-origin:0 0}
#akStage>*{position:absolute}.akSw{transform-origin:var(--ox) var(--oy);animation:akSway 4.2s ease-in-out infinite alternate}
@keyframes akSway{from{transform:rotate(calc(var(--a) * -1))}to{transform:rotate(var(--a))}}
.akSpr{background-repeat:no-repeat}.akDot{width:14px;height:8px;border-radius:50%;background:#F7F2E8cc;box-shadow:0 0 0 2px #E98B73a0}.akDot.w{background:#E98B73;box-shadow:0 0 0 2px #c96854}
.akCloud{width:260px;height:80px;border-radius:50%;background:#fffdf8;filter:blur(16px);opacity:.45}
.akPet{width:18px;height:14px;border-radius:70% 0 70% 0;background:#f4b6c2;opacity:.9}
#akTxt{position:absolute;left:50%;transform:translateX(-50%);width:max-content;max-width:94vw;padding:.5em 1.1em .7em;border-radius:40px;background:radial-gradient(closest-side,#F7F2E8f2 60%,#F7F2E800);text-align:center;top:max(15vh,calc(env(safe-area-inset-top) + 18px));z-index:2;pointer-events:none}
#akTxt h1{margin:0;font:700 clamp(38px,7.2vw,96px)/1.05 'Kaisei Decol',serif;color:#28546B!important;text-shadow:0 2px 0 #F7F2E8,0 0 24px #F7F2E8}
#akTxt p{margin:.35em 0 0;font:600 clamp(15px,2.2vw,28px) Quicksand,sans-serif;color:#343B3B;text-shadow:0 0 12px #F7F2E8}
#akLoad{position:absolute;left:50%;transform:translateX(-50%);padding:10px 22px 12px;border-radius:999px;background:#F7F2E8e8;box-shadow:0 4px 16px #28546b1f;bottom:max(6vh,calc(env(safe-area-inset-bottom) + 18px));text-align:center;z-index:2;font:600 clamp(15px,1.8vw,22px) Quicksand,sans-serif;color:#343B3B;pointer-events:none}
#akLoad i{display:block;width:min(220px,50vw);height:6px;margin:10px auto 0;border-radius:9px;background:#e6dccb;overflow:hidden}#akLoad i:after{content:"";display:block;height:100%;width:35%;border-radius:9px;background:#E98B73;animation:akBar 1.3s ease-in-out infinite alternate}
@keyframes akBar{to{transform:translateX(190%)}}
${still ? '#akScene *{animation:none!important;transition:none!important}' : ''}`;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const sc = document.createElement('div'); sc.id = 'akScene'; sc.setAttribute('aria-hidden', 'true');
    const stage = document.createElement('div'); stage.id = 'akStage'; sc.appendChild(stage);
    const add = (tag, cls, style, src) => { const e = document.createElement(tag); if (cls) e.className = cls; if (style) e.style.cssText = style; if (src) e.src = src; if (tag === 'img') { e.alt = ''; e.decoding = 'async' } stage.appendChild(e); return e };
    add('img', '', `left:0;top:0;width:${W}px;height:1024px`, B + `base_${W}.webp`);
    const clouds = [add('div', 'akCloud', 'top:300px;left:0'), add('div', 'akCloud', 'top:250px;left:700px;width:200px;height:64px')];
    // swaying plants: anchored at stem side
    const SWL = {}; Lay.sway.forEach(d => { const o = d.anchor === 'left' ? ['0%', '50%'] : d.anchor === 'right' ? ['100%', '50%'] : ['50%', '100%'];
      SWL[d.name] = add('img', 'akSw', `left:${d.pos[0]}px;top:${d.pos[1]}px;width:${d.w}px;height:${d.h}px;--ox:${o[0]};--oy:${o[1]};--a:${d.anchor === 'bottom' ? '.9deg' : '1.4deg'};animation-delay:-${(d.name.length % 4) * .7}s`, B + `sway_${d.name}.webp`) });
    const dots = []; for (let x = 20; x <= X1; x += 34) dots.push([x, add('div', 'akDot', `left:${x - 7}px;top:${GROUND + 18 + 6 * Math.sin(x / 170)}px`)]);
    const cat = add('img', '', '', B + 'cat_sleep.webp'), zz = add('img', '', 'opacity:0', B + 'cat_z.webp');
    const dog = add('div', 'akSpr', ''), ak = add('div', 'akSpr', ''), akImg = add('img', '', 'display:none');
    ['hydrangea', 'foliage'].forEach(n => SWL[n] && stage.appendChild(SWL[n]));            // foreground plants in front
    const pets = Array.from({ length: still ? 0 : 9 }, (_, i) => add('div', 'akPet', `left:${(i * 173) % W}px;top:-20px`));
    const txt = document.createElement('div'); txt.id = 'akTxt'; txt.innerHTML = '<h1>Akari Atlas</h1><p>Your world, one journey at a time.</p>';
    const ld = document.createElement('div'); ld.id = 'akLoad'; ld.setAttribute('role', 'status'); ld.innerHTML = splash.id === 'akStory' ? 'Getting your trip ready…' : 'Getting your trip ready…<i></i>';
    sc.append(txt, ld); splash.appendChild(sc);
    // hide the old splash text/guide underneath only once our scene is visible (install guide/chip stay on top)
    splash.querySelectorAll('.akGuide,.akChip,.akSnd,#akSkip').forEach(e => { e.style.zIndex = 5; e.style.position = e.style.position || 'absolute' });

    const sprite = (el, s, file, k, x, gy) => { const st = el.style;   // image set once per file; only position/frame change per frame
      if (el.dataset.f !== file) { el.dataset.f = file; st.backgroundImage = `url(${B}${file}.webp)`; st.backgroundRepeat = 'no-repeat'; st.backgroundSize = `${s.w * s.n}px ${s.h}px`; st.width = s.w + 'px'; st.height = s.h + 'px' }
      st.left = Math.round(x - s.w / 2) + 'px'; st.top = Math.round(gy - s.h) + 'px'; st.backgroundPosition = `${-k * s.w}px 0` };
    const akX = t => { let d = 0; for (const s of TL) if (s[4]) d += Math.max(0, Math.min(t, s[1]) - s[0]); return X0 + (X1 - X0) * d / MOVE };
    let scale = 1, camW = W;
    const fit = () => { const vw = innerWidth, vh = innerHeight; scale = Math.max(vh / 1024, vw / W); camW = vw / scale };
    fit(); addEventListener('resize', fit);
    const t0 = performance.now(); let raf;
    function frame(now) {
      const t = still ? 4.8 : ((now - t0) / 1000) % J_T;
      const seg = TL.find(s => s[0] <= t && t < s[1]) || TL[TL.length - 1], ax = akX(t), moving = seg[4];
      // camera: portrait screens follow Akari, wider screens show the whole stage centred
      const over = W - camW; const cx = over > 0 ? Math.min(Math.max(ax - camW * 0.45, 0), over) : over / 2;
      const oy = Math.min(0, (innerHeight / scale - 1024) / 2);
      stage.style.transform = `scale(${scale}) translate(${-cx}px,${-oy}px)`;
      // Akari
      if (seg[2] === 'walk') { akImg.style.display = 'none'; ak.style.display = ''; sprite(ak, M.sprites.walk, 'akari_walk', Math.floor(t * 1000 / 110) % M.sprites.walk.n, ax, GROUND) }
      else { const n = seg[2] === 'pose' || seg[2] === 'sit' ? seg[3] : seg[3][Math.floor((t - seg[0]) / (moving ? .22 : .55)) % seg[3].length], p = M.poses[n];
        ak.style.display = 'none'; akImg.style.display = ''; if (!akImg.src.endsWith('p_' + n + '.webp')) akImg.src = B + 'p_' + n + '.webp';
        const gy = seg[2] === 'sit' ? SEAT_Y - .79 * p.h + p.h : GROUND; akImg.style.cssText = `left:${Math.round(ax - p.w / 2)}px;top:${Math.round(gy - p.h)}px;width:${p.w}px;height:${p.h}px` }
      // dog walks when she walks, wags when she stops
      const D = moving ? M.sprites.dog : M.sprites.wag; sprite(dog, D, moving ? 'dog_walk' : 'dog_wag', Math.floor(t * 1000 / 110) % D.n, ax - 200, GROUND + 4);
      // cat on the bench
      const ck = (CAT_TL.find(c => c[0] <= t && t < c[1]) || CAT_TL[0])[2], C = M.cat[ck]; if (!cat.src.endsWith('cat_' + ck + '.webp')) cat.src = B + 'cat_' + ck + '.webp';
      const br = ck === 'sleep' ? 1 + .018 * Math.sin(2 * Math.PI * t / 2.6) : 1;
      cat.style.cssText = `left:${Math.round(CAT_X - C.w / 2)}px;top:${Math.round(SEAT_Y + 4 - C.h * br)}px;width:${C.w}px;height:${Math.round(C.h * br)}px;z-index:${seg[2] === 'sit' ? 3 : 0}`;
      if (ck === 'sleep' && !still) { const u = (t % 2.6) / 2.6; zz.style.cssText = `left:${CAT_X - 30 + u * 14}px;top:${SEAT_Y - C.h - 20 - u * 46}px;width:${M.cat.z.w}px;opacity:${Math.sin(Math.PI * u)}` } else zz.style.opacity = 0;
      dots.forEach(([x, e]) => e.classList.toggle('w', x < ax - 40));
      clouds.forEach((c, i) => c.style.transform = `translateX(${((i * 700 + t * (12 - i * 3)) % (W + 400)) - 300 - (i ? 700 : 0)}px)`);
      pets.forEach((p, i) => { const u = ((t / J_T) * (1 + i % 2) + i / 9) % 1; p.style.transform = `translate(${u * 700 + 30 * Math.sin(u * 12 + i)}px,${u * 1050}px) rotate(${u * 360 + i * 40}deg)` });
      if (!still && splash.isConnected) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame); requestAnimationFrame(() => sc.classList.add('on'));
    new MutationObserver((_, o) => { if (!splash.isConnected) { cancelAnimationFrame(raf); o.disconnect() } }).observe(splash.parentNode, { childList: true });
  }

  const today = new Date().toISOString().slice(0, 10); let story = false;
  try { story = !still && localStorage.getItem('pv:ak_story_day') !== today; if (story) localStorage.setItem('pv:ak_story_day', today) /* preview-isolated key: runs before pvguard */ } catch (e) { }
  function storyLayer() {   // own overlay: the app keeps loading underneath; the splash can close without cutting the story
    const L = document.createElement('div'); L.id = 'akStory'; L.style.cssText = 'position:fixed;inset:0;z-index:10000;transition:opacity .8s ease';
    L.innerHTML = '<button id="akSkip" type="button">Skip ›</button>';
    const st = document.createElement('style'); st.textContent = '#akStory.out{opacity:0;pointer-events:none}#akSkip{position:absolute;right:16px;bottom:max(18px,calc(env(safe-area-inset-bottom) + 12px));z-index:6;min-height:44px;min-width:76px;padding:0 18px;border:0;border-radius:999px;background:#fffdf8ee;color:#28546B;font:700 15px Quicksand,sans-serif;box-shadow:0 4px 14px #28546b33;cursor:pointer}#akSkip:focus-visible{outline:3px solid #E7BD68;outline-offset:2px}';
    document.head.appendChild(st); (document.body || document.documentElement).appendChild(L);
    const end = () => { if (L.classList.contains('out')) return; L.classList.add('out'); setTimeout(() => L.remove(), 900) };
    L.querySelector('#akSkip').onclick = end; addEventListener('keydown', e => { if (e.key === 'Escape') end() });
    setTimeout(end, J_T * 1000 + 600); return L }
  if (story) { start(storyLayer()); return }
  const find = () => { const el = document.getElementById('akSplash'); if (el) { start(el); return true } };
  if (!find()) { const mo = new MutationObserver(() => { if (find()) mo.disconnect() }); mo.observe(document.documentElement, { childList: true, subtree: true }) }
})();
