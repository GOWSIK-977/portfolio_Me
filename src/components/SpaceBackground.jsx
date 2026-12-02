import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * SpaceBackground
 * Full-screen, realistic deep-space backdrop for the portfolio.
 *  - Procedural Milky Way band with dust lanes and warm core
 *  - Soft coloured nebula clouds (fbm noise shader)
 *  - Thousands of fine background stars + real-colour bright stars with twinkle
 *  - Occasional shooting stars
 *  - Slow drift, mouse parallax and scroll parallax (works with Lenis / ScrollTrigger)
 *
 * Usage:  <SpaceBackground />  once, at the top of App (outside your sections).
 * Needs:  npm i three
 */

const BG_VERT = /* glsl */ `
  void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const BG_FRAG = /* glsl */ `
  precision highp float;
  uniform vec2  uRes;
  uniform float uTime;
  uniform vec2  uShift;   // camera yaw/pitch expressed in screen-height units

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 6; i++) { v += a * noise(p); p = r * p * 2.02; a *= 0.5; }
    return v;
  }

  // layer of tiny stars on a jittered grid
  float starLayer(vec2 p, float scale, float density, float seed) {
    vec2 g = p * scale;
    vec2 id = floor(g);
    vec2 f = fract(g) - 0.5;
    float r = hash(id + seed);
    if (r < density) return 0.0;
    vec2 off = vec2(hash(id + seed + 3.1), hash(id + seed + 7.7)) - 0.5;
    float d = length(f - off * 0.7);
    float b = smoothstep(0.09, 0.0, d);
    float mag = pow(hash(id + seed + 11.3), 3.0);
    return b * (0.25 + mag * 1.4);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / uRes;
    float aspect = uRes.x / uRes.y;
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0) - uShift;

    // ---- Milky Way band ------------------------------------------------
    float ang = -0.55;
    mat2 R = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
    vec2 q = R * p;
    float warp = fbm(q * 1.6 + 3.0) - 0.5;
    float band = exp(-pow((q.y + warp * 0.28) / 0.30, 2.0));
    float core = exp(-pow((q.y + warp * 0.2) / 0.11, 2.0)) * (0.55 + 0.45 * fbm(q * 2.5));
    float clouds = fbm(q * 3.2 + vec2(1.7, 9.2));
    float fine = fbm(q * 9.0 + 4.0);
    float dust = smoothstep(0.50, 0.78, fbm(q * vec2(4.0, 7.0) + 20.0));   // dark lanes

    vec3 coolGlow = vec3(0.30, 0.40, 0.62);
    vec3 warmGlow = vec3(0.95, 0.74, 0.52);
    vec3 mw = mix(coolGlow, warmGlow, clamp(core * 1.4, 0.0, 1.0));
    float mwI = band * (0.22 + 0.55 * clouds) + core * 0.35 * fine;
    mwI *= 1.0 - dust * 0.85 * band;
    vec3 col = mw * mwI * 0.65;

    // ---- Nebula clouds -------------------------------------------------
    vec2 np = p * 1.3 + vec2(uTime * 0.0015, 0.0);
    float n1 = smoothstep(0.48, 0.92, fbm(np * 1.4 + 11.0));
    float n2 = smoothstep(0.50, 0.95, fbm(np * 1.9 - 5.0));
    float n3 = smoothstep(0.55, 0.95, fbm(np * 2.6 + 31.0));
    col += vec3(0.28, 0.10, 0.42) * n1 * 0.55;   // violet
    col += vec3(0.05, 0.28, 0.36) * n2 * 0.50;   // teal
    col += vec3(0.46, 0.14, 0.22) * n3 * 0.30;   // dusty rose

    // ---- Fine stars (denser inside the galactic band) -------------------
    float dens = mix(0.0, 0.0, band);
    float s = 0.0;
    s += starLayer(p, 55.0,  0.90 - band * 0.08, 1.0) * 0.55;
    s += starLayer(p, 120.0, 0.93 - band * 0.06, 5.0) * 0.45;
    s += starLayer(p, 260.0, 0.95 - band * 0.05, 9.0) * 0.35;
    float tw = 0.85 + 0.15 * sin(uTime * 1.3 + hash(floor(p * 90.0)) * 40.0);
    vec3 starTint = mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.9, 0.75), hash(floor(p * 120.0)));
    col += starTint * s * tw;

    // ---- Base sky + vignette -------------------------------------------
    vec3 base = mix(vec3(0.004, 0.006, 0.014), vec3(0.012, 0.016, 0.034), uv.y);
    col += base;
    float vig = smoothstep(1.25, 0.25, length((uv - 0.5) * vec2(1.0, 0.85)));
    col *= mix(0.55, 1.0, vig);

    // filmic-ish tone map + dither to stop banding
    col = 1.0 - exp(-col * 1.35);
    col = pow(col, vec3(0.95));
    col += (hash(gl_FragCoord.xy + uTime) - 0.5) / 255.0;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const STAR_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3  aColor;
  uniform float uTime;
  uniform float uPR;
  varying vec3  vColor;
  varying float vTw;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = 0.72 + 0.28 * sin(uTime * (0.8 + aPhase * 2.2) + aPhase * 60.0);
    vTw = tw;
    vColor = aColor;
    gl_PointSize = aSize * uPR * (0.85 + 0.15 * tw);
  }
`;

const STAR_FRAG = /* glsl */ `
  precision highp float;
  varying vec3  vColor;
  varying float vTw;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float core = exp(-d * d * 12.0);
    float halo = exp(-d * d * 3.0) * 0.28;
    float a = (core + halo) * vTw;
    gl_FragColor = vec4(vColor * a, a);
  }
`;

const METEOR_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const METEOR_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uAlpha;
  void main() {
    float along = pow(vUv.x, 3.0);                 // bright head at x = 1
    float across = smoothstep(0.5, 0.0, abs(vUv.y - 0.5));
    float a = along * across * uAlpha;
    gl_FragColor = vec4(vec3(0.85, 0.92, 1.0) * a, a);
  }
`;

// Approximate star colour temperatures (blue-white -> orange)
const STAR_COLORS = [
  [0.62, 0.74, 1.0],
  [0.78, 0.86, 1.0],
  [1.0, 1.0, 1.0],
  [1.0, 0.95, 0.82],
  [1.0, 0.82, 0.6],
  [1.0, 0.68, 0.5],
];
const STAR_WEIGHTS = [0.14, 0.26, 0.28, 0.16, 0.1, 0.06];

function pickColor() {
  let r = Math.random();
  for (let i = 0; i < STAR_WEIGHTS.length; i++) {
    r -= STAR_WEIGHTS[i];
    if (r <= 0) return STAR_COLORS[i];
  }
  return STAR_COLORS[2];
}

export default function SpaceBackground({ starCount }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth < 768;
    const COUNT = starCount ?? (isMobile ? 1800 : 4200);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: "high-performance" });
    } catch {
      return; // CSS fallback gradient on the wrapper stays visible
    }

    const pr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    renderer.setPixelRatio(pr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;";
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 400);
    camera.rotation.order = "YXZ";

    // ---- nebula / milky way fullscreen shader ----
    const bgMat = new THREE.ShaderMaterial({
      vertexShader: BG_VERT,
      fragmentShader: BG_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uRes: { value: new THREE.Vector2(window.innerWidth * pr, window.innerHeight * pr) },
        uTime: { value: 0 },
        uShift: { value: new THREE.Vector2(0, 0) },
      },
    });
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat);
    bg.frustumCulled = false;
    bg.renderOrder = -10;
    scene.add(bg);

    // ---- bright stars on a sphere ----
    const pos = new Float32Array(COUNT * 3);
    const size = new Float32Array(COUNT);
    const phase = new Float32Array(COUNT);
    const color = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      const u = Math.random() * 2 - 1;
      const t = Math.random() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u);
      const R = 150;
      pos[i * 3] = R * r * Math.cos(t);
      pos[i * 3 + 1] = R * u;
      pos[i * 3 + 2] = R * r * Math.sin(t);
      size[i] = 1.2 + Math.pow(Math.random(), 7) * 7.5; // mostly small, a few bright
      phase[i] = Math.random();
      const c = pickColor();
      const dim = 0.55 + Math.random() * 0.45;
      color[i * 3] = c[0] * dim;
      color[i * 3 + 1] = c[1] * dim;
      color[i * 3 + 2] = c[2] * dim;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    starGeo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    starGeo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    starGeo.setAttribute("aColor", new THREE.BufferAttribute(color, 3));
    const starMat = new THREE.ShaderMaterial({
      vertexShader: STAR_VERT,
      fragmentShader: STAR_FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uPR: { value: pr } },
    });
    const stars = new THREE.Points(starGeo, starMat);
    stars.frustumCulled = false;
    stars.renderOrder = -5;
    scene.add(stars);

    // ---- shooting stars ----
    const meteors = [];
    if (!reduceMotion) {
      for (let i = 0; i < 2; i++) {
        const mat = new THREE.ShaderMaterial({
          vertexShader: METEOR_VERT,
          fragmentShader: METEOR_FRAG,
          transparent: true,
          depthWrite: false,
          depthTest: false,
          blending: THREE.AdditiveBlending,
          uniforms: { uAlpha: { value: 0 } },
        });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
        m.frustumCulled = false;
        m.renderOrder = -4;
        m.visible = false;
        scene.add(m);
        meteors.push({ mesh: m, mat, life: 0, dur: 1, vx: 0, vy: 0, nextAt: 3 + Math.random() * 6 });
      }
    }

    // ---- interaction state ----
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    const onMouse = (e) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMouse, { passive: true });

    let scrollSmooth = 0;
    const getScrollProgress = () => {
      const scroller = document.querySelector(".scroll-container");
      if (scroller && scroller.scrollHeight > scroller.clientHeight) {
        const max = Math.max(1, scroller.scrollHeight - scroller.clientHeight);
        return Math.min(1, Math.max(0, scroller.scrollTop / max));
      }
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      return Math.min(1, Math.max(0, window.scrollY / max));
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      bgMat.uniforms.uRes.value.set(w * pr, h * pr);
    };
    window.addEventListener("resize", onResize);

    // ---- loop ----
    const clock = new THREE.Clock();
    let raf = 0;
    let running = true;
    const FOV = THREE.MathUtils.degToRad(camera.fov);

    const spawnMeteor = (m) => {
      const w = 60 + Math.random() * 60;
      m.mesh.scale.set(w * 0.35, 0.18, 1);
      const angle = Math.PI * (1.08 + Math.random() * 0.14); // heading down-left
      m.mesh.rotation.z = angle - Math.PI;
      const dist = 120;
      m.vx = Math.cos(angle) * (140 + Math.random() * 80);
      m.vy = Math.sin(angle) * (140 + Math.random() * 80);
      // start somewhere in the upper-right of the view, on the star sphere
      const yaw = camera.rotation.y + (Math.random() * 0.8 - 0.1);
      const pitch = camera.rotation.x + 0.15 + Math.random() * 0.3;
      m.mesh.position.set(-Math.sin(yaw) * dist, Math.sin(pitch) * dist * 0.6, -Math.cos(yaw) * dist);
      m.mesh.lookAt(camera.position);
      m.mesh.rotateZ(angle - Math.PI);
      m.life = 0;
      m.dur = 0.8 + Math.random() * 0.6;
      m.mesh.visible = true;
    };

    const tick = () => {
      if (!running) return;
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = reduceMotion ? 0 : clock.elapsedTime;

      // smooth inputs
      scrollSmooth += (getScrollProgress() - scrollSmooth) * 0.06;
      mouse.sx += (mouse.x - mouse.sx) * 0.04;
      mouse.sy += (mouse.y - mouse.sy) * 0.04;

      const drift = reduceMotion ? 0 : t * 0.004;
      const yaw = drift - mouse.sx * 0.035;
      const pitch = -scrollSmooth * 0.55 + mouse.sy * 0.02;

      camera.rotation.y = yaw;
      camera.rotation.x = pitch;

      bgMat.uniforms.uTime.value = t;
      starMat.uniforms.uTime.value = t;
      // keep the nebula layer glued to the star sphere
      bgMat.uniforms.uShift.value.set(yaw / FOV, pitch / FOV);

      // meteors
      for (const m of meteors) {
        if (!m.mesh.visible) {
          m.nextAt -= dt;
          if (m.nextAt <= 0) {
            spawnMeteor(m);
            m.nextAt = 5 + Math.random() * 12;
          }
        } else {
          m.life += dt;
          const k = m.life / m.dur;
          m.mesh.position.x += m.vx * dt * 0.5;
          m.mesh.position.y += m.vy * dt * 0.5;
          m.mat.uniforms.uAlpha.value = Math.sin(Math.min(k, 1) * Math.PI) * 0.9;
          if (k >= 1) m.mesh.visible = false;
        }
      }

      renderer.render(scene, camera);
    };

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running) {
        running = true;
        clock.getDelta();
        tick();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    tick();

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMouse);
      starGeo.dispose();
      starMat.dispose();
      bgMat.dispose();
      bg.geometry.dispose();
      meteors.forEach((m) => {
        m.mesh.geometry.dispose();
        m.mat.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, [starCount]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        // shown instantly and kept if WebGL is unavailable
        background:
          "radial-gradient(ellipse at 70% 20%, #1a1236 0%, #080b1c 45%, #02030a 100%)",
      }}
    />
  );
}
