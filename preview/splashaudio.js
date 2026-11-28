/* Akari Atlas · loading-screen jingle (preview only).
   - Plays once per loading screen; never restarted by loading steps (independent of progress).
   - Uses Web Audio with an "ambient" audio session: mixes with (never stops) navigation/music,
     and on iOS it follows the silent switch.
   - Never forces autoplay: if the browser blocks sound, it stays silent until the user taps the toggle.
   - Off by default when reduced motion is on, when the user turned it off, or while other app audio
     (speech/voice guidance, media) is playing.
   - Gentle fade-out when the loading screen closes. Audio file is local (cached by the service worker). */
(function () {
  const SRC = '/art/audio/claude_musicbox_jingle.mp3';   // approved: music box (Rev 5)
  const KEY = 'pv:ak_sound';                     // preview-isolated pref: 'on' | 'off'
  const VOL = 0.55, FADE = 0.7;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pref = () => { try { return localStorage.getItem(KEY) } catch (e) { return null } };
  const setPref = v => { try { localStorage.setItem(KEY, v) } catch (e) {} };
  const wantSound = () => pref() ? pref() === 'on' : !reduced;

  // Mix politely with other audio; respects the iOS mute switch (Safari 17+).
  try { if (navigator.audioSession) navigator.audioSession.type = 'ambient' } catch (e) {}

  const otherAudioBusy = () => {
    try { if (window.speechSynthesis && speechSynthesis.speaking) return true } catch (e) {}
    return [...document.querySelectorAll('audio,video')].some(m => !m.paused && !m.muted && m.volume > 0);
  };

  let ctx, gain, buf, played = false, node = null, splash = null, btn = null;
  const load = () => buf || (buf = fetch(SRC).then(r => r.arrayBuffer()));

  async function play(fromGesture) {
    if (played || !splash || splash.classList.contains('out') || otherAudioBusy()) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') { if (!fromGesture) return; await ctx.resume() } // no forced autoplay
      if (ctx.state !== 'running') return;
      const data = await ctx.decodeAudioData((await load()).slice(0));
      if (played || splash.classList.contains('out')) return;
      played = true;
      gain = ctx.createGain(); gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(VOL, ctx.currentTime + 0.15);
      node = ctx.createBufferSource(); node.buffer = data; node.connect(gain).connect(ctx.destination);
      node.onended = () => { node = null };
      node.start();
    } catch (e) { /* audio is optional — never break the loading screen */ }
  }

  function fadeOut() {
    if (!node || !gain || !ctx) return;
    const t = ctx.currentTime; gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0, t + FADE);
    try { node.stop(t + FADE + 0.05) } catch (e) {}
  }

  function render() {
    if (!btn) return; const on = wantSound();
    btn.textContent = on ? '🔊' : '🔇';
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'Loading sound on. Tap to mute.' : 'Loading sound off. Tap to turn on.');
    btn.title = on ? 'Sound on' : 'Sound off';
  }

  function attach(el) {
    if (splash) return; splash = el;
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'akSnd';
    const st = document.createElement('style');
    st.textContent = '.akSnd{position:absolute;top:max(14px,env(safe-area-inset-top));right:14px;z-index:3;width:44px;height:44px;border-radius:50%;border:none;background:#F7F2E8e6;color:#28546B;font-size:20px;box-shadow:0 4px 14px #0f2a3a40;cursor:pointer}.akSnd:focus-visible{outline:3px solid #E7BD68;outline-offset:2px}';
    document.head.appendChild(st); el.appendChild(btn); render();
    btn.addEventListener('click', e => {
      e.stopPropagation();                         // don't close the loading screen
      const on = !wantSound(); setPref(on ? 'on' : 'off'); render();
      if (on) play(true); else fadeOut();
    });
    // Fade when the loading screen finishes (class 'out' or removal) — progress updates don't touch audio.
    new MutationObserver(() => { if (el.classList.contains('out') || !el.isConnected) fadeOut() })
      .observe(el, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver((_, o) => { if (!el.isConnected) { fadeOut(); o.disconnect() } })
      .observe(el.parentNode || document.documentElement, { childList: true });
    if (wantSound()) { load(); play(false) }      // plays only if the browser already allows sound
  }

  const find = () => { const el = document.getElementById('akStory') || document.getElementById('akSplash'); if (el) attach(el); return !!el };
  if (!find()) {
    const mo = new MutationObserver(() => { if (find()) mo.disconnect() });
    mo.observe(document.documentElement, { childList: true, subtree: true });
  }
})();
