
const CONFIG = {
  name: "Ayonitemi",
  avatar: "",
  resumeUrl: "Ayonitemi.CV.pdf",

  preloaderWords: [
    "Frontend Development",
    "Creative Development",
    "React",
    "JavaScript",
    "HTML & CSS",
    "UI/UX Design",
    "Responsive Design",
    "GSAP",
    "Vite",
    "API Integration",
    "User Experience",
    "Visual Design",
    "Problem Solving",
    "Web Development",
    "TemiDev"
  ],

  skills: [
    "HTML",
    "CSS",
    "JavaScript",
    "React",
    "Vite",
    "GSAP",
    "UI/UX Design",
    "Responsive Design",
    "REST API Integration",
    "Git",
    "GitHub"
  ],

  soundSrc: "Flawed Mangoes The beginning.mp3",
  introOncePerSession: true
};


/* =====================================================================
   HELPERS + SETTINGS
   ===================================================================== */
const $  = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d){ try{ const v = localStorage.getItem('pf:'+k); return v===null ? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem('pf:'+k, JSON.stringify(v)); }catch(e){} }
};
const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;

const state = { intro: store.get('intro', true), trail: store.get('trail', true), glow: store.get('glow', true) };
function applyFx(){
  document.body.classList.toggle('fx-trail', state.trail && finePointer);
  document.body.classList.toggle('fx-glow', state.glow);
  $$('#settings .row').forEach(r => r.setAttribute('aria-checked', String(!!state[r.dataset.key])));
}
applyFx();

/* theme */
(function(){
  const btn = $('#themeBtn'); const root = document.documentElement;
  const set = t => { root.dataset.theme = t; btn.textContent = t === 'dark' ? '☀️' : '🌙'; };
  set(store.get('theme', 'dark'));
  btn.addEventListener('click', () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; set(t); store.set('theme', t); });
})();

/* settings panel */
(function(){
  const btn = $('#setBtn'), panel = $('#settings');
  const toggle = open => { panel.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); };
  btn.addEventListener('click', e => { e.stopPropagation(); toggle(!panel.classList.contains('open')); });
  document.addEventListener('click', e => { if(!panel.contains(e.target)) toggle(false); });
  document.addEventListener('keydown', e => { if(e.key === 'Escape') toggle(false); });
  const flip = r => { const k = r.dataset.key; state[k] = !state[k]; store.set(k, state[k]); applyFx(); };
  $$('#settings .row').forEach(r => {
    r.addEventListener('click', () => flip(r));
    r.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); flip(r); } });
  });
})();

/* sound button (optional audio) */
(function(){
  const btn = $('#soundBtn'); let audio = null, on = false;
  btn.addEventListener('click', () => {
    on = !on; btn.setAttribute('aria-pressed', String(on));
    $('#snd-on').style.display = on ? '' : 'none'; $('#snd-off').style.display = on ? 'none' : '';
    if(CONFIG.soundSrc){
      if(!audio){ audio = new Audio(CONFIG.soundSrc); audio.loop = true; audio.volume = .5; }
      on ? audio.play().catch(()=>{}) : audio.pause();
    }
  });
})();

/* Resume links, marquee and skill tags */

$$('#resumeBtn,#resumeBtn2,#resumeBtn3,#resumeBtn4')
  .forEach(a => {
    a.href = CONFIG.resumeUrl;
  });

(function () {
  const marquee = $('#marquee');
  const skillTags = $('#skillTags');

  const items = CONFIG.skills
    .map(s => `<span>${s}</span>`)
    .join('');

  if (marquee) {
    marquee.innerHTML = items.repeat(4);
  }

  if (skillTags) {
    skillTags.innerHTML = CONFIG.skills
      .map(s => `<span class="tag">${s}</span>`)
      .join('');
  }
})();

/* scroll reveal */
(function(){
  const io = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.rv').forEach(el => io.observe(el));
})();

/* card glow follows the pointer */
$$('.project').forEach(card => {
  const m = $('.p-media', card);
  card.addEventListener('pointermove', e => { const r = m.getBoundingClientRect(); m.style.setProperty('--mx', (e.clientX - r.left) + 'px'); m.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
});

/* cursor trail */
(function(){
  if(!finePointer || prefersReduced) return;
  let last = 0;
  addEventListener('pointermove', e => {
    if(!document.body.classList.contains('fx-trail')) return;
    const n = performance.now(); if(n - last < 28) return; last = n;
    const d = document.createElement('i'); d.className = 'trail'; d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px';
    d.addEventListener('animationend', () => d.remove()); document.body.appendChild(d);
  }, { passive: true });
})();

/* "Music & Beyond" rail: cursor position scrubs the rail on desktop, swipe on touch */
(function(){
  const rail = $('#rail'); if(!rail || !finePointer) return;
  let target = 0, cur = 0, raf = 0, hovering = false;
  const tick = () => { cur += (target - cur) * .08; rail.scrollLeft = cur; if(hovering || Math.abs(target - cur) > .5) raf = requestAnimationFrame(tick); else raf = 0; };
  rail.addEventListener('pointerenter', () => { hovering = true; cur = rail.scrollLeft; rail.style.scrollSnapType = 'none'; if(!raf) raf = requestAnimationFrame(tick); });
  rail.addEventListener('pointerleave', () => { hovering = false; });
  rail.addEventListener('pointermove', e => { const r = rail.getBoundingClientRect(); target = ((e.clientX - r.left) / r.width) * (rail.scrollWidth - rail.clientWidth); });
})();

/* =====================================================================
   PRELOADER  (starfield → skill words → particle ring → name forms from
   pixels → grey flash → glitch cut → hero reveals)
   ===================================================================== */
function revealPage(){
  document.documentElement.classList.remove('is-loading');
  document.body.classList.add('ready');
}

function runPreloader(){
  const pl = $('#preloader'), cv = $('#pl-canvas'), ctx = cv.getContext('2d'),
        glow = $('#pl-glow'), wordsEl = $('#pl-words'), center = $('#pl-center');

  /* timeline (seconds) */
  const T_IMPLODE = 2.15, T_TEXT = 2.8, T_TEXT_SPAN = 1.1, T_FLIGHT = .65,
        T_GLOW = 4.35, T_GLITCH = 4.95, T_SNAP = 5.22, T_REVEAL = 5.3, T_END = 5.8;

  const TAU = Math.PI * 2, rnd = Math.random;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeIO = k => k < .5 ? 4*k*k*k : 1 - Math.pow(-2*k + 2, 3) / 2;
  const easeO  = k => 1 - Math.pow(1 - k, 3);

  /* avatar */
  if(CONFIG.avatar){ $('#pl-avatar').innerHTML = `<img src="${CONFIG.avatar}" alt="">`; }

  /* floating words: [dx, dy, delay] offsets in px from the avatar (tuned for a 393px-wide phone) */
  const SLOTS = [[12,-121,.45],[65,-98,.5],[77,-77,.7],[121,-27,.85],[117,24,.85],[124,70,.9],[41,116,.9],[56,126,.95],
                 [-32,139,1.15],[-75,106,1.1],[-97,75,1.1],[-115,24,1.3],[-102,-31,1.35],[-78,-70,1.3],[-18,-109,1.55]];
  let words = [];
  function buildWords(){
    wordsEl.innerHTML = '';
    const sc = clamp(innerWidth / 393, .85, 1.35);
    words = CONFIG.preloaderWords.slice(0, SLOTS.length).map((w, i) => {
      const el = document.createElement('span'); el.className = 'pl-word'; el.textContent = w;
      el.style.setProperty('--dx', (SLOTS[i][0] * sc).toFixed(1) + 'px'); el.style.setProperty('--dy', (SLOTS[i][1] * sc).toFixed(1) + 'px');
      wordsEl.appendChild(el); return { el, at: SLOTS[i][2], shown: false };
    });
  }

  /* canvas + particles */
  let W, H, dpr, cx, cy, R, P = [], txt = null;
  function sampleText(){
    const fam = 'Syne, "Arial Black", Impact, sans-serif';
    const target = Math.min(W * .86, 940);
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = '800 100px ' + fam;
    const w100 = probe.measureText(CONFIG.name).width || 600;
    const fs = Math.min(100 * target / w100, 150);
    const ow = Math.ceil(w100 * fs / 100) + 16, oh = Math.ceil(fs * 1.35);
    const off = document.createElement('canvas'); off.width = ow; off.height = oh;
    const o = off.getContext('2d');
    o.font = '800 ' + fs + 'px ' + fam; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#fff';
    o.fillText(CONFIG.name, ow / 2, oh / 2 + fs * .04);
    const step = Math.max(2, Math.round(fs / 24)), d = o.getImageData(0, 0, ow, oh).data, pts = [];
    for(let y = 0; y < oh; y += step) for(let x = 0; x < ow; x += step){ if(d[(y * ow + x) * 4 + 3] > 140) pts.push({ x, y, nx: x / ow }); }
    /* pre-rendered pixel text, used for the glitch slices */
    const tc = document.createElement('canvas'); tc.width = ow * dpr; tc.height = oh * dpr;
    const t = tc.getContext('2d'); t.scale(dpr, dpr); t.fillStyle = '#fff';
    pts.forEach(p => t.fillRect(p.x, p.y, step - .4, step - .4));
    const ox = cx - ow / 2, oy = cy - oh / 2;
    pts.forEach(p => { p.x += ox; p.y += oy; });
    txt = { pts, canvas: tc, ow, oh, ox, oy, step: step - .4 };
  }
  function build(){
    W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = W / 2; cy = H * .48; R = Math.min(W * .48, H * .3, 330);
    sampleText(); buildWords();
    const nRing = clamp(Math.round(W * H / 1300), 140, 480);
    P = [];
    for(let i = 0; i < nRing + txt.pts.length; i++){
      const isT = i >= nRing;
      const p = { sx: rnd() * W, sy: rnd() * H, a: rnd() * TAU, r: R * (.55 + .45 * Math.sqrt(rnd())),
                  ap: rnd() * 1.9, d1: rnd() * .35, s: (1.1 + rnd() * 1.3) * clamp(W / 700, 1, 1.6), ph: rnd() * TAU, text: isT };
      if(isT){ const q = txt.pts[i - nRing]; p.tx = q.x; p.ty = q.y; p.d2 = q.nx * T_TEXT_SPAN + rnd() * .08; }
      P.push(p);
    }
  }

  function drawParticles(t, ringOnly, mul){
    const rot = t * .12;
    ctx.fillStyle = '#fff';
    for(const p of P){
      if(ringOnly && p.text) continue;
      const scx = p.sx + Math.sin(t * .5 + p.ph) * 5, scy = p.sy + Math.cos(t * .4 + p.ph) * 5;
      const ang = p.a + rot, rx = cx + Math.cos(ang) * p.r, ry = cy + Math.sin(ang) * p.r;
      const k1 = easeIO(clamp((t - T_IMPLODE - p.d1) / .9));
      let x = scx + (rx - scx) * k1, y = scy + (ry - scy) * k1;
      let a = clamp((t - p.ap) * 3) * (.62 + .38 * Math.sin(t * 2.2 + p.ph)), s = p.s;
      if(p.text){
        const k2 = clamp((t - T_TEXT - p.d2) / T_FLIGHT);
        if(k2 > 0){ const e = easeO(k2); x += (p.tx - x) * e; y += (p.ty - y) * e; a += (1 - a) * e; s += (txt.step - s) * e; }
      }
      ctx.globalAlpha = a * mul; ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
  }
  function drawGlitch(t){
    const g = clamp((t - T_GLITCH) / (T_SNAP - T_GLITCH));
    drawParticles(t, true, 1 - g);
    const n = 16, sh = txt.oh / n;
    for(let i = 0; i < n; i++){
      const dx = (rnd() - .5) * 2 * (18 + 70 * g) * (i % 3 === 0 ? 1 : .2);
      ctx.globalAlpha = .65 + rnd() * .35;
      ctx.drawImage(txt.canvas, 0, i * sh * dpr, txt.ow * dpr, sh * dpr, txt.ox + dx, txt.oy + i * sh, txt.ow, sh);
    }
    ctx.globalAlpha = 1;
  }
  function drawNoise(){
    for(let i = 0; i < 70; i++){
      ctx.fillStyle = `rgba(210,210,210,${(.15 + rnd() * .45).toFixed(2)})`;
      ctx.fillRect(rnd() * W, cy + (rnd() - .5) * txt.oh * 1.1, 4 + rnd() * 70, 1 + rnd() * 2);
    }
  }

  let t0 = 0, raf = 0, revealed = false, imploded = false, done = false;
  function frame(now){
    const t = (now - t0) / 1000 * (innerWidth <= 760 ? 3.4 : 2.6);
    ctx.clearRect(0, 0, W, H);
    glow.style.opacity = t >= T_SNAP ? 0 : (.35 + .65 * easeIO(clamp((t - T_GLOW) / .65))) * (t < T_GLOW ? 0 : 1);
    if(t < T_GLITCH) drawParticles(t, false, 1); else if(t < T_SNAP) drawGlitch(t); else drawNoise();
    words.forEach(w => { if(!w.shown && t >= w.at){ w.shown = true; w.el.classList.add('in'); } });
    if(t > .05) center.classList.add('in');
    if(!imploded && t >= T_IMPLODE){ imploded = true; wordsEl.classList.add('out'); center.classList.add('out'); }
    if(!revealed && t >= T_REVEAL){ revealed = true; pl.classList.add('hide'); revealPage(); }
    if(t >= T_END){ finish(); return; }
    raf = requestAnimationFrame(frame);
  }
  function finish(){ if(done) return; done = true; cancelAnimationFrame(raf); removeEventListener('resize', onResize); pl.remove(); }
  let rt = 0; function onResize(){ clearTimeout(rt); rt = setTimeout(build, 150); }

  const start = () => { build(); addEventListener('resize', onResize); t0 = performance.now(); raf = requestAnimationFrame(frame); };
  /* wait briefly for the display font so the name is sampled in the right typeface */
  const fontReady = document.fonts && document.fonts.load ? document.fonts.load('800 80px Syne') : Promise.resolve();
  Promise.race([fontReady, new Promise(r => setTimeout(r, 900))]).then(start, start);
}

/* =====================================================================
   BOOT
   ===================================================================== */
(function boot(){
  let seen = false;
  try{ seen = sessionStorage.getItem('pf:seen') === '1'; }catch(e){}
  const skip = !$("#preloader") || !state.intro || prefersReduced || (CONFIG.introOncePerSession && seen);
  if(skip){ const p = $('#preloader'); if(p) p.remove(); revealPage(); return; }
  try{ sessionStorage.setItem('pf:seen', '1'); }catch(e){}
  try { runPreloader(); } catch (error) { $("#preloader")?.remove(); revealPage(); console.warn(error); }
  setTimeout(() => { if (!document.body.classList.contains("ready")) { $("#preloader")?.remove(); revealPage(); } }, 3500);
})();

/* ==========================================
   TEMIDEV — INTERACTIVE METALLIC SCULPTURE
   Native Canvas / No dependencies
========================================== */


/* ==========================================
   TEMIDEV — LIQUID CHROME EXPERIENCE
   Three.js / WebGL
========================================== */

(async function initHeroSculpture() {

  const canvas = document.getElementById("heroCanvas");

  if (!canvas) return;

  const reduceMotion = matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const mobile = matchMedia(
    "(max-width: 760px)"
  ).matches;

  try {

    const THREE = await import(
      "https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js"
    );

    /* SCENE */

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      38, 1, 0.1, 100
    );

    camera.position.set(0, 0, 6.5);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "default"
    });

    renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio || 1,
        mobile ? 1.25 : 1.75
      )
    );

    renderer.setClearColor(0x000000, 0);

    renderer.toneMapping =
      THREE.ACESFilmicToneMapping;

    renderer.toneMappingExposure = 1.4;

    /* REFLECTIVE STUDIO ENVIRONMENT */

    const environmentCanvas =
      document.createElement("canvas");

    environmentCanvas.width = 1024;
    environmentCanvas.height = 512;

    const envCtx =
      environmentCanvas.getContext("2d");

    const gradient = envCtx.createLinearGradient(
      0, 0, 0, 512
    );

    gradient.addColorStop(0, "#eeeeee");
    gradient.addColorStop(.2, "#777777");
    gradient.addColorStop(.45, "#161616");
    gradient.addColorStop(.65, "#999999");
    gradient.addColorStop(1, "#101010");

    envCtx.fillStyle = gradient;

    envCtx.fillRect(0, 0, 1024, 512);

    /* Studio light panels */

    envCtx.fillStyle = "#ffffff";
    envCtx.fillRect(80, 40, 135, 400);
    envCtx.fillRect(570, 20, 80, 460);

    envCtx.fillStyle = "#cccccc";
    envCtx.fillRect(800, 100, 150, 230);

    envCtx.fillStyle = "#080808";
    envCtx.fillRect(300, 30, 155, 470);

    const environmentTexture =
      new THREE.CanvasTexture(environmentCanvas);

    environmentTexture.mapping =
      THREE.EquirectangularReflectionMapping;

    environmentTexture.colorSpace =
      THREE.SRGBColorSpace;

    const pmrem =
      new THREE.PMREMGenerator(renderer);

    const environment =
      pmrem.fromEquirectangular(
        environmentTexture
      );

    scene.environment = environment.texture;

    environmentTexture.dispose();
    pmrem.dispose();

    /* SMOOTH 3D GEOMETRY */

    const geometry =
      new THREE.TorusKnotGeometry(
        1.05,
        .32,
        mobile ? 88 : 180,
        mobile ? 16 : 32,
        2,
        3
      );

    const positions =
      geometry.attributes.position;

    const original =
      new Float32Array(positions.array);

    /* CHROME MATERIAL */

    const material =
      new THREE.MeshPhysicalMaterial({

        color: 0xd9d9d9,

        metalness: 1,

        roughness: .14,

        clearcoat: 1,

        clearcoatRoughness: .08,

        envMapIntensity: 1.8

      });

    const sculpture =
      new THREE.Mesh(geometry, material);

    scene.add(sculpture);

    sculpture.rotation.set(.35, .4, -.2);

    /* LIGHTS */

    const ambient =
      new THREE.AmbientLight(0xffffff, .6);

    scene.add(ambient);

    const keyLight =
      new THREE.DirectionalLight(
        0xffffff, 3
      );

    keyLight.position.set(3, 5, 4);

    scene.add(keyLight);

    const rimLight =
      new THREE.DirectionalLight(
        0xc9fc83, .6
      );

    rimLight.position.set(-4, -2, 2);

    scene.add(rimLight);

    /* INTERACTION STATE */

    let targetX = .35;
    let targetY = .4;

    let dragging = false;
    let pointerId = null;

    let previousX = 0;
    let previousY = 0;

    let velocityX = 0;
    let velocityY = 0;

    let visible = true;
    let frameId = 0;
    let lastFrame = 0;
    let elapsed = 0;

    /* RESPONSIVE CAMERA */

    function resize() {

      const width = canvas.clientWidth;
      const height = canvas.clientHeight;

      if (!width || !height) return;

      renderer.setSize(width, height, false);

      camera.aspect = width / height;

      camera.position.z =
        6.5 * Math.max(1, height / width);

      camera.updateProjectionMatrix();

      renderer.render(scene, camera);

    }

    if ("ResizeObserver" in window) {

      new ResizeObserver(resize).observe(canvas);

    } else {

      window.addEventListener("resize", resize);

    }

    /* FLUID MORPHING */

    function morph(time) {

      for (let i = 0; i < positions.count; i++) {

        const index = i * 3;

        const x = original[index];
        const y = original[index + 1];
        const z = original[index + 2];

        const wave =
          Math.sin(y * 2.7 + time * 1.15) * .085 +
          Math.cos(x * 3.1 - time * .85) * .045;

        const twist =
          .17 * Math.sin(
            z * 2.5 + time * .7
          );

        const c = Math.cos(twist);
        const s = Math.sin(twist);

        positions.array[index] =
          (x * c - y * s) * (1 + wave);

        positions.array[index + 1] =
          (x * s + y * c) * (1 + wave);

        positions.array[index + 2] =
          z * (1 + wave) +
          Math.sin(x * 2 + time) * .08;

      }

      positions.needsUpdate = true;

      geometry.computeVertexNormals();

    }

    /* POINTER INTERACTION */

    canvas.addEventListener("pointerdown", e => {

      if (reduceMotion || dragging) return;

      dragging = true;
      pointerId = e.pointerId;

      previousX = e.clientX;
      previousY = e.clientY;

      velocityX = 0;
      velocityY = 0;

      canvas.setPointerCapture(e.pointerId);

    });

    canvas.addEventListener("pointermove", e => {

      if (reduceMotion) return;

      if (dragging && e.pointerId === pointerId) {

        const dx = e.clientX - previousX;
        const dy = e.clientY - previousY;

        velocityY = dx * .009;
        velocityX = dy * .009;

        targetY += velocityY;
        targetX += velocityX;

        previousX = e.clientX;
        previousY = e.clientY;

      } else if (
        !dragging &&
        e.pointerType === "mouse"
      ) {

        const rect =
          canvas.getBoundingClientRect();

        const y =
          (e.clientY - rect.top) /
          rect.height - .5;

        targetX = .35 + y * .75;

      }

    }, { passive: true });

    function release(e) {

      if (e.pointerId !== pointerId) return;

      dragging = false;
      pointerId = null;

    }

    canvas.addEventListener(
      "pointerup", release
    );

    canvas.addEventListener(
      "pointercancel", release
    );

    canvas.addEventListener(
      "lostpointercapture", release
    );

    /* RENDER LOOP */

    function animate(now) {

      frameId = 0;

      if (!visible || document.hidden) return;

      if (mobile && lastFrame && now - lastFrame < 30) { frameId = requestAnimationFrame(animate); return; }
      const delta = lastFrame
        ? Math.min((now - lastFrame) / 1000, .05)
        : 1 / 60;

      lastFrame = now;

      elapsed += delta;

      if (!dragging) {

        targetY += delta * .3;

        targetX += velocityX * delta * 8;
        targetY += velocityY * delta * 8;

        const damping =
          Math.exp(-delta * 5);

        velocityX *= damping;
        velocityY *= damping;

      }

      const ease =
        1 - Math.exp(-delta * 7);

      sculpture.rotation.x +=
        (targetX - sculpture.rotation.x) * ease;

      sculpture.rotation.y +=
        (targetY - sculpture.rotation.y) * ease;

      sculpture.rotation.z =
        -.2 + Math.sin(elapsed * .45) * .14;

      const breathe =
        1 + Math.sin(elapsed * 1.1) * .035;

      sculpture.scale.setScalar(breathe);

      sculpture.position.y =
        Math.sin(elapsed * .8) * .09;

      morph(elapsed);

      renderer.render(scene, camera);

      frameId = requestAnimationFrame(animate);

    }

    function start() {

      if (
        frameId ||
        !visible ||
        document.hidden ||
        reduceMotion || !document.body.classList.contains("ready")
      ) return;

      lastFrame = 0;

      frameId = requestAnimationFrame(animate);

    }

    function stop() {

      cancelAnimationFrame(frameId);

      frameId = 0;

    }

    /* PAUSE WHEN NOT VISIBLE */

    if ("IntersectionObserver" in window) {

      const observer = new IntersectionObserver(
        entries => {

          visible = entries[0].isIntersecting;

          visible ? start() : stop();

        },
        { threshold: .01 }
      );

      observer.observe(canvas);

    }

    document.addEventListener(
      "visibilitychange",
      () => {

        document.hidden ? stop() : start();

      }
    );

    canvas.addEventListener(
      "webglcontextlost",
      event => {

        event.preventDefault();
        stop();

      }
    );

    canvas.addEventListener(
      "webglcontextrestored",
      () => {

        resize();
        start();

      }
    );

    /* INITIALIZE */

    resize();
    const readyObserver = new MutationObserver(() => { if (document.body.classList.contains("ready")) { readyObserver.disconnect(); start(); } });
    if (!document.body.classList.contains("ready")) readyObserver.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    start();

  } catch (error) {

    console.warn(
      "3D sculpture unavailable:",
      error
    );

    canvas.classList.add("sculpture-fallback");

  }

})();

