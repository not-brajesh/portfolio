import * as THREE from 'three';

document.documentElement.classList.add('js-ready');

const observer = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.16 }
);
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

const progressBar = document.getElementById('progress');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => window.matchMedia('(max-width: 820px)').matches;

const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (t) => t * t * (3 - 2 * t);

let scrollTarget = 0;
let scrollSmooth = 0;
const pointer = { x: 0, y: 0, sx: 0, sy: 0 };

const updateScroll = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollTarget = THREE.MathUtils.clamp(window.scrollY / max, 0, 1);
};
updateScroll();
window.addEventListener('scroll', updateScroll, { passive: true });
window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
}, { passive: true });

// Minimal placeholder silhouette shown if me.jpg is not added yet
const makePlaceholderTexture = () => {
    const c = document.createElement('canvas');
    c.width = 640;
    c.height = 800;
    const ctx = c.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, 0, 800);
    bg.addColorStop(0, '#18181c');
    bg.addColorStop(1, '#070709');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 640, 800);

    const glow = ctx.createRadialGradient(320, 290, 20, 320, 290, 260);
    glow.addColorStop(0, 'rgba(230, 71, 73, 0.24)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 640, 800);

    // Clean stylized silhouette
    ctx.fillStyle = '#0e0e11';
    ctx.beginPath();
    ctx.arc(320, 285, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(320, 620, 215, 220, 0, Math.PI, 0, false);
    ctx.lineTo(535, 800);
    ctx.lineTo(105, 800);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(36, 36, 568, 728);

    ctx.fillStyle = 'rgba(245,245,247,0.58)';
    ctx.font = '600 18px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DROP me.jpg IN THIS FOLDER', 320, 724);

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
};

const canvas = document.getElementById('webgl');

try {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 5.5);

    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance'
    });
    renderer.setClearColor('#000000', 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const PLANE_W = 2.55;
    const PLANE_H = 3.25;
    const PLANE_ASPECT = PLANE_W / PLANE_H;

    const dummyDepth = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
    dummyDepth.needsUpdate = true;

    const uniforms = {
        uTex: { value: makePlaceholderTexture() },
        uDepth: { value: dummyDepth },
        uHasDepth: { value: 0.0 },
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uImgAspect: { value: 0.8 },
        uPlaneAspect: { value: PLANE_ASPECT },
        uColorMix: { value: 0.3 },
        uDim: { value: 1.0 },
        uAccent: { value: new THREE.Color('#E64749') }
    };

    const loader = new THREE.TextureLoader();

    // Primary portrait image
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
        () => {
            // Keeps placeholder silhouette cleanly until me.jpg is added
        }
    );

    // Optional grayscale depth map for full 3D parallax
    loader.load(
        './depth.png',
        (depthTex) => {
            depthTex.minFilter = THREE.LinearFilter;
            depthTex.magFilter = THREE.LinearFilter;
            uniforms.uDepth.value = depthTex;
            uniforms.uHasDepth.value = 1.0;
        },
        undefined,
        () => {
            // Smooth flat glass parallax remains active without depth.png
        }
    );

    const vertexShader = /* glsl */ `
    uniform float uTime;
    uniform vec2 uPointer;
    varying vec2 vUv;

    void main() {
      vUv = uv;
      vec3 p = position;
      float r = length(uv - 0.5);
      p.z += (1.0 - r * 1.55) * 0.075 + sin(uTime * 1.05 + p.y * 1.4) * 0.014;
      p.z += dot(uPointer, uv - 0.5) * 0.045;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
  `;

    const fragmentShader = /* glsl */ `
    uniform sampler2D uTex;
    uniform sampler2D uDepth;
    uniform float uHasDepth;
    uniform float uTime;
    uniform vec2 uPointer;
    uniform float uImgAspect;
    uniform float uPlaneAspect;
    uniform float uColorMix;
    uniform float uDim;
    uniform vec3 uAccent;
    varying vec2 vUv;

    vec2 getCoverUv(vec2 uv, float imgAspect, float planeAspect) {
      vec2 s = vec2(1.0);
      if (imgAspect > planeAspect) {
        s.x = planeAspect / imgAspect;
      } else {
        s.y = imgAspect / planeAspect;
      }
      // Slight 8% zoom prevents edge clamping during parallax shift
      return (uv - 0.5) * s * 0.92 + 0.5;
    }

    float roundedBox(vec2 p, vec2 b, float r) {
      vec2 q = abs(p) - b + r;
      return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
    }

    void main() {
      vec2 p = (vUv - 0.5) * vec2(uPlaneAspect, 1.0);
      vec2 halfSize = vec2(uPlaneAspect * 0.5, 0.5) - 0.008;
      float dist = roundedBox(p, halfSize, 0.055);
      if (dist > 0.005) discard;

      float mask = 1.0 - smoothstep(-0.004, 0.004, dist);

      vec2 baseUv = getCoverUv(vUv, uImgAspect, uPlaneAspect);
      vec2 shift = vec2(0.0);
      if (uHasDepth > 0.5) {
        float d = texture2D(uDepth, baseUv).r;
        shift = uPointer * (d - 0.45) * 0.042;
      } else {
        shift = uPointer * 0.012;
      }

      vec2 uv = clamp(baseUv - shift * 0.92, 0.002, 0.998);
      vec3 tex = texture2D(uTex, uv).rgb;

      float luma = dot(tex, vec3(0.299, 0.587, 0.114));
      float contrastLuma = clamp((luma - 0.5) * 1.12 + 0.5, 0.0, 1.0);
      vec3 col = mix(vec3(contrastLuma), tex, uColorMix);

      float vig = 1.0 - smoothstep(0.32, 0.88, length((vUv - 0.5) * vec2(1.05, 1.15)));
      col *= mix(0.68, 1.02, vig);

      vec2 lightPos = (vUv - 0.5) - (uPointer * 0.28);
      float sheen = exp(-dot(lightPos, lightPos) * 6.5) * 0.11;
      float rimGlow = clamp(dot(normalize(p + 0.0001), normalize(uPointer + vec2(0.001, 0.2))), 0.0, 1.0);
      float border = 1.0 - smoothstep(0.0, 0.007, abs(dist + 0.003));

      col += sheen * vec3(1.0, 0.96, 0.96);
      col += border * mix(vec3(0.5), uAccent, 0.45 + 0.55 * rimGlow) * (0.45 + 0.55 * rimGlow);

      float scan = smoothstep(0.988, 1.0, sin((vUv.y - uTime * 0.055) * 28.0));
      col += scan * uAccent * 0.04;

      col *= uDim;
      gl_FragColor = vec4(col, mask);
    }
  `;

    const cardGeo = new THREE.PlaneGeometry(PLANE_W, PLANE_H, 24, 24);
    const cardMat = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms,
        transparent: true
    });
    const card = new THREE.Mesh(cardGeo, cardMat);
    scene.add(card);

    // Subtle ambient rim halo plane behind portrait
    const haloMat = new THREE.MeshBasicMaterial({
        color: '#E64749',
        transparent: true,
        opacity: 0.08
    });
    const halo = new THREE.Mesh(new THREE.RingGeometry(1.72, 1.735, 96), haloMat);
    halo.position.z = -0.35;
    scene.add(halo);

    // Soft depth dust
    const dustCount = isMobile() ? 220 : 520;
    const positions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 14;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
        positions[i * 3 + 2] = -4 + Math.random() * 5.2;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const dust = new THREE.Points(
        dustGeo,
        new THREE.PointsMaterial({
            color: '#d4d4d8',
            size: 0.022,
            transparent: true,
            opacity: 0.42,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        })
    );
    scene.add(dust);

    const getKeyframes = (t, mobile) => {
        const heroX = mobile ? 0 : 1.55;
        const aboutX = mobile ? 0 : -1.55;
        if (t < 0.5) {
            const k = smoothstep(t / 0.5);
            return {
                x: lerp(heroX, aboutX, k),
                y: lerp(0.0, 0.05, k),
                z: lerp(mobile ? 6.6 : 5.45, mobile ? 6.8 : 5.3, k),
                ry: lerp(mobile ? 0 : -0.18, mobile ? 0 : 0.18, k),
                col: lerp(0.28, 0.9, k),
                dim: mobile ? 0.62 : 1.0
            };
        }
        const k = smoothstep((t - 0.5) / 0.5);
        return {
            x: lerp(aboutX, 0, k),
            y: lerp(0.05, 0.08, k),
            z: lerp(mobile ? 6.8 : 5.3, mobile ? 7.1 : 6.15, k),
            ry: lerp(mobile ? 0 : 0.18, 0, k),
            col: lerp(0.9, 0.45, k),
            dim: lerp(mobile ? 0.62 : 1.0, 0.36, k)
        };
    };

    let rafId = null;
    let paused = false;
    const startTime = performance.now();

    const animate = () => {
        if (paused) return;
        rafId = requestAnimationFrame(animate);

        const elapsed = (performance.now() - startTime) * 0.001;
        scrollSmooth = lerp(scrollSmooth, scrollTarget, 0.065);
        progressBar.style.width = `${scrollSmooth * 100}%`;

        const autoX = reducedMotion ? 0 : Math.sin(elapsed * 0.6) * 0.12;
        const autoY = reducedMotion ? 0 : Math.cos(elapsed * 0.45) * 0.08;
        const tx = pointer.x + autoX;
        const ty = pointer.y + autoY;

        pointer.sx = lerp(pointer.sx, tx, 0.06);
        pointer.sy = lerp(pointer.sy, ty, 0.06);

        const kf = getKeyframes(scrollSmooth, isMobile());
        card.position.x = lerp(card.position.x, kf.x, 0.08);
        card.position.y = lerp(card.position.y, kf.y + (reducedMotion ? 0 : Math.sin(elapsed * 0.8) * 0.03), 0.08);
        card.rotation.y = lerp(card.rotation.y, kf.ry + pointer.sx * 0.16, 0.08);
        card.rotation.x = lerp(card.rotation.x, -pointer.sy * 0.11, 0.08);

        halo.position.x = card.position.x * 1.04;
        halo.position.y = card.position.y;
        halo.rotation.z = elapsed * 0.08;
        haloMat.opacity = 0.07 * kf.dim + 0.03;

        camera.position.z = lerp(camera.position.z, kf.z, 0.08);
        uniforms.uTime.value = reducedMotion ? 0 : elapsed;
        uniforms.uPointer.value.set(pointer.sx, pointer.sy);
        uniforms.uColorMix.value = kf.col;
        uniforms.uDim.value = kf.dim;

        dust.rotation.y = (reducedMotion ? 0 : elapsed * 0.015) + pointer.sx * 0.05;
        dust.position.y = (scrollSmooth - 0.5) * 1.1;

        renderer.render(scene, camera);
    };

    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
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
