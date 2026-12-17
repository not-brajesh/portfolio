import * as THREE from 'three';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
};

const isMobile = () => window.matchMedia('(max-width: 900px)').matches;
const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// ---- Rift Worlds Metadata (Act 3 Non-Euclidean Portals) ----
const RIFTS = [
    {
        tag: 'RIFT 01 // INDUSTRIAL VISION',
        name: 'CABINSPECT',
        short: 'Solo-built industrial electrical cabinet inspection AI. Click portal to fly inside.',
        summary:
            'Engineered solo end-to-end to inspect electrical control cabinets under real shop-floor glare. Detects missing breakers, wiring anomalies, and layout mismatches using multi-stage vision models.',
        specs: ['SOLO BUILD', 'OPENCV', 'YOLO', 'GROUNDING DINO', 'CELESTIA 2026'],
        repo: 'https://github.com/not-brajesh',
        color: '#e64749'
    },
    {
        tag: 'RIFT 02 // REAL-TIME SURVEILLANCE',
        name: 'NETRA-AI',
        short: 'Modular threat-analysis surveillance pipeline with local VLM inference. Click to enter.',
        summary:
            'Led Team AXE to a national hackathon podium with an offline-first surveillance engine pairing OpenCV frame pipelines with local vision-language reasoning via Ollama.',
        specs: ['3x WINNER', 'LLAVA / OLLAMA', 'PYTORCH', 'LOCAL-FIRST', 'LOW LATENCY'],
        repo: 'https://github.com/not-brajesh',
        color: '#38bdf8'
    },
    {
        tag: 'RIFT 03 // HARDWARE + OPTICS',
        name: 'TATTVA',
        short: 'Hardware-assisted weighing & 25 mm ArUco dimensional measurement rig. Click to enter.',
        summary:
            'Bridges a physical kitchen scale, 25 mm ArUco fiducial calibration markers, Flask backend, and local Ollama OCR/vision models to capture real-world object weight and dimensions simultaneously.',
        specs: ['25MM ARUCO', 'FLASK', 'OLLAMA VISION', 'HARDWARE RIG', 'OCR'],
        repo: 'https://github.com/not-brajesh',
        color: '#f59e0b'
    }
];

const ACT_HUD_LABELS = [
    'ACT 01 · SINGULARITY & GRAVITY WELL',
    'ACT 02 · LIDAR MIND PALACE',
    'ACT 03 · DIMENSIONAL RIFTS',
    'ACT 04 · EXPLODED ENGINE',
    'ACT 05 · MIRROR HORIZON',
    'ACT 06 · INFINITE RECURSION'
];

const ACT_HINTS = [
    'SCROLL TO DIVE INTO EVENT HORIZON · HOLD SPACE FOR X-RAY',
    '360° LIDAR RECONSTRUCTION · HOLD SPACE FOR WIREFRAME STRIP',
    'MOVE CURSOR FOR PORTAL PARALLAX · CLICK RIFT TO FLY INSIDE',
    'DRAG TO ORBIT ENGINE 360° · CLICK LAYER TO ISOLATE',
    'TYPE IN MONOLITH TO RIPPLE WATER · CLICK SEND BEAM',
    'SEAMLESS LOOP COMPLETE · CLICK UNLOCK FREE-CAM TO FLY'
];

// ---- 1. Smart GPU Tiering ----
const detectTier = () => {
    const cores = navigator.hardwareConcurrency || 4;
    if (isMobile() || cores <= 4) {
        return { name: 'TIER ECO', particles: 12000, bloom: false, portalScale: 0.45, dpr: 1.25 };
    }
    return { name: 'TIER ULTRA', particles: 48000, bloom: true, portalScale: 0.65, dpr: Math.min(window.devicePixelRatio, 1.5) };
};
const GPU = detectTier();

// ---- 2. Procedural Spatial Audio Engine (Web Audio API) ----
const AudioEngine = (() => {
    let ctx = null;
    let enabled = false;
    let master = null;
    let subGain = null;
    let windFilter = null;
    let windGain = null;
    let xrayOsc = null;
    let xrayGain = null;

    const setup = () => {
        if (ctx) return;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.0001;
        master.connect(ctx.destination);

        // Sub-bass spatial drone (swells near monoliths)
        const subOsc = ctx.createOscillator();
        subOsc.type = 'sine';
        subOsc.frequency.value = 46;
        const subOsc2 = ctx.createOscillator();
        subOsc2.type = 'triangle';
        subOsc2.frequency.value = 92;
        const subLP = ctx.createBiquadFilter();
        subLP.type = 'lowpass';
        subLP.frequency.value = 140;
        subGain = ctx.createGain();
        subGain.gain.value = 0.14;
        subOsc.connect(subLP);
        subOsc2.connect(subLP);
        subLP.connect(subGain);
        subGain.connect(master);
        subOsc.start();
        subOsc2.start();

        // Doppler scroll wind noise
        const bufLen = ctx.sampleRate * 2;
        const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;
        const wind = ctx.createBufferSource();
        wind.buffer = buf;
        wind.loop = true;
        windFilter = ctx.createBiquadFilter();
        windFilter.type = 'bandpass';
        windFilter.frequency.value = 260;
        windFilter.Q.value = 2.2;
        windGain = ctx.createGain();
        windGain.gain.value = 0.001;
        wind.connect(windFilter);
        windFilter.connect(windGain);
        windGain.connect(master);
        wind.start();

        // X-Ray laser hum
        xrayOsc = ctx.createOscillator();
        xrayOsc.type = 'sawtooth';
        xrayOsc.frequency.value = 138;
        const xrayBP = ctx.createBiquadFilter();
        xrayBP.type = 'bandpass';
        xrayBP.frequency.value = 480;
        xrayGain = ctx.createGain();
        xrayGain.gain.value = 0.0001;
        xrayOsc.connect(xrayBP);
        xrayBP.connect(xrayGain);
        xrayGain.connect(master);
        xrayOsc.start();
    };

    const setEnabled = (on) => {
        setup();
        enabled = on;
        if (!ctx || !master) return;
        if (ctx.state === 'suspended') ctx.resume();
        master.gain.setTargetAtTime(on ? 0.45 : 0.0001, ctx.currentTime, 0.2);
    };

    const bassDrop = () => {
        if (!enabled || !ctx) return;
        const t = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, t);
        osc.frequency.exponentialRampToValueAtTime(34, t + 0.85);
        g.gain.setValueAtTime(0.35, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.0);
        osc.connect(g);
        g.connect(master);
        osc.start(t);
        osc.stop(t + 1.05);
    };

    const metallicPing = (freq = 780, vol = 0.06) => {
        if (!enabled || !ctx) return;
        const t = ctx.currentTime;
        [1, 1.498].forEach((mult, idx) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = idx === 0 ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(freq * mult, t);
            g.gain.setValueAtTime(vol / (idx + 1), t);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
            osc.connect(g);
            g.connect(master);
            osc.start(t);
            osc.stop(t + 0.36);
        });
    };

    const rippleDrop = () => {
        if (!enabled || !ctx) return;
        const t = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const f = 520 + Math.random() * 280;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 1.32, t + 0.08);
        g.gain.setValueAtTime(0.055, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        osc.connect(g);
        g.connect(master);
        osc.start(t);
        osc.stop(t + 0.24);
    };

    const beamFire = () => {
        if (!enabled || !ctx) return;
        const t = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, t);
        osc.frequency.exponentialRampToValueAtTime(1180, t + 0.65);
        g.gain.setValueAtTime(0.18, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
        osc.connect(g);
        g.connect(master);
        osc.start(t);
        osc.stop(t + 0.95);
    };

    const updateSpatial = (speedAbs, monolithProximity, xrayAmt) => {
        if (!enabled || !ctx) return;
        const t = ctx.currentTime;
        subGain.gain.setTargetAtTime(0.12 + monolithProximity * 0.22, t, 0.1);
        windFilter.frequency.setTargetAtTime(220 + speedAbs * 2400, t, 0.08);
        windGain.gain.setTargetAtTime(clamp(speedAbs * 0.48, 0.001, 0.22), t, 0.08);
        xrayGain.gain.setTargetAtTime(xrayAmt * 0.06, t, 0.06);
    };

    return { setEnabled, isOn: () => enabled, bassDrop, metallicPing, rippleDrop, beamFire, updateSpatial };
})();

// ---- 3. Act 0 Boot Sequence ----
const bootScreen = document.getElementById('bootScreen');
const bootPercent = document.getElementById('bootPercent');
const bootBar = document.getElementById('bootBar');
const bootStatusL = document.getElementById('bootStatusL');
const bootStatusR = document.getElementById('bootStatusR');
const bootTier = document.getElementById('bootTier');
const enterSoundBtn = document.getElementById('enterSoundBtn');
const enterMuteBtn = document.getElementById('enterMuteBtn');
const shutterFlash = document.getElementById('shutterFlash');
const soundToggle = document.getElementById('soundToggle');
const hudTier = document.getElementById('hudTier');

document.body.classList.add('locked');
bootTier.textContent = `${GPU.name} // ${Math.round(GPU.particles / 1000)}K GPU PARTICLES`;
hudTier.textContent = `${GPU.name} · ${Math.round(GPU.particles / 1000)}K PTS`;

let booted = false;
const bootStart = performance.now();
const bootStep = () => {
    const k = clamp((performance.now() - bootStart) / 1350, 0, 1);
    const p = Math.floor(smoothstep(0, 1, k) * 100);
    bootPercent.textContent = String(p).padStart(2, '0');
    bootBar.style.width = `${p}%`;
    if (p > 40) bootStatusL.textContent = 'SYNCING SHADERS // COMPILING GLSL';
    if (p > 80) bootStatusR.textContent = 'GPU PIPELINE READY';
    if (k < 1) {
        requestAnimationFrame(bootStep);
    } else {
        enterSoundBtn.disabled = false;
        enterMuteBtn.disabled = false;
        enterSoundBtn.classList.add('ready');
        enterMuteBtn.classList.add('ready');
    }
};
bootStep();

const launchArchive = (withSound) => {
    if (booted) return;
    booted = true;
    AudioEngine.setEnabled(withSound);
    soundToggle.textContent = withSound ? 'AUDIO ON' : 'AUDIO OFF';
    soundToggle.classList.toggle('active', withSound);
    soundToggle.setAttribute('aria-pressed', String(withSound));
    if (withSound) AudioEngine.bassDrop();

    shutterFlash.classList.add('fire');
    bootScreen.classList.add('is-gone');
    document.body.classList.remove('locked');
    window.scrollTo(0, 0);
};

enterSoundBtn.addEventListener('click', () => launchArchive(true));
enterMuteBtn.addEventListener('click', () => launchArchive(false));
soundToggle.addEventListener('click', () => {
    const next = !AudioEngine.isOn();
    AudioEngine.setEnabled(next);
    soundToggle.textContent = next ? 'AUDIO ON' : 'AUDIO OFF';
    soundToggle.classList.toggle('active', next);
    soundToggle.setAttribute('aria-pressed', String(next));
    if (next) AudioEngine.metallicPing(840);
});

// ---- 4. Diegetic 3D Engraved Monolith Texture Factory ----
const makeMonolithTexture = (code, heading, lines, metric) => {
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 1280;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#070709';
    ctx.fillRect(0, 0, 768, 1280);

    // Subtle brushed obsidian lines
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    for (let y = 0; y < 1280; y += 6) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(768, y);
        ctx.stroke();
    }

    // Engraved outer border
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, 696, 1208);

    // Accent header strip
    ctx.fillStyle = '#e64749';
    ctx.fillRect(72, 110, 64, 5);
    ctx.font = '500 26px "JetBrains Mono", monospace';
    ctx.fillText(code, 72, 165);

    ctx.fillStyle = '#f5f5f7';
    ctx.font = '700 88px "Space Grotesk", sans-serif';
    ctx.fillText(heading, 70, 290);

    // Big engraved stat
    ctx.fillStyle = '#e64749';
    ctx.font = '700 132px "Space Grotesk", sans-serif';
    ctx.fillText(metric, 70, 520);

    // Divider
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(72, 575, 624, 2);

    // Body lines
    ctx.fillStyle = 'rgba(245,245,247,0.78)';
    ctx.font = '400 32px Inter, sans-serif';
    lines.forEach((line, idx) => {
        ctx.fillText(line, 72, 650 + idx * 54);
    });

    // Footer micro-telemetry
    ctx.fillStyle = 'rgba(245,245,247,0.38)';
    ctx.font = '400 22px "JetBrains Mono", monospace';
    ctx.fillText('BRAJESH KUMAR // PUNE, IN', 72, 1185);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
};

// ---- 5. Global Interactive State ----
let scrollTarget = 0;
let scrollSmooth = 0;
let scrollVel = 0;
let currentStage = 0;

// Hold-to-X-Ray state
let xrayHeld = false;
let xrayToggleOn = false;
let xrayAmt = 0;

// Act 3 Portal state
let activePortalIdx = 0; // Nearest portal in hall
let insideRift = -1; // -1 = main world, 0..2 = inside portal room
let riftBlend = 0;

// Act 4 Exploded Engine state
let engineYaw = 0;
let enginePitch = 0.22;
let draggingEngine = false;
let isolatedLayer = -1;

// Act 5 Water Ripples + Light Beam
const MAX_RIPPLES = 10;
const ripples = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0.5, 0.5, -100, 0));
let rippleCursor = 0;
let beamTriggerTime = -10;

// Act 6 Free-Cam state
let freeCamActive = false;
const keys = {};
const freeEuler = new THREE.Euler(0, 0, 0, 'YXZ');
let draggingFree = false;

const pointer = { x: 0, y: 0, sx: 0, sy: 0, rawX: window.innerWidth * 0.5, rawY: window.innerHeight * 0.5, lastX: 0, lastY: 0 };

const updateScrollTarget = () => {
    if (freeCamActive || insideRift !== -1) return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollTarget = clamp(window.scrollY / max, 0, 1);
};
window.addEventListener('scroll', updateScrollTarget, { passive: true });

// ---- 6. Three.js Engine + Post-Processing + Portals ----
const canvas = document.getElementById('webgl');

const startEngine = async () => {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020204');
    scene.fog = new THREE.FogExp2('#020204', 0.022);

    const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 280);
    camera.position.set(0, 0.2, 8.6);

    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !isMobile(),
        powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(GPU.dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    // Post-processing: Bloom + Velocity Chromatic Aberration + X-Ray Shockwave Laser
    let composer = null;
    let bloomPass = null;
    let filmPass = null;

    const filmUniforms = {
        tDiffuse: { value: null },
        uTime: { value: 0 },
        uChroma: { value: 0 },
        uXray: { value: 0 },
        uXrayWave: { value: 0 }
    };

    try {
        const [{ RoomEnvironment }, { EffectComposer }, { RenderPass }, { UnrealBloomPass }, { ShaderPass }] =
            await Promise.all([
                import('three/addons/environments/RoomEnvironment.js'),
                import('three/addons/postprocessing/EffectComposer.js'),
                import('three/addons/postprocessing/RenderPass.js'),
                import('three/addons/postprocessing/UnrealBloomPass.js'),
                import('three/addons/postprocessing/ShaderPass.js')
            ]);

        const pmrem = new THREE.PMREMGenerator(renderer);
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environmentIntensity = 0.55;

        composer = new EffectComposer(renderer);
        composer.addPass(new RenderPass(scene, camera));
        if (GPU.bloom) {
            bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.52, 0.55, 0.62);
            composer.addPass(bloomPass);
        }

        filmPass = new ShaderPass({
            uniforms: filmUniforms,
            vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
            fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        uniform float uTime;
        uniform float uChroma;
        uniform float uXray;
        uniform float uXrayWave;
        varying vec2 vUv;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }

        void main() {
          vec2 dir = vUv - 0.5;
          float dist = length(dir);
          float ca = uChroma * dist * 0.032;

          vec3 col;
          col.r = texture2D(tDiffuse, clamp(vUv + dir * ca, 0.001, 0.999)).r;
          col.g = texture2D(tDiffuse, vUv).g;
          col.b = texture2D(tDiffuse, clamp(vUv - dir * ca, 0.001, 0.999)).b;

          // Hold-to-X-Ray Crimson Shockwave Sweep + Scanlines
          float wavePos = uXrayWave * 1.4 - 0.2;
          float band = exp(-pow((vUv.x - wavePos) * 18.0, 2.0)) * smoothstep(0.0, 0.08, uXrayWave) * (1.0 - smoothstep(0.92, 1.0, uXrayWave));
          col += vec3(0.902, 0.278, 0.286) * band * 1.4;

          if (uXray > 0.01) {
            float scan = 0.92 + 0.08 * sin(vUv.y * 420.0 + uTime * 12.0);
            float luma = dot(col, vec3(0.299, 0.587, 0.114));
            vec3 xrayTint = mix(vec3(0.04, 0.01, 0.02), vec3(0.95, 0.32, 0.34), clamp(luma * 1.5, 0.0, 1.0));
            col = mix(col, xrayTint * scan, uXray * 0.52);
          }

          // Subtle cinematic grain + vignette
          float g = (hash(vUv * 800.0 + fract(uTime)) - 0.5) * 0.032;
          col += g;
          col *= mix(1.02, 0.62, smoothstep(0.42, 1.05, dist));

          gl_FragColor = vec4(col, 1.0);
        }
      `
        });
        composer.addPass(filmPass);
    } catch (e) {
        console.warn('Direct WebGL active:', e);
    }

    // Collections for Hold-to-X-Ray Stripping
    const xrayWireTargets = [];
    const colliderGroup = new THREE.Group();
    colliderGroup.visible = false;
    scene.add(colliderGroup);

    const registerCollider = (mesh, color = '#e64749') => {
        mesh.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(mesh);
        const helper = new THREE.Box3Helper(box, new THREE.Color(color));
        colliderGroup.add(helper);
    };

    // Global Lighting
    scene.add(new THREE.AmbientLight('#8da2c8', 0.28));
    const keyDir = new THREE.DirectionalLight('#ffffff', 1.2);
    keyDir.position.set(6, 12, 8);
    scene.add(keyDir);

    // =========================================================================
    // ACT 1: THE SINGULARITY & GRAVITY WELL (z = 0)
    // =========================================================================
    const act1Group = new THREE.Group();
    scene.add(act1Group);

    // Liquid-Mercury Black Hole Core
    const coreUniforms = {
        uTime: { value: 0 },
        uXray: { value: 0 }
    };
    const coreMat = new THREE.ShaderMaterial({
        uniforms: coreUniforms,
        vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying float vDisp;
      void main() {
        float w = sin(position.x * 3.8 + uTime * 1.4) * cos(position.y * 3.4 - uTime * 1.1) * sin(position.z * 3.6 + uTime);
        vec3 p = position + normal * (w * 0.075);
        vDisp = w;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        vNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
        fragmentShader: /* glsl */ `
      uniform float uXray;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying float vDisp;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndv = max(dot(N, V), 0.0);
        float fresnel = pow(1.0 - ndv, 3.2);
        vec3 rim = mix(vec3(0.902, 0.278, 0.286), vec3(0.98, 0.68, 0.22), smoothstep(-0.6, 0.7, vDisp));
        vec3 col = vec3(0.006, 0.006, 0.009) + rim * fresnel * 2.4;
        col += smoothstep(0.88, 0.99, fresnel) * vec3(1.0, 0.85, 0.75) * 1.1;
        gl_FragColor = vec4(col, 1.0);
      }
    `
    });
    const blackHole = new THREE.Mesh(new THREE.IcosahedronGeometry(1.18, 4), coreMat);
    act1Group.add(blackHole);
    xrayWireTargets.push(coreMat);

    // GPU-Computed Curl-Noise Accretion Vortex Particles + Cursor Gravity Magnet
    const pCount = GPU.particles;
    const pPos = new Float32Array(pCount * 3);
    const pSeed = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
        const r = 1.45 + Math.pow(Math.random(), 1.6) * 5.8;
        const angle = Math.random() * Math.PI * 2;
        const y = (Math.random() - 0.5) * (0.4 + r * 0.34);
        pPos[i * 3] = r;
        pPos[i * 3 + 1] = angle;
        pPos[i * 3 + 2] = y;
        pSeed[i * 3] = Math.random();
        pSeed[i * 3 + 1] = 0.3 + Math.random() * 0.9;
        pSeed[i * 3 + 2] = Math.random() * Math.PI * 2;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 3));

    const pUniforms = {
        uTime: { value: 0 },
        uCursor: { value: new THREE.Vector3(0, 0, 0) },
        uStretch: { value: 0 },
        uOpen: { value: 0 },
        uXray: { value: 0 },
        uPixelRatio: { value: GPU.dpr }
    };

    const pMat = new THREE.ShaderMaterial({
        uniforms: pUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: /* glsl */ `
      attribute vec3 aSeed;
      uniform float uTime;
      uniform vec3 uCursor;
      uniform float uStretch;
      uniform float uOpen;
      uniform float uPixelRatio;
      varying float vMix;
      varying float vAlpha;

      void main() {
        float r = position.x + uOpen * 4.8;
        float speed = (0.35 / max(r * 0.45, 0.35)) * aSeed.y;
        float angle = position.y + uTime * speed;

        vec3 pos = vec3(cos(angle) * r, position.z, sin(angle) * r);

        // Curl-like organic fluid displacement
        float t = uTime * 0.7 + aSeed.z;
        pos.x += sin(pos.y * 1.8 + t) * 0.24;
        pos.y += cos(pos.x * 1.4 - t) * 0.24;
        pos.z += sin(pos.x * 1.2 + t * 0.8) * 0.24;

        // Cursor Gravity Magnet attraction + swirl snap
        vec3 toCur = uCursor - pos;
        float d = length(toCur);
        float pull = exp(-d * 0.48) * 1.55;
        vec3 tangent = normalize(cross(toCur, vec3(0.0, 0.0, 1.0)) + vec3(0.001));
        pos += (normalize(toCur + 0.001) * pull * 0.65 + tangent * pull * 0.55) * (1.0 - uOpen);

        // Velocity time-dilation stretch along Z
        pos.z -= uStretch * (1.2 + aSeed.x * 3.8);

        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((10.5 * aSeed.y + uStretch * 8.0) * uPixelRatio / max(-mv.z, 1.0), 1.0, 6.5);
        vMix = clamp((r - 1.4) / 4.2, 0.0, 1.0);
        vAlpha = smoothstep(8.5, 1.8, r) * (0.45 + 0.55 * aSeed.x);
      }
    `,
        fragmentShader: /* glsl */ `
      uniform float uXray;
      varying float vMix;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float soft = pow(1.0 - d * 2.0, 1.7);
        vec3 innerCol = vec3(1.0, 0.72, 0.34);
        vec3 midCol = vec3(0.902, 0.278, 0.286);
        vec3 outerCol = vec3(0.45, 0.58, 0.85);
        vec3 col = mix(innerCol, midCol, smoothstep(0.0, 0.45, vMix));
        col = mix(col, outerCol, smoothstep(0.45, 1.0, vMix));
        col = mix(col, vec3(0.95, 0.28, 0.3), uXray);
        gl_FragColor = vec4(col, soft * vAlpha * 0.85);
      }
    `
    });
    const vortexParticles = new THREE.Points(pGeo, pMat);
    act1Group.add(vortexParticles);

    const coreLight = new THREE.PointLight('#e64749', 6, 18);
    act1Group.add(coreLight);

    // =========================================================================
    // ACT 2: THE LIDAR MIND PALACE (z = -24)
    // =========================================================================
    const act2Group = new THREE.Group();
    act2Group.position.set(0, 0, -24);
    scene.add(act2Group);

    const lidarUniforms = {
        uOrigin: { value: new THREE.Vector3(0, 0, -14) },
        uRadius: { value: 0 },
        uXray: { value: 0 }
    };

    // Custom LiDAR Reconstruction Shader Material for Brutalist Hall
    const makeLidarHallMat = (baseHex) =>
        new THREE.ShaderMaterial({
            uniforms: {
                uOrigin: lidarUniforms.uOrigin,
                uRadius: lidarUniforms.uRadius,
                uXray: lidarUniforms.uXray,
                uBase: { value: new THREE.Color(baseHex) }
            },
            vertexShader: /* glsl */ `
        varying vec3 vWorldPos;
        varying vec3 vNormal;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
            fragmentShader: /* glsl */ `
        uniform vec3 uOrigin;
        uniform float uRadius;
        uniform float uXray;
        uniform vec3 uBase;
        varying vec3 vWorldPos;
        varying vec3 vNormal;

        void main() {
          float dist = length(vWorldPos - uOrigin);
          float revealed = 1.0 - smoothstep(uRadius - 1.2, uRadius + 0.4, dist);
          float ring = exp(-pow(dist - uRadius, 2.0) * 1.4) * step(0.1, uRadius);

          // Procedural crisp architectural grid + LiDAR scan dots
          vec3 g = abs(fract(vWorldPos * 0.65 - 0.5) - 0.5);
          float gridLine = 1.0 - smoothstep(0.015, 0.04, min(min(g.x, g.y), g.z));

          vec3 N = normalize(vNormal);
          float light = max(dot(N, normalize(vec3(0.3, 0.8, 0.5))), 0.0) * 0.7 + 0.16;

          vec3 solid = uBase * light + vec3(0.08, 0.1, 0.14) * gridLine * 0.5;
          vec3 laserCol = vec3(0.902, 0.278, 0.286);

          vec3 col = solid * revealed;
          col += laserCol * (ring * 1.65 + gridLine * ring * 1.2);
          col = mix(col, laserCol * (gridLine * 1.25 + 0.12), uXray);

          gl_FragColor = vec4(col, 1.0);
        }
      `
        });

    const hallFloorMat = makeLidarHallMat('#0a0b0f');
    const hallFloor = new THREE.Mesh(new THREE.PlaneGeometry(34, 40), hallFloorMat);
    hallFloor.rotation.x = -Math.PI / 2;
    hallFloor.position.y = -2.8;
    act2Group.add(hallFloor);
    xrayWireTargets.push(hallFloorMat);

    // Brutalist Ribs / Colonnade
    const ribMat = makeLidarHallMat('#101218');
    xrayWireTargets.push(ribMat);
    for (let i = 0; i < 6; i++) {
        const zPos = 10 - i * 4.4;
        const colL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 9.5, 0.9), ribMat);
        colL.position.set(-7.6, 1.9, zPos);
        const colR = colL.clone();
        colR.position.x = 7.6;
        const beam = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.7, 0.9), ribMat);
        beam.position.set(0, 6.4, zPos);
        act2Group.add(colL, colR, beam);
    }

    // 3 Giant Diegetic Engraved Monolith Pillars (Precision, Systems, Execution)
    const monolithSpecs = [
        {
            pos: [-3.4, 0.4, 3.8],
            rotY: 0.28,
            tex: makeMonolithTexture('PILLAR 01 // PRECISION', 'PRECISION', ['JEE Mains April 2025', 'Jumped from 81st percentile', 'in Jan to 99.10 percentile.', '8.5 CGPA · B.Tech AI & DS.'], '99.10')
        },
        {
            pos: [3.5, 0.4, -0.8],
            rotY: -0.32,
            tex: makeMonolithTexture('PILLAR 02 // SYSTEMS', 'SYSTEMS', ['Offline-first engineering.', 'Former AI-ML Intern at', 'Armedu. Computer vision,', 'local Ollama & clean UX.'], '8.5')
        },
        {
            pos: [-2.8, 0.4, -5.6],
            rotY: 0.24,
            tex: makeMonolithTexture('PILLAR 03 // EXECUTION', 'EXECUTION', ['3x Hackathon Winner.', 'Team Javitron Racing &', 'SAEINDIA SUPRA 2026.', 'GDG · NVIDIA 6G Member.'], '3x')
        }
    ];

    const monolithPositionsWorld = [];
    monolithSpecs.forEach((m) => {
        const group = new THREE.Group();
        group.position.set(...m.pos);
        group.rotation.y = m.rotY;

        const slabMat = new THREE.MeshStandardMaterial({ color: '#090a0e', roughness: 0.25, metalness: 0.8 });
        xrayWireTargets.push(slabMat);
        const slab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4.6, 0.42), slabMat);
        const faceMat = new THREE.MeshBasicMaterial({ map: m.tex });
        const face = new THREE.Mesh(new THREE.PlaneGeometry(2.44, 4.35), faceMat);
        face.position.z = 0.22;

        const rim = new THREE.LineSegments(
            new THREE.EdgesGeometry(new THREE.BoxGeometry(2.64, 4.64, 0.45)),
            new THREE.LineBasicMaterial({ color: '#e64749', transparent: true, opacity: 0.45 })
        );
        group.add(slab, face, rim);
        act2Group.add(group);
        registerCollider(slab, '#e64749');
        monolithPositionsWorld.push(new THREE.Vector3(m.pos[0], m.pos[1], -24 + m.pos[2]));
    });

    // =========================================================================
    // ACT 3: NON-EUCLIDEAN DIMENSIONAL RIFTS (Real RenderTarget Portals!)
    // =========================================================================
    const portalWorldPositions = [
        new THREE.Vector3(-2.6, 0.3, -46),
        new THREE.Vector3(2.6, 0.3, -57),
        new THREE.Vector3(-2.4, 0.3, -68)
    ];

    const rtW = Math.max(256, Math.floor(window.innerWidth * GPU.dpr * GPU.portalScale));
    const rtH = Math.max(256, Math.floor(window.innerHeight * GPU.dpr * GPU.portalScale));

    const portalRTs = [];
    const portalScenes = [];
    const portalAnimators = [];
    const portalHitMeshes = [];

    // Build 3 independent mini 3D worlds anchored at each portal's exact world position
    const buildRiftWorld = (idx, anchor) => {
        const pScene = new THREE.Scene();
        const bgCols = ['#140507', '#04101a', '#160d04'];
        pScene.background = new THREE.Color(bgCols[idx]);
        pScene.fog = new THREE.FogExp2(bgCols[idx], 0.045);
        pScene.add(new THREE.AmbientLight('#ffffff', 0.5));

        const root = new THREE.Group();
        root.position.copy(anchor);
        pScene.add(root);

        const pLight = new THREE.PointLight(RIFTS[idx].color, 10, 26);
        pLight.position.set(0, 3, -3);
        root.add(pLight);

        // Infinite floor grid inside portal
        const grid = new THREE.GridHelper(32, 24, RIFTS[idx].color, '#222633');
        grid.position.set(0, -2.1, -6);
        root.add(grid);

        if (idx === 0) {
            // RIFT 0: CabinSpect Industrial Hardware Rack + Crimson Scanner
            const rack = new THREE.Group();
            rack.position.set(0, 0, -5.5);
            const chassis = new THREE.Mesh(
                new THREE.BoxGeometry(2.8, 3.6, 1.2),
                new THREE.MeshStandardMaterial({ color: '#14151c', roughness: 0.3, metalness: 0.85 })
            );
            rack.add(chassis);
            for (let r = 0; r < 4; r++) {
                for (let c = 0; c < 3; c++) {
                    const fault = r === 1 && c === 2;
                    const mod = new THREE.Mesh(
                        new THREE.BoxGeometry(0.65, 0.55, 0.25),
                        new THREE.MeshStandardMaterial({
                            color: fault ? '#e64749' : '#1e2430',
                            emissive: fault ? '#e64749' : '#38bdf8',
                            emissiveIntensity: fault ? 1.5 : 0.25
                        })
                    );
                    mod.position.set(-0.8 + c * 0.8, 1.1 - r * 0.75, 0.65);
                    rack.add(mod);
                }
            }
            const laserBar = new THREE.Mesh(
                new THREE.BoxGeometry(3.4, 0.05, 0.05),
                new THREE.MeshBasicMaterial({ color: '#e64749' })
            );
            laserBar.position.set(0, 0, 0.95);
            rack.add(laserBar);
            root.add(rack);
            portalAnimators.push((t) => {
                rack.rotation.y = Math.sin(t * 0.5) * 0.35;
                laserBar.position.y = Math.sin(t * 1.8) * 1.55;
            });
        } else if (idx === 1) {
            // RIFT 1: NETRA-AI Live Surveillance Radar Core + Detection Boxes
            const radar = new THREE.Group();
            radar.position.set(0, 0.2, -5.8);
            const eye = new THREE.Mesh(
                new THREE.IcosahedronGeometry(1.05, 1),
                new THREE.MeshStandardMaterial({ color: '#0c273b', emissive: '#38bdf8', emissiveIntensity: 0.7, wireframe: true })
            );
            const ringA = new THREE.Mesh(
                new THREE.TorusGeometry(1.75, 0.04, 12, 64),
                new THREE.MeshBasicMaterial({ color: '#38bdf8' })
            );
            const ringB = new THREE.Mesh(
                new THREE.TorusGeometry(2.15, 0.025, 12, 64),
                new THREE.MeshBasicMaterial({ color: '#e64749' })
            );
            ringB.rotation.x = Math.PI / 2.2;
            radar.add(eye, ringA, ringB);

            // Orbiting bounding boxes
            const bboxes = [];
            for (let b = 0; b < 5; b++) {
                const bb = new THREE.LineSegments(
                    new THREE.EdgesGeometry(new THREE.BoxGeometry(0.65, 0.65, 0.65)),
                    new THREE.LineBasicMaterial({ color: b === 0 ? '#e64749' : '#38bdf8' })
                );
                radar.add(bb);
                bboxes.push(bb);
            }
            root.add(radar);
            portalAnimators.push((t) => {
                eye.rotation.y = t * 0.6;
                ringA.rotation.z = t * 0.5;
                ringB.rotation.y = -t * 0.7;
                bboxes.forEach((bb, b) => {
                    const a = t * 0.6 + (b / 5) * Math.PI * 2;
                    bb.position.set(Math.cos(a) * 2.5, Math.sin(t + b) * 0.9, Math.sin(a) * 1.5);
                    bb.rotation.x = t * 0.4;
                });
            });
        } else {
            // RIFT 2: Tattva Hardware Scale + Glowing ArUco Fiducial Sculpture
            const rig = new THREE.Group();
            rig.position.set(0, 0, -5.6);
            const scaleBase = new THREE.Mesh(
                new THREE.CylinderGeometry(1.9, 2.1, 0.25, 32),
                new THREE.MeshStandardMaterial({ color: '#181410', roughness: 0.25, metalness: 0.85 })
            );
            scaleBase.position.y = -1.45;
            const cube = new THREE.Mesh(
                new THREE.BoxGeometry(1.35, 1.35, 1.35),
                new THREE.MeshStandardMaterial({ color: '#1a1510', emissive: '#f59e0b', emissiveIntensity: 0.35, roughness: 0.2, metalness: 0.6 })
            );
            const caliper = new THREE.LineSegments(
                new THREE.EdgesGeometry(new THREE.BoxGeometry(2.05, 2.05, 2.05)),
                new THREE.LineBasicMaterial({ color: '#f59e0b' })
            );
            rig.add(scaleBase, cube, caliper);
            root.add(rig);
            portalAnimators.push((t) => {
                cube.rotation.y = t * 0.75;
                cube.rotation.x = t * 0.42;
                cube.position.y = Math.sin(t * 1.6) * 0.22;
                caliper.rotation.y = -t * 0.25;
            });
        }
        return pScene;
    };

    const portalFrameUniformsList = [];
    portalWorldPositions.forEach((pos, idx) => {
        const rt = new THREE.WebGLRenderTarget(rtW, rtH, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
        portalRTs.push(rt);
        portalScenes.push(buildRiftWorld(idx, pos));

        const frameGroup = new THREE.Group();
        frameGroup.position.copy(pos);
        frameGroup.rotation.y = idx === 1 ? -0.18 : 0.18;

        // Obsidian outer arch frame
        const frameMat = new THREE.MeshStandardMaterial({ color: '#09090d', roughness: 0.18, metalness: 0.9 });
        xrayWireTargets.push(frameMat);
        const frameRim = new THREE.Mesh(new THREE.BoxGeometry(3.55, 5.15, 0.26), frameMat);
        const glowEdge = new THREE.LineSegments(
            new THREE.EdgesGeometry(new THREE.BoxGeometry(3.6, 5.2, 0.3)),
            new THREE.LineBasicMaterial({ color: RIFTS[idx].color })
        );

        // Non-Euclidean Screen-Space UV Stencil Portal Surface
        const pUni = {
            tPortal: { value: rt.texture },
            uDrawRes: { value: new THREE.Vector2(window.innerWidth * GPU.dpr, window.innerHeight * GPU.dpr) },
            uAccent: { value: new THREE.Color(RIFTS[idx].color) },
            uTime: { value: 0 }
        };
        portalFrameUniformsList.push(pUni);

        const portalSurface = new THREE.Mesh(
            new THREE.PlaneGeometry(3.22, 4.82),
            new THREE.ShaderMaterial({
                uniforms: pUni,
                vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
                fragmentShader: /* glsl */ `
          uniform sampler2D tPortal;
          uniform vec2 uDrawRes;
          uniform vec3 uAccent;
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            vec2 sUv = gl_FragCoord.xy / uDrawRes;
            vec3 col = texture2D(tPortal, clamp(sUv, 0.002, 0.998)).rgb;
            float edge = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
            float rimGlow = (1.0 - smoothstep(0.0, 0.045, edge)) * (0.75 + 0.25 * sin(uTime * 3.0));
            col += uAccent * rimGlow * 1.1;
            gl_FragColor = vec4(col, 1.0);
          }
        `
            })
        );
        portalSurface.position.z = 0.14;
        portalSurface.userData.riftIdx = idx;
        portalHitMeshes.push(portalSurface);

        frameGroup.add(frameRim, glowEdge, portalSurface);
        scene.add(frameGroup);
        registerCollider(frameRim, RIFTS[idx].color);
    });

    // =========================================================================
    // ACT 4: THE EXPLODED ENGINE (z = -90)
    // =========================================================================
    const act4Group = new THREE.Group();
    act4Group.position.set(0, 0.25, -90);
    scene.add(act4Group);

    const engineOrbit = new THREE.Group();
    act4Group.add(engineOrbit);

    const engineLayerColors = ['#e64749', '#38bdf8', '#a78bfa', '#f59e0b'];
    const engineLayers = [];

    for (let i = 0; i < 4; i++) {
        const lg = new THREE.Group();
        const radius = 1.15 + i * 0.58;

        const ringMat = new THREE.MeshPhysicalMaterial({
            color: '#11131a',
            roughness: 0.16,
            metalness: 0.85,
            emissive: new THREE.Color(engineLayerColors[i]),
            emissiveIntensity: 0.22,
            transparent: true,
            opacity: 0.95
        });
        xrayWireTargets.push(ringMat);

        const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.075, 16, 64), ringMat);
        ring.rotation.x = Math.PI / 2;

        const plateMat = new THREE.MeshPhysicalMaterial({
            color: '#0e1118',
            roughness: 0.12,
            metalness: 0.25,
            transmission: 0.55,
            transparent: true,
            opacity: 0.72
        });
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(radius - 0.14, radius - 0.14, 0.06, 8), plateMat);

        // Fiber-optic nodes + vertical data pulses
        const nodes = new THREE.Group();
        const nMat = new THREE.MeshBasicMaterial({ color: engineLayerColors[i] });
        for (let k = 0; k < 8; k++) {
            const a = (k / 8) * Math.PI * 2;
            const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), nMat);
            dot.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
            nodes.add(dot);
        }

        lg.add(ring, plate, nodes);
        engineOrbit.add(lg);
        engineLayers.push({ group: lg, ringMat, plateMat, baseOffset: (1.5 - i) * 1.05, speed: (i % 2 === 0 ? 1 : -1) * (0.35 + i * 0.1) });
    }

    // Fiber-optic central spine
    const spine = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 4.6, 12),
        new THREE.MeshBasicMaterial({ color: '#e64749', transparent: true, opacity: 0.7 })
    );
    engineOrbit.add(spine);

    const engineLight = new THREE.PointLight('#e64749', 7, 22);
    engineLight.position.set(2, 4, 3);
    act4Group.add(engineLight);
    registerCollider(spine, '#38bdf8');

    // =========================================================================
    // ACT 5: THE MIRROR HORIZON & ECLIPSE + KEYSTROKE WATER RIPPLES (z = -124)
    // =========================================================================
    const act5Group = new THREE.Group();
    act5Group.position.set(0, 0, -124);
    scene.add(act5Group);

    const waterUniforms = {
        uTime: { value: 0 },
        uRipples: { value: ripples },
        uBeam: { value: 0 }
    };

    // Black Mirror Water with Dynamic Keystroke Ripples + Eclipse Reflection
    const waterMat = new THREE.ShaderMaterial({
        uniforms: waterUniforms,
        vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
        fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec4 uRipples[${MAX_RIPPLES}];
      uniform float uBeam;
      varying vec2 vUv;

      void main() {
        vec2 uv = vUv;
        float rSum = 0.0;
        for (int i = 0; i < ${MAX_RIPPLES}; i++) {
          vec4 rp = uRipples[i];
          float age = uTime - rp.z;
          if (age > 0.0 && age < 4.0) {
            float d = length((uv - rp.xy) * vec2(1.6, 1.0));
            float wave = sin((d - age * 0.28) * 95.0) * exp(-abs(d - age * 0.28) * 16.0) * (1.0 - age / 4.0);
            rSum += wave * rp.w;
          }
        }

        // Subtle ambient micro-wave + eclipse reflection trail
        float micro = sin(uv.y * 110.0 - uTime * 1.4 + uv.x * 16.0) * 0.004;
        float distX = abs(uv.x - 0.5 + rSum * 0.06 + micro);
        float coronaRefl = exp(-distX * (10.0 + (1.0 - uv.y) * 14.0)) * smoothstep(0.15, 0.95, uv.y);

        vec3 col = vec3(0.012, 0.012, 0.016);
        col += vec3(0.902, 0.278, 0.286) * (coronaRefl * 0.95 + abs(rSum) * 0.85);
        col += vec3(1.0, 0.72, 0.42) * coronaRefl * (0.25 + uBeam * 1.2);
        col += vec3(0.95, 0.42, 0.44) * max(rSum, 0.0) * 1.4;

        gl_FragColor = vec4(col, 1.0);
      }
    `
    });
    const mirrorWater = new THREE.Mesh(new THREE.PlaneGeometry(110, 66), waterMat);
    mirrorWater.rotation.x = -Math.PI / 2;
    mirrorWater.position.set(0, -1.9, 6);
    act5Group.add(mirrorWater);
    xrayWireTargets.push(waterMat);

    // Iconic Minimal Crimson Eclipse on the Horizon
    const eclipsePlane = new THREE.Mesh(
        new THREE.PlaneGeometry(24, 24),
        new THREE.ShaderMaterial({
            uniforms: { uTime: waterUniforms.uTime, uBeam: waterUniforms.uBeam },
            transparent: true,
            depthWrite: false,
            vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
            fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uBeam;
        varying vec2 vUv;
        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          float r = length(p);
          float disc = smoothstep(0.365, 0.352, r);
          float corona = exp(-abs(r - 0.365) * 22.0) * (1.35 + uBeam * 1.4);
          float halo = exp(-max(r - 0.36, 0.0) * 4.2) * (0.45 + uBeam * 0.7);
          float flicker = 0.94 + 0.06 * sin(atan(p.y, p.x) * 8.0 + uTime * 2.0);
          vec3 glowCol = vec3(0.902, 0.278, 0.286) * (corona + halo) * flicker + vec3(1.0, 0.86, 0.75) * pow(max(corona, 0.0), 2.4) * 0.5;
          vec3 col = mix(glowCol, vec3(0.0, 0.0, 0.0), disc);
          float alpha = clamp(disc + corona + halo, 0.0, 1.0);
          gl_FragColor = vec4(col, alpha);
        }
      `
        })
    );
    eclipsePlane.position.set(0, 4.6, -24);
    act5Group.add(eclipsePlane);

    // Send Signal Vertical Light Beam
    const beamMat = new THREE.MeshBasicMaterial({
        color: '#e64749',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    const signalBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.45, 42, 24, 1, true), beamMat);
    signalBeam.position.set(0, 19, -4);
    act5Group.add(signalBeam);

    // =========================================================================
    // CONTINUOUS ONE-TAKE CAMERA RAIL (Acts 1 -> 6 + Infinite Recursion Pullback)
    // =========================================================================
    const RAIL = [
        { p: 0.00, pos: new THREE.Vector3(0, 0.25, 8.6), look: new THREE.Vector3(0, 0, 0) },
        { p: 0.11, pos: new THREE.Vector3(0, 0.0, 3.1), look: new THREE.Vector3(0, 0, 0) },
        { p: 0.16, pos: new THREE.Vector3(0, -1.6, -12.5), look: new THREE.Vector3(0, 0.2, -24) },
        { p: 0.25, pos: new THREE.Vector3(0.2, -0.4, -19.5), look: new THREE.Vector3(-1.4, 0.5, -24) },
        { p: 0.34, pos: new THREE.Vector3(0.0, 2.5, -31.5), look: new THREE.Vector3(0, 0.3, -46) },
        { p: 0.42, pos: new THREE.Vector3(-1.8, 0.35, -39.2), look: new THREE.Vector3(-2.6, 0.3, -46) },
        { p: 0.53, pos: new THREE.Vector3(1.8, 0.35, -50.2), look: new THREE.Vector3(2.6, 0.3, -57) },
        { p: 0.63, pos: new THREE.Vector3(-1.6, 0.35, -61.2), look: new THREE.Vector3(-2.4, 0.3, -68) },
        { p: 0.72, pos: new THREE.Vector3(0, 2.2, -81.8), look: new THREE.Vector3(0, 0.25, -90) },
        { p: 0.80, pos: new THREE.Vector3(0, 0.55, -83.2), look: new THREE.Vector3(0, 0.25, -90) },
        { p: 0.87, pos: new THREE.Vector3(0, 0.55, -108.5), look: new THREE.Vector3(0, 2.4, -148) },
        { p: 0.93, pos: new THREE.Vector3(0, 0.85, -110.8), look: new THREE.Vector3(0, 2.8, -148) },
        // Act 6 Plot Twist: Hyper-speed reverse pullback straight back outside Act 1's Singularity Core!
        { p: 1.00, pos: new THREE.Vector3(0, 0.25, 11.4), look: new THREE.Vector3(0, 0, 0) }
    ];

    const sampleRail = (p, outPos, outLook) => {
        for (let i = 0; i < RAIL.length - 1; i++) {
            const a = RAIL[i];
            const b = RAIL[i + 1];
            if (p >= a.p && p <= b.p) {
                const k = smoothstep(a.p, b.p, p);
                outPos.lerpVectors(a.pos, b.pos, k);
                outLook.lerpVectors(a.look, b.look, k);
                return;
            }
        }
        outPos.copy(RAIL[RAIL.length - 1].pos);
        outLook.copy(RAIL[RAIL.length - 1].look);
    };

    // ---- 7. DOM Controls & Events ----
    const scrollFill = document.getElementById('scrollFill');
    const hudAct = document.getElementById('hudAct');
    const hudFocal = document.getElementById('hudFocal');
    const hudCoords = document.getElementById('hudCoords');
    const hudFps = document.getElementById('hudFps');
    const hudHint = document.getElementById('hudHint');
    const xrayToggle = document.getElementById('xrayToggle');
    const freecamToggle = document.getElementById('freecamToggle');
    const cueLayers = Array.from(document.querySelectorAll('.cue-layer'));

    const portalKicker = document.getElementById('portalKicker');
    const portalName = document.getElementById('portalName');
    const portalDesc = document.getElementById('portalDesc');
    const portalEnterBtn = document.getElementById('portalEnterBtn');

    const riftRoom = document.getElementById('riftRoom');
    const riftTag = document.getElementById('riftTag');
    const riftTitle = document.getElementById('riftTitle');
    const riftSummary = document.getElementById('riftSummary');
    const riftSpecs = document.getElementById('riftSpecs');
    const riftRepo = document.getElementById('riftRepo');

    const enterRift = (idx) => {
        const r = RIFTS[idx];
        if (!r) return;
        insideRift = idx;
        riftTag.textContent = r.tag;
        riftTitle.textContent = r.name;
        riftSummary.textContent = r.summary;
        riftSpecs.innerHTML = r.specs.map((s) => `<span>${s}</span>`).join('');
        riftRepo.href = r.repo;
        document.body.classList.add('in-rift');
        riftRoom.setAttribute('aria-hidden', 'false');
        AudioEngine.metallicPing(960, 0.08);
    };

    const exitRift = () => {
        if (insideRift === -1) return;
        insideRift = -1;
        document.body.classList.remove('in-rift');
        riftRoom.setAttribute('aria-hidden', 'true');
        AudioEngine.metallicPing(480, 0.06);
    };

    portalEnterBtn.addEventListener('click', () => enterRift(activePortalIdx));
    document.getElementById('riftExitBtn').addEventListener('click', exitRift);
    document.getElementById('riftNextBtn').addEventListener('click', () => enterRift((insideRift + 1) % RIFTS.length));

    // Act 4 Layer Tabs
    const layerTabs = Array.from(document.querySelectorAll('.layer-tab'));
    layerTabs.forEach((tab) => {
        const idx = parseInt(tab.dataset.layer, 10);
        tab.addEventListener('click', () => {
            isolatedLayer = isolatedLayer === idx ? -1 : idx;
            layerTabs.forEach((t, i) => t.classList.toggle('active', i === isolatedLayer));
            AudioEngine.metallicPing(720 + idx * 120, 0.06);
        });
    });

    // Act 5 Keystroke Water Ripples + Transmit Light Beam
    const spawnRipple = (strength = 1.0) => {
        const rp = ripples[rippleCursor];
        rp.set(0.35 + Math.random() * 0.3, 0.38 + Math.random() * 0.24, (performance.now() - startTime) * 0.001, strength);
        rippleCursor = (rippleCursor + 1) % MAX_RIPPLES;
        AudioEngine.rippleDrop();
    };

    const sigSender = document.getElementById('sigSender');
    const sigMsg = document.getElementById('sigMsg');
    const txStatus = document.getElementById('txStatus');
    [sigSender, sigMsg].forEach((inp) => {
        inp.addEventListener('input', () => spawnRipple(1.0));
    });

    document.getElementById('signalForm').addEventListener('submit', (e) => {
        e.preventDefault();
        beamTriggerTime = (performance.now() - startTime) * 0.001;
        spawnRipple(1.8);
        AudioEngine.beamFire();
        const subject = encodeURIComponent(`Singularity Archive Signal from ${sigSender.value.trim()}`);
        const body = encodeURIComponent(sigMsg.value.trim());
        txStatus.textContent = 'BEAM TRANSMITTED // LAUNCHING MAIL CLIENT...';
        txStatus.style.color = '#e64749';
        setTimeout(() => {
            window.location.href = `mailto:kbrajesh5688@gmail.com?subject=${subject}&body=${body}`;
        }, 550);
    });

    const copyMailBtn = document.getElementById('copyMailBtn');
    copyMailBtn.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText('kbrajesh5688@gmail.com');
            copyMailBtn.textContent = 'COPIED';
            spawnRipple(1.3);
            setTimeout(() => (copyMailBtn.textContent = 'COPY EMAIL'), 1800);
        } catch { }
    });

    // Free-Cam Toggle
    const setFreeCam = (on) => {
        exitRift();
        freeCamActive = on;
        document.body.classList.toggle('freecam', on);
        freecamToggle.classList.toggle('active', on);
        freecamToggle.textContent = on ? 'LOCK TO RAIL' : 'UNLOCK FREE-CAM';
        freecamToggle.setAttribute('aria-pressed', String(on));
        if (on) {
            freeEuler.setFromQuaternion(camera.quaternion, 'YXZ');
            AudioEngine.metallicPing(1100, 0.07);
        } else {
            AudioEngine.metallicPing(520, 0.05);
        }
    };
    freecamToggle.addEventListener('click', () => setFreeCam(!freeCamActive));
    document.getElementById('recFreecamBtn').addEventListener('click', () => setFreeCam(true));

    const restartTop = () => {
        setFreeCam(false);
        exitRift();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        AudioEngine.bassDrop();
    };
    document.getElementById('brandReset').addEventListener('click', restartTop);
    document.getElementById('loopRestartBtn').addEventListener('click', restartTop);

    // Hold-to-X-Ray Controls (Spacebar, Long-Press on Canvas, or HUD Pill)
    xrayToggle.addEventListener('click', () => {
        xrayToggleOn = !xrayToggleOn;
        xrayToggle.classList.toggle('active', xrayToggleOn);
        xrayToggle.setAttribute('aria-pressed', String(xrayToggleOn));
        AudioEngine.metallicPing(xrayToggleOn ? 1240 : 480, 0.06);
    });

    window.addEventListener('keydown', (e) => {
        if (e.target.matches('input, textarea')) return;
        keys[e.code] = true;
        if (e.code === 'Space') {
            e.preventDefault();
            if (!xrayHeld) AudioEngine.metallicPing(1180, 0.05);
            xrayHeld = true;
        } else if (e.code === 'Escape') {
            exitRift();
            if (freeCamActive) setFreeCam(false);
        }
    });

    window.addEventListener('keyup', (e) => {
        keys[e.code] = false;
        if (e.code === 'Space') xrayHeld = false;
    });

    // Pointer, Drag, Raycasting & Long-Press X-Ray
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let longPressTimer = null;
    let hoveredRift = -1;

    const reticle = document.getElementById('reticle');
    const reticleTag = document.getElementById('reticleTag');
    const retPos = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
    let retTargetW = 32;
    let retTargetH = 32;

    window.addEventListener(
        'pointermove',
        (e) => {
            const dx = e.clientX - pointer.rawX;
            const dy = e.clientY - pointer.rawY;
            pointer.rawX = e.clientX;
            pointer.rawY = e.clientY;
            pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
            pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

            if (draggingEngine) {
                engineYaw += dx * 0.008;
                enginePitch = clamp(enginePitch + dy * 0.006, -1.1, 1.1);
            } else if (draggingFree) {
                freeEuler.y -= dx * 0.0038;
                freeEuler.x = clamp(freeEuler.x - dy * 0.0038, -1.35, 1.35);
            }
        },
        { passive: true }
    );

    window.addEventListener('pointerdown', (e) => {
        if (!booted || e.target.closest('a, button, input, textarea, .command-monolith')) return;
        if (freeCamActive) {
            draggingFree = true;
            return;
        }
        if (currentStage === 3 && insideRift === -1) {
            draggingEngine = true;
            return;
        }
        // Long-press anywhere for Hold-to-X-Ray
        longPressTimer = setTimeout(() => {
            xrayHeld = true;
            AudioEngine.metallicPing(1180, 0.05);
        }, 260);
    });

    window.addEventListener('pointerup', (e) => {
        clearTimeout(longPressTimer);
        if (xrayHeld && !keys['Space']) xrayHeld = false;
        draggingEngine = false;
        draggingFree = false;

        if (!booted || freeCamActive || insideRift !== -1) return;
        if (e.target.closest('a, button, input, textarea, .command-monolith')) return;

        // Click portal to fly inside
        if (currentStage === 2) {
            ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
            raycaster.setFromCamera(ndc, camera);
            const hits = raycaster.intersectObjects(portalHitMeshes);
            if (hits.length) enterRift(hits[0].object.userData.riftIdx);
        }
    });

    // ---- 8. Main 60FPS Render Loop ----
    const railPos = new THREE.Vector3();
    const railLook = new THREE.Vector3();
    const curLook = new THREE.Vector3(0, 0, 0);
    const freeFwd = new THREE.Vector3();
    const freeRight = new THREE.Vector3();
    const cursorWorld = new THREE.Vector3();

    let rafId = null;
    let paused = false;
    let frames = 0;
    let fpsTimer = performance.now();
    let lastFrame = performance.now();
    const startTime = performance.now();

    const getStageFromScroll = (p) => {
        if (p < 0.14) return 0;
        if (p < 0.35) return 1;
        if (p < 0.67) return 2;
        if (p < 0.82) return 3;
        if (p < 0.94) return 4;
        return 5;
    };

    const animate = () => {
        if (paused) return;
        rafId = requestAnimationFrame(animate);

        const now = performance.now();
        const dt = Math.min((now - lastFrame) * 0.001, 0.05);
        lastFrame = now;
        const elapsed = (now - startTime) * 0.001;

        // Live FPS Counter
        frames++;
        if (now - fpsTimer >= 500) {
            hudFps.textContent = `${Math.round((frames * 1000) / (now - fpsTimer))} FPS`;
            frames = 0;
            fpsTimer = now;
        }

        // Smooth Scroll + Velocity Time Dilation
        const prevScroll = scrollSmooth;
        scrollSmooth = lerp(scrollSmooth, scrollTarget, 0.068);
        const instVel = (scrollSmooth - prevScroll) / Math.max(dt, 0.008);
        scrollVel = lerp(scrollVel, clamp(instVel, -1.6, 1.6), 0.14);
        const speedAbs = Math.abs(scrollVel);

        scrollFill.style.width = `${scrollSmooth * 100}%`;

        // Sync Stage & UI
        const nextStage = getStageFromScroll(scrollSmooth);
        if (nextStage !== currentStage) {
            currentStage = nextStage;
            cueLayers.forEach((el, i) => el.classList.toggle('is-visible', i === currentStage));
            hudAct.textContent = ACT_HUD_LABELS[currentStage];
            hudHint.textContent = ACT_HINTS[currentStage];
            if (currentStage === 5) freecamToggle.classList.add('unlocked');
        }

        // Pointer damping
        pointer.sx = lerp(pointer.sx, pointer.x, 0.08);
        pointer.sy = lerp(pointer.sy, pointer.y, 0.08);

        // Hold-to-X-Ray Shockwave + Wireframe Strip
        const xrayTarget = xrayHeld || xrayToggleOn ? 1.0 : 0.0;
        xrayAmt = lerp(xrayAmt, xrayTarget, 0.12);
        filmUniforms.uTime.value = elapsed;
        filmUniforms.uXray.value = xrayAmt;
        filmUniforms.uXrayWave.value = xrayAmt;
        filmUniforms.uChroma.value = clamp(speedAbs * 1.45 + xrayAmt * 0.45, 0, 1.4);

        const wireOn = xrayAmt > 0.35;
        for (let i = 0; i < xrayWireTargets.length; i++) xrayWireTargets[i].wireframe = wireOn;
        colliderGroup.visible = wireOn;

        // 1. Update Act 1 Singularity & Cursor Gravity Magnet
        coreUniforms.uTime.value = elapsed;
        coreUniforms.uXray.value = xrayAmt;
        pUniforms.uTime.value = elapsed;
        pUniforms.uStretch.value = clamp(speedAbs * 2.2, 0, 1.6);
        pUniforms.uOpen.value = smoothstep(0.08, 0.16, scrollSmooth) * (1.0 - smoothstep(0.94, 1.0, scrollSmooth));
        pUniforms.uXray.value = xrayAmt;
        cursorWorld.set(pointer.sx * 4.2, pointer.sy * 2.6, 0.5);
        pUniforms.uCursor.value.lerp(cursorWorld, 0.12);

        // 2. Update Act 2 LiDAR 360° Reconstruction Pulse
        const lidarProg = smoothstep(0.12, 0.32, scrollSmooth);
        lidarUniforms.uRadius.value = freeCamActive ? 40 : lidarProg * 28.0;
        lidarUniforms.uXray.value = xrayAmt;

        // 3. Update Act 3 Portals + Nearest Rift HUD
        if (currentStage === 2) {
            const idx = scrollSmooth < 0.47 ? 0 : scrollSmooth < 0.58 ? 1 : 2;
            if (idx !== activePortalIdx) {
                activePortalIdx = idx;
                portalKicker.textContent = `ACT III · RIFT 0${idx + 1} / 03`;
                portalName.textContent = RIFTS[idx].name;
                portalDesc.textContent = RIFTS[idx].short;
                AudioEngine.metallicPing(640 + idx * 120, 0.045);
            }
        }

        // 4. Update Act 4 Exploded Engine Teardown
        const explodeAmt = freeCamActive ? 1.0 : smoothstep(0.66, 0.78, scrollSmooth);
        if (!draggingEngine) engineYaw += dt * 0.18;
        engineOrbit.rotation.y = lerp(engineOrbit.rotation.y, engineYaw, 0.1);
        engineOrbit.rotation.x = lerp(engineOrbit.rotation.x, enginePitch, 0.1);
        engineLayers.forEach((layer, i) => {
            const targetY = layer.baseOffset * explodeAmt;
            layer.group.position.y = lerp(layer.group.position.y, targetY, 0.1);
            layer.group.rotation.y = elapsed * layer.speed;
            const isFocused = isolatedLayer === -1 || isolatedLayer === i;
            layer.ringMat.opacity = lerp(layer.ringMat.opacity, isFocused ? 0.96 : 0.12, 0.12);
            layer.ringMat.emissiveIntensity = lerp(layer.ringMat.emissiveIntensity, isolatedLayer === i ? 1.25 : isFocused ? 0.25 : 0.02, 0.12);
            layer.plateMat.opacity = lerp(layer.plateMat.opacity, isFocused ? 0.75 : 0.12, 0.12);
        });

        // 5. Update Act 5 Mirror Horizon + Send Light Beam
        waterUniforms.uTime.value = elapsed;
        const beamAge = elapsed - beamTriggerTime;
        const beamVal = beamAge > 0 && beamAge < 2.2 ? Math.sin((beamAge / 2.2) * Math.PI) : 0;
        waterUniforms.uBeam.value = beamVal;
        beamMat.opacity = beamVal * 0.9;
        signalBeam.scale.set(1 + beamVal * 0.8, 1, 1 + beamVal * 0.8);

        // 6. Camera Motion: Free-Cam vs Inside-Rift vs Continuous Rail
        riftBlend = lerp(riftBlend, insideRift !== -1 ? 1 : 0, 0.09);

        if (freeCamActive) {
            camera.quaternion.setFromEuler(freeEuler);
            const speed = (keys['ShiftLeft'] ? 18 : 9) * dt;
            camera.getWorldDirection(freeFwd);
            freeRight.crossVectors(freeFwd, camera.up).normalize();
            if (keys['KeyW'] || keys['ArrowUp']) camera.position.addScaledVector(freeFwd, speed);
            if (keys['KeyS'] || keys['ArrowDown']) camera.position.addScaledVector(freeFwd, -speed);
            if (keys['KeyD'] || keys['ArrowRight']) camera.position.addScaledVector(freeRight, speed);
            if (keys['KeyA'] || keys['ArrowLeft']) camera.position.addScaledVector(freeRight, -speed);
            if (keys['KeyE']) camera.position.y += speed * 0.75;
            if (keys['KeyQ']) camera.position.y -= speed * 0.75;
        } else if (insideRift !== -1) {
            const anchor = portalWorldPositions[insideRift];
            railPos.set(anchor.x + pointer.sx * 1.4, anchor.y + 0.35 + pointer.sy * 0.8, anchor.z - 1.2);
            railLook.set(anchor.x, anchor.y + 0.1, anchor.z - 6.0);
            camera.position.lerp(railPos, 0.08);
            curLook.lerp(railLook, 0.08);
            camera.lookAt(curLook);
        } else {
            sampleRail(scrollSmooth, railPos, railLook);
            railPos.x += pointer.sx * 0.42;
            railPos.y += pointer.sy * 0.24;
            camera.position.lerp(railPos, 0.085);
            curLook.lerp(railLook, 0.085);
            camera.lookAt(curLook);
        }

        // Velocity-Reactive Focal Length (35mm -> 16mm Warp)
        const targetFov = clamp(44 + speedAbs * 34, 44, 78);
        if (Math.abs(camera.fov - targetFov) > 0.05) {
            camera.fov = lerp(camera.fov, targetFov, 0.12);
            camera.updateProjectionMatrix();
        }
        const equivMm = Math.round(35 * (44 / camera.fov));
        hudFocal.textContent = `${equivMm}mm`;
        hudCoords.textContent = `X:${camera.position.x.toFixed(1)} Y:${camera.position.y.toFixed(1)} Z:${camera.position.z.toFixed(1)}`;

        // Spatial Audio Sub-Bass Monolith Proximity + Doppler Shift
        let minMonolithDist = 99;
        for (let i = 0; i < monolithPositionsWorld.length; i++) {
            minMonolithDist = Math.min(minMonolithDist, camera.position.distanceTo(monolithPositionsWorld[i]));
        }
        const monoProx = 1.0 - smoothstep(2.0, 12.0, minMonolithDist);
        AudioEngine.updateSpatial(speedAbs, monoProx, xrayAmt);

        // Render Active Non-Euclidean Portal Worlds
        const portalsVisible = freeCamActive || (scrollSmooth > 0.30 && scrollSmooth < 0.72) || insideRift !== -1;
        if (portalsVisible) {
            for (let i = 0; i < 3; i++) {
                portalAnimators[i](elapsed);
                portalFrameUniformsList[i].uTime.value = elapsed;
                if (insideRift === -1 || insideRift === i) {
                    renderer.setRenderTarget(portalRTs[i]);
                    renderer.render(portalScenes[i], camera);
                }
            }
            renderer.setRenderTarget(null);
        }

        // Hover Raycast on Portals + Magnetic Reticle Snapping
        if (hasFinePointer && reticle) {
            hoveredRift = -1;
            if (currentStage === 2 && insideRift === -1 && !freeCamActive) {
                ndc.set(pointer.x, pointer.y);
                raycaster.setFromCamera(ndc, camera);
                const hits = raycaster.intersectObjects(portalHitMeshes);
                if (hits.length) hoveredRift = hits[0].object.userData.riftIdx;
            }

            const domEl = document.elementFromPoint(pointer.rawX, pointer.rawY);
            const snapEl = domEl ? domEl.closest('button, a') : null;
            if (snapEl) {
                const rect = snapEl.getBoundingClientRect();
                retPos.x = lerp(retPos.x, rect.left + rect.width * 0.5, 0.24);
                retPos.y = lerp(retPos.y, rect.top + rect.height * 0.5, 0.24);
                retTargetW = lerp(retTargetW, rect.width + 12, 0.24);
                retTargetH = lerp(retTargetH, rect.height + 10, 0.24);
                reticle.classList.add('snapped');
                reticleTag.textContent = '';
            } else {
                retPos.x = lerp(retPos.x, pointer.rawX, 0.22);
                retPos.y = lerp(retPos.y, pointer.rawY, 0.22);
                const size = hoveredRift !== -1 ? 58 : 30;
                retTargetW = lerp(retTargetW, size, 0.22);
                retTargetH = lerp(retTargetH, size, 0.22);
                reticle.classList.toggle('snapped', hoveredRift !== -1);
                reticleTag.textContent = hoveredRift !== -1 ? 'ENTER RIFT' : currentStage === 3 ? 'DRAG 360°' : '';
            }
            reticle.style.width = `${retTargetW}px`;
            reticle.style.height = `${retTargetH}px`;
            reticle.style.transform = `translate3d(${retPos.x - retTargetW * 0.5}px, ${retPos.y - retTargetH * 0.5}px, 0)`;
        }

        // Final Frame Render (Main World OR Fullscreen Portal World when Inside Rift)
        if (insideRift !== -1 && riftBlend > 0.65) {
            renderer.render(portalScenes[insideRift], camera);
        } else if (composer) {
            composer.render();
        } else {
            renderer.render(scene, camera);
        }
    };

    animate();

    window.addEventListener('resize', () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(GPU.dpr);
        renderer.setSize(w, h);
        if (composer) composer.setSize(w, h);
        if (bloomPass) bloomPass.setSize(w, h);

        const newRtW = Math.max(256, Math.floor(w * GPU.dpr * GPU.portalScale));
        const newRtH = Math.max(256, Math.floor(h * GPU.dpr * GPU.portalScale));
        portalRTs.forEach((rt) => rt.setSize(newRtW, newRtH));
        portalFrameUniformsList.forEach((u) => u.uDrawRes.value.set(w * GPU.dpr, h * GPU.dpr));
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            paused = true;
            cancelAnimationFrame(rafId);
        } else {
            paused = false;
            lastFrame = performance.now();
            animate();
        }
    });
};

startEngine();
