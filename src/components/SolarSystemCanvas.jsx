import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createSaturn } from '../utils/createSaturn';
import { createNeptune } from '../utils/createNeptune';

/**
 * Spatial layout for each of the 12 portfolio sections along the Solar System.
 * - `d`: orbital distance from Sun (origin)
 * - `th`: orbital angle (radians) creating a sweeping curved fly-through path
 * - `r`: normalized half-size of the loaded GLB/GLTF model in Three.js world units
 * - `align`: 'left' | 'right' | 'center' | 'dual' matching the section UI layout
 */
const BODY_LAYOUT = [
  { key: 'sun', d: 0, th: 0, r: 4.3, align: 'left', spinMul: 0.45, camDist: 3.95, arcLift: 5.0 },
  { key: 'mercury', d: 22, th: 0.45, r: 2.15, align: 'right', spinMul: 1.05, camDist: 3.6, arcLift: 4.5 },
  { key: 'venus', d: 36, th: 1.12, r: 2.2, align: 'right', spinMul: 0.9, camDist: 3.6, arcLift: 5.0 },
  { key: 'earth', d: 52, th: 1.78, r: 2.1, align: 'center', spinMul: 0.95, camDist: 5.3, arcLift: 5.5 },
  { key: 'mars', d: 68, th: 2.44, r: 2.35, align: 'left', spinMul: 1.0, camDist: 3.65, arcLift: 5.5 },
  {
    key: 'rocket',
    d: 86,
    th: 3.1,
    r: 2.95,
    align: 'right',
    spinMul: 0.65,
    camDist: 3.6,
    arcLift: 6.0,
    tiltX: 0.22,
    tiltZ: -Math.PI / 2,
    faceCamera: true,
    spinMode: 'rollX',
  },
  {
    key: 'spaceship',
    d: 106,
    th: 3.76,
    r: 2.95,
    align: 'left',
    spinMul: 0.65,
    camDist: 3.7,
    arcLift: 6.0,
    tiltX: 0.24,
    faceCamera: true,
    spinMode: 'sway',
    yawOffset: 0.45,
  },
  { key: 'jupiter', d: 128, th: 4.42, r: 3.0, align: 'right', spinMul: 0.85, camDist: 3.7, arcLift: 6.5 },
  {
    key: 'saturn',
    d: 152,
    th: 5.08,
    r: 4.65,
    align: 'left',
    spinMul: 1.0,
    camDist: 3.0,
    lookOffsetMul: 0.92,
    arcLift: 6.5,
    faceCamera: true,
    spinMode: 'shader',
  },
  { key: 'uranus', d: 178, th: 5.74, r: 2.35, align: 'dual', spinMul: 0.9, camDist: 5.65, arcLift: 7.0 },
  {
    key: 'neptune',
    d: 204,
    th: 6.4,
    r: 4.4,
    align: 'left',
    spinMul: 1.0,
    camDist: 3.1,
    lookOffsetMul: 0.94,
    arcLift: 6.5,
    faceCamera: true,
    spinMode: 'shader',
  },
  {
    key: 'pluto',
    d: 230,
    th: 7.06,
    r: 2.55,
    align: 'right',
    spinMul: 0.75,
    camDist: 3.8,
    arcLift: 6.0,
    floatBob: true,
    faceCamera: true,
    spinMode: 'sway',
    yawOffset: -0.22,
  },
];

const HYPERSPACE_VERT = /* glsl */ `
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const HYPERSPACE_FRAG = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vUv;
  varying float vDepth;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    float angle = vUv.x * 6.2831853;
    float along = vUv.y;

    // Seamless circular UV coords so there is no cylinder seam
    vec2 flowA = vec2(cos(angle) * 3.2, sin(angle) * 3.2) + vec2(0.0, along * 14.0 - uTime * 5.2);
    vec2 flowB = vec2(cos(angle * 2.0 + 1.1) * 5.0, sin(angle * 2.0 + 1.1) * 5.0) + vec2(uTime * 0.4, along * 24.0 - uTime * 8.4);

    float s1 = pow(noise(vec2(angle * 6.0, along * 6.0 - uTime * 4.5)), 2.2);
    float s2 = pow(noise(flowA * 1.4), 2.4);
    float s3 = pow(noise(flowB * 1.6), 3.0);

    // Longitudinal tunnel envelope: soft fade near lens and deep vanishing point
    float env = smoothstep(0.02, 0.25, along) * smoothstep(1.0, 0.55, along);

    vec3 cyanWarp = vec3(0.10, 0.88, 0.82);
    vec3 violetWarp = vec3(0.48, 0.26, 0.96);
    vec3 coreWhite = vec3(0.85, 0.96, 1.0);
    vec3 col = mix(violetWarp, cyanWarp, s2) * (s1 * 0.75 + s2 * 0.95);
    col += coreWhite * s3 * 1.25;

    float alpha = clamp((s1 * 0.45 + s2 * 0.55 + s3 * 0.65) * env * uIntensity, 0.0, 0.95);
    gl_FragColor = vec4(col * uIntensity, alpha);
  }
`;

function computeSectionMids(scroller, rowRefs) {
  const scrollerRect = scroller.getBoundingClientRect();
  return rowRefs.current.map((el) => {
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    return rect.top - scrollerRect.top + scroller.scrollTop + rect.height / 2;
  });
}

function createGlowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    grad.addColorStop(0.26, 'rgba(255, 255, 255, 0.48)');
    grad.addColorStop(0.62, 'rgba(255, 255, 255, 0.12)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNebulaCloudTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Multi-lobe painterly cloud alpha mask so nebulae look wispy and organic
    const puffs = [
      [0.5, 0.5, 0.48, 0.55],
      [0.36, 0.42, 0.32, 0.42],
      [0.64, 0.56, 0.34, 0.38],
      [0.48, 0.65, 0.28, 0.35],
    ];
    puffs.forEach(([cx, cy, r, a]) => {
      const grad = ctx.createRadialGradient(
        cx * size,
        cy * size,
        0,
        cx * size,
        cy * size,
        r * size
      );
      grad.addColorStop(0, `rgba(255, 255, 255, ${a})`);
      grad.addColorStop(0.45, `rgba(255, 255, 255, ${a * 0.42})`);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAsteroidGeometry() {
  const geo = new THREE.DodecahedronGeometry(1, 1);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Deterministic bumpy faceted asteroid relief using vertex coords
    const bump =
      0.78 +
      0.22 * Math.sin(v.x * 3.7 + v.y * 2.3) +
      0.14 * Math.cos(v.z * 4.1 - v.x * 1.9);
    v.multiplyScalar(bump);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createBackdropGlow(parent, radius, colorHex, glowTexture, spriteScale = 2.35, opacity = 0.11) {
  const spriteMat = new THREE.SpriteMaterial({
    map: glowTexture,
    color: new THREE.Color(colorHex || '#19E2C8'),
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: true,
  });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.setScalar(radius * spriteScale);
  parent.add(sprite);
  return sprite;
}

function normalizeAndAttachModel(gltf, parentGroup, targetRadius, cfg = {}, maxAnisotropy = 8) {
  const {
    tiltX = 0,
    tiltZ = 0,
    yawOffset = 0,
    centerMeshName = null,
    ignoreScaleName = null,
  } = cfg;
  const raw = gltf.scene;
  raw.updateMatrixWorld(true);

  let centerObj = null;
  if (centerMeshName) {
    raw.traverse((obj) => {
      if (!centerObj && obj.name?.toLowerCase().includes(centerMeshName.toLowerCase())) {
        centerObj = obj;
      }
    });
  }
  const initialBox = new THREE.Box3().setFromObject(centerObj || raw);
  const initialCenter = initialBox.getCenter(new THREE.Vector3());
  raw.position.sub(initialCenter);

  const pivot = new THREE.Group();
  pivot.rotation.set(tiltX, yawOffset, tiltZ);
  pivot.add(raw);
  pivot.updateMatrixWorld(true);

  const scaleBox = new THREE.Box3();
  if (ignoreScaleName) {
    const tmpBox = new THREE.Box3();
    raw.traverse((child) => {
      if (!child.isMesh) return;
      if (child.name?.toLowerCase().includes(ignoreScaleName.toLowerCase())) return;
      tmpBox.setFromObject(child);
      scaleBox.union(tmpBox);
    });
  }
  if (scaleBox.isEmpty()) {
    scaleBox.setFromObject(pivot);
  }

  const rotatedSize = scaleBox.getSize(new THREE.Vector3());
  const maxDim = Math.max(rotatedSize.x, rotatedSize.y, rotatedSize.z, 0.0001);
  const scaleFactor = (targetRadius * 2) / maxDim;
  pivot.scale.setScalar(scaleFactor);

  pivot.updateMatrixWorld(true);
  const reCenterBox = new THREE.Box3().setFromObject(centerObj || pivot);
  const finalCenter = reCenterBox.getCenter(new THREE.Vector3());
  pivot.position.sub(finalCenter);

  // Preserve original vibrant planet/craft colors and maximize texture sharpness
  raw.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = false;
    child.receiveShadow = false;
    const mats = Array.isArray(child.material) ? child.material : [child.material];
    mats.forEach((m) => {
      if (!m) return;
      if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;
      if (m.emissiveMap) m.emissiveMap.colorSpace = THREE.SRGBColorSpace;
      ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'bumpMap'].forEach(
        (key) => {
          if (m[key]) {
            m[key].anisotropy = maxAnisotropy;
            m[key].needsUpdate = true;
          }
        }
      );
      if ('envMapIntensity' in m) {
        m.envMapIntensity = (m.metalness || 0) > 0.2 ? 1.35 : 0.55;
      }
      m.needsUpdate = true;
    });
  });

  parentGroup.add(pivot);
}

export default function SolarSystemCanvas({
  items,
  moonModel,
  scrollContainerRef,
  rowRefs,
  hasEntered,
  onSelectSection,
  onActiveSectionChange,
}) {
  const mountRef = useRef(null);
  const tipRef = useRef(null);
  const barRef = useRef(null);
  const callbacksRef = useRef({ onSelectSection, onActiveSectionChange });
  const enteredRef = useRef(Boolean(hasEntered));
  const entryStartMsRef = useRef(0);
  const startModelLoadRef = useRef(null);

  useEffect(() => {
    callbacksRef.current = { onSelectSection, onActiveSectionChange };
  }, [onSelectSection, onActiveSectionChange]);

  useEffect(() => {
    if (hasEntered) {
      if (!enteredRef.current || entryStartMsRef.current === 0) {
        entryStartMsRef.current = performance.now();
      }
      enteredRef.current = true;
      startModelLoadRef.current?.();
    }
  }, [hasEntered]);

  useEffect(() => {
    const mount = mountRef.current;
    const scroller = scrollContainerRef.current;
    if (!mount || !scroller) return undefined;

    let renderer;
    let envRT = null;
    let glowTexture = null;
    let nebulaTexture = null;
    let running = true;
    let rafId = 0;
    let settleTimer = null;

    const scene = new THREE.Scene();

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    try {
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const small = window.innerWidth < 768;
      const maxAnisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy?.() || 8);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.NeutralToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;';
      mount.appendChild(renderer.domElement);

      const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 1500);

      // Neutral studio IBL matching <model-viewer> so every model keeps true hues without glare
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envRT = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.85;
      roomEnv.dispose();
      pmrem.dispose();

      glowTexture = createGlowTexture();
      nebulaTexture = createNebulaCloudTexture();
      const glowSprites = [];

      // Even wrap lighting: full crater/continent/band clarity with soft natural limb depth
      const ambientLight = new THREE.AmbientLight('#ffffff', 0.52);
      scene.add(ambientLight);

      const hemiLight = new THREE.HemisphereLight('#ffffff', '#6d82a8', 0.85);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight('#fffcf5', 0.95);
      keyLight.position.set(20, 35, 30);
      scene.add(keyLight);
      scene.add(keyLight.target);

      const fillLight = new THREE.DirectionalLight('#e2efff', 0.55);
      fillLight.position.set(-16, 10, 24);
      scene.add(fillLight);
      scene.add(fillLight.target);

      const rimLight = new THREE.DirectionalLight('#7cefe2', 0.62);
      rimLight.position.set(-18, -14, -22);
      scene.add(rimLight);
      scene.add(rimLight.target);

      const loader = new GLTFLoader();
      const mixers = [];
      const bodies = [];
      const hitMeshes = [];
      let moonSpinGroup = null;
      let saturnProcedural = null;
      let neptuneProcedural = null;
      const pendingModelLoads = [];
      let modelsStarted = false;

      // =========================================================================
      // CINEMATIC HYPERSPACE SPACE-ENTRY RIG (Camera-local tunnel + world travel)
      // =========================================================================
      const tunnelRig = new THREE.Group();
      tunnelRig.visible = !still;
      scene.add(tunnelRig);

      // 1. Volumetric GLSL Warp-Speed Hyperspace Tunnel Cylinder
      const tunnelGeo = new THREE.CylinderGeometry(28, 12, 160, 48, 1, true);
      tunnelGeo.rotateX(Math.PI / 2); // Align open tunnel along camera -Z axis
      const tunnelUniforms = {
        uTime: { value: 0 },
        uIntensity: { value: 0 },
      };
      const tunnelMat = new THREE.ShaderMaterial({
        vertexShader: HYPERSPACE_VERT,
        fragmentShader: HYPERSPACE_FRAG,
        uniforms: tunnelUniforms,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        depthWrite: false,
      });
      const tunnelMesh = new THREE.Mesh(tunnelGeo, tunnelMat);
      tunnelMesh.position.z = -72;
      tunnelMesh.frustumCulled = false;
      tunnelRig.add(tunnelMesh);

      // 2. Motion-Blurred Warp Star Streaks (radial high-speed light trails)
      const streakCount = still ? 0 : small ? 220 : 420;
      let streakLines = null;
      let streakMat = null;
      const streakSeeds = [];
      if (streakCount > 0) {
        const positions = new Float32Array(streakCount * 6);
        const colors = new Float32Array(streakCount * 6);
        const palette = [
          new THREE.Color('#ffffff'),
          new THREE.Color('#7cefe2'),
          new THREE.Color('#60a5fa'),
          new THREE.Color('#c4b5fd'),
          new THREE.Color('#fde68a'),
        ];
        for (let s = 0; s < streakCount; s++) {
          const a = Math.random() * Math.PI * 2;
          const r = 2.8 + Math.pow(Math.random(), 0.72) * 32;
          const z = -6 - Math.random() * 145;
          streakSeeds.push({
            x: Math.cos(a) * r,
            y: Math.sin(a) * r,
            z,
            speed: 70 + Math.random() * 85,
          });
          const c = palette[s % palette.length];
          colors.set([c.r, c.g, c.b, c.r * 0.08, c.g * 0.08, c.b * 0.08], s * 6);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        streakMat = new THREE.LineBasicMaterial({
          vertexColors: true,
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        streakLines = new THREE.LineSegments(geo, streakMat);
        streakLines.frustumCulled = false;
        tunnelRig.add(streakLines);
      }

      // 3. Deep Starfield Glowing Particles & Fine Cosmic Dust Motes
      const particleCount = still ? 0 : small ? 220 : 420;
      let dustPoints = null;
      let dustMat = null;
      const dustSeeds = [];
      if (particleCount > 0) {
        const dPos = new Float32Array(particleCount * 3);
        const dCol = new Float32Array(particleCount * 3);
        const sparkPalette = [
          new THREE.Color('#ffffff'),
          new THREE.Color('#9ef8ec'),
          new THREE.Color('#bfdbfe'),
          new THREE.Color('#f5d0fe'),
          new THREE.Color('#fef08a'),
        ];
        for (let s = 0; s < particleCount; s++) {
          const a = Math.random() * Math.PI * 2;
          const r = 1.8 + Math.pow(Math.random(), 0.78) * 28;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          const z = -2 - Math.random() * 120;
          dustSeeds.push({ x, y, z, speed: 42 + Math.random() * 58 });
          dPos.set([x, y, z], s * 3);
          const c = sparkPalette[s % sparkPalette.length];
          const b = 0.45 + Math.random() * 0.55;
          dCol.set([c.r * b, c.g * b, c.b * b], s * 3);
        }
        const dGeo = new THREE.BufferGeometry();
        dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
        dGeo.setAttribute('color', new THREE.BufferAttribute(dCol, 3));
        dustMat = new THREE.PointsMaterial({
          map: glowTexture,
          size: small ? 0.55 : 0.7,
          sizeAttenuation: true,
          vertexColors: true,
          transparent: true,
          opacity: 0.88,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        dustPoints = new THREE.Points(dGeo, dustMat);
        dustPoints.frustumCulled = false;
        tunnelRig.add(dustPoints);
      }

      // 4. Colorful Nebula Clouds racing past the flanks along the approach corridor
      const nebulaSprites = [];
      if (!still) {
        const nebulaColors = ['#06b6d4', '#8b5cf6', '#ec4899', '#3b82f6', '#f59e0b'];
        const cloudCount = small ? 10 : 18;
        for (let n = 0; n < cloudCount; n++) {
          const a = (n / cloudCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
          const rad = 11 + Math.random() * 16;
          const z = -14 - (n / cloudCount) * 145;
          const baseScale = 22 + Math.random() * 16;
          const spMat = new THREE.SpriteMaterial({
            map: nebulaTexture,
            color: new THREE.Color(nebulaColors[n % nebulaColors.length]),
            transparent: true,
            opacity: 0.34,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          const sp = new THREE.Sprite(spMat);
          sp.position.set(Math.cos(a) * rad, Math.sin(a) * rad, z);
          sp.scale.set(baseScale * 1.35, baseScale, 1);
          tunnelRig.add(sp);
          nebulaSprites.push({
            sprite: sp,
            baseOpacity: 0.24 + Math.random() * 0.16,
            speed: 36 + Math.random() * 18,
            rad,
            angle: a,
          });
        }
      }

      // 5. Floating Rocky Asteroids (InstancedMesh tumbling past the left/right periphery)
      const asteroidCount = still ? 0 : small ? 24 : 48;
      let asteroidMesh = null;
      const asteroidSeeds = [];
      const dummyObj = new THREE.Object3D();
      if (asteroidCount > 0) {
        const astGeo = createAsteroidGeometry();
        const astMat = new THREE.MeshStandardMaterial({
          color: '#7c7872',
          roughness: 0.88,
          metalness: 0.15,
          transparent: true,
          opacity: 1,
        });
        asteroidMesh = new THREE.InstancedMesh(astGeo, astMat, asteroidCount);
        asteroidMesh.frustumCulled = false;
        for (let k = 0; k < asteroidCount; k++) {
          const a = Math.random() * Math.PI * 2;
          const rad = 5.4 + Math.random() * 17.5;
          const z = -8 - Math.random() * 135;
          const scale = 0.28 + Math.pow(Math.random(), 1.6) * 0.92;
          asteroidSeeds.push({
            x: Math.cos(a) * rad,
            y: Math.sin(a) * rad,
            z,
            speed: 44 + Math.random() * 34,
            scale,
            rx: Math.random() * Math.PI,
            ry: Math.random() * Math.PI,
            rz: Math.random() * Math.PI,
            vrx: (Math.random() - 0.5) * 2.4,
            vry: (Math.random() - 0.5) * 2.4,
          });
          dummyObj.position.set(Math.cos(a) * rad, Math.sin(a) * rad, z);
          dummyObj.scale.setScalar(scale);
          dummyObj.updateMatrix();
          asteroidMesh.setMatrixAt(k, dummyObj.matrix);
        }
        asteroidMesh.instanceMatrix.needsUpdate = true;
        tunnelRig.add(asteroidMesh);
      }

      // =========================================================================
      // SOLAR SYSTEM ORBITAL STATIONS (ALL 13 EXISTING GLB/GLTF MODELS)
      // =========================================================================
      BODY_LAYOUT.forEach((cfg, idx) => {
        const item = items[idx] || {};
        const pos = new THREE.Vector3(Math.cos(cfg.th) * cfg.d, 0, Math.sin(cfg.th) * cfg.d);

        const anchor = new THREE.Group();
        anchor.position.copy(pos);
        if (cfg.faceCamera && cfg.d > 0) {
          anchor.rotation.y = Math.PI / 2 - cfg.th;
        }
        scene.add(anchor);

        let orbitLine = null;
        if (cfg.d > 0) {
          const ringPts = Array.from({ length: 160 }, (_, k) => {
            const a = (k / 160) * Math.PI * 2;
            return new THREE.Vector3(Math.cos(a) * cfg.d, 0, Math.sin(a) * cfg.d);
          });
          orbitLine = new THREE.LineLoop(
            new THREE.BufferGeometry().setFromPoints(ringPts),
            new THREE.LineBasicMaterial({
              color: item.glow || '#8b5cf6',
              transparent: true,
              opacity: 0.07,
            })
          );
          scene.add(orbitLine);
        }

        if (cfg.align === 'dual') {
          const uRadial = pos.clone().normalize();
          const uTangent = new THREE.Vector3(-uRadial.z, 0, uRadial.x);
          const uranusOffset = window.innerWidth <= 1024 ? 3.1 : 6.45;
          const moonOffset = window.innerWidth <= 1024 ? 2.9 : 5.75;

          const uranusMount = new THREE.Group();
          uranusMount.position.copy(uTangent).multiplyScalar(uranusOffset);
          anchor.add(uranusMount);

          const uranusSpin = new THREE.Group();
          uranusMount.add(uranusSpin);

          const uranusGlow = createBackdropGlow(
            uranusMount,
            cfg.r,
            item.glow || '#7FCDCD',
            glowTexture,
            2.35,
            0.12
          );
          glowSprites.push({ sprite: uranusGlow, mount: uranusMount, radius: cfg.r });

          const placeholder = new THREE.Mesh(
            new THREE.SphereGeometry(cfg.r * 0.55, 20, 16),
            new THREE.MeshBasicMaterial({ color: item.glow || '#7FCDCD', transparent: true, opacity: 0.35 })
          );
          uranusSpin.add(placeholder);

          const hitMesh = new THREE.Mesh(
            new THREE.SphereGeometry(cfg.r * 1.15, 12, 12),
            new THREE.MeshBasicMaterial({ visible: false })
          );
          hitMesh.userData = { index: idx, name: item.name || 'Uranus', desc: item.sub || 'Milestones' };
          uranusMount.add(hitMesh);
          hitMeshes.push(hitMesh);

          if (item.modelSrc) {
            pendingModelLoads.push(() => {
              loader.load(
                item.modelSrc,
                (gltf) => {
                  uranusSpin.remove(placeholder);
                  normalizeAndAttachModel(gltf, uranusSpin, cfg.r, cfg, maxAnisotropy);
                  if (gltf.animations?.length) {
                    const mixer = new THREE.AnimationMixer(gltf.scene);
                    gltf.animations.forEach((clip) => mixer.clipAction(clip).play());
                    mixers.push(mixer);
                  }
                },
                undefined,
                () => {}
              );
            });
          }

          const moonMount = new THREE.Group();
          moonMount.position.copy(uTangent).multiplyScalar(-moonOffset);
          anchor.add(moonMount);

          const moonGlow = createBackdropGlow(
            moonMount,
            cfg.r * 0.94,
            moonModel?.glow || '#CBD5E1',
            glowTexture,
            2.35,
            0.11
          );
          glowSprites.push({ sprite: moonGlow, mount: moonMount, radius: cfg.r * 0.94 });

          moonSpinGroup = new THREE.Group();
          moonMount.add(moonSpinGroup);

          const moonPlaceholder = new THREE.Mesh(
            new THREE.SphereGeometry(cfg.r * 0.45, 20, 16),
            new THREE.MeshBasicMaterial({ color: moonModel?.glow || '#CBD5E1', transparent: true, opacity: 0.35 })
          );
          moonSpinGroup.add(moonPlaceholder);

          const moonHit = new THREE.Mesh(
            new THREE.SphereGeometry(cfg.r * 1.05, 12, 12),
            new THREE.MeshBasicMaterial({ visible: false })
          );
          moonHit.userData = { index: idx, name: moonModel?.name || 'Moon', desc: item.sub || 'Milestones' };
          moonMount.add(moonHit);
          hitMeshes.push(moonHit);

          if (moonModel?.modelSrc) {
            pendingModelLoads.push(() => {
              loader.load(
                moonModel.modelSrc,
                (gltf) => {
                  moonSpinGroup.remove(moonPlaceholder);
                  normalizeAndAttachModel(gltf, moonSpinGroup, cfg.r * 0.94, {}, maxAnisotropy);
                },
                undefined,
                () => {}
              );
            });
          }

          bodies.push({
            cfg,
            pos,
            anchor,
            spinGroup: uranusSpin,
            uranusMount,
            moonMount,
            orbitLine,
            baseY: 0,
          });
        } else if (cfg.key === 'sun') {
          // Hero Sun is rendered directly via the React <Sun /> component from sun/Sun.jsx
          const spinGroup = new THREE.Group();
          anchor.add(spinGroup);
          bodies.push({ cfg, pos, anchor, spinGroup, orbitLine, baseY: 0 });
        } else if (cfg.key === 'saturn') {
          const spinGroup = new THREE.Group();
          anchor.add(spinGroup);

          const bodyGlow = createBackdropGlow(
            anchor,
            cfg.r,
            item.glow || '#D4C090',
            glowTexture,
            2.35,
            0.1
          );
          glowSprites.push({ sprite: bodyGlow, mount: anchor, radius: cfg.r });

          saturnProcedural = createSaturn({ targetRadius: cfg.r });
          spinGroup.add(saturnProcedural.group);

          const hitMesh = new THREE.Mesh(
            new THREE.SphereGeometry(cfg.r * 1.1, 12, 12),
            new THREE.MeshBasicMaterial({ visible: false })
          );
          hitMesh.userData = {
            index: idx,
            name: item.name || 'Saturn',
            desc: item.sub || '',
          };
          anchor.add(hitMesh);
          hitMeshes.push(hitMesh);

          bodies.push({ cfg, pos, anchor, spinGroup, orbitLine, baseY: 0 });
        } else if (cfg.key === 'neptune') {
          const spinGroup = new THREE.Group();
          anchor.add(spinGroup);

          const bodyGlow = createBackdropGlow(
            anchor,
            cfg.r,
            item.glow || '#5B8EE6',
            glowTexture,
            2.35,
            0.1
          );
          glowSprites.push({ sprite: bodyGlow, mount: anchor, radius: cfg.r });

          neptuneProcedural = createNeptune({ targetRadius: cfg.r });
          spinGroup.add(neptuneProcedural.group);

          const hitMesh = new THREE.Mesh(
            new THREE.SphereGeometry(cfg.r * 1.08, 12, 12),
            new THREE.MeshBasicMaterial({ visible: false })
          );
          hitMesh.userData = {
            index: idx,
            name: item.name || 'Neptune',
            desc: item.sub || '',
          };
          anchor.add(hitMesh);
          hitMeshes.push(hitMesh);

          bodies.push({ cfg, pos, anchor, spinGroup, orbitLine, baseY: 0 });
        } else {
          const spinGroup = new THREE.Group();
          anchor.add(spinGroup);

          const bodyGlow = createBackdropGlow(
            anchor,
            cfg.r,
            item.glow || '#19E2C8',
            glowTexture,
            2.35,
            0.11
          );
          glowSprites.push({ sprite: bodyGlow, mount: anchor, radius: cfg.r });

          const placeholder = new THREE.Mesh(
            new THREE.SphereGeometry(cfg.r * 0.55, 20, 16),
            new THREE.MeshBasicMaterial({
              color: item.glow || '#19E2C8',
              transparent: true,
              opacity: 0.32,
            })
          );
          spinGroup.add(placeholder);

          const hitMesh = new THREE.Mesh(
            new THREE.SphereGeometry(cfg.r * 1.15, 12, 12),
            new THREE.MeshBasicMaterial({ visible: false })
          );
          hitMesh.userData = {
            index: idx,
            name: item.name || cfg.key,
            desc: item.sub || '',
          };
          anchor.add(hitMesh);
          hitMeshes.push(hitMesh);

          if (item.modelSrc) {
            pendingModelLoads.push(() => {
              loader.load(
                item.modelSrc,
                (gltf) => {
                  spinGroup.remove(placeholder);
                  normalizeAndAttachModel(gltf, spinGroup, cfg.r, cfg, maxAnisotropy);
                  if (gltf.animations?.length) {
                    const mixer = new THREE.AnimationMixer(gltf.scene);
                    gltf.animations.forEach((clip) => mixer.clipAction(clip).play());
                    mixers.push(mixer);
                  }
                },
                undefined,
                () => {}
              );
            });
          }

          bodies.push({ cfg, pos, anchor, spinGroup, orbitLine, baseY: 0 });
        }
      });

      const triggerModelLoads = () => {
        if (modelsStarted) return;
        modelsStarted = true;
        pendingModelLoads.forEach((fn) => fn());
      };
      startModelLoadRef.current = triggerModelLoads;
      if (enteredRef.current) {
        triggerModelLoads();
      }

      // Subtle asteroid belt around Mars->Earth->Rocket corridor
      const dustPts = [];
      for (let i = 0; i < (small ? 260 : 650); i++) {
        const a = Math.random() * Math.PI * 2;
        const dist = 54 + (Math.random() - 0.5) * 14;
        dustPts.push(Math.cos(a) * dist, (Math.random() - 0.5) * 3.2, Math.sin(a) * dist);
      }
      const beltGeo = new THREE.BufferGeometry();
      beltGeo.setAttribute('position', new THREE.Float32BufferAttribute(dustPts, 3));
      const beltPoints = new THREE.Points(
        beltGeo,
        new THREE.PointsMaterial({ color: '#9ab4d6', size: 0.16, transparent: true, opacity: 0.55 })
      );
      scene.add(beltPoints);

      // Camera keyframes matching section layout (Solaris-style radial/tangent framing)
      let keyframes = [];
      let sectionMids = [];
      let activeBaseFov = window.innerWidth < window.innerHeight ? 46 : 42;

      const buildKeyframes = () => {
        const w = window.innerWidth;
        const h = window.innerHeight || 1;
        const aspect = w / h;
        const compact = w <= 1024;
        const narrow = w < h;
        const phone = w <= 640;

        activeBaseFov = narrow ? 46 : 42;
        camera.aspect = aspect;
        camera.fov = activeBaseFov;
        camera.updateProjectionMatrix();

        const uranusBody = bodies[9];
        if (uranusBody?.uranusMount && uranusBody?.moonMount) {
          const uRadial = uranusBody.pos.clone().normalize();
          const uTangent = new THREE.Vector3(-uRadial.z, 0, uRadial.x);
          const uranusOffset = phone ? 2.25 : compact ? 3.1 : 6.45;
          const moonOffset = phone ? 2.15 : compact ? 2.9 : 5.75;
          uranusBody.uranusMount.position.copy(uTangent).multiplyScalar(uranusOffset);
          uranusBody.moonMount.position.copy(uTangent).multiplyScalar(-moonOffset);
        }

        keyframes = bodies.map((body, idx) => {
          const { cfg, pos } = body;
          const r = cfg.r;
          const u = idx === 0 ? new THREE.Vector3(0, 0, 1) : pos.clone().normalize();
          const v = new THREE.Vector3(-u.z, 0, u.x);

          const distScale =
            (narrow ? (cfg.align === 'dual' ? 1.72 : 1.48) : 1.0) * cfg.camDist;
          const tangentMul =
            compact
              ? 0.15
              : cfg.align === 'dual'
                ? 0
                : cfg.align === 'center'
                  ? 0.08
                  : cfg.faceCamera
                    ? 0.18
                    : 0.72;
          const heightMul = compact ? 0.34 : cfg.align === 'center' ? 0.42 : cfg.faceCamera ? 0.55 : 0.78;
          const camPos = pos
            .clone()
            .addScaledVector(u, r * distScale)
            .addScaledVector(v, r * tangentMul);
          camPos.y += r * heightMul;

          const forward = pos.clone().sub(camPos).normalize();
          const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

          const look = pos.clone();
          if (compact) {
            // Frame model cleanly in upper viewport stage below mobile top HUD & above card
            look.y -= r * (cfg.align === 'center' ? 0.18 : 0.52);
          } else if (cfg.align === 'left') {
            look.addScaledVector(right, r * (cfg.lookOffsetMul ?? 1.42));
          } else if (cfg.align === 'right') {
            look.addScaledVector(right, -r * (cfg.lookOffsetMul ?? 1.42));
          } else if (cfg.align === 'center') {
            // Aim slightly higher above Mars so Mars sits cleanly below "Building the Universe"
            look.y += r * 0.62;
          } else if (cfg.align === 'dual') {
            look.y -= r * 0.08;
          }

          return { pos: camPos, look };
        });

        sectionMids = computeSectionMids(scroller, rowRefs);
      };

      const handleResize = () => {
        renderer.setSize(window.innerWidth, window.innerHeight, false);
        buildKeyframes();
      };

      buildKeyframes();
      window.addEventListener('resize', handleResize);

      // Solar-system raycasting (hover tooltip on desktop + tap/click-to-scroll everywhere)
      const isTouch = window.matchMedia('(pointer: coarse)').matches;
      const raycaster = new THREE.Raycaster();
      const mouse = new THREE.Vector2(9, 9);
      let pointerX = 0;
      let pointerY = 0;
      let hoveredHit = null;

      const interactiveSelector =
        'a, button, input, textarea, select, label, .glass-panel, .about-stat-card, .top-hud, .skill-float-node, .pagination-bar, .lc-panel, .resume-modal-sheet, .resume-modal-backdrop';

      const updateMouse = (e) => {
        mouse.set((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
        pointerX = e.clientX;
        pointerY = e.clientY;
      };

      const handlePointerMove = (e) => {
        if (isTouch || e.target?.closest?.(interactiveSelector)) {
          mouse.set(9, 9);
          return;
        }
        updateMouse(e);
      };

      const pickModel = () => {
        if (isTouch || mouse.x > 2) {
          hoveredHit = null;
        } else {
          raycaster.setFromCamera(mouse, camera);
          const hit = raycaster.intersectObjects(hitMeshes, false)[0];
          hoveredHit = hit?.object || null;
        }

        bodies.forEach((b, idx) => {
          const isHit = hoveredHit?.userData?.index === idx;
          b.spinGroup.scale.setScalar(isHit ? 1.07 : 1);
          if (b.orbitLine) b.orbitLine.material.opacity = isHit ? 0.52 : 0.07;
        });

        const tipEl = tipRef.current;
        if (tipEl) {
          tipEl.style.display = !isTouch && hoveredHit ? 'block' : 'none';
          if (!isTouch && hoveredHit) {
            tipEl.textContent = `${hoveredHit.userData.name} · ${hoveredHit.userData.desc}`;
            tipEl.style.left = `${Math.min(pointerX + 14, window.innerWidth - 260)}px`;
            tipEl.style.top = `${Math.min(pointerY + 14, window.innerHeight - 48)}px`;
          }
        }
        document.body.style.cursor = !isTouch && hoveredHit ? 'pointer' : '';
      };

      const handleClick = (e) => {
        if (e.target?.closest?.(interactiveSelector)) return;
        updateMouse(e);
        raycaster.setFromCamera(mouse, camera);
        const hit = raycaster.intersectObjects(hitMeshes, false)[0]?.object || null;
        if (hit && typeof hit.userData?.index === 'number') {
          callbacksRef.current.onSelectSection?.(hit.userData.index);
        }
      };

      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('click', handleClick);

      // Deep-space hyperspace start point curving rapidly into the sunlit Solar System
      const entryStart = keyframes[0]
        ? keyframes[0].pos.clone().add(new THREE.Vector3(24, 30, 128))
        : new THREE.Vector3(24, 36, 145);
      const entryMid = keyframes[0]
        ? keyframes[0].pos.clone().add(new THREE.Vector3(10, 9, 36))
        : new THREE.Vector3(10, 14, 52);
      const entryLookStart = new THREE.Vector3(0, 1.5, 0);
      const camPos = still
        ? (keyframes[0]?.pos.clone() || new THREE.Vector3(0, 6, 24))
        : entryStart.clone();
      const camLook = still
        ? (keyframes[0]?.look.clone() || new THREE.Vector3())
        : entryLookStart.clone();
      if (!still) {
        camera.fov = activeBaseFov + 14;
        camera.updateProjectionMatrix();
      }

      const clock = new THREE.Clock();
      let lastReportedIdx = -1;
      const entryDurSec = 3.2;
      const tmpWorld = new THREE.Vector3();
      const tmpAway = new THREE.Vector3();

      const tick = () => {
        if (!running) return;
        rafId = requestAnimationFrame(tick);

        const dt = Math.min(clock.getDelta(), 0.05);
        const elapsed = still ? 0 : clock.elapsedTime;
        const entryElapsed = enteredRef.current
          ? (performance.now() - entryStartMsRef.current) / 1000
          : 0;
        const entryRaw = still ? 1 : enteredRef.current ? Math.min(1, entryElapsed / entryDurSec) : 0;

        // Smooth acceleration into peak warp, then graceful orbital braking into the Solar System
        const travelEase =
          entryRaw < 0.5
            ? 4 * entryRaw * entryRaw * entryRaw
            : 1 - Math.pow(-2 * entryRaw + 2, 3) / 2;

        // Warp-speed bell curve peaking around t=0.35..0.55 and dissolving cleanly by t=0.82
        const warpBell =
          still || !enteredRef.current || entryRaw >= 0.88
            ? 0
            : Math.sin(Math.min(1, entryRaw / 0.88) * Math.PI);
        const warpPower = Math.pow(warpBell, 1.2);

        if (!still) {
          const targetFov = activeBaseFov + (1 - travelEase) * 8 + warpPower * (small ? 28 : 36);
          if (Math.abs(camera.fov - targetFov) > 0.04) {
            camera.fov = targetFov;
            camera.updateProjectionMatrix();
          }
        }

        mixers.forEach((m) => m.update(dt));

        if (sectionMids.length === 0 || (enteredRef.current && entryElapsed < 0.6)) {
          sectionMids = computeSectionMids(scroller, rowRefs);
        }

        const scrollTop = scroller.scrollTop;
        const vh = scroller.clientHeight || window.innerHeight;
        const maxScroll = Math.max(1, scroller.scrollHeight - vh);
        const y = scrollTop + vh / 2;

        let i = 0;
        while (i < bodies.length - 2 && y > (sectionMids[i + 1] ?? Infinity)) {
          i++;
        }

        const closestIdx =
          i + 1 < bodies.length && Math.abs(y - sectionMids[i + 1]) < Math.abs(y - sectionMids[i])
            ? i + 1
            : i;
        if (closestIdx !== lastReportedIdx) {
          lastReportedIdx = closestIdx;
          callbacksRef.current.onActiveSectionChange?.(closestIdx);
        }

        const startMid = sectionMids[i] ?? 0;
        const endMid = sectionMids[i + 1] ?? startMid + 1;
        const denom = Math.max(1, endMid - startMid);
        let f = Math.max(0, Math.min(1, (y - startMid) / denom));
        f = f * f * (3 - 2 * f);

        const kA = keyframes[i];
        const kB = keyframes[i + 1] || kA;
        if (kA && kB) {
          const to = kA.pos.clone().lerp(kB.pos, f);
          const arc = kA === kB ? 0 : Math.sin(f * Math.PI) * bodies[i].cfg.arcLift;
          to.y += arc;

          if (!still && mouse.x < 2) {
            to.x += mouse.x * 0.75;
            to.y += mouse.y * 0.45;
          }

          if (!still && entryRaw < 1) {
            const omt = 1 - travelEase;
            const bezierPos = entryStart
              .clone()
              .multiplyScalar(omt * omt)
              .addScaledVector(entryMid, 2 * omt * travelEase)
              .addScaledVector(to, travelEase * travelEase);
            const diveLook = entryLookStart.clone().lerp(kA.look.clone().lerp(kB.look, f), travelEase);
            camPos.copy(bezierPos);
            camLook.copy(diveLook);

            // Subtle warp turbulence shake tapering to zero as the ship emerges into calm orbit
            const turb = warpPower * 0.085;
            camera.position.set(
              camPos.x + Math.sin(elapsed * 43.0) * turb,
              camPos.y + Math.cos(elapsed * 37.0) * turb,
              camPos.z
            );
            camera.lookAt(camLook);
            camera.rotateZ(Math.sin(travelEase * Math.PI) * 0.055);
          } else {
            const lerpFactor = still ? 1 : 0.065;
            camPos.lerp(to, lerpFactor);
            camLook.lerp(kA.look.clone().lerp(kB.look, f), lerpFactor);
            camera.position.copy(camPos);
            camera.lookAt(camLook);
          }

          const lFwd = camLook.clone().sub(camPos).normalize();
          const lRight = new THREE.Vector3().crossVectors(lFwd, new THREE.Vector3(0, 1, 0)).normalize();
          const lUp = new THREE.Vector3().crossVectors(lRight, lFwd).normalize();

          keyLight.position
            .copy(camPos)
            .addScaledVector(lRight, 14)
            .addScaledVector(lUp, 15)
            .addScaledVector(lFwd, -4);
          keyLight.target.position.copy(camLook);

          fillLight.position
            .copy(camPos)
            .addScaledVector(lRight, -14)
            .addScaledVector(lUp, 5)
            .addScaledVector(lFwd, -6);
          fillLight.target.position.copy(camLook);

          rimLight.position
            .copy(camLook)
            .addScaledVector(lFwd, 18)
            .addScaledVector(lRight, -10)
            .addScaledVector(lUp, -6);
          rimLight.target.position.copy(camLook);
        }

        // Update 3D Hyperspace Tunnel, Star Streaks, Particles, Nebula Clouds, and Asteroids
        if (!still && enteredRef.current && entryRaw < 0.94) {
          const rigFade = 1 - Math.pow(Math.max(0, (entryRaw - 0.68) / 0.26), 2);
          const speedBoost = 0.45 + warpPower * 2.15;

          tunnelRig.visible = rigFade > 0.01;
          tunnelRig.position.copy(camera.position);
          tunnelRig.quaternion.copy(camera.quaternion);

          tunnelUniforms.uTime.value = elapsed;
          tunnelUniforms.uIntensity.value = Math.min(1, warpPower * 1.15) * rigFade;

          if (streakLines && streakMat) {
            const posAttr = streakLines.geometry.getAttribute('position');
            const streakLen = 0.8 + warpPower * 38;
            for (let s = 0; s < streakSeeds.length; s++) {
              const seed = streakSeeds[s];
              seed.z += seed.speed * dt * speedBoost;
              if (seed.z > 6) seed.z = -145 - Math.random() * 15;
              const i6 = s * 6;
              posAttr.array[i6] = seed.x;
              posAttr.array[i6 + 1] = seed.y;
              posAttr.array[i6 + 2] = seed.z;
              posAttr.array[i6 + 3] = seed.x;
              posAttr.array[i6 + 4] = seed.y;
              posAttr.array[i6 + 5] = seed.z - streakLen;
            }
            posAttr.needsUpdate = true;
            streakMat.opacity = (0.35 + warpPower * 0.65) * rigFade;
          }

          if (dustPoints && dustMat) {
            const dAttr = dustPoints.geometry.getAttribute('position');
            for (let s = 0; s < dustSeeds.length; s++) {
              const seed = dustSeeds[s];
              seed.z += seed.speed * dt * speedBoost;
              if (seed.z > 6) seed.z = -120 - Math.random() * 12;
              dAttr.setXYZ(s, seed.x, seed.y, seed.z);
            }
            dAttr.needsUpdate = true;
            dustMat.opacity = 0.88 * rigFade;
          }

          nebulaSprites.forEach((nObj) => {
            const sp = nObj.sprite;
            sp.position.z += nObj.speed * dt * (0.65 + warpPower * 1.3);
            if (sp.position.z > 8) sp.position.z = -155 - Math.random() * 15;
            // Fade softly if very close to camera mouth so clouds never pop
            const nearFade = Math.min(1, Math.max(0, (-sp.position.z - 2) / 14));
            sp.material.opacity = nObj.baseOpacity * nearFade * rigFade * (0.65 + warpPower * 0.55);
          });

          if (asteroidMesh) {
            asteroidMesh.material.opacity = rigFade;
            for (let k = 0; k < asteroidSeeds.length; k++) {
              const ast = asteroidSeeds[k];
              ast.z += ast.speed * dt * speedBoost;
              ast.rx += ast.vrx * dt;
              ast.ry += ast.vry * dt;
              if (ast.z > 8) ast.z = -140 - Math.random() * 15;
              dummyObj.position.set(ast.x, ast.y, ast.z);
              dummyObj.rotation.set(ast.rx, ast.ry, ast.rz);
              dummyObj.scale.setScalar(ast.scale * (0.75 + rigFade * 0.25));
              dummyObj.updateMatrix();
              asteroidMesh.setMatrixAt(k, dummyObj.matrix);
            }
            asteroidMesh.instanceMatrix.needsUpdate = true;
          }
        } else {
          tunnelRig.visible = false;
        }

        // Smooth planet emergence scale during entry finale (planets blossom into view cleanly)
        const emergeT = still || !enteredRef.current ? 1 : Math.max(0, Math.min(1, (entryRaw - 0.55) / 0.45));
        const emergeScale = 0.25 + 0.75 * (1 - Math.pow(1 - emergeT, 3));

        const spinBase = elapsed * 0.14 + scrollTop * 0.00045;
        bodies.forEach((b, idx) => {
          if (b.cfg.spinMode === 'rollX') {
            b.spinGroup.rotation.x = spinBase * b.cfg.spinMul * 0.8;
            b.spinGroup.rotation.y = Math.sin(elapsed * 0.55) * 0.16;
          } else if (b.cfg.spinMode === 'sway') {
            b.spinGroup.rotation.y = Math.sin(elapsed * 0.55) * 0.34;
          } else if (b.cfg.spinMode !== 'shader') {
            b.spinGroup.rotation.y = spinBase * b.cfg.spinMul;
          }
          if (b.cfg.floatBob && !still) {
            b.anchor.position.y = Math.sin(elapsed * 1.4) * 0.35;
          }
          // Sun emerges ahead, planets bloom right after
          const bodyScale = idx === 0 ? 0.55 + 0.45 * travelEase : emergeScale;
          b.anchor.scale.setScalar(bodyScale);
        });
        if (saturnProcedural) {
          saturnProcedural.update(still ? 0 : elapsed + scrollTop * 0.002, camera);
        }
        if (neptuneProcedural) {
          neptuneProcedural.update(still ? 0 : elapsed + scrollTop * 0.002, camera);
        }

        glowSprites.forEach(({ sprite, mount: parentMount, radius }) => {
          parentMount.getWorldPosition(tmpWorld);
          tmpAway.subVectors(tmpWorld, camera.position).normalize();
          sprite.position.copy(tmpAway).multiplyScalar(radius * 1.12);
        });
        if (moonSpinGroup) {
          moonSpinGroup.rotation.y = -spinBase * 0.85;
        }
        beltPoints.rotation.y = spinBase * 0.06;

        if (barRef.current) {
          barRef.current.style.width = `${Math.min(100, (scrollTop / maxScroll) * 100).toFixed(2)}%`;
        }

        pickModel();
        renderer.render(scene, camera);
      };

      const handleVisibility = () => {
        if (document.hidden) {
          running = false;
          cancelAnimationFrame(rafId);
        } else if (!running) {
          running = true;
          clock.getDelta();
          tick();
        }
      };
      document.addEventListener('visibilitychange', handleVisibility);

      settleTimer = setTimeout(() => {
        sectionMids = computeSectionMids(scroller, rowRefs);
      }, 350);

      tick();

      return () => {
        running = false;
        startModelLoadRef.current = null;
        cancelAnimationFrame(rafId);
        clearTimeout(settleTimer);
        document.removeEventListener('visibilitychange', handleVisibility);
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('click', handleClick);
        document.body.style.cursor = '';

        saturnProcedural?.dispose();
        neptuneProcedural?.dispose();
        scene.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => m?.dispose?.());
          }
        });
        envRT?.dispose();
        glowTexture?.dispose();
        nebulaTexture?.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === mount) {
          mount.removeChild(renderer.domElement);
        }
      };
    } catch {
      envRT?.dispose();
      glowTexture?.dispose();
      nebulaTexture?.dispose();
      renderer.dispose();
      return undefined;
    }
  }, [items, moonModel, rowRefs, scrollContainerRef]);

  return (
    <>
      <div
        ref={mountRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1,
          pointerEvents: 'none',
        }}
      />
      <div
        ref={barRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: 0,
          bottom: 0,
          height: '3px',
          width: '0%',
          background: 'linear-gradient(90deg, #19E2C8, #FFD700)',
          boxShadow: '0 0 12px rgba(25, 226, 200, 0.75)',
          zIndex: 35,
          pointerEvents: 'none',
        }}
      />
      <div
        ref={tipRef}
        aria-hidden="true"
        style={{
          display: 'none',
          position: 'fixed',
          zIndex: 40,
          pointerEvents: 'none',
          background: 'rgba(5, 12, 28, 0.9)',
          border: '1px solid rgba(25, 226, 200, 0.72)',
          color: '#E8F1F8',
          padding: '6px 12px',
          borderRadius: '8px',
          fontFamily: "'Orbitron', sans-serif",
          fontSize: '0.68rem',
          letterSpacing: '0.06em',
          boxShadow: '0 0 18px rgba(25, 226, 200, 0.25)',
          backdropFilter: 'blur(8px)',
        }}
      />
    </>
  );
}
