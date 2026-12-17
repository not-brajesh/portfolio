import * as THREE from 'three';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
};

const isMobile = () => window.matchMedia('(max-width: 900px)').matches;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// ---- Case Study Data (Act 3 Artifacts) ----
const CASES = [
    {
        kicker: 'ARTIFACT 01 · SOLO BUILD',
        title: 'CabinSpect',
        summary:
            'Solo-engineered industrial electrical cabinet inspection platform. Detects wiring mismatches, component placement, and panel anomalies using multi-stage computer vision tuned for real factory lighting.',
        stats: [
            { value: 'Solo Build', label: 'End-to-end architecture & CV pipeline' },
            { value: 'Celestia 2026', label: 'Presented in Bangalore 24-hr build' }
        ],
        tags: ['Python', 'OpenCV', 'YOLO', 'Grounding DINO', 'Flask'],
        github: 'https://github.com/not-brajesh'
    },
    {
        kicker: 'ARTIFACT 02 · SURVEILLANCE AI',
        title: 'NETRA-AI',
        summary:
            'Modular real-time surveillance and threat-analysis engine combining fast frame capture with local vision-language inference — built for low-latency alerts without cloud dependency.',
        stats: [
            { value: '3x Winner', label: 'Led Team AXE to national podium' },
            { value: 'Local VLM', label: 'Offline inference via Ollama & OpenCV' }
        ],
        tags: ['Python', 'LLaVA / Ollama', 'OpenCV', 'PyTorch', 'Real-Time'],
        github: 'https://github.com/not-brajesh'
    },
    {
        kicker: 'ARTIFACT 03 · HARDWARE + VISION',
        title: 'Tattva',
        summary:
            'Hardware-assisted weighing and dimensional measurement prototype combining a digital kitchen scale, 25 mm ArUco fiducial calibration markers, Flask backend, and local vision-OCR inference.',
        stats: [
            { value: '25 mm ArUco', label: 'Sub-centimeter planar scale calibration' },
            { value: 'Hybrid Rig', label: 'Physical weight + optical dimensions' }
        ],
        tags: ['ArUco', 'OpenCV', 'Flask', 'Ollama Vision', 'Hardware'],
        github: 'https://github.com/not-brajesh'
    }
];

const ACT_TITLES = [
    'ACT I — THE VOID & THE SPARK',
    'ACT II — THE BLUEPRINT AWAKENING',
    'ACT III — HALL OF ARTIFACTS / CABINSPECT',
    'ACT III — HALL OF ARTIFACTS / NETRA-AI',
    'ACT III — HALL OF ARTIFACTS / TATTVA',
    'ACT IV — THE ENGINE ROOM',
    'ACT V — THE HORIZON'
];

// ---- 1. Preloader ----
const preloader = document.getElementById('preloader');
const preNum = document.getElementById('preNum');
const preBar = document.getElementById('preBar');
const preStart = performance.now();
const preDur = reducedMotion ? 160 : 1000;

const runPreloader = () => {
    const k = clamp((performance.now() - preStart) / preDur, 0, 1);
    const p = smoothstep(0, 1, k) * 100;
    preNum.textContent = String(Math.floor(p)).padStart(2, '0');
    preBar.style.width = `${p}%`;
    if (k < 1) {
        requestAnimationFrame(runPreloader);
    } else {
        setTimeout(() => preloader.classList.add('done'), 110);
    }
};
runPreloader();

// ---- 2. Procedural Cinematic Audio Engine (Zero MP3 files) ----
let audioCtx = null;
let soundOn = false;
let droneGain = null;

const soundToggle = document.getElementById('soundToggle');
const soundLabel = document.getElementById('soundLabel');

const initAudio = () => {
    if (audioCtx) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audioCtx = new Ctx();

    // Warm ambient synth drone
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 210;

    droneGain = audioCtx.createGain();
    droneGain.gain.value = 0.0001;

    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.value = 55; // A1
    osc2.frequency.value = 82.41; // E2

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(droneGain);
    droneGain.connect(audioCtx.destination);
    osc1.start();
    osc2.start();
};

const playChime = (freq = 920) => {
    if (!soundOn || !audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.48, now + 0.14);
    gain.gain.setValueAtTime(0.028, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
};

const playWhoosh = () => {
    if (!soundOn || !audioCtx) return;
    const now = audioCtx.currentTime;
    const bufferSize = Math.floor(audioCtx.sampleRate * 0.35);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.25;

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.6;
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(980, now + 0.16);
    filter.frequency.exponentialRampToValueAtTime(180, now + 0.34);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noise.start(now);
};

soundToggle.addEventListener('click', () => {
    initAudio();
    soundOn = !soundOn;
    soundToggle.classList.toggle('on', soundOn);
    soundToggle.setAttribute('aria-pressed', String(soundOn));
    soundLabel.textContent = soundOn ? 'SOUND ON' : 'SOUND OFF';
    if (audioCtx && droneGain) {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        droneGain.gain.setTargetAtTime(soundOn ? 0.038 : 0.0001, audioCtx.currentTime, 0.35);
        if (soundOn) playChime(740);
    }
});

// ---- 3. UI State, Scroll & Interactions ----
const scrollFill = document.getElementById('scrollFill');
const actIndicator = document.getElementById('actIndicator');
const actPanels = Array.from(document.querySelectorAll('.act-panel'));
const railDots = Array.from(document.querySelectorAll('.rail-dot'));
const pillarChips = Array.from(document.querySelectorAll('.pillar-chip'));
const horizonCtas = document.getElementById('horizonCtas');

let scrollTarget = 0;
let scrollSmooth = 0;
let currentPanelIdx = 0;
let hoveredLayer = -1;
let hoveredArtifact = -1;
let zoomedArtifact = -1;
let horizonBoost = 0;

const updateScrollTarget = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollTarget = clamp(window.scrollY / max, 0, 1);
};
updateScrollTarget();
window.addEventListener('scroll', updateScrollTarget, { passive: true });

// Rail jumps & home link
const jumpToProgress = (p) => {
    closeCaseStudy();
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: p * max, behavior: 'smooth' });
    playChime(660);
};

railDots.forEach((btn) => {
    btn.addEventListener('click', () => jumpToProgress(parseFloat(btn.dataset.jump || '0')));
    btn.addEventListener('mouseenter', () => playChime(1040));
});

document.getElementById('brandHome').addEventListener('click', (e) => {
    e.preventDefault();
    jumpToProgress(0);
});

// Act 4 skill layer hover isolation
pillarChips.forEach((chip) => {
    const layerIdx = parseInt(chip.dataset.layer, 10);
    chip.addEventListener('mouseenter', () => {
        hoveredLayer = layerIdx;
        pillarChips.forEach((c, i) => c.classList.toggle('is-lit', i === layerIdx));
        playChime(720 + layerIdx * 110);
    });
    chip.addEventListener('mouseleave', () => {
        hoveredLayer = -1;
        pillarChips.forEach((c) => c.classList.remove('is-lit'));
    });
    chip.addEventListener('click', () => {
        hoveredLayer = hoveredLayer === layerIdx ? -1 : layerIdx;
        pillarChips.forEach((c, i) => c.classList.toggle('is-lit', i === hoveredLayer));
        playChime(880 + layerIdx * 90);
    });
});

// Act 5 CTA hover brightens the horizon sun
if (horizonCtas) {
    horizonCtas.querySelectorAll('a, button').forEach((el) => {
        el.addEventListener('mouseenter', () => {
            horizonBoost = 1;
            playChime(980);
        });
        el.addEventListener('mouseleave', () => {
            horizonBoost = 0;
        });
    });
}

// Copy Email button
const copyEmailBtn = document.getElementById('copyEmailBtn');
const copyBadge = document.getElementById('copyBadge');
copyEmailBtn.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText('kbrajesh5688@gmail.com');
        copyBadge.textContent = 'COPIED';
        playChime(1240);
        setTimeout(() => (copyBadge.textContent = 'COPY'), 1800);
    } catch { }
});

// Case Study Modal controls
const caseModal = document.getElementById('caseModal');
const caseBackdrop = document.getElementById('caseBackdrop');
const caseClose = document.getElementById('caseClose');
const caseKicker = document.getElementById('caseKicker');
const caseTitle = document.getElementById('caseTitle');
const caseSummary = document.getElementById('caseSummary');
const caseDetails = document.getElementById('caseDetails');
const caseTags = document.getElementById('caseTags');
const caseGithub = document.getElementById('caseGithub');
const caseNext = document.getElementById('caseNext');

const openCaseStudy = (idx) => {
    const item = CASES[idx];
    if (!item) return;
    zoomedArtifact = idx;
    caseKicker.textContent = item.kicker;
    caseTitle.textContent = item.title;
    caseSummary.textContent = item.summary;
    caseDetails.innerHTML = item.stats
        .map((s) => `<div class="case-stat"><strong>${s.value}</strong><span>${s.label}</span></div>`)
        .join('');
    caseTags.innerHTML = item.tags.map((t) => `<span>${t}</span>`).join('');
    caseGithub.href = item.github;

    document.body.classList.add('case-open');
    caseModal.setAttribute('aria-hidden', 'false');
    playChime(1120);
};

const closeCaseStudy = () => {
    if (!document.body.classList.contains('case-open')) return;
    zoomedArtifact = -1;
    document.body.classList.remove('case-open');
    caseModal.setAttribute('aria-hidden', 'true');
    playChime(520);
};

document.querySelectorAll('[data-case]').forEach((btn) => {
    btn.addEventListener('click', () => openCaseStudy(parseInt(btn.dataset.case, 10)));
    btn.addEventListener('mouseenter', () => playChime(880));
});
caseBackdrop.addEventListener('click', closeCaseStudy);
caseClose.addEventListener('click', closeCaseStudy);
caseNext.addEventListener('click', () => openCaseStudy((zoomedArtifact + 1) % CASES.length));
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCaseStudy();
});

// Pointer & Custom Cursor
const pointer = { x: 0, y: 0, sx: 0, sy: 0, rawX: window.innerWidth * 0.5, rawY: window.innerHeight * 0.5 };
const ringPos = { x: pointer.rawX, y: pointer.rawY };
const cursorDot = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');
const cursorTag = document.getElementById('cursorTag');

window.addEventListener(
    'pointermove',
    (e) => {
        pointer.rawX = e.clientX;
        pointer.rawY = e.clientY;
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    },
    { passive: true }
);

// ---- 4. Procedural Canvas Textures (Live Screens & Glows) ----
const makeGlowSprite = (innerHex, outerHex) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);
    g.addColorStop(0, innerHex);
    g.addColorStop(0.35, outerHex);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
};

// Live animated CabinSpect preview screen
const screenCanvas = document.createElement('canvas');
screenCanvas.width = 512;
screenCanvas.height = 320;
const sCtx = screenCanvas.getContext('2d');
const screenTex = new THREE.CanvasTexture(screenCanvas);

const updateCabinScreen = (t) => {
    sCtx.fillStyle = '#090a0f';
    sCtx.fillRect(0, 0, 512, 320);

    // Subtle circuit grid
    sCtx.strokeStyle = 'rgba(255,255,255,0.06)';
    sCtx.lineWidth = 1;
    for (let x = 0; x < 512; x += 32) {
        sCtx.beginPath();
        sCtx.moveTo(x, 0);
        sCtx.lineTo(x, 320);
        sCtx.stroke();
    }
    for (let y = 0; y < 320; y += 32) {
        sCtx.beginPath();
        sCtx.moveTo(0, y);
        sCtx.lineTo(512, y);
        sCtx.stroke();
    }

    // Cabinet module blocks
    const boxes = [
        { x: 46, y: 66, w: 120, h: 82, ok: true, lbl: 'MCB-01 OK' },
        { x: 186, y: 66, w: 130, h: 82, ok: true, lbl: 'RELAY-04 OK' },
        { x: 336, y: 66, w: 130, h: 82, ok: false, lbl: 'WIRE FAULT' },
        { x: 46, y: 170, w: 210, h: 98, ok: true, lbl: 'BUSBAR NOMINAL' },
        { x: 276, y: 170, w: 190, h: 98, ok: true, lbl: 'TERMINAL PASS' }
    ];

    boxes.forEach((b) => {
        sCtx.fillStyle = b.ok ? 'rgba(56,189,248,0.08)' : 'rgba(230,71,73,0.18)';
        sCtx.strokeStyle = b.ok ? '#38bdf8' : '#e64749';
        sCtx.lineWidth = 2;
        sCtx.fillRect(b.x, b.y, b.w, b.h);
        sCtx.strokeRect(b.x, b.y, b.w, b.h);
        sCtx.fillStyle = b.ok ? '#e2f4ff' : '#ff9b9d';
        sCtx.font = '600 12px monospace';
        sCtx.fillText(b.lbl, b.x + 10, b.y + 22);
    });

    // Scanning laser bar
    const scanY = ((t * 90) % 280) + 20;
    const lg = sCtx.createLinearGradient(0, scanY - 24, 0, scanY + 24);
    lg.addColorStop(0, 'rgba(230,71,73,0)');
    lg.addColorStop(0.5, 'rgba(230,71,73,0.55)');
    lg.addColorStop(1, 'rgba(230,71,73,0)');
    sCtx.fillStyle = lg;
    sCtx.fillRect(0, scanY - 24, 512, 48);

    sCtx.fillStyle = '#f5f5f7';
    sCtx.font = '700 13px monospace';
    sCtx.fillText('CABINSPECT // LIVE PANEL AUDIT', 46, 38);
    screenTex.needsUpdate = true;
};

// Procedural ArUco fiducial texture for Tattva cube
const makeArucoTexture = () => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0a0a0d';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, 220, 220);
    const pat = [
        [1, 0, 1, 1],
        [0, 1, 0, 1],
        [1, 1, 0, 0],
        [0, 1, 1, 1]
    ];
    const cell = 38;
    for (let r = 0; r < 4; r++) {
        for (let col = 0; col < 4; col++) {
            if (pat[r][col]) {
                ctx.fillStyle = '#f5f5f7';
                ctx.fillRect(52 + col * cell, 52 + r * cell, cell - 4, cell - 4);
            }
        }
    }
    return new THREE.CanvasTexture(c);
};

// ---- 5. Three.js 5-Act Cinematic Engine ----
const canvas = document.getElementById('webgl');

const start3D = async () => {
    const scene = new THREE.Scene();
    const fogColor = new THREE.Color('#050507');
    scene.background = fogColor.clone();
    scene.fog = new THREE.FogExp2(fogColor, 0.042);

    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 220);
    camera.position.set(0, 0.25, 8.6);

    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !isMobile(),
        powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    // Load studio reflections + selective bloom cleanly with safe fallback
    let composer = null;
    let bloomPass = null;
    try {
        const [{ RoomEnvironment }, { EffectComposer }, { RenderPass }, { UnrealBloomPass }] = await Promise.all([
            import('three/addons/environments/RoomEnvironment.js'),
            import('three/addons/postprocessing/EffectComposer.js'),
            import('three/addons/postprocessing/RenderPass.js'),
            import('three/addons/postprocessing/UnrealBloomPass.js')
        ]);
        const pmrem = new THREE.PMREMGenerator(renderer);
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environmentIntensity = 0.65;

        composer = new EffectComposer(renderer);
        composer.addPass(new RenderPass(scene, camera));
        bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.55, 0.55, 0.58);
        composer.addPass(bloomPass);
    } catch (e) {
        console.warn('Running direct WebGL renderer:', e);
    }

    // Global Lighting
    const ambientLight = new THREE.AmbientLight('#8ea8d8', 0.32);
    scene.add(ambientLight);

    const rimLight = new THREE.DirectionalLight('#ffffff', 1.4);
    rimLight.position.set(5, 8, 6);
    scene.add(rimLight);

    // ==========================================================
    // ACT 1: THE VOID & THE SPARK (z = 0)
    // ==========================================================
    const act1Group = new THREE.Group();
    scene.add(act1Group);

    const prismGeo = new THREE.OctahedronGeometry(1.45, 0);
    prismGeo.scale(0.78, 1.38, 0.78);
    const prismMat = new THREE.MeshPhysicalMaterial({
        color: '#090a0f',
        roughness: 0.08,
        metalness: 0.15,
        transmission: 0.76,
        thickness: 1.8,
        ior: 1.55,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08
    });
    const prism = new THREE.Mesh(prismGeo, prismMat);
    act1Group.add(prism);

    const prismEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(prismGeo),
        new THREE.LineBasicMaterial({ color: '#ffb86c', transparent: true, opacity: 0.42 })
    );
    prism.add(prismEdges);

    // Inner Glowing Spark
    const sparkCore = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.18, 2),
        new THREE.MeshBasicMaterial({ color: '#ffcf70' })
    );
    act1Group.add(sparkCore);

    const sparkGlow = new THREE.Sprite(
        new THREE.SpriteMaterial({
            map: makeGlowSprite('rgba(255,236,180,1)', 'rgba(230,71,73,0.45)'),
            blending: THREE.AdditiveBlending,
            transparent: true,
            depthWrite: false
        })
    );
    sparkGlow.scale.set(2.3, 2.3, 1);
    act1Group.add(sparkGlow);

    const sparkLight = new THREE.PointLight('#ffaa44', 5.5, 14);
    act1Group.add(sparkLight);

    // Interactive Cursor-Repelling Dust Field
    const dustCount = isMobile() ? 450 : 1100;
    const dustBase = new Float32Array(dustCount * 3);
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
        const x = (Math.random() - 0.5) * 20;
        const y = (Math.random() - 0.5) * 14;
        const z = 7 - Math.random() * 88;
        dustBase[i * 3] = dustPos[i * 3] = x;
        dustBase[i * 3 + 1] = dustPos[i * 3 + 1] = y;
        dustBase[i * 3 + 2] = dustPos[i * 3 + 2] = z;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
        map: makeGlowSprite('rgba(255,255,255,0.9)', 'rgba(255,200,150,0.2)'),
        size: 0.14,
        transparent: true,
        opacity: 0.58,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // ==========================================================
    // ACT 2: THE BLUEPRINT AWAKENING (z = -15)
    // ==========================================================
    const act2Group = new THREE.Group();
    act2Group.position.set(0, 0, -15);
    scene.add(act2Group);

    const gridUniforms = {
        uTime: { value: 0 },
        uWave: { value: 0 }
    };
    const gridFloor = new THREE.Mesh(
        new THREE.PlaneGeometry(36, 36, 1, 1),
        new THREE.ShaderMaterial({
            uniforms: gridUniforms,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
            fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uWave;
        varying vec2 vUv;
        void main() {
          vec2 p = (vUv - 0.5) * 24.0;
          vec2 grid = abs(fract(p - 0.5) - 0.5) / fwidth(p);
          float line = 1.0 - min(min(grid.x, grid.y), 1.0);
          float dist = length(p);
          float pulse = exp(-pow(dist - uWave * 16.0, 2.0) * 0.45);
          float fade = 1.0 - smoothstep(4.0, 12.0, dist);
          vec3 col = mix(vec3(0.14, 0.36, 0.78), vec3(0.32, 0.82, 1.0), pulse);
          float alpha = (line * 0.42 + pulse * 0.45) * fade * smoothstep(0.0, 0.15, uWave);
          gl_FragColor = vec4(col, alpha);
        }
      `
        })
    );
    gridFloor.rotation.x = -Math.PI / 2;
    gridFloor.position.y = -2.35;
    act2Group.add(gridFloor);

    const blueprintLight = new THREE.PointLight('#38bdf8', 5, 22);
    blueprintLight.position.set(2, 3, 2);
    act2Group.add(blueprintLight);

    // Morphing Architectural Shapes (Wireframe -> Clay -> Polished Glass/Metal)
    const bpShapes = [];
    const bpGeos = [
        new THREE.BoxGeometry(1.15, 2.5, 1.15),
        new THREE.IcosahedronGeometry(0.85, 0),
        new THREE.TorusGeometry(0.85, 0.22, 16, 48),
        new THREE.BoxGeometry(0.85, 1.75, 0.85),
        new THREE.OctahedronGeometry(0.75, 0),
        new THREE.BoxGeometry(1.4, 0.45, 1.4)
    ];
    const bpTargets = [
        new THREE.Vector3(2.3, 0.15, -0.5),
        new THREE.Vector3(4.1, 1.25, -2.4),
        new THREE.Vector3(1.1, -0.9, -2.8),
        new THREE.Vector3(-2.6, 0.85, -3.5),
        new THREE.Vector3(3.4, -1.1, 1.4),
        new THREE.Vector3(0.6, 1.65, -4.1)
    ];

    bpGeos.forEach((g, i) => {
        const holder = new THREE.Group();
        const solidMat = new THREE.MeshPhysicalMaterial({
            color: '#1b2436',
            roughness: 0.9,
            metalness: 0.05,
            clearcoat: 0.0,
            transparent: true,
            opacity: 0
        });
        const solid = new THREE.Mesh(g, solidMat);
        const wire = new THREE.LineSegments(
            new THREE.EdgesGeometry(g),
            new THREE.LineBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.85 })
        );
        holder.add(solid, wire);
        const startPos = bpTargets[i].clone().add(new THREE.Vector3((i % 2 ? 1 : -1) * 2.5, 3.2, -3.5));
        holder.position.copy(startPos);
        act2Group.add(holder);
        bpShapes.push({ holder, solidMat, wireMat: wire.material, startPos, targetPos: bpTargets[i], speed: 0.25 + i * 0.07 });
    });

    // ==========================================================
    // ACT 3: THE HALL OF ARTIFACTS (z = -26, -36, -46)
    // ==========================================================
    const artifacts = [];
    const clickableMeshes = [];
    const gallerySpot = new THREE.PointLight('#e64749', 7, 20);
    gallerySpot.position.set(0, 3.5, -26);
    scene.add(gallerySpot);

    const makePedestal = (accentHex) => {
        const g = new THREE.Group();
        const base = new THREE.Mesh(
            new THREE.CylinderGeometry(1.35, 1.55, 0.18, 48),
            new THREE.MeshStandardMaterial({ color: '#0c0d12', roughness: 0.28, metalness: 0.85 })
        );
        base.position.y = -1.65;
        const ring = new THREE.Mesh(
            new THREE.TorusGeometry(1.42, 0.022, 12, 64),
            new THREE.MeshBasicMaterial({ color: accentHex })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = -1.55;
        g.add(base, ring);
        return g;
    };

    // Artifact 0: CabinSpect (Sleek Floating Display Device)
    const art0 = new THREE.Group();
    art0.position.set(1.65, 0.1, -26);
    art0.add(makePedestal('#e64749'));
    const art0Float = new THREE.Group();
    const bezel = new THREE.Mesh(
        new THREE.BoxGeometry(2.75, 1.78, 0.12),
        new THREE.MeshPhysicalMaterial({ color: '#111217', roughness: 0.18, metalness: 0.88, clearcoat: 0.8 })
    );
    const screenMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(2.55, 1.58),
        new THREE.MeshBasicMaterial({ map: screenTex })
    );
    screenMesh.position.z = 0.068;
    const hit0 = new THREE.Mesh(new THREE.BoxGeometry(2.9, 2.0, 0.5), new THREE.MeshBasicMaterial({ visible: false }));
    hit0.userData.artifactIdx = 0;
    clickableMeshes.push(hit0);
    art0Float.add(bezel, screenMesh, hit0);
    art0.add(art0Float);
    scene.add(art0);
    artifacts.push({ group: art0, floatGroup: art0Float, baseY: 0.1, hoverAmt: 0, color: new THREE.Color('#e64749') });

    // Artifact 1: NETRA-AI (Kinetic Glass Sculpture & Gyroscope Lens)
    const art1 = new THREE.Group();
    art1.position.set(-1.65, 0.1, -36);
    art1.add(makePedestal('#38bdf8'));
    const art1Float = new THREE.Group();
    const coreGlass = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.76, 1),
        new THREE.MeshPhysicalMaterial({
            color: '#0e293b',
            roughness: 0.06,
            metalness: 0.2,
            transmission: 0.82,
            thickness: 1.5,
            ior: 1.5
        })
    );
    const gRing1 = new THREE.Mesh(
        new THREE.TorusGeometry(1.18, 0.032, 16, 80),
        new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 0.9, roughness: 0.2 })
    );
    const gRing2 = new THREE.Mesh(
        new THREE.TorusGeometry(1.42, 0.022, 16, 80),
        new THREE.MeshStandardMaterial({ color: '#e0f2fe', metalness: 0.9, roughness: 0.15 })
    );
    gRing2.rotation.x = Math.PI / 2.4;
    const hit1 = new THREE.Mesh(new THREE.SphereGeometry(1.55, 12, 12), new THREE.MeshBasicMaterial({ visible: false }));
    hit1.userData.artifactIdx = 1;
    clickableMeshes.push(hit1);
    art1Float.add(coreGlass, gRing1, gRing2, hit1);
    art1.add(art1Float);
    scene.add(art1);
    artifacts.push({ group: art1, floatGroup: art1Float, extra: [gRing1, gRing2], baseY: 0.1, hoverAmt: 0, color: new THREE.Color('#38bdf8') });

    // Artifact 2: Tattva (Glowing Portal Frame + ArUco Calibration Cube)
    const art2 = new THREE.Group();
    art2.position.set(1.65, 0.1, -46);
    art2.add(makePedestal('#f59e0b'));
    const art2Float = new THREE.Group();
    const portalArch = new THREE.Mesh(
        new THREE.TorusGeometry(1.32, 0.055, 16, 64),
        new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#f59e0b', emissiveIntensity: 1.1, roughness: 0.2 })
    );
    const arucoCube = new THREE.Mesh(
        new THREE.BoxGeometry(0.92, 0.92, 0.92),
        new THREE.MeshStandardMaterial({ map: makeArucoTexture(), roughness: 0.35, metalness: 0.45 })
    );
    const innerHalo = new THREE.Mesh(
        new THREE.CircleGeometry(1.26, 48),
        new THREE.MeshBasicMaterial({ color: '#f59e0b', transparent: true, opacity: 0.08, side: THREE.DoubleSide })
    );
    const hit2 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 0.9), new THREE.MeshBasicMaterial({ visible: false }));
    hit2.userData.artifactIdx = 2;
    clickableMeshes.push(hit2);
    art2Float.add(portalArch, innerHalo, arucoCube, hit2);
    art2.add(art2Float);
    scene.add(art2);
    artifacts.push({ group: art2, floatGroup: art2Float, extra: [arucoCube], baseY: 0.1, hoverAmt: 0, color: new THREE.Color('#f59e0b') });

    // ==========================================================
    // ACT 4: THE ENGINE ROOM (z = -62)
    // ==========================================================
    const act4Group = new THREE.Group();
    act4Group.position.set(0, -1.7, -62);
    scene.add(act4Group);

    const engineLayers = [];
    const layerColors = ['#e64749', '#38bdf8', '#a78bfa', '#f59e0b'];
    for (let i = 0; i < 4; i++) {
        const lg = new THREE.Group();
        const yPos = 1.45 - i * 0.92;
        lg.position.y = yPos;

        const plateMat = new THREE.MeshPhysicalMaterial({
            color: '#111521',
            roughness: 0.14,
            metalness: 0.25,
            transmission: 0.65,
            thickness: 0.4,
            transparent: true,
            opacity: 0.85,
            emissive: new THREE.Color(layerColors[i]),
            emissiveIntensity: 0.12
        });
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.35 - i * 0.14, 2.35 - i * 0.14, 0.08, 8), plateMat);

        const ringMat = new THREE.MeshBasicMaterial({ color: layerColors[i], transparent: true, opacity: 0.72 });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(2.58 - i * 0.14, 0.02, 12, 64), ringMat);
        ring.rotation.x = Math.PI / 2;

        // Orbiting neural nodes
        const nodes = new THREE.Group();
        const nodeMat = new THREE.MeshBasicMaterial({ color: layerColors[i] });
        for (let n = 0; n < 6; n++) {
            const a = (n / 6) * Math.PI * 2;
            const r = 2.58 - i * 0.14;
            const dot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), nodeMat);
            dot.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
            nodes.add(dot);
        }

        lg.add(plate, ring, nodes);
        act4Group.add(lg);
        engineLayers.push({ group: lg, plateMat, ringMat, baseY: yPos, speed: (i % 2 === 0 ? 1 : -1) * (0.24 + i * 0.06) });
    }

    // Volumetric God-Ray Cone from above
    const godRayMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
        fragmentShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        float fadeY = smoothstep(0.0, 0.85, vUv.y) * (1.0 - smoothstep(0.85, 1.0, vUv.y));
        float streak = 0.65 + 0.35 * sin(vUv.x * 38.0);
        gl_FragColor = vec4(vec3(0.55, 0.74, 1.0) * streak, fadeY * 0.12);
      }
    `
    });
    const godRay = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 4.6, 12, 32, 1, true), godRayMat);
    godRay.position.y = 3.2;
    act4Group.add(godRay);

    const engineLight = new THREE.PointLight('#7dd3fc', 6, 20);
    engineLight.position.set(0, 5.5, 0);
    act4Group.add(engineLight);

    // ==========================================================
    // ACT 5: THE HORIZON (z = -92)
    // ==========================================================
    const act5Group = new THREE.Group();
    act5Group.position.set(0, 0, -92);
    scene.add(act5Group);

    const horizonUniforms = {
        uTime: { value: 0 },
        uBoost: { value: 0 }
    };

    // Golden-Hour Sky Backdrop Dome
    const skyPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(110, 48),
        new THREE.ShaderMaterial({
            uniforms: horizonUniforms,
            depthWrite: false,
            vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
            fragmentShader: /* glsl */ `
        uniform float uBoost;
        varying vec2 vUv;
        void main() {
          vec2 p = vUv - vec2(0.5, 0.28);
          p.x *= 2.1;
          float sun = exp(-length(p) * (4.2 - uBoost * 0.9));
          float core = smoothstep(0.18, 0.08, length(p));
          vec3 topCol = vec3(0.05, 0.06, 0.12);
          vec3 midCol = vec3(0.28, 0.14, 0.16);
          vec3 lowCol = vec3(0.95, 0.52, 0.22);
          vec3 sky = mix(lowCol, midCol, smoothstep(0.18, 0.55, vUv.y));
          sky = mix(sky, topCol, smoothstep(0.45, 0.95, vUv.y));
          sky += sun * vec3(1.0, 0.68, 0.32) * (0.95 + uBoost * 0.55);
          sky += core * vec3(1.0, 0.92, 0.78) * (1.2 + uBoost * 0.5);
          gl_FragColor = vec4(sky, 1.0);
        }
      `
        })
    );
    skyPlane.position.set(0, 12, -24);
    act5Group.add(skyPlane);

    // Calm Reflective Golden Water Shader
    const waterPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(110, 62, 1, 1),
        new THREE.ShaderMaterial({
            uniforms: horizonUniforms,
            vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
            fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uBoost;
        varying vec2 vUv;
        void main() {
          vec2 uv = vUv;
          float ripple = sin(uv.y * 95.0 - uTime * 2.1 + sin(uv.x * 28.0) * 1.4) * 0.5 + 0.5;
          float ripple2 = sin(uv.y * 160.0 + uTime * 1.4 + uv.x * 20.0) * 0.5 + 0.5;
          float wave = ripple * 0.65 + ripple2 * 0.35;

          float centerPath = exp(-pow((uv.x - 0.5) * (6.2 + (1.0 - uv.y) * 5.0), 2.0));
          float shimmer = centerPath * (0.35 + wave * 0.95) * (0.85 + uBoost * 0.55);

          vec3 baseWater = mix(vec3(0.03, 0.03, 0.05), vec3(0.18, 0.09, 0.08), smoothstep(0.1, 0.95, uv.y));
          vec3 col = baseWater + shimmer * vec3(1.0, 0.66, 0.32);
          col += smoothstep(0.75, 1.0, uv.y) * vec3(0.75, 0.38, 0.18) * 0.45;
          gl_FragColor = vec4(col, 1.0);
        }
      `
        })
    );
    waterPlane.rotation.x = -Math.PI / 2;
    waterPlane.position.set(0, -1.65, 6);
    act5Group.add(waterPlane);

    // Floating Horizon Monoliths
    const monolithMat = new THREE.MeshStandardMaterial({ color: '#0c0b10', roughness: 0.25, metalness: 0.78 });
    const horizonMonoliths = [
        { x: -6.5, y: 0.9, z: -2, sx: 1.1, sy: 4.4, sz: 1.1 },
        { x: 6.8, y: 1.2, z: -4, sx: 1.3, sy: 5.2, sz: 1.3 },
        { x: -11.5, y: 0.5, z: -10, sx: 1.8, sy: 3.4, sz: 1.8 },
        { x: 11.2, y: 0.7, z: -11, sx: 1.6, sy: 3.8, sz: 1.6 }
    ].map((m) => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(m.sx, m.sy, m.sz), monolithMat);
        mesh.position.set(m.x, m.y, m.z);
        act5Group.add(mesh);
        return { mesh, baseY: m.y };
    });

    const sunLight = new THREE.PointLight('#ff9a3c', 8, 50);
    sunLight.position.set(0, 5, -14);
    act5Group.add(sunLight);

    // ==========================================================
    // CAMERA RAIL KEYFRAMES (Smooth 5-Act Choreography)
    // ==========================================================
    const KEYFRAMES = [
        { p: 0.00, pos: new THREE.Vector3(0, 0.25, 8.6), look: new THREE.Vector3(0, 0.0, 0) },
        { p: 0.17, pos: new THREE.Vector3(0, 0.0, 4.15), look: new THREE.Vector3(0, 0.0, 0) },
        { p: 0.25, pos: new THREE.Vector3(6.4, 1.35, -6.5), look: new THREE.Vector3(0, 0.0, -15) },
        { p: 0.35, pos: new THREE.Vector3(0.0, 0.9, -8.3), look: new THREE.Vector3(0.6, 0.0, -15) },
        { p: 0.43, pos: new THREE.Vector3(-1.35, 0.35, -20.8), look: new THREE.Vector3(1.1, 0.1, -26) },
        { p: 0.55, pos: new THREE.Vector3(1.35, 0.35, -30.8), look: new THREE.Vector3(-1.1, 0.1, -36) },
        { p: 0.67, pos: new THREE.Vector3(-1.35, 0.35, -40.8), look: new THREE.Vector3(1.1, 0.1, -46) },
        { p: 0.75, pos: new THREE.Vector3(0.0, 7.6, -54.8), look: new THREE.Vector3(0, -1.7, -62) },
        { p: 0.84, pos: new THREE.Vector3(0.0, -1.2, -53.6), look: new THREE.Vector3(0, -1.7, -62) },
        { p: 0.91, pos: new THREE.Vector3(0.0, 1.25, -75.0), look: new THREE.Vector3(0, 0.9, -98) },
        { p: 1.00, pos: new THREE.Vector3(0.0, 1.95, -69.5), look: new THREE.Vector3(0, 1.0, -104) }
    ];

    const sampleRail = (p, outPos, outLook) => {
        for (let i = 0; i < KEYFRAMES.length - 1; i++) {
            const a = KEYFRAMES[i];
            const b = KEYFRAMES[i + 1];
            if (p >= a.p && p <= b.p) {
                const k = smoothstep(a.p, b.p, p);
                outPos.lerpVectors(a.pos, b.pos, k);
                outLook.lerpVectors(a.look, b.look, k);
                return;
            }
        }
        const last = KEYFRAMES[KEYFRAMES.length - 1];
        outPos.copy(last.pos);
        outLook.copy(last.look);
    };

    // Raycaster for Act 3 3D artifact hover & click-to-zoom
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    window.addEventListener('click', (e) => {
        if (document.body.classList.contains('case-open')) return;
        if (e.target.closest('a, button')) return;
        if (scrollSmooth < 0.35 || scrollSmooth > 0.74) return;
        ndc.x = (e.clientX / window.innerWidth) * 2 - 1;
        ndc.y = -(e.clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(clickableMeshes);
        if (hits.length) {
            openCaseStudy(hits[0].object.userData.artifactIdx);
        }
    });

    // Mood Colors for Fog / Environment Transitions
    const colVoid = new THREE.Color('#050507');
    const colBlue = new THREE.Color('#060c1a');
    const colRed = new THREE.Color('#14070a');
    const colCyan = new THREE.Color('#06121a');
    const colAmber = new THREE.Color('#150e06');
    const colEngine = new THREE.Color('#060812');
    const colHorizon = new THREE.Color('#1c1012');

    const railPos = new THREE.Vector3();
    const railLook = new THREE.Vector3();
    const curLook = new THREE.Vector3(0, 0, 0);
    const tmpColor = new THREE.Color();

    let horizonBoostSmooth = 0;
    let rafId = null;
    let paused = false;
    const startTime = performance.now();

    const getPanelIndex = (p) => {
        if (p < 0.19) return 0;
        if (p < 0.37) return 1;
        if (p < 0.49) return 2;
        if (p < 0.61) return 3;
        if (p < 0.73) return 4;
        if (p < 0.87) return 5;
        return 6;
    };

    const getRailDotIndex = (panelIdx) => {
        if (panelIdx === 0) return 0;
        if (panelIdx === 1) return 1;
        if (panelIdx <= 4) return 2;
        if (panelIdx === 5) return 3;
        return 4;
    };

    const animate = () => {
        if (paused) return;
        rafId = requestAnimationFrame(animate);

        const elapsed = (performance.now() - startTime) * 0.001;
        scrollSmooth = lerp(scrollSmooth, scrollTarget, 0.062);
        pointer.sx = lerp(pointer.sx, pointer.x, 0.07);
        pointer.sy = lerp(pointer.sy, pointer.y, 0.07);

        scrollFill.style.width = `${scrollSmooth * 100}%`;

        // Sync active Act HTML panel + transition sound
        const nextPanel = getPanelIndex(scrollSmooth);
        if (nextPanel !== currentPanelIdx) {
            currentPanelIdx = nextPanel;
            actPanels.forEach((el, i) => el.classList.toggle('is-active', i === currentPanelIdx));
            actIndicator.textContent = ACT_TITLES[currentPanelIdx];
            const railIdx = getRailDotIndex(currentPanelIdx);
            railDots.forEach((d, i) => d.classList.toggle('active', i === railIdx));
            playWhoosh();
        }

        // 1. Update Act 1 Prism + Spark + Cursor-Repelling Dust
        prism.rotation.y = elapsed * 0.28 + pointer.sx * 0.45;
        prism.rotation.x = Math.sin(elapsed * 0.5) * 0.12 - pointer.sy * 0.35;
        const sparkPulse = 1.0 + Math.sin(elapsed * 2.8) * 0.18;
        sparkCore.scale.setScalar(sparkPulse);
        sparkGlow.scale.setScalar(2.1 + Math.sin(elapsed * 2.8) * 0.38);
        sparkLight.intensity = 4.6 + Math.sin(elapsed * 2.8) * 1.4;
        sparkLight.color.setHSL(0.06 + Math.sin(elapsed * 0.5) * 0.04, 0.9, 0.6);

        if (!reducedMotion) {
            const posAttr = dustGeo.attributes.position;
            const arr = posAttr.array;
            const cx = pointer.sx * 5.0;
            const cy = pointer.sy * 3.5;
            const camZ = camera.position.z;
            for (let i = 0; i < dustCount; i++) {
                const ix = i * 3;
                let bx = dustBase[ix] + Math.sin(elapsed * 0.35 + i) * 0.18;
                let by = dustBase[ix + 1] + Math.cos(elapsed * 0.3 + i) * 0.18;
                const bz = dustBase[ix + 2];
                if (Math.abs(bz - (camZ - 6)) < 12) {
                    const dx = bx - cx;
                    const dy = by - cy;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < 6.5) {
                        const push = (1.0 - d2 / 6.5) * 0.85;
                        bx += dx * push;
                        by += dy * push;
                    }
                }
                arr[ix] = lerp(arr[ix], bx, 0.08);
                arr[ix + 1] = lerp(arr[ix + 1], by, 0.08);
            }
            posAttr.needsUpdate = true;
        }

        // 2. Update Act 2 Blueprint Awakening & Wireframe->Clay->Glass Morph
        const bpProg = smoothstep(0.16, 0.36, scrollSmooth);
        gridUniforms.uTime.value = elapsed;
        gridUniforms.uWave.value = bpProg;
        const morphClay = smoothstep(0.20, 0.29, scrollSmooth);
        const morphPolished = smoothstep(0.28, 0.36, scrollSmooth);

        bpShapes.forEach((s, i) => {
            s.holder.position.lerpVectors(s.startPos, s.targetPos, bpProg);
            s.holder.rotation.y = elapsed * s.speed + bpProg * 1.5;
            s.holder.rotation.x = Math.sin(elapsed * 0.4 + i) * 0.25;
            s.solidMat.opacity = morphClay * 0.95;
            s.solidMat.roughness = lerp(0.92, 0.14, morphPolished);
            s.solidMat.metalness = lerp(0.05, 0.85, morphPolished);
            s.solidMat.clearcoat = morphPolished;
            s.wireMat.opacity = lerp(0.9, 0.24, morphPolished);
        });

        // 3. Update Act 3 Artifacts + Live Screen + Hover Lift
        updateCabinScreen(elapsed);

        if (scrollSmooth > 0.35 && scrollSmooth < 0.74 && !document.body.classList.contains('case-open')) {
            ndc.x = pointer.x;
            ndc.y = pointer.y;
            raycaster.setFromCamera(ndc, camera);
            const hits = raycaster.intersectObjects(clickableMeshes);
            const nextH = hits.length ? hits[0].object.userData.artifactIdx : -1;
            if (nextH !== hoveredArtifact && nextH !== -1) playChime(1020);
            hoveredArtifact = nextH;
        } else {
            hoveredArtifact = -1;
        }

        artifacts.forEach((art, i) => {
            const isHov = hoveredArtifact === i;
            art.hoverAmt = lerp(art.hoverAmt, isHov ? 1 : 0, 0.1);
            art.floatGroup.position.y = Math.sin(elapsed * 1.4 + i * 2) * 0.1 + art.hoverAmt * 0.38;
            art.floatGroup.rotation.y = Math.sin(elapsed * 0.65 + i) * 0.28 + art.hoverAmt * elapsed * 0.35;
            if (i === 1 && art.extra) {
                art.extra[0].rotation.z = elapsed * (0.6 + art.hoverAmt * 1.1);
                art.extra[1].rotation.y = -elapsed * (0.45 + art.hoverAmt * 1.0);
            }
            if (i === 2 && art.extra) {
                art.extra[0].rotation.y = elapsed * (0.7 + art.hoverAmt * 1.2);
                art.extra[0].rotation.x = elapsed * 0.45;
            }
        });

        // Dynamic gallery spotlight tracking active artifact
        const activeArt = currentPanelIdx >= 2 && currentPanelIdx <= 4 ? currentPanelIdx - 2 : 0;
        const spotTargetPos = artifacts[activeArt].group.position;
        gallerySpot.position.lerp(new THREE.Vector3(spotTargetPos.x, 3.6, spotTargetPos.z + 2.2), 0.08);
        gallerySpot.color.lerp(artifacts[activeArt].color, 0.08);

        // 4. Update Act 4 Engine Room Layers + Hover Isolation
        engineLayers.forEach((layer, i) => {
            const isIsolated = hoveredLayer === -1 || hoveredLayer === i;
            const isFocused = hoveredLayer === i;
            layer.group.rotation.y = elapsed * layer.speed * (isFocused ? 2.0 : 1.0);
            const targetScale = isFocused ? 1.12 : hoveredLayer === -1 ? 1.0 : 0.92;
            layer.group.scale.setScalar(lerp(layer.group.scale.x, targetScale, 0.1));
            layer.plateMat.opacity = lerp(layer.plateMat.opacity, isIsolated ? 0.88 : 0.14, 0.1);
            layer.plateMat.emissiveIntensity = lerp(layer.plateMat.emissiveIntensity, isFocused ? 0.85 : isIsolated ? 0.16 : 0.02, 0.1);
            layer.ringMat.opacity = lerp(layer.ringMat.opacity, isFocused ? 1.0 : isIsolated ? 0.72 : 0.12, 0.1);
        });

        // 5. Update Act 5 Horizon Sun & Water
        horizonBoostSmooth = lerp(horizonBoostSmooth, horizonBoost, 0.08);
        horizonUniforms.uTime.value = elapsed;
        horizonUniforms.uBoost.value = horizonBoostSmooth;
        sunLight.intensity = 7.5 + horizonBoostSmooth * 5.0;
        horizonMonoliths.forEach((m, i) => {
            m.mesh.position.y = m.baseY + Math.sin(elapsed * 0.7 + i * 1.3) * 0.18;
        });

        // 6. Dynamic Scene Mood Fog Transitions
        if (scrollSmooth < 0.18) tmpColor.copy(colVoid);
        else if (scrollSmooth < 0.36) tmpColor.lerpColors(colVoid, colBlue, smoothstep(0.18, 0.32, scrollSmooth));
        else if (scrollSmooth < 0.49) tmpColor.lerpColors(colBlue, colRed, smoothstep(0.36, 0.44, scrollSmooth));
        else if (scrollSmooth < 0.61) tmpColor.lerpColors(colRed, colCyan, smoothstep(0.49, 0.56, scrollSmooth));
        else if (scrollSmooth < 0.73) tmpColor.lerpColors(colCyan, colAmber, smoothstep(0.61, 0.68, scrollSmooth));
        else if (scrollSmooth < 0.86) tmpColor.lerpColors(colAmber, colEngine, smoothstep(0.73, 0.80, scrollSmooth));
        else tmpColor.lerpColors(colEngine, colHorizon, smoothstep(0.86, 0.96, scrollSmooth));

        scene.background.lerp(tmpColor, 0.08);
        scene.fog.color.lerp(tmpColor, 0.08);
        scene.fog.density = lerp(scene.fog.density, scrollSmooth > 0.85 ? 0.015 : 0.036, 0.06);

        // 7. Camera Rail + Artifact Zoom-In Override
        if (zoomedArtifact !== -1) {
            const targetArt = artifacts[zoomedArtifact].group.position;
            const offsetX = isMobile() ? 0 : -1.4;
            railPos.set(targetArt.x + offsetX, targetArt.y + 0.25, targetArt.z + 3.7);
            railLook.set(targetArt.x, targetArt.y + 0.1, targetArt.z);
        } else {
            sampleRail(scrollSmooth, railPos, railLook);
            railPos.x += pointer.sx * 0.38;
            railPos.y += pointer.sy * 0.22;
        }

        camera.position.lerp(railPos, 0.075);
        curLook.lerp(railLook, 0.075);
        camera.lookAt(curLook);

        // 8. Custom Cursor
        if (hasFinePointer && cursorDot && cursorRing && cursorTag) {
            ringPos.x = lerp(ringPos.x, pointer.rawX, 0.18);
            ringPos.y = lerp(ringPos.y, pointer.rawY, 0.18);
            cursorDot.style.transform = `translate3d(${pointer.rawX}px, ${pointer.rawY}px, 0)`;
            cursorRing.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
            const el = document.elementFromPoint(pointer.rawX, pointer.rawY);
            const isUi = el && Boolean(el.closest('a, button'));
            const label = hoveredArtifact !== -1 ? 'INSPECT' : isUi ? 'SELECT' : '';
            cursorTag.textContent = label;
            cursorRing.classList.toggle('active', Boolean(label));
        }

        if (composer) composer.render();
        else renderer.render(scene, camera);
    };

    animate();

    window.addEventListener('resize', () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        renderer.setSize(w, h);
        if (composer) composer.setSize(w, h);
        if (bloomPass) bloomPass.setSize(w, h);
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
};

start3D();
