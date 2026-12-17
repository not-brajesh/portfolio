import * as THREE from 'three';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const lerp = (a, b, t) => a + (b - a) * t;

// ==========================================================
// PROJECT CHAPTER DATA (Beat 2 & Beat 3)
// ==========================================================
const PROJECTS = [
    {
        index: '01',
        category: 'COMPUTER VISION',
        title: 'CabinSpect',
        year: '2026',
        role: 'Solo Developer',
        stack: 'Python · OpenCV · YOLO · Grounding DINO',
        highlight: 'Solo-built industrial electrical cabinet inspection AI',
        desc: 'Industrial electrical cabinet inspection system engineered solo to verify panel layouts, inspect MCB breakers and wiring topology, and flag shop-floor faults under harsh lighting.',
        github: 'https://github.com/not-brajesh',
        modelPath: './assets/models/cabinspect.glb',
        rimHex: '#FF4D1C'
    },
    {
        index: '02',
        category: 'AI SURVEILLANCE',
        title: 'NETRA-AI',
        year: '2025',
        role: 'Team Lead & AI Architect',
        stack: 'Python · OpenCV · PyTorch · Ollama VLM',
        highlight: '3x Hackathon Winner · Real-time threat analysis',
        desc: 'Modular low-light surveillance and threat-analysis pipeline combining real-time camera frame inspection with local vision-language reasoning for fast, privacy-first alerts.',
        github: 'https://github.com/not-brajesh',
        modelPath: './assets/models/netra-ai.glb',
        rimHex: '#D96B27'
    },
    {
        index: '03',
        category: 'OFFLINE-FIRST PWA',
        title: 'FINc Engine',
        year: '2026',
        role: 'Creator & Frontend Engineer',
        stack: 'TypeScript · IndexedDB · PDF/CSV Parser · PWA',
        highlight: 'Zero-server local bank statement analytics engine',
        desc: 'Offline-first personal finance engine built with TypeScript and IndexedDB. Parses bank statements locally on-device into instant ₹ cashflow insights with zero cloud uploads.',
        github: 'https://github.com/not-brajesh',
        modelPath: './assets/models/finc.glb',
        rimHex: '#3B82F6'
    },
    {
        index: '04',
        category: 'FORMULA STUDENT',
        title: 'Javitron Racing',
        year: '2026',
        role: 'Member & Software Developer',
        stack: 'SAEINDIA · Cost Report App · Web Platform',
        highlight: 'SUPRA SAEINDIA 2026 · Buddh International Circuit',
        desc: 'Competed at Buddh International Circuit with Team Javitron Racing in SUPRA SAEINDIA 2026. Developed the SUPRA Cost Report App and official team web platform.',
        github: 'https://github.com/not-brajesh',
        modelPath: './assets/models/javitron-racing.glb',
        rimHex: '#E63946'
    }
];

// ==========================================================
// 1. BEAT 0 — Calibration Preloader Curtain Wipe
// ==========================================================
const preloader = document.getElementById('preloader');
window.addEventListener('load', () => {
    setTimeout(() => {
        preloader.classList.add('is-done');
    }, 520);
});
setTimeout(() => preloader.classList.add('is-done'), 1200);

// ==========================================================
// 2. Web Audio API Mechanical Tick Engine (Zero MP3 needed)
// ==========================================================
let audioCtx = null;
let soundEnabled = false;

const playTick = (freq = 720, duration = 0.022, gainVal = 0.03) => {
    if (!soundEnabled) return;
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const t = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.42, t + duration);
        g.gain.setValueAtTime(gainVal, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
        osc.connect(g);
        g.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + duration + 0.005);
    } catch { }
};

// ==========================================================
// 3. Rolling Split-Character Hover Utility
// ==========================================================
const buildRollText = (el, text) => {
    el.classList.add('roll-host');
    el.innerHTML = '';
    [...text].forEach((ch, idx) => {
        const wrap = document.createElement('span');
        wrap.className = 'roll-char';
        const safe = ch === ' ' ? '\u00A0' : ch;
        const delay = `${Math.min(idx * 14, 240)}ms`;
        wrap.innerHTML = `<span style="transition-delay:${delay}">${safe}</span><span class="c-clone" style="transition-delay:${delay}">${safe}</span>`;
        el.appendChild(wrap);
    });
};

document.querySelectorAll('[data-roll]').forEach((el) => {
    buildRollText(el, el.dataset.roll);
    el.addEventListener('mouseenter', () => playTick(960, 0.015, 0.014));
});

// ==========================================================
// 4. BEAT 1 — Live Pune (IST) 60fps Radial Bezier Clock
// ==========================================================
const clockCanvas = document.getElementById('radialClock');
const clockCtx = clockCanvas.getContext('2d');
const clockHM = document.getElementById('clockHM');
const clockMeta = document.getElementById('clockMeta');

const getIstParts = () => {
    const now = new Date();
    const fmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
    const parts = fmt.formatToParts(now);
    const get = (t) => parts.find((p) => p.type === t)?.value || '00';
    return {
        hh: get('hour'),
        mm: get('minute'),
        ss: parseInt(get('second'), 10),
        ms: now.getMilliseconds()
    };
};

const drawRadialClock = () => {
    const rect = clockCanvas.getBoundingClientRect();
    if (rect.width > 10 && rect.height > 10) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.round(rect.width * dpr);
        const h = Math.round(rect.height * dpr);
        if (clockCanvas.width !== w || clockCanvas.height !== h) {
            clockCanvas.width = w;
            clockCanvas.height = h;
        }

        const ctx = clockCtx;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, rect.width, rect.height);

        const cx = rect.width * 0.5;
        const cy = rect.height * 0.5;
        const radius = Math.min(cx, cy) - 10;
        const innerR = radius * 0.62;

        const ist = getIstParts();
        clockHM.textContent = `${ist.hh}:${ist.mm}`;
        clockMeta.textContent = `IST // ${String(ist.ss).padStart(2, '0')}S`;

        const isLight = document.documentElement.getAttribute('data-theme') === 'light';
        const baseStroke = isLight ? 'rgba(17,17,16,0.22)' : 'rgba(242,241,236,0.22)';
        const majorStroke = isLight ? 'rgba(17,17,16,0.52)' : 'rgba(242,241,236,0.52)';

        const smoothSec = ist.ss + ist.ms / 1000;

        for (let i = 0; i < 60; i++) {
            const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
            let diff = Math.abs(i - smoothSec);
            if (diff > 30) diff = 60 - diff;

            const isActive = i === ist.ss;
            const isNear = diff < 2.2;
            const isMajor = i % 5 === 0;

            const r0 = innerR + (isMajor ? -4 : 2);
            const r1 = radius - (isActive ? 0 : isMajor ? 3 : 8);

            const x0 = cx + Math.cos(a) * r0;
            const y0 = cy + Math.sin(a) * r0;
            const x1 = cx + Math.cos(a) * r1;
            const y1 = cy + Math.sin(a) * r1;

            // Subtle Bezier curvature perpendicular to spoke
            const midR = (r0 + r1) * 0.5;
            const curve = isActive ? 0.14 : isNear ? 0.08 : 0.045;
            const ctrlA = a + curve;
            const ctrlX = cx + Math.cos(ctrlA) * midR;
            const ctrlY = cy + Math.sin(ctrlA) * midR;

            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.quadraticCurveTo(ctrlX, ctrlY, x1, y1);

            if (isActive) {
                ctx.strokeStyle = '#FF4D1C';
                ctx.lineWidth = 2.2;
            } else if (isNear) {
                ctx.strokeStyle = 'rgba(255, 77, 28, 0.45)';
                ctx.lineWidth = 1.4;
            } else {
                ctx.strokeStyle = isMajor ? majorStroke : baseStroke;
                ctx.lineWidth = isMajor ? 1.2 : 0.9;
            }
            ctx.stroke();
        }

        // Precision hairline inner & outer rings
        ctx.beginPath();
        ctx.arc(cx, cy, innerR - 8, 0, Math.PI * 2);
        ctx.strokeStyle = isLight ? 'rgba(17,17,16,0.1)' : 'rgba(242,241,236,0.09)';
        ctx.lineWidth = 1;
        ctx.stroke();
    }
};

// ==========================================================
// 5. Left/Right Panel State Machine (WORK / SPEC / ABOUT / LAB)
// ==========================================================
const leftPanel = document.getElementById('leftPanel');
const leftHome = document.getElementById('leftHome');
const leftSpec = document.getElementById('leftSpec');
const leftAbout = document.getElementById('leftAbout');
const leftLab = document.getElementById('leftLab');

const viewWork = document.getElementById('viewWork');
const viewAbout = document.getElementById('viewAbout');
const viewLab = document.getElementById('viewLab');
const navTabs = Array.from(document.querySelectorAll('.nav-tab'));

let currentView = 'work';
let specOpen = false;
let activeChapter = 0;
let dialSmooth = 0;

const syncPanels = () => {
    const showSpec = currentView === 'work' && specOpen;
    leftPanel.classList.toggle('is-spec', showSpec);

    leftHome.classList.toggle('is-active', currentView === 'work' && !specOpen);
    leftSpec.classList.toggle('is-active', showSpec);
    leftAbout.classList.toggle('is-active', currentView === 'about');
    leftLab.classList.toggle('is-active', currentView === 'lab');

    leftSpec.setAttribute('aria-hidden', String(!showSpec));
    leftAbout.setAttribute('aria-hidden', String(currentView !== 'about'));
    leftLab.setAttribute('aria-hidden', String(currentView !== 'lab'));

    viewWork.classList.toggle('is-active', currentView === 'work');
    viewAbout.classList.toggle('is-active', currentView === 'about');
    viewLab.classList.toggle('is-active', currentView === 'lab');

    viewAbout.setAttribute('aria-hidden', String(currentView !== 'about'));
    viewLab.setAttribute('aria-hidden', String(currentView !== 'lab'));

    navTabs.forEach((t) => t.classList.toggle('is-active', t.dataset.view === currentView));
};

navTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
        currentView = tab.dataset.view;
        if (currentView !== 'work') specOpen = false;
        syncPanels();
        playTick(680, 0.025, 0.028);
    });
});

document.getElementById('labBackWork').addEventListener('click', () => {
    currentView = 'work';
    specOpen = false;
    syncPanels();
    playTick(620, 0.025, 0.028);
});

// Theme Invert & Sound Toggles
const invertBtn = document.getElementById('invertBtn');
const soundBtn = document.getElementById('soundBtn');
let lightTheme = false;

invertBtn.addEventListener('click', () => {
    lightTheme = !lightTheme;
    document.documentElement.setAttribute('data-theme', lightTheme ? 'light' : 'dark');
    invertBtn.classList.toggle('is-on', lightTheme);
    invertBtn.setAttribute('aria-pressed', String(lightTheme));
    playTick(lightTheme ? 860 : 540, 0.026, 0.03);
});

soundBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundBtn.classList.toggle('is-on', soundEnabled);
    soundBtn.setAttribute('aria-pressed', String(soundEnabled));
    buildRollText(soundBtn, soundEnabled ? 'SOUND: ON' : 'SOUND: OFF');
    if (soundEnabled) playTick(820, 0.028, 0.032);
});

const aboutCopyMail = document.getElementById('aboutCopyMail');
aboutCopyMail.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText('kbrajesh5688@gmail.com');
        buildRollText(aboutCopyMail, 'COPIED');
        playTick(920, 0.026, 0.03);
        setTimeout(() => buildRollText(aboutCopyMail, 'COPY EMAIL'), 1800);
    } catch { }
});

// ==========================================================
// 6. Mechanical Dial-Ruler & Spec-Sheet Wiring
// ==========================================================
const dialTicks = document.getElementById('dialTicks');
const dialIdx = document.getElementById('dialIdx');
const dialCat = document.getElementById('dialCat');
const dialTitle = document.getElementById('dialTitle');
const dialYear = document.getElementById('dialYear');
const stageCounter = document.getElementById('stageCounter');
const dialPills = Array.from(document.querySelectorAll('.dial-pill'));

const specIndex = document.getElementById('specIndex');
const specCat = document.getElementById('specCat');
const specTitle = document.getElementById('specTitle');
const specDesc = document.getElementById('specDesc');
const specRole = document.getElementById('specRole');
const specYear = document.getElementById('specYear');
const specStack = document.getElementById('specStack');
const specHighlight = document.getElementById('specHighlight');
const specLink = document.getElementById('specLink');

const TICKS_PER_STEP = 10;
const TICK_W = 10;
const totalTicks = (PROJECTS.length - 1) * TICKS_PER_STEP + 1;
for (let i = 0; i < totalTicks; i++) {
    const el = document.createElement('span');
    el.className = i % TICKS_PER_STEP === 0 ? 'dial-tick major' : 'dial-tick';
    el.innerHTML = '<i></i>';
    dialTicks.appendChild(el);
}

const populateProjectUI = (idx) => {
    const p = PROJECTS[idx];
    dialIdx.textContent = p.index;
    dialCat.textContent = p.category;
    dialTitle.textContent = p.title;
    dialYear.textContent = p.year;
    stageCounter.textContent = `CH ${p.index} / 0${PROJECTS.length}`;
    dialPills.forEach((pill, i) => pill.classList.toggle('is-active', i === idx));

    specIndex.textContent = `${p.index} / 0${PROJECTS.length}`;
    specCat.textContent = p.category;
    specTitle.textContent = p.title;
    specDesc.textContent = p.desc;
    specRole.textContent = p.role;
    specYear.textContent = p.year;
    specStack.textContent = p.stack;
    specHighlight.textContent = p.highlight;
    specLink.href = p.github;
};
populateProjectUI(0);

const setChapter = (idx) => {
    const next = clamp(idx, 0, PROJECTS.length - 1);
    if (next === activeChapter) return;
    activeChapter = next;
    populateProjectUI(activeChapter);
    playTick(620 + activeChapter * 70, 0.026, 0.032);
};

dialPills.forEach((pill) => {
    pill.addEventListener('click', () => setChapter(parseInt(pill.dataset.idx, 10)));
});

document.getElementById('seeDetailsBtn').addEventListener('click', () => {
    specOpen = !specOpen;
    syncPanels();
    playTick(specOpen ? 880 : 520, 0.03, 0.032);
});

document.getElementById('specClose').addEventListener('click', () => {
    specOpen = false;
    syncPanels();
    playTick(500, 0.025, 0.028);
});

// Wheel stepping on 3D Work stage
const stageWrap = document.getElementById('stageWrap');
let wheelSum = 0;
let wheelLock = 0;

stageWrap.addEventListener(
    'wheel',
    (e) => {
        if (currentView !== 'work') return;
        e.preventDefault();
        const now = performance.now();
        if (now < wheelLock) return;
        wheelSum += e.deltaY;
        if (Math.abs(wheelSum) > 34) {
            setChapter(activeChapter + (wheelSum > 0 ? 1 : -1));
            wheelSum = 0;
            wheelLock = now + 290;
        }
    },
    { passive: false }
);

window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && specOpen) {
        specOpen = false;
        syncPanels();
        return;
    }
    if (currentView !== 'work') return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') setChapter(activeChapter + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') setChapter(activeChapter - 1);
});

// ==========================================================
// 7. THREE.JS PBR HARDWARE STUDIO + HDRI + DRACO .GLB LOADER
// ==========================================================
const webglCanvas = document.getElementById('webgl');
const stageAssetBadge = document.getElementById('stageAssetBadge');

// Live Canvas Texture for FINc Smartphone Screen
const fincCanvas = document.createElement('canvas');
fincCanvas.width = 320;
fincCanvas.height = 640;
const fincCtx = fincCanvas.getContext('2d');
const fincTex = new THREE.CanvasTexture(fincCanvas);

const updateFincScreen = (t) => {
    fincCtx.fillStyle = '#07080B';
    fincCtx.fillRect(0, 0, 320, 640);

    fincCtx.fillStyle = '#3B82F6';
    fincCtx.font = '600 13px monospace';
    fincCtx.fillText('FINC // LOCAL INDEXEDDB', 24, 48);

    fincCtx.fillStyle = '#F2F1EC';
    fincCtx.font = '700 34px sans-serif';
    fincCtx.fillText('₹ 42,860', 24, 102);

    fincCtx.fillStyle = 'rgba(242,241,236,0.55)';
    fincCtx.font = '500 12px monospace';
    fincCtx.fillText('OFFLINE PARSE: 142 TXNS', 24, 128);

    // Live animated spending bars
    const bars = [0.65, 0.42, 0.84, 0.58, 0.92, 0.48, 0.76];
    bars.forEach((h, i) => {
        const bh = (h + Math.sin(t * 1.8 + i) * 0.08) * 150;
        fincCtx.fillStyle = i === 4 ? '#FF4D1C' : '#3B82F6';
        fincCtx.fillRect(28 + i * 38, 320 - bh, 22, bh);
    });

    // Categorized ledger rows
    const rows = [
        ['UPI // METRO PUNE', '- ₹ 60'],
        ['TUTORING CREDIT', '+ ₹ 4,500'],
        ['INDUCTION GROCERY', '- ₹ 340'],
        ['GITHUB / CLOUD', '- ₹ 420']
    ];
    rows.forEach((r, idx) => {
        const y = 375 + idx * 54;
        fincCtx.fillStyle = 'rgba(255,255,255,0.05)';
        fincCtx.fillRect(22, y - 24, 276, 40);
        fincCtx.fillStyle = '#F2F1EC';
        fincCtx.font = '500 12px monospace';
        fincCtx.fillText(r[0], 32, y);
        fincCtx.fillStyle = r[1].startsWith('+') ? '#34D399' : '#FF4D1C';
        fincCtx.fillText(r[1], 215, y);
    });

    fincTex.needsUpdate = true;
};

const startStudio3D = async () => {
    const scene = new THREE.Scene();
    const darkBg = new THREE.Color('#0B0B0A');
    const lightBg = new THREE.Color('#E5E2DB');
    scene.background = darkBg.clone();

    const rect = stageWrap.getBoundingClientRect();
    const camera = new THREE.PerspectiveCamera(36, Math.max(rect.width, 1) / Math.max(rect.height, 1), 0.1, 100);
    camera.position.set(0, 0.35, 6.2);

    const renderer = new THREE.WebGLRenderer({
        canvas: webglCanvas,
        antialias: true,
        powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(rect.width, rect.height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    // Studio Environment Lighting: tries ./assets/env/studio.hdr first, falls back to RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    try {
        const [{ RoomEnvironment }, { RGBELoader }] = await Promise.all([
            import('three/addons/environments/RoomEnvironment.js'),
            import('three/addons/loaders/RGBELoader.js')
        ]);
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environmentIntensity = 0.72;

        new RGBELoader().load(
            './assets/env/studio.hdr',
            (hdr) => {
                hdr.mapping = THREE.EquirectangularReflectionMapping;
                scene.environment = pmrem.fromEquirectangular(hdr).texture;
                scene.environmentIntensity = 1.0;
                hdr.dispose();
                stageAssetBadge.textContent = 'HDRI STUDIO // DRAG 360°';
            },
            undefined,
            () => { }
        );
    } catch { }

    // Studio Lights
    const keyLight = new THREE.DirectionalLight('#ffffff', 1.6);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight('#FF4D1C', 7, 14);
    rimLight.position.set(-3.2, 2.2, -2.5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight('#b8c7e0', 0.45);
    fillLight.position.set(-4, -2, 3);
    scene.add(fillLight);

    // Subtle Studio Pedestal Plinth
    const plinthMat = new THREE.MeshStandardMaterial({ color: '#141413', roughness: 0.35, metalness: 0.65 });
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.2, 0.14, 64), plinthMat);
    plinth.position.y = -1.55;
    scene.add(plinth);

    const plinthRingMat = new THREE.MeshBasicMaterial({ color: '#FF4D1C', transparent: true, opacity: 0.55 });
    const plinthRing = new THREE.Mesh(new THREE.TorusGeometry(2.08, 0.012, 12, 80), plinthRingMat);
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = -1.48;
    scene.add(plinthRing);

    // Build 4 Hardware Slots (Realistic PBR Placeholders -> Auto-Replaced if ./assets/models/*.glb exists)
    const slots = [];
    let cabinDoorPivot = null;
    let cabinScanBar = null;
    let cctvLensHead = null;
    let shiftLeds = [];

    // Shared PBR Materials
    const matteSteel = new THREE.MeshStandardMaterial({ color: '#1d1f23', roughness: 0.42, metalness: 0.85 });
    const darkAnodized = new THREE.MeshStandardMaterial({ color: '#111214', roughness: 0.28, metalness: 0.9 });
    const titaniumMat = new THREE.MeshStandardMaterial({ color: '#8e9299', roughness: 0.26, metalness: 0.95 });
    const smokedGlass = new THREE.MeshPhysicalMaterial({
        color: '#0d1016',
        roughness: 0.06,
        metalness: 0.1,
        transmission: 0.68,
        thickness: 0.6,
        ior: 1.5,
        clearcoat: 1.0
    });

    // 01: CabinSpect Industrial Electrical Cabinet
    const slot0 = new THREE.Group();
    const cabBody = new THREE.Mesh(new THREE.BoxGeometry(1.72, 2.25, 0.78), matteSteel);
    const cabRecess = new THREE.Mesh(
        new THREE.BoxGeometry(1.48, 1.98, 0.12),
        new THREE.MeshStandardMaterial({ color: '#0a0b0d', roughness: 0.7, metalness: 0.4 })
    );
    cabRecess.position.z = 0.35;
    slot0.add(cabBody, cabRecess);

    // Internal DIN rails + MCB breakers + colored wiring
    for (let row = 0; row < 3; row++) {
        const y = 0.55 - row * 0.56;
        for (let col = 0; col < 5; col++) {
            const fault = row === 1 && col === 3;
            const mcb = new THREE.Mesh(
                new THREE.BoxGeometry(0.22, 0.34, 0.16),
                new THREE.MeshStandardMaterial({
                    color: fault ? '#FF4D1C' : '#252830',
                    emissive: fault ? '#FF4D1C' : '#000000',
                    emissiveIntensity: fault ? 0.65 : 0,
                    roughness: 0.4,
                    metalness: 0.3
                })
            );
            mcb.position.set(-0.48 + col * 0.24, y, 0.42);
            slot0.add(mcb);
        }
    }

    // Hinged Steel Cabinet Door (opens smoothly on See Details!)
    cabinDoorPivot = new THREE.Group();
    cabinDoorPivot.position.set(-0.84, 0, 0.44);
    const cabDoor = new THREE.Mesh(new THREE.BoxGeometry(1.68, 2.18, 0.06), darkAnodized);
    cabDoor.position.x = 0.84;
    const cabHandle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.09), titaniumMat);
    cabHandle.position.set(1.54, 0, 0.05);
    cabinDoorPivot.add(cabDoor, cabHandle);
    slot0.add(cabinDoorPivot);

    // Glowing Orange Optical Scan Bar
    cabinScanBar = new THREE.Mesh(
        new THREE.BoxGeometry(2.05, 0.032, 0.032),
        new THREE.MeshBasicMaterial({ color: '#FF4D1C' })
    );
    cabinScanBar.position.set(0, 0, 0.68);
    slot0.add(cabinScanBar);
    scene.add(slot0);
    slots.push({ group: slot0, customLoaded: false });

    // 02: NETRA-AI Matte-Black Optical Dome CCTV Camera (Mouse Tracking!)
    const slot1 = new THREE.Group();
    const mountPlate = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.28, 48), darkAnodized);
    mountPlate.rotation.x = Math.PI / 2;
    mountPlate.position.z = -0.58;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.08, 0.42, 48), matteSteel);
    collar.rotation.x = Math.PI / 2;
    collar.position.z = -0.25;

    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.94, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.55), smokedGlass);
    dome.rotation.x = Math.PI / 2;
    dome.position.z = -0.08;

    cctvLensHead = new THREE.Group();
    cctvLensHead.position.z = 0.05;
    const gimbal = new THREE.Mesh(new THREE.SphereGeometry(0.58, 32, 24), darkAnodized);
    const lensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.42, 32), titaniumMat);
    lensBarrel.rotation.x = Math.PI / 2;
    lensBarrel.position.z = 0.42;
    const opticGlass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.06, 32),
        new THREE.MeshPhysicalMaterial({ color: '#050810', roughness: 0.02, metalness: 0.2, clearcoat: 1 })
    );
    opticGlass.rotation.x = Math.PI / 2;
    opticGlass.position.z = 0.62;
    const irRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.018, 12, 48),
        new THREE.MeshBasicMaterial({ color: '#D96B27' })
    );
    irRing.position.z = 0.56;
    cctvLensHead.add(gimbal, lensBarrel, opticGlass, irRing);

    slot1.add(mountPlate, collar, cctvLensHead, dome);
    slot1.visible = false;
    scene.add(slot1);
    slots.push({ group: slot1, customLoaded: false });

    // 03: FINc Engine — Matte-Black Smartphone + Brushed Titanium Card
    const slot2 = new THREE.Group();
    const phoneBody = new THREE.Mesh(new THREE.BoxGeometry(1.16, 2.34, 0.11), darkAnodized);
    phoneBody.position.set(-0.35, 0.05, 0);
    const phoneScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(1.06, 2.2),
        new THREE.MeshBasicMaterial({ map: fincTex })
    );
    phoneScreen.position.set(-0.35, 0.05, 0.062);

    const cardGroup = new THREE.Group();
    cardGroup.position.set(0.68, -0.35, 0.32);
    cardGroup.rotation.set(-0.18, -0.38, 0.12);
    const tiCard = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.86, 0.035), titaniumMat);
    const chip = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.16, 0.042),
        new THREE.MeshStandardMaterial({ color: '#d4af37', roughness: 0.25, metalness: 0.95 })
    );
    chip.position.set(-0.38, 0.06, 0);
    const accentStrip = new THREE.Mesh(
        new THREE.BoxGeometry(1.38, 0.06, 0.038),
        new THREE.MeshBasicMaterial({ color: '#3B82F6' })
    );
    accentStrip.position.set(0, -0.3, 0);
    cardGroup.add(tiCard, chip, accentStrip);

    slot2.add(phoneBody, phoneScreen, cardGroup);
    slot2.visible = false;
    scene.add(slot2);
    slots.push({ group: slot2, customLoaded: false });

    // 04: Team Javitron Racing — Carbon-Style Formula Student Steering Wheel
    const slot3 = new THREE.Group();
    const wheelPlate = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.32, 0.14), darkAnodized);
    const gripL = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 1.25, 24), matteSteel);
    gripL.position.set(-1.18, -0.05, 0.06);
    gripL.rotation.z = 0.08;
    const gripR = gripL.clone();
    gripR.position.x = 1.18;
    gripR.rotation.z = -0.08;

    // Glass telemetry dash + RPM shift LED bar
    const dashBezel = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.62, 0.08), matteSteel);
    dashBezel.position.set(0, 0.1, 0.09);
    const dashScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.96, 0.5),
        new THREE.MeshBasicMaterial({ color: '#090b10' })
    );
    dashScreen.position.set(0, 0.1, 0.135);

    shiftLeds = [];
    for (let i = 0; i < 9; i++) {
        const col = i < 3 ? '#22C55E' : i < 6 ? '#F59E0B' : '#E63946';
        const ledMat = new THREE.MeshBasicMaterial({ color: col });
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.045, 0.04), ledMat);
        led.position.set(-0.4 + i * 0.1, 0.5, 0.11);
        slot3.add(led);
        shiftLeds.push(ledMat);
    }

    // Rotary dials
    [-0.55, 0, 0.55].forEach((x) => {
        const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.14, 24), titaniumMat);
        knob.rotation.x = Math.PI / 2;
        knob.position.set(x, -0.4, 0.11);
        slot3.add(knob);
    });

    slot3.add(wheelPlate, gripL, gripR, dashBezel, dashScreen);
    slot3.visible = false;
    scene.add(slot3);
    slots.push({ group: slot3, customLoaded: false });

    // Automatic Draco .GLB Loader (Replaces placeholder automatically when you drop files in ./assets/models/)
    try {
        const [{ GLTFLoader }, { DRACOLoader }] = await Promise.all([
            import('three/addons/loaders/GLTFLoader.js'),
            import('three/addons/loaders/DRACOLoader.js')
        ]);
        const draco = new DRACOLoader();
        draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
        const gltfLoader = new GLTFLoader();
        gltfLoader.setDRACOLoader(draco);

        PROJECTS.forEach((proj, idx) => {
            gltfLoader.load(
                proj.modelPath,
                (gltf) => {
                    const model = gltf.scene;
                    const box = new THREE.Box3().setFromObject(model);
                    const size = box.getSize(new THREE.Vector3());
                    const center = box.getCenter(new THREE.Vector3());
                    const maxDim = Math.max(size.x, size.y, size.z) || 1;
                    const scale = 2.45 / maxDim;
                    model.scale.setScalar(scale);
                    model.position.sub(center.multiplyScalar(scale));

                    if (idx === 0) {
                        cabinDoorPivot = model.getObjectByName('CabinDoorPivot') || null;
                        cabinScanBar = model.getObjectByName('CabinScanBar') || null;
                    } else if (idx === 1) {
                        cctvLensHead = model.getObjectByName('CctvLensHead') || null;
                    } else if (idx === 2) {
                        const screenObj = model.getObjectByName('PhoneScreen');
                        if (screenObj) {
                            const screenMat = new THREE.MeshBasicMaterial({ map: fincTex });
                            screenObj.traverse((child) => {
                                if (child.isMesh) child.material = screenMat;
                            });
                            slots[2].hasLiveScreen = true;
                        }
                    } else if (idx === 3) {
                        const loadedLeds = [];
                        for (let i = 0; i < 9; i++) {
                            const ledObj = model.getObjectByName(`ShiftLed_${i}`);
                            if (ledObj) {
                                ledObj.traverse((child) => {
                                    if (child.isMesh && child.material) {
                                        child.material = child.material.clone();
                                        loadedLeds.push(child.material);
                                    }
                                });
                            }
                        }
                        shiftLeds = loadedLeds;
                    }

                    slots[idx].group.clear();
                    slots[idx].group.add(model);
                    slots[idx].customLoaded = true;
                },
                undefined,
                () => { }
            );
        });
    } catch { }

    // Drag-to-Inspect 360° + Mouse Parallax
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let userYaw = 0;
    let userPitch = 0;
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 };

    stageWrap.addEventListener('pointerdown', (e) => {
        if (e.target.closest('.dial-bar')) return;
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
    });

    window.addEventListener(
        'pointermove',
        (e) => {
            const r = stageWrap.getBoundingClientRect();
            if (r.width > 0) {
                mouse.x = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
                mouse.y = clamp(-(((e.clientY - r.top) / r.height) * 2 - 1), -1, 1);
            }
            if (dragging) {
                userYaw += (e.clientX - lastX) * 0.008;
                userPitch = clamp(userPitch + (e.clientY - lastY) * 0.006, -0.65, 0.65);
                lastX = e.clientX;
                lastY = e.clientY;
            }
        },
        { passive: true }
    );

    window.addEventListener('pointerup', () => {
        dragging = false;
    });

    // Main 60fps Studio Animation Loop
    const rimTargetColor = new THREE.Color('#FF4D1C');
    let rafId = null;
    let paused = false;
    const startTime = performance.now();

    const animate = () => {
        if (paused) return;
        rafId = requestAnimationFrame(animate);

        const elapsed = (performance.now() - startTime) * 0.001;

        // 1. Update Live Pune Radial Bezier Clock
        drawRadialClock();

        // 2. Smooth Dial-Ruler Needle Track
        dialSmooth = lerp(dialSmooth, activeChapter, 0.14);
        const dialOffsetPx = -dialSmooth * TICKS_PER_STEP * TICK_W;
        dialTicks.style.transform = `translate3d(${dialOffsetPx}px, -50%, 0)`;

        // Skip 3D work when user is on About / Lab tabs
        if (currentView !== 'work') return;

        mouse.sx = lerp(mouse.sx, mouse.x, 0.08);
        mouse.sy = lerp(mouse.sy, mouse.y, 0.08);

        // 3. Theme + Project Accent Rim Lighting
        scene.background.lerp(lightTheme ? lightBg : darkBg, 0.08);
        plinthMat.color.lerp(lightTheme ? new THREE.Color('#D5D1C8') : new THREE.Color('#141413'), 0.08);

        rimTargetColor.set(PROJECTS[activeChapter].rimHex);
        rimLight.color.lerp(rimTargetColor, 0.08);
        plinthRingMat.color.lerp(rimTargetColor, 0.08);

        // 4. Active Hardware Model Transitions & Animations
        slots.forEach((s, idx) => {
            const isCurrent = idx === activeChapter;
            s.group.visible = isCurrent || s.group.scale.x > 0.03;
            const targetScale = isCurrent ? 1.0 : 0.001;
            const nextScale = lerp(s.group.scale.x, targetScale, 0.14);
            s.group.scale.setScalar(nextScale);

            if (isCurrent) {
                s.group.position.y = Math.sin(elapsed * 1.4) * 0.07;
                const autoYaw = idx === 1 ? 0 : Math.sin(elapsed * 0.45) * 0.25;
                s.group.rotation.y = lerp(s.group.rotation.y, autoYaw + userYaw + mouse.sx * 0.18, 0.1);
                s.group.rotation.x = lerp(s.group.rotation.x, userPitch - mouse.sy * 0.1, 0.1);
            }
        });

        // Hardware-specific procedural motion (works for built-in rigs and named GLB nodes)
        if (cabinDoorPivot && cabinScanBar) {
            const targetDoorAngle = specOpen ? -1.15 : -0.35 + Math.sin(elapsed * 0.7) * 0.12;
            cabinDoorPivot.rotation.y = lerp(cabinDoorPivot.rotation.y, targetDoorAngle, 0.08);
            cabinScanBar.position.y = Math.sin(elapsed * 1.8) * 0.95;
        }

        if (cctvLensHead) {
            cctvLensHead.rotation.y = lerp(cctvLensHead.rotation.y, mouse.sx * 0.58, 0.12);
            cctvLensHead.rotation.x = lerp(cctvLensHead.rotation.x, -mouse.sy * 0.45, 0.12);
        }

        if ((!slots[2].customLoaded || slots[2].hasLiveScreen) && activeChapter === 2) {
            updateFincScreen(elapsed);
        }

        if (shiftLeds.length > 0 && activeChapter === 3) {
            const litCount = Math.floor(((Math.sin(elapsed * 2.6) + 1) * 0.5) * 9.5);
            shiftLeds.forEach((m, i) => {
                m.opacity = i < litCount ? 1.0 : 0.18;
                m.transparent = true;
            });
        }

        // 5. Smooth Camera Zoom-In on "■ SEE DETAILS" + Mouse Parallax
        const targetZ = specOpen ? 4.55 : 6.15;
        const targetY = specOpen ? 0.12 : 0.32;
        camera.position.z = lerp(camera.position.z, targetZ, 0.08);
        camera.position.x = lerp(camera.position.x, mouse.sx * 0.32, 0.08);
        camera.position.y = lerp(camera.position.y, targetY + mouse.sy * 0.18, 0.08);
        camera.lookAt(0, -0.15, 0);

        renderer.render(scene, camera);
    };

    animate();

    const onResize = () => {
        const r = stageWrap.getBoundingClientRect();
        if (r.width < 10 || r.height < 10) return;
        camera.aspect = r.width / r.height;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(r.width, r.height, false);
    };
    window.addEventListener('resize', onResize);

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

startStudio3D();
