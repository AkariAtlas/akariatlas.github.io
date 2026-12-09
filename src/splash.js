/* Akari Atlas · calm, painterly loading screen + install guide (original artwork) */
(function () {
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || document.referrer.startsWith('android-app://');
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in document), android = /Android/.test(ua);
  const safari = ios && !/CriOS|FxiOS|EdgiOS/.test(ua);
  const firstVisit = !localStorage.getItem('tw_seen');
  const showGuide = false; /* install steps no longer block the first screen; the small 📲 Install chip stays */
  const showChip = !standalone && !showGuide && localStorage.getItem('tw_noinstall') !== '1';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  localStorage.setItem('tw_seen', '1');

  const css = `#akSplash{position:fixed;inset:0;z-index:9999;overflow:hidden;background:#28546B;font-family:Quicksand,sans-serif;transition:opacity .8s ease}
#akSplash.out{opacity:0;pointer-events:none}#akSplash svg.sc{position:absolute;inset:0;width:100%;height:100%}
.akT{position:absolute;left:0;right:0;top:15%;text-align:center;color:#fff}
.akT h1{color:#fff!important;font-family:'Kaisei Decol',serif;font-weight:700;font-size:clamp(34px,8vw,52px);margin:0;letter-spacing:1px;text-shadow:0 2px 18px #0f2a3a88;opacity:0;animation:akUp 1.1s .5s ease forwards}
.akT p{margin:8px 0 0;color:#F7F2E8;font-weight:600;letter-spacing:.4px;opacity:0;animation:akUp 1s 1.1s ease forwards}
.akT svg{display:block;margin:14px auto 0;width:150px;height:8px}
@keyframes akUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.akSat{position:absolute;width:min(64px,16vw);left:0;top:0;offset-path:path('M -60 300 C 120 120, 260 260, 400 210');offset-rotate:0deg;animation:akFly 2.2s cubic-bezier(.25,.7,.3,1) forwards}
@keyframes akFly{from{offset-distance:0%}to{offset-distance:100%}}
.akSat .w{transform-box:fill-box;transform-origin:center;animation:akFlap 1.1s ease-in-out infinite alternate}@keyframes akFlap{to{transform:scaleY(.6)}}
.akHover{animation:akBob 4s 2.4s ease-in-out infinite}@keyframes akBob{50%{transform:translateY(-5px)}}
.akGuide{position:absolute;left:14px;right:14px;bottom:20px;max-width:440px;margin:auto;background:#F7F2E8f2;backdrop-filter:blur(6px);border-radius:20px;padding:16px 18px;box-shadow:0 12px 34px #0f2a3a55;color:#343B3B;opacity:0;transform:translateY(24px);animation:akUp .8s 2.4s ease forwards}
.akGuide h3{font-family:'Kaisei Decol',serif;color:#28546B;margin:0 0 8px;font-size:18px}.akGuide ol{margin:0 0 12px;padding-left:20px;line-height:1.6;font-size:15px}.akGuide a{color:#28546B}
.akBtns{display:flex;gap:8px;flex-wrap:wrap}.akBtns button,.akChip{border:none;border-radius:999px;padding:9px 16px;font:700 14px Quicksand;cursor:pointer}
.akGo{background:#28546B;color:#fff}.akSk{background:#e6dfd0;color:#28546B}
.akChip{position:absolute;right:16px;bottom:20px;background:#F7F2E8;color:#28546B;box-shadow:0 6px 18px #0f2a3a44;opacity:0;animation:akUp .6s 1.2s forwards}
.akFly{animation:akFF 9s ease-in-out infinite}@keyframes akFF{0%,100%{opacity:0;transform:translate(0,0)}30%,70%{opacity:.9}50%{transform:translate(var(--x),-18px)}}
.akSway{transform-box:fill-box;transform-origin:bottom center;animation:akSw 5s ease-in-out infinite alternate}@keyframes akSw{to{transform:skewX(-6deg)}}
${still ? '#akSplash *{animation:none!important;opacity:1!important;transform:none!important}.akSat{offset-distance:100%}' : ''}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---- original painted scene: evening sky, sea, hill town with clock tower, big tree, grass, fireflies ----
  let ff = ''; for (let i = 0; i < 14; i++) ff += `<circle class="akFly" cx="${20 + Math.random() * 360}" cy="${170 + Math.random() * 90}" r="${1 + Math.random() * 1.4}" fill="#ffe9a8" style="--x:${(Math.random() * 30 - 15).toFixed(0)}px;animation-delay:-${(Math.random() * 9).toFixed(1)}s"/>`;
  const scene = `<svg class="sc" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
<defs><linearGradient id="akSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f3f52"/><stop offset=".45" stop-color="#28546B"/><stop offset=".78" stop-color="#5f9bb6"/><stop offset="1" stop-color="#e9c99a"/></linearGradient>
<radialGradient id="akSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3cf"/><stop offset=".35" stop-color="#F4D08A" stop-opacity=".9"/><stop offset="1" stop-color="#E7BD68" stop-opacity="0"/></radialGradient>
<linearGradient id="akSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f8fae"/><stop offset="1" stop-color="#28546B"/></linearGradient></defs>
<rect width="400" height="300" fill="url(#akSky)"/>
<circle cx="300" cy="196" r="70" fill="url(#akSun)"/>
<g fill="#F7F2E8" opacity=".16"><ellipse cx="80" cy="70" rx="70" ry="14"/><ellipse cx="300" cy="105" rx="90" ry="12"/><ellipse cx="190" cy="140" rx="60" ry="8"/></g>
<rect y="200" width="400" height="100" fill="url(#akSea)"/>
<g stroke="#F4D08A" stroke-width="1.2" opacity=".55"><path d="M270 212h60M282 222h36M290 232h20"><animate attributeName="opacity" values=".3;.8;.3" dur="4s" repeatCount="indefinite"/></path></g>
<path d="M0 214 Q60 196 120 206 T230 200 L230 300 H0Z" fill="#6f8f6a"/>
<g><rect x="34" y="176" width="16" height="28" fill="#F7F2E8"/><path d="M31 176 l11 -12 11 12z" fill="#E98B73"/><circle cx="42" cy="186" r="3.4" fill="#E7BD68"/>
<rect x="56" y="188" width="20" height="16" fill="#efe6d4"/><path d="M53 188 l13 -10 13 10z" fill="#d9786a"/>
<rect x="80" y="192" width="16" height="14" fill="#F7F2E8"/><path d="M78 192 l10 -8 10 8z" fill="#E98B73"/>
<rect x="100" y="196" width="22" height="12" fill="#efe6d4"/><path d="M97 196 l14 -9 14 9z" fill="#c9675a"/>
<rect x="128" y="198" width="14" height="10" fill="#F7F2E8"/><path d="M126 198 l9 -7 9 7z" fill="#E98B73"/>
<g fill="#ffd98a" opacity=".85"><rect x="59" y="193" width="3" height="3"/><rect x="69" y="193" width="3" height="3"/><rect x="84" y="196" width="3" height="3"/><rect x="105" y="200" width="3" height="3"/><rect x="114" y="200" width="3" height="3"/></g></g>
<path d="M0 238 Q70 222 140 236 L140 300 H0Z" fill="#56785a"/>
<g><path d="M332 300 L338 214 L346 214 L352 300Z" fill="#4a3a2c"/>
<g fill="#4f7a52"><ellipse cx="342" cy="196" rx="44" ry="30"/><ellipse cx="318" cy="208" rx="26" ry="18"/><ellipse cx="368" cy="210" rx="28" ry="18"/></g>
<g fill="#6f9a66" opacity=".8"><ellipse cx="332" cy="186" rx="22" ry="12"/><ellipse cx="358" cy="196" rx="16" ry="9"/></g></g>
<path d="M240 300 Q300 248 400 240 V300Z" fill="#3f6448"/>
<g fill="#6f9a66">${Array.from({ length: 22 }, (_, i) => `<path class="akSway" style="animation-delay:-${(i % 5) * .7}s" d="M${246 + i * 7} 300 q2 -${14 + (i * 7) % 12} ${3 + i % 3} -${20 + (i * 5) % 14} q-1 ${12} -1 ${20}z"/>`).join('')}</g>
${ff}
<g fill="none" stroke="#F7F2E8" stroke-width="1.3" stroke-linecap="round" opacity=".8"><path d="M0 0 q4 -3 8 0 q4 -3 8 0"><animateMotion dur="22s" repeatCount="indefinite" path="M-20 110 Q200 80 420 120"/></path></g>
<path d="M -40 250 C 60 120, 150 150, 200 128" fill="none" stroke="#F7F2E8" stroke-width="1" stroke-dasharray="3 7" opacity=".35"/>
<g><animateMotion dur="2.4s" fill="freeze" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".25 .7 .3 1" path="M -40 250 C 60 120, 150 150, 200 128"/><g transform="scale(.55)">SATCHEL</g></g>
</svg>`;
  const sat = `<g class="akHover"><path class="w" d="M-14 -6 q-16 -12 -24 0 q9 3 16 7z" fill="#F7F2E8"/><path class="w" d="M14 -6 q16 -12 24 0 q-9 3 -16 7z" fill="#F7F2E8"/><path d="M-8 -12 q8 -9 16 0" stroke="#7a2e22" stroke-width="2.6" fill="none"/><rect x="-15" y="-10" width="30" height="24" rx="6" fill="#D9573F"/><path d="M-15 -2 h30" stroke="#b8432f" stroke-width="2"/><rect x="-4" y="-4" width="8" height="6" rx="1.5" fill="#E7BD68"/></g>`;
  const trail = `<svg viewBox="0 0 150 8"><path d="M4 4 H146" stroke="#F7F2E8" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 8" stroke-dashoffset="150" opacity=".85"><animate attributeName="stroke-dashoffset" from="150" to="0" dur="1.6s" begin=".9s" fill="freeze"/></path></svg>`;

  const el = document.createElement('div'); el.id = 'akSplash'; el.setAttribute('role', 'status'); el.setAttribute('aria-label', 'Loading Akari Atlas');
  let h = scene.replace('SATCHEL', sat) + `<div class="akT"><h1>Akari Atlas</h1><p>Your World, One Journey at a Time.</p>${trail}</div>`;
  if (showGuide) {
    const steps = ios ? (safari ? ['📤 Tap <b>Share</b> at the bottom of Safari.', '➕ Choose <b>Add to Home Screen</b>.', '🏠 Tap <b>Add</b>, then open Akari Atlas from your home screen.'] : ['🧭 Open this page in <b>Safari</b>.', '📤 Tap <b>Share</b> → <b>Add to Home Screen</b> → <b>Add</b>.'])
      : android ? ['⋮ Tap the menu at the top right of Chrome.', '📲 Choose <b>Install app</b>.', '✅ Tap <b>Install</b> (or use the <a href="install.html">APK</a>).']
      : ['💻 Click the <b>install icon</b> in the address bar (Chrome or Edge).', '📱 iPhone: Safari → <b>Share</b> → <b>Add to Home Screen</b>.', '🤖 Android: Chrome <b>⋮</b> → <b>Install app</b>, or the <a href="install.html">APK</a>.'];
    h += `<div class="akGuide"><h3>${ios ? '🍎 Add to your iPhone' : android ? '🤖 Add to your Android' : '✨ Install Akari Atlas'}</h3><ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol><div class="akBtns"><button class="akGo" id="akInst" style="display:none">Install now</button><button class="akGo" id="akCont">Continue</button><button class="akSk" id="akNo">Don't show again</button></div></div>`;
  } else if (showChip) h += `<button class="akChip" id="akChip">📲 Install</button>`;
  el.innerHTML = h; (document.body || document.documentElement).appendChild(el);
  const close = () => { if (el.classList.contains('out')) return; el.classList.add('out'); setTimeout(() => el.remove(), 900) };
  el.addEventListener('click', e => { if (!e.target.closest('.akGuide,.akChip')) close() });
  let dp; addEventListener('beforeinstallprompt', e => { e.preventDefault(); dp = e; const b = el.querySelector('#akInst'); if (b) b.style.display = '' });
  const inst = async () => { if (dp) { dp.prompt(); await dp.userChoice } else location.href = 'install.html' };
  if (showGuide) { el.querySelector('#akCont').onclick = close; el.querySelector('#akNo').onclick = () => { localStorage.setItem('tw_noinstall', '1'); close() }; el.querySelector('#akInst').onclick = async () => { await inst(); close() } }
  else { if (showChip) el.querySelector('#akChip').onclick = inst;
    const t0 = Date.now(), min = standalone ? 1400 : 2600; const done = () => setTimeout(close, Math.max(0, min - (Date.now() - t0)));
    document.readyState === 'complete' ? done() : addEventListener('load', done); setTimeout(close, 5000) }
})();
