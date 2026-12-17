import * as THREE from 'three';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (t) => t * t * (3 - 2 * t);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// ---- Profile Chapters ----
const CHAPTERS = [
    {
        id: 'identity',
        category: 'Pune, India',
        title: 'Brajesh Kumar',
        tag: '01 — IDENTITY',
        heading: 'Building Real-World AI Systems.',
        body: 'AI & Data Science undergraduate in Pune focused on computer vision, local-first software, and practical engineering that solves real-world problems outside notebooks.',
        metrics: [
            { value: 'B.Tech AI & DS', label: 'Ajeenkya D. Y. Patil University' },
            { value: 'Pune, IN', label: 'Base & Engineering Hub' }
        ],
        actions: [
            { label: 'GitHub ↗', href: 'https://github.com/not-brajesh', primary: true },
            { label: 'Copy Email', copy: 'kbrajesh5688@gmail.com' }
        ],
        mood: 0
    },
    {
        id: 'mindset',
        category: 'Craft & Stack',
        title: 'Local-First AI',
        tag: '02 — PHILOSOPHY',
        heading: 'Fast, offline-capable, zero bloat.',
        body: 'From Python, C++, and TypeScript to OpenCV, PyTorch, and local Ollama pipelines — I build tools designed for real hardware constraints, crisp interfaces, and reliable performance.',
        metrics: [
            { value: 'Python / C++ / TS', label: 'Core Languages' },
            { value: 'Vision & Local AI', label: 'Primary Engineering Focus' }
        ],
        actions: [
            { label: 'Explore GitHub ↗', href: 'https://github.com/not-brajesh', primary: true }
        ],
        mood: 1
    },
    {
        id: 'trajectory',
        category: '99.10 · 8.5 CGPA',
        title: 'The Trajectory',
        tag: '03 — ACADEMICS & EXPERIENCE',
        heading: 'Measured progress under pressure.',
        body: 'Jumped from 81 percentile in JEE Mains January 2025 to 99.10 percentile in April 2025. Maintaining an 8.5 CGPA through second semester and completed an AI-ML internship at Armedu.',
        metrics: [
            { value: '99.10 %ile', label: 'JEE Mains April 2025 (from 81 in Jan)' },
            { value: '8.5 CGPA', label: 'Through 2nd Semester · AI-ML Intern at Armedu' }
        ],
        actions: [
            { label: 'Get in Touch', openIndex: 4, primary: true }
        ],
        mood: 2
    },
    {
        id: 'communities',
        category: '3x Winner · SAE',
        title: 'Communities',
        tag: '04 — LEADERSHIP & NETWORK',
        heading: 'Engineering with teams that ship.',
        body: '3x hackathon winner and active member of SAEINDIA (participated in SUPRA 2026), Google Developer Groups (GDG), and the NVIDIA 6G Developer Program.',
        metrics: [
            { value: '3x Winner', label: 'National & Campus Hackathons' },
            { value: 'SAE · GDG · NVIDIA 6G', label: 'Active Technical Memberships' }
        ],
        actions: [
            { label: 'Connect on GitHub ↗', href: 'https://github.com/not-brajesh', primary: true }
        ],
        mood: 3
    },
    {
        id: 'contact',
        category: 'Direct Channel',
        title: 'Say Hello',
        tag: '05 — CONTACT',
        heading: 'Open to sharp conversations.',
        body: 'Available for AI/ML internships, open-source engineering collaborations, and real-world software or computer vision builds.',
        metrics: [
            { value: 'kbrajesh5688@gmail.com', label: 'Direct Email' },
            { value: 'github.com/not-brajesh', label: 'Code & Open Source' }
        ],
        actions: [
            { label: 'Send Email', href: 'mailto:kbrajesh5688@gmail.com', primary: true },
            { label: 'Copy Email', copy: 'kbrajesh5688@gmail.com' }
        ],
        mood: 4
    }
];

// ---- 1. Preloader ----
const preloader = document.getElementById('preloader');
const preCount = document.getElementById('preCount');
const preBar = document.getElementById('preBar');
const preStart = performance.now();
const preDur = reducedMotion ? 150 : 900;

const tickPreloader = () => {
    const k = clamp((performance.now() - preStart) / preDur, 0, 1);
    const p = smoothstep(k) * 100;
    preCount.textContent = String(Math.floor(p)).padStart(2, '0');
    preBar.style.width = `${p}%`;
    if (k < 1) {
        requestAnimationFrame(tickPreloader);
    } else {
        setTimeout(() => preloader.classList.add('done'), 100);
    }
};
tickPreloader();

// ---- 2. Live IST Clock ----
const clockEl = document.getElementById('liveClock');
const updateClock = () => {
    try {
        clockEl.textContent = `IST ${new Intl.DateTimeFormat('en-IN', {
            timeZone: 'Asia/Kolkata',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        }).format(new Date())}`;
    } catch {
        clockEl.textContent = 'PUNE';
    }
};
updateClock();
setInterval(updateClock, 15000);

// ---- 3. Tactile Web Audio (Zero MP3 files needed) ----
let audioCtx = null;
let soundOn = true;

const playTick = (freq = 560, duration = 0.028, gainLevel = 0.032) => {
    if (!soundOn) return;
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.45, audioCtx.currentTime + duration);
        gain.gain.setValueAtTime(gainLevel, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    } catch { }
};

// ---- 4. Center Vertical Scroll Dial + Ruler ----
const dialItemsEl = document.getElementById('dialItems');
const rulerTrackEl = document.getElementById('rulerTrack');
const counterEl = document.getElementById('chapterCounter');
const menuListEl = document.getElementById('menuList');

const STEP_PX = 56;
const SUB_TICKS = 5;
let activeIndex = 0;
let dialSmooth = 0;
let pulseKick = 0;

// Build ruler ticks
const totalTicks = (CHAPTERS.length - 1) * SUB_TICKS + 1;
for (let i = 0; i < totalTicks; i++) {
    const tick = document.createElement('span');
    tick.className = i % SUB_TICKS === 0 ? 'ruler-tick major' : 'ruler-tick minor';
    tick.style.top = `${(i / SUB_TICKS) * STEP_PX}px`;
    rulerTrackEl.appendChild(tick);
}

// Build dial rows & menu index
const dialRows = CHAPTERS.map((ch, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dial-row';
    btn.innerHTML = `
    <span class="dial-left">${ch.category}</span>
    <span></span>
    <span class="dial-right">${ch.title}</span>
  `;
    btn.addEventListener('click', () => {
        if (activeIndex === idx) {
            openSheet(idx);
        } else {
            setChapter(idx);
        }
    });
    dialItemsEl.appendChild(btn);

    // Menu item
    const li = document.createElement('li');
    const mBtn = document.createElement('button');
    mBtn.type = 'button';
    mBtn.innerHTML = `<span>${ch.title}</span><span>0${idx + 1} · ${ch.category}</span>`;
    mBtn.addEventListener('click', () => {
        toggleMenu(false);
        setChapter(idx);
        setTimeout(() => openSheet(idx), 240);
    });
    li.appendChild(mBtn);
    menuListEl.appendChild(li);

    return btn;
});

const setChapter = (nextIndex) => {
    const bounded = clamp(nextIndex, 0, CHAPTERS.length - 1);
    if (bounded === activeIndex) return;
    activeIndex = bounded;
    pulseKick = 1.0;
    counterEl.textContent = `0${activeIndex + 1} — 0${CHAPTERS.length}`;
    playTick(520 + activeIndex * 45, 0.032, 0.035);
};

// Wheel / Trackpad stepping (clean inertia guard)
let wheelAccum = 0;
let wheelLockedUntil = 0;
window.addEventListener(
    'wheel',
    (e) => {
        if (document.body.classList.contains('sheet-open') || document.body.classList.contains('menu-open')) return;
        const now = performance.now();
        if (now < wheelLockedUntil) return;
        wheelAccum += e.deltaY;
        if (Math.abs(wheelAccum) > 36) {
            setChapter(activeIndex + (wheelAccum > 0 ? 1 : -1));
            wheelAccum = 0;
            wheelLockedUntil = now + 260;
        }
    },
    { passive: true }
);

// Touch Swipe for mobile
let touchStartY = 0;
window.addEventListener(
    'touchstart',
    (e) => {
        touchStartY = e.touches[0].clientY;
    },
    { passive: true }
);
window.addEventListener(
    'touchend',
    (e) => {
        if (document.body.classList.contains('sheet-open') || document.body.classList.contains('menu-open')) return;
        const dy = touchStartY - e.changedTouches[0].clientY;
        if (Math.abs(dy) > 36) {
            setChapter(activeIndex + (dy > 0 ? 1 : -1));
        }
    },
    { passive: true }
);

// Keyboard support
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeSheet();
        toggleMenu(false);
        return;
    }
    if (document.body.classList.contains('sheet-open') || document.body.classList.contains('menu-open')) return;
    if (e.key === 'ArrowDown') setChapter(activeIndex + 1);
    else if (e.key === 'ArrowUp') setChapter(activeIndex - 1);
    else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openSheet(activeIndex);
    }
});

// ---- 5. Chapter Detail Sheet ----
const sheet = document.getElementById('sheet');
const sheetBackdrop = document.getElementById('sheetBackdrop');
const sheetClose = document.getElementById('sheetClose');
const sheetTag = document.getElementById('sheetTag');
const sheetTitle = document.getElementById('sheetTitle');
const sheetBody = document.getElementById('sheetBody');
const sheetMetrics = document.getElementById('sheetMetrics');
const sheetActions = document.getElementById('sheetActions');

const openSheet = (idx) => {
    const ch = CHAPTERS[idx];
    sheetTag.textContent = ch.tag;
    sheetTitle.textContent = ch.heading;
    sheetBody.textContent = ch.body;

    sheetMetrics.innerHTML = ch.metrics
        .map((m) => `<div class="metric-box"><strong>${m.value}</strong><span>${m.label}</span></div>`)
        .join('');

    sheetActions.innerHTML = '';
    ch.actions.forEach((act) => {
        if (act.href) {
            const a = document.createElement('a');
            a.className = `pill-btn ${act.primary ? 'primary' : 'ghost'}`;
            a.href = act.href;
            if (act.href.startsWith('http')) {
                a.target = '_blank';
                a.rel = 'noreferrer';
            }
            a.textContent = act.label;
            sheetActions.appendChild(a);
        } else if (act.copy) {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = `pill-btn ${act.primary ? 'primary' : 'ghost'}`;
            b.textContent = act.label;
            b.addEventListener('click', async () => {
                try {
                    await navigator.clipboard.writeText(act.copy);
                    b.textContent = 'Copied!';
                    playTick(760, 0.03, 0.03);
                    setTimeout(() => (b.textContent = act.label), 1800);
                } catch { }
            });
            sheetActions.appendChild(b);
        } else if (typeof act.openIndex === 'number') {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = `pill-btn ${act.primary ? 'primary' : 'ghost'}`;
            b.textContent = act.label;
            b.addEventListener('click', () => {
                setChapter(act.openIndex);
                openSheet(act.openIndex);
            });
            sheetActions.appendChild(b);
        }
    });

    document.body.classList.add('sheet-open');
    sheet.setAttribute('aria-hidden', 'false');
    playTick(680, 0.035, 0.03);
};

const closeSheet = () => {
    if (!document.body.classList.contains('sheet-open')) return;
    document.body.classList.remove('sheet-open');
    sheet.setAttribute('aria-hidden', 'true');
    playTick(360, 0.025, 0.025);
};

sheetBackdrop.addEventListener('click', closeSheet);
sheetClose.addEventListener('click', closeSheet);

// ---- 6. Floating Dock Controls ----
const dockMenuBtn = document.getElementById('dockMenuBtn');
const dockLabel = document.getElementById('dockLabel');
const menuOverlay = document.getElementById('menuOverlay');
const menuClose = document.getElementById('menuClose');
const dockThemeBtn = document.getElementById('dockThemeBtn');
const dockFxBtn = document.getElementById('dockFxBtn');
const dockSoundBtn = document.getElementById('dockSoundBtn');
const copyEmailMenu = document.getElementById('copyEmailMenu');
const copyStateMenu = document.getElementById('copyStateMenu');

let lightMode = false;
let fxScanMode = false;

const toggleMenu = (force) => {
    const open = typeof force === 'boolean' ? force : !document.body.classList.contains('menu-open');
    closeSheet();
    document.body.classList.toggle('menu-open', open);
    menuOverlay.setAttribute('aria-hidden', String(!open));
    dockMenuBtn.setAttribute('aria-expanded', String(open));
    dockLabel.textContent = open ? 'CLOSE' : 'PROFILE';
    playTick(open ? 640 : 420, 0.03, 0.03);
};

dockMenuBtn.addEventListener('click', () => toggleMenu());
menuClose.addEventListener('click', () => toggleMenu(false));

dockThemeBtn.addEventListener('click', () => {
    lightMode = !lightMode;
    document.documentElement.setAttribute('data-theme', lightMode ? 'light' : 'dark');
    dockThemeBtn.classList.toggle('active', lightMode);
    dockThemeBtn.setAttribute('aria-pressed', String(lightMode));
    playTick(lightMode ? 720 : 480, 0.03, 0.03);
});

dockFxBtn.addEventListener('click', () => {
    fxScanMode = !fxScanMode;
    dockFxBtn.classList.toggle('active', fxScanMode);
    dockFxBtn.setAttribute('aria-pressed', String(fxScanMode));
    playTick(fxScanMode ? 820 : 440, 0.035, 0.035);
});

dockSoundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    dockSoundBtn.classList.toggle('active', soundOn);
    dockSoundBtn.setAttribute('aria-pressed', String(soundOn));
    if (soundOn) playTick(620, 0.03, 0.03);
});

copyEmailMenu.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText('kbrajesh5688@gmail.com');
        copyStateMenu.textContent = 'COPIED';
        playTick(760, 0.03, 0.03);
        setTimeout(() => (copyStateMenu.textContent = 'COPY'), 1800);
    } catch { }
});

// ---- 7. Pointer & Custom Cursor ----
const pointer = { x: 0, y: 0, sx: 0, sy: 0, rawX: window.innerWidth * 0.5, rawY: window.innerHeight * 0.5 };
const ringPos = { x: pointer.rawX, y: pointer.rawY };
const cursorDot = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');

window.addEventListener(
    'pointermove',
    (e) => {
        pointer.rawX = e.clientX;
        pointer.rawY = e.clientY;
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

        if (hasFinePointer && cursorRing) {
            const interactive = Boolean(e.target.closest('a, button'));
            cursorRing.classList.toggle('is-hover', interactive);
        }
    },
    { passive: true }
);

// ---- 8. Full-Bleed WebGL Portrait Shader Stage ----
const makePlaceholderTexture = () => {
    const c = document.createElement('canvas');
    c.width = 900;
    c.height = 1200;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 1200);
    g.addColorStop(0, '#18181d');
    g.addColorStop(1, '#060608');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 900, 1200);

    const aura = ctx.createRadialGradient(450, 440, 30, 450, 440, 420);
    aura.addColorStop(0, 'rgba(230, 71, 73, 0.35)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, 900, 1200);

    ctx.fillStyle = '#0d0d11';
    ctx.beginPath();
    ctx.arc(450, 410, 130, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(450, 930, 320, 360, 0, Math.PI, 0, false);
    ctx.lineTo(770, 1200);
    ctx.lineTo(130, 1200);
    ctx.closePath();
    ctx.fill();
    return new THREE.CanvasTexture(c);
};

const canvas = document.getElementById('webgl');

try {
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const dummyDepth = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
    dummyDepth.needsUpdate = true;

    const uniforms = {
        uTex: { value: makePlaceholderTexture() },
        uDepth: { value: dummyDepth },
        uHasDepth: { value: 0.0 },
        uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        uImgAspect: { value: 0.75 },
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uChapter: { value: 0 },
        uPulse: { value: 0 },
        uScan: { value: 0 },
        uLight: { value: 0 },
        uAccent: { value: new THREE.Color('#E64749') }
    };

    const loader = new THREE.TextureLoader();
    loader.load(
        './me.jpg',
        (tex) => {
            tex.minFilter = THREE.LinearFilter;
            tex.magFilter = THREE.LinearFilter;
            uniforms.uTex.value = tex;
            if (tex.image && tex.image.width && tex.image.height) {
                uniforms.uImgAspect.value = tex.image.width / tex.image.height;
            }
        },
        undefined,
        () => { }
    );
    loader.load(
        './depth.png',
        (dTex) => {
            dTex.minFilter = THREE.LinearFilter;
            dTex.magFilter = THREE.LinearFilter;
            uniforms.uDepth.value = dTex;
            uniforms.uHasDepth.value = 1.0;
        },
        undefined,
        () => { }
    );

    const mat = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
        fragmentShader: /* glsl */ `
      uniform sampler2D uTex;
      uniform sampler2D uDepth;
      uniform float uHasDepth;
      uniform vec2 uResolution;
      uniform float uImgAspect;
      uniform float uTime;
      uniform vec2 uPointer;
      uniform float uChapter;
      uniform float uPulse;
      uniform float uScan;
      uniform float uLight;
      uniform vec3 uAccent;
      varying vec2 vUv;

      float luma(vec3 c) {
        return dot(c, vec3(0.299, 0.587, 0.114));
      }

      vec2 coverUv(vec2 uv, float imgA, float scrA, float zoom) {
        vec2 scale = vec2(1.0);
        if (imgA > scrA) scale.x = scrA / imgA;
        else scale.y = imgA / scrA;
        float yBias = max(0.0, (1.0 - scale.y) * 0.30);
        return (uv - 0.5) * scale * zoom + vec2(0.5, 0.5 + yBias);
      }

      vec3 sampleTex(vec2 uv) {
        return texture2D(uTex, clamp(uv, 0.002, 0.998)).rgb;
      }

      void main() {
        float scrA = uResolution.x / max(uResolution.y, 1.0);
        // Subtle breath + chapter zoom shift
        float chapterZoom = 0.92 - sin(uChapter * 1.15) * 0.025 - uPulse * 0.022;
        vec2 baseUv = coverUv(vUv, uImgAspect, scrA, chapterZoom);

        // Parallax shift (enhanced if depth.png exists)
        vec2 shift = uPointer * 0.014;
        if (uHasDepth > 0.5) {
          float d = texture2D(uDepth, clamp(baseUv, 0.002, 0.998)).r;
          shift = uPointer * (d - 0.45) * 0.045;
        }

        // Liquid distortion ripple when switching dial chapters
        float wave = sin(vUv.y * 18.0 - uTime * 9.0) * uPulse * 0.012;
        vec2 uv = clamp(baseUv - shift + vec2(wave, 0.0), 0.002, 0.998);

        // Subtle chromatic split on chapter change
        float ca = uPulse * 0.014 + uScan * 0.003;
        vec3 raw;
        raw.r = sampleTex(uv + vec2(ca, 0.0)).r;
        raw.g = sampleTex(uv).g;
        raw.b = sampleTex(uv - vec2(ca, 0.0)).b;

        // Per-chapter atmospheric color grading
        float lum = luma(raw);
        vec3 mono = vec3(clamp((lum - 0.5) * 1.18 + 0.5, 0.0, 1.0));

        float w0 = max(0.0, 1.0 - abs(uChapter - 0.0));
        float w1 = max(0.0, 1.0 - abs(uChapter - 1.0));
        float w2 = max(0.0, 1.0 - abs(uChapter - 2.0));
        float w3 = max(0.0, 1.0 - abs(uChapter - 3.0));
        float w4 = max(0.0, 1.0 - abs(uChapter - 4.0));

        vec3 grade0 = mix(mono, raw, 0.88);
        vec3 grade1 = mix(mono, raw, 0.18) * vec3(0.95, 0.97, 1.02);
        vec3 grade2 = mix(mono, raw, 0.58) + uAccent * smoothstep(0.45, 1.0, lum) * 0.14;
        vec3 grade3 = mix(mono, raw, 0.38) * vec3(0.92, 0.95, 1.05);
        vec3 grade4 = mix(mono, raw, 0.65) * 0.88;

        vec3 col = grade0 * w0 + grade1 * w1 + grade2 * w2 + grade3 * w3 + grade4 * w4;

        // Interactive pointer spotlight
        vec2 p = (vUv - 0.5) * vec2(scrA, 1.0);
        vec2 lp = uPointer * vec2(scrA * 0.42, 0.42);
        float spot = exp(-dot(p - lp, p - lp) * 2.4);
        col += spot * uAccent * 0.085;

        // Optional Optical Scan FX mode (dock middle button)
        if (uScan > 0.01) {
          float s = 0.0028;
          float lR = luma(sampleTex(uv + vec2(s, 0.0)));
          float lL = luma(sampleTex(uv - vec2(s, 0.0)));
          float lU = luma(sampleTex(uv + vec2(0.0, s)));
          float lD = luma(sampleTex(uv - vec2(0.0, s)));
          float edge = smoothstep(0.04, 0.25, sqrt((lR - lL)*(lR - lL) + (lU - lD)*(lU - lD)) * 1.6);
          float grid = step(0.955, fract(vUv.y * 54.0)) * 0.12;
          float beam = exp(-pow((vUv.y - fract(uTime * 0.3)) * 20.0, 2.0));
          vec3 scanLook = vec3(0.03, 0.025, 0.03) + uAccent * (edge * 1.35 + grid + beam * 0.45) + vec3(0.9) * pow(edge, 2.0) * 0.45;
          col = mix(col, scanLook, uScan);
        }

        // Light theme soft studio lift (dock invert button)
        vec3 lightLook = mix(vec3(0.94, 0.93, 0.90), mono * 0.96 + vec3(0.08), 0.72);
        col = mix(col, lightLook, uLight * (1.0 - uScan * 0.65));

        gl_FragColor = vec4(col, 1.0);
      }
    `
    });

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    scene.add(quad);

    let scanSmooth = 0;
    let lightSmooth = 0;
    let rafId = null;
    let paused = false;
    const startTime = performance.now();

    const animate = () => {
        if (paused) return;
        rafId = requestAnimationFrame(animate);

        const elapsed = (performance.now() - startTime) * 0.001;
        dialSmooth = lerp(dialSmooth, activeIndex, 0.12);
        pulseKick = lerp(pulseKick, 0, 0.08);
        scanSmooth = lerp(scanSmooth, fxScanMode ? 1.0 : 0.0, 0.1);
        lightSmooth = lerp(lightSmooth, lightMode ? 1.0 : 0.0, 0.1);

        pointer.sx = lerp(pointer.sx, pointer.x, 0.06);
        pointer.sy = lerp(pointer.sy, pointer.y, 0.06);

        // Update Dial Rows & Ruler Rail
        rulerTrackEl.style.transform = `translate3d(0, ${-dialSmooth * STEP_PX}px, 0)`;

        for (let i = 0; i < dialRows.length; i++) {
            const dist = i - dialSmooth;
            const absD = Math.abs(dist);
            const y = dist * STEP_PX;
            const scale = clamp(1.0 - absD * 0.08, 0.82, 1.0);
            const opacity = clamp(1.0 - absD * 0.42, 0.08, 1.0);
            const blur = absD > 0.45 ? Math.min((absD - 0.45) * 1.4, 2.4) : 0;

            dialRows[i].style.transform = `translate3d(0, ${y}px, 0) scale(${scale})`;
            dialRows[i].style.opacity = opacity.toFixed(3);
            dialRows[i].style.filter = blur > 0.1 ? `blur(${blur.toFixed(2)}px)` : 'none';
            dialRows[i].classList.toggle('is-active', Math.round(dialSmooth) === i);
        }

        // Update Custom Cursor
        if (hasFinePointer && cursorDot && cursorRing) {
            ringPos.x = lerp(ringPos.x, pointer.rawX, 0.18);
            ringPos.y = lerp(ringPos.y, pointer.rawY, 0.18);
            cursorDot.style.transform = `translate3d(${pointer.rawX}px, ${pointer.rawY}px, 0)`;
            cursorRing.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
        }

        // Update Shader
        uniforms.uTime.value = reducedMotion ? 0 : elapsed;
        uniforms.uPointer.value.set(pointer.sx, pointer.sy);
        uniforms.uChapter.value = dialSmooth;
        uniforms.uPulse.value = pulseKick;
        uniforms.uScan.value = scanSmooth;
        uniforms.uLight.value = lightSmooth;

        renderer.render(scene, camera);
    };

    animate();

    window.addEventListener('resize', () => {
        uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            paused = true;
            cancelAnimationFrame(rafId);
        } else {
            paused = false;
            animate();
        }
    });
} catch (err) {
    console.warn('WebGL fallback active:', err);
}
