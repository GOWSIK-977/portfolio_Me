import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createSaturn } from '../utils/createSaturn';
import { createNeptune } from '../utils/createNeptune';
import { createUranus } from '../utils/createUranus';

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
  {
    key: 'uranus',
    d: 178,
    th: 5.74,
    r: 2.35,
    align: 'dual',
    spinMul: 0.9,
    camDist: 5.65,
    arcLift: 7.0,
    spinMode: 'shader',
  },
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

const FIRE_BURST_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPos;
  void main() {
    vPos = position;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FIRE_BURST_FRAG = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uAlpha;
  uniform float uHeat;
  varying vec3 vPos;
  varying vec3 vNormal;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z
    );
  }
  float fbm(vec3 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.1; a *= 0.5; }
    return v;
  }

  void main() {
    vec3 p = normalize(vPos);
    float f1 = fbm(p * 4.2 + vec3(0.0, -uTime * 2.6, uTime * 1.4));
    float f2 = fbm(p * 9.5 + vec3(uTime * 1.8, -uTime * 3.8, 0.0));
    float flame = clamp(f1 * 0.68 + f2 * 0.42, 0.0, 1.0);
    float fres = pow(max(dot(normalize(vNormal), vec3(0.0, 0.0, 1.0)), 0.0), 1.15);

    vec3 deepRed = vec3(0.68, 0.08, 0.02);
    vec3 fireOrange = vec3(1.0, 0.38, 0.04);
    vec3 blazeGold = vec3(1.0, 0.82, 0.24);
    vec3 whiteCore = vec3(1.0, 0.98, 0.88);

    vec3 col = mix(deepRed, fireOrange, smoothstep(0.18, 0.52, flame));
    col = mix(col, blazeGold, smoothstep(0.48, 0.78, flame));
    col = mix(col, whiteCore, fres * uHeat * 0.9);

    float alpha = smoothstep(0.18, 0.65, flame + fres * 0.45) * uAlpha;
    gl_FragColor = vec4(col * (1.25 + uHeat * 1.1), alpha);
  }
`;

const SHOCK_RING_FRAG = /* glsl */ `
  precision highp float;
  uniform float uAlpha;
  uniform vec3 uColorInner;
  uniform vec3 uColorOuter;
  varying vec3 vPos;

  void main() {
    float r = length(vPos.xy);
    float edge = smoothstep(0.38, 0.72, r) * (1.0 - smoothstep(0.84, 1.0, r));
    vec3 col = mix(uColorInner, uColorOuter, smoothstep(0.45, 0.95, r));
    gl_FragColor = vec4(col * 1.65, edge * uAlpha);
  }
`;

function createFragmentGeometry() {
  const geo = new THREE.DodecahedronGeometry(1, 1);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const bump =
      0.7 +
      0.3 * Math.sin(v.x * 4.5 + v.y * 2.9) +
      0.18 * Math.cos(v.z * 3.8 - v.x * 2.3);
    v.multiplyScalar(bump);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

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
  entryPhase,
  startSceneLoad = false,
  onSceneModelsProgress,
  onSceneModelsReady,
  onSelectSection,
  onActiveSectionChange,
}) {
  const mountRef = useRef(null);
  const tipRef = useRef(null);
  const barRef = useRef(null);
  const callbacksRef = useRef({
    onSelectSection,
    onActiveSectionChange,
    onSceneModelsProgress,
    onSceneModelsReady,
  });
  const enteredRef = useRef(Boolean(hasEntered));
  const startSceneLoadRef = useRef(Boolean(startSceneLoad));
  const entryStartMsRef = useRef(0);
  const forceReadyRef = useRef(entryPhase === 'ready');
  const startModelLoadRef = useRef(null);

  useEffect(() => {
    callbacksRef.current = {
      onSelectSection,
      onActiveSectionChange,
      onSceneModelsProgress,
      onSceneModelsReady,
    };
  }, [onSelectSection, onActiveSectionChange, onSceneModelsProgress, onSceneModelsReady]);

  useEffect(() => {
    startSceneLoadRef.current = Boolean(startSceneLoad);
    if (startSceneLoad) {
      startModelLoadRef.current?.();
    }
  }, [startSceneLoad]);

  useEffect(() => {
    forceReadyRef.current = entryPhase === 'ready';
    if (hasEntered) {
      if (!enteredRef.current || entryStartMsRef.current === 0) {
        entryStartMsRef.current = performance.now();
      }
      enteredRef.current = true;
      startModelLoadRef.current?.();
    }
  }, [hasEntered, entryPhase]);

  useEffect(() => {
    const mount = mountRef.current;
    const scroller = scrollContainerRef.current;
    if (!mount || !scroller) return undefined;

    let renderer;
    let envRT = null;
    let glowTexture = null;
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
      callbacksRef.current.onSceneModelsReady?.();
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
      let uranusProcedural = null;
      const pendingModelLoads = [];
      let modelsStarted = false;
      let totalModelTasks = 0;
      let completedModelTasks = 0;

      const queueModelLoad = (src, onLoaded) => {
        if (!src) return;
        totalModelTasks += 1;
        pendingModelLoads.push(() => {
          const finishTask = () => {
            if (!running) return;
            completedModelTasks += 1;
            const ratio = totalModelTasks > 0 ? completedModelTasks / totalModelTasks : 1;
            callbacksRef.current.onSceneModelsProgress?.(ratio);
            if (completedModelTasks >= totalModelTasks) {
              try {
                // Pre-compile all shaders & upload textures while still behind loading screen
                bodies.forEach((b) => {
                  b.anchor.visible = true;
                });
                if (!still) {
                  incursionRig.visible = true;
                  incEarthMount.visible = true;
                  incMarsMount.visible = true;
                }
                renderer.compile(scene, camera);
              } catch {
                // Ignore compile pre-warm errors cleanly
              }
              callbacksRef.current.onSceneModelsReady?.();
            }
          };

          loader.load(
            src,
            (gltf) => {
              if (!running) return;
              onLoaded(gltf);
              finishTask();
            },
            undefined,
            () => {
              finishTask();
            }
          );
        });
      };

      // =========================================================================
      // 5-SECOND EARTH + MARS KINETIC HIT-AND-SMASH INCURSION RIG (CAMERA-LOCAL)
      // =========================================================================
      const incursionRig = new THREE.Group();
      incursionRig.visible = !still;
      scene.add(incursionRig);

      const incRadius = small ? 2.05 : 2.8;
      const incEarthMount = new THREE.Group();
      const incEarthSpin = new THREE.Group();
      incEarthMount.add(incEarthSpin);
      incursionRig.add(incEarthMount);

      const incMarsMount = new THREE.Group();
      const incMarsSpin = new THREE.Group();
      incMarsMount.add(incMarsSpin);
      incursionRig.add(incMarsMount);

      // Subtle standby globes replaced immediately once Earth & Mars GLTF/GLB load
      const incEarthFallback = new THREE.Mesh(
        new THREE.SphereGeometry(incRadius * 0.96, 32, 24),
        new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.7 })
      );
      incEarthSpin.add(incEarthFallback);

      const incMarsFallback = new THREE.Mesh(
        new THREE.SphereGeometry(incRadius * 0.96, 32, 24),
        new THREE.MeshStandardMaterial({ color: '#c2410c', roughness: 0.85 })
      );
      incMarsSpin.add(incMarsFallback);

      if (!still) {
        const earthSrc = items[3]?.modelSrc || '/models/planet_earth/scene.gltf';
        const marsSrc = items[4]?.modelSrc || '/models/mars/Mars.glb';

        queueModelLoad(earthSrc, (gltf) => {
          incEarthSpin.remove(incEarthFallback);
          normalizeAndAttachModel(gltf, incEarthSpin, incRadius, {}, maxAnisotropy);
        });
        queueModelLoad(marsSrc, (gltf) => {
          incMarsSpin.remove(incMarsFallback);
          normalizeAndAttachModel(gltf, incMarsSpin, incRadius, {}, maxAnisotropy);
        });
      }

      // Fiery impact PointLight illuminating both Earth and Mars crusts on smash
      const smashFireLight = new THREE.PointLight('#ff7b1c', 0, 48, 1.5);
      smashFireLight.position.set(0, 0, -14);
      incursionRig.add(smashFireLight);

      // Volumetric Fireball Plume (inner white-gold core + outer billowing flame shell)
      const fireGeo = new THREE.SphereGeometry(1, 36, 28);
      const fireCoreUniforms = {
        uTime: { value: 0 },
        uAlpha: { value: 0 },
        uHeat: { value: 1 },
      };
      const fireCoreMat = new THREE.ShaderMaterial({
        vertexShader: FIRE_BURST_VERT,
        fragmentShader: FIRE_BURST_FRAG,
        uniforms: fireCoreUniforms,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const fireCoreMesh = new THREE.Mesh(fireGeo, fireCoreMat);
      fireCoreMesh.position.set(0, 0, -14);
      fireCoreMesh.frustumCulled = false;
      incursionRig.add(fireCoreMesh);

      const fireOuterUniforms = {
        uTime: { value: 0 },
        uAlpha: { value: 0 },
        uHeat: { value: 0.45 },
      };
      const fireOuterMat = new THREE.ShaderMaterial({
        vertexShader: FIRE_BURST_VERT,
        fragmentShader: FIRE_BURST_FRAG,
        uniforms: fireOuterUniforms,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const fireOuterMesh = new THREE.Mesh(fireGeo, fireOuterMat);
      fireOuterMesh.position.set(0, 0, -14);
      fireOuterMesh.frustumCulled = false;
      incursionRig.add(fireOuterMesh);

      // Twin Supersonic Fire & Plasma Shockwave Rings
      const shockRingGeo = new THREE.RingGeometry(0.38, 1.0, 96, 1);
      const shockMatA = new THREE.ShaderMaterial({
        vertexShader: FIRE_BURST_VERT,
        fragmentShader: SHOCK_RING_FRAG,
        uniforms: {
          uAlpha: { value: 0 },
          uColorInner: { value: new THREE.Color('#fff5cc') },
          uColorOuter: { value: new THREE.Color('#ff5500') },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const shockRingA = new THREE.Mesh(shockRingGeo, shockMatA);
      shockRingA.position.set(0, 0, -14);
      shockRingA.rotation.set(-0.44, 0.32, 0.2);
      shockRingA.frustumCulled = false;
      incursionRig.add(shockRingA);

      const shockMatB = new THREE.ShaderMaterial({
        vertexShader: FIRE_BURST_VERT,
        fragmentShader: SHOCK_RING_FRAG,
        uniforms: {
          uAlpha: { value: 0 },
          uColorInner: { value: new THREE.Color('#e0f2fe') },
          uColorOuter: { value: new THREE.Color('#fb923c') },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const shockRingB = new THREE.Mesh(shockRingGeo, shockMatB);
      shockRingB.position.set(0, 0, -14);
      shockRingB.rotation.set(0.5, -0.28, -0.36);
      shockRingB.frustumCulled = false;
      incursionRig.add(shockRingB);

      // 3D Smashed Crust Chunks & Molten Fragments (Earth rock, Mars regolith & glowing lava)
      const debrisCount = still ? 0 : small ? 64 : 140;
      let debrisMesh = null;
      const debrisSeeds = [];
      const dummyObj = new THREE.Object3D();
      if (debrisCount > 0) {
        const debGeo = createFragmentGeometry();
        const debMat = new THREE.MeshStandardMaterial({
          color: '#ffffff',
          emissive: '#9a3412',
          emissiveIntensity: 1.15,
          roughness: 0.78,
          metalness: 0.15,
          transparent: true,
          opacity: 0,
        });
        debrisMesh = new THREE.InstancedMesh(debGeo, debMat, debrisCount);
        debrisMesh.frustumCulled = false;
        const fragPalette = [
          new THREE.Color('#fb923c'), // glowing magma chunk
          new THREE.Color('#dc4c24'), // Mars rust boulder
          new THREE.Color('#3b82f6'), // splashed Earth crust/water shard
          new THREE.Color('#57534e'), // charred basalt fragment
          new THREE.Color('#facc15'), // white-hot core shard
        ];
        for (let k = 0; k < debrisCount; k++) {
          // Bias smash fragments outward radially + perpendicular splash plane + toward camera
          const isSplashBand = k % 3 === 0;
          const theta = Math.random() * Math.PI * 2;
          const phi = isSplashBand
            ? Math.PI / 2 + (Math.random() - 0.5) * 0.48
            : Math.acos(2 * Math.random() - 1);
          const spd = 14 + Math.random() * 30;
          debrisSeeds.push({
            vx: Math.sin(phi) * Math.cos(theta) * spd * (isSplashBand ? 0.55 : 1.0),
            vy: Math.sin(phi) * Math.sin(theta) * spd * (isSplashBand ? 1.25 : 1.0),
            vz: (Math.cos(phi) * 0.65 + 0.52) * spd,
            scale: 0.14 + Math.pow(Math.random(), 1.65) * 0.52,
            vrx: (Math.random() - 0.5) * 8.5,
            vry: (Math.random() - 0.5) * 8.5,
          });
          dummyObj.position.set(0, 0, -14);
          dummyObj.scale.setScalar(0.01);
          dummyObj.updateMatrix();
          debrisMesh.setMatrixAt(k, dummyObj.matrix);
          debrisMesh.setColorAt(k, fragPalette[k % fragPalette.length]);
        }
        debrisMesh.instanceMatrix.needsUpdate = true;
        if (debrisMesh.instanceColor) debrisMesh.instanceColor.needsUpdate = true;
        incursionRig.add(debrisMesh);
      }

      // High-Velocity Impact SPLASH Particles (perpendicular splash jet of ocean vapor, fire & dust)
      const splashCount = still ? 0 : small ? 260 : 580;
      let splashPoints = null;
      let splashMat = null;
      const splashSeeds = [];
      if (splashCount > 0) {
        const sPos = new Float32Array(splashCount * 3);
        const sCol = new Float32Array(splashCount * 3);
        const splashPalette = [
          new THREE.Color('#38bdf8'), // ocean vapor blue splash
          new THREE.Color('#ffffff'), // steam & shock flash
          new THREE.Color('#fb923c'), // molten fire splash
          new THREE.Color('#facc15'), // golden plasma
          new THREE.Color('#f87171'), // crimson ember
        ];
        for (let s = 0; s < splashCount; s++) {
          // Erupt strongly out of the collision seam along radial splash cone
          const ang = Math.random() * Math.PI * 2;
          const spd = 11 + Math.pow(Math.random(), 0.72) * 32;
          const fwdBias = (Math.random() - 0.18) * 18;
          const tiltSpread = (Math.random() - 0.5) * 7.5;
          splashSeeds.push({
            vx: tiltSpread + Math.cos(ang) * spd * 0.42,
            vy: Math.sin(ang) * spd * 1.15,
            vz: Math.cos(ang) * spd * 0.75 + fwdBias,
          });
          sPos.set([0, 0, -14], s * 3);
          const c = splashPalette[s % splashPalette.length];
          sCol.set([c.r, c.g, c.b], s * 3);
        }
        const sGeo = new THREE.BufferGeometry();
        sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
        sGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
        splashMat = new THREE.PointsMaterial({
          map: glowTexture,
          size: small ? 0.68 : 0.92,
          sizeAttenuation: true,
          vertexColors: true,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        splashPoints = new THREE.Points(sGeo, splashMat);
        splashPoints.frustumCulled = false;
        incursionRig.add(splashPoints);
      }

      // Roaring Fire Embers & Sparks exploding radially across camera
      const emberCount = still ? 0 : small ? 360 : 800;
      let emberSparks = null;
      let emberMat = null;
      const emberSeeds = [];
      if (emberCount > 0) {
        const ePos = new Float32Array(emberCount * 3);
        const eCol = new Float32Array(emberCount * 3);
        const ePalette = [
          new THREE.Color('#fffbeb'),
          new THREE.Color('#fbbf24'),
          new THREE.Color('#ff6a00'),
          new THREE.Color('#ef4444'),
          new THREE.Color('#38bdf8'),
        ];
        for (let s = 0; s < emberCount; s++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const spd = 10 + Math.pow(Math.random(), 0.65) * 38;
          emberSeeds.push({
            vx: Math.sin(phi) * Math.cos(theta) * spd,
            vy: Math.sin(phi) * Math.sin(theta) * spd,
            vz: (Math.cos(phi) * 0.72 + 0.5) * spd,
          });
          ePos.set([0, 0, -14], s * 3);
          const c = ePalette[s % ePalette.length];
          eCol.set([c.r, c.g, c.b], s * 3);
        }
        const eGeo = new THREE.BufferGeometry();
        eGeo.setAttribute('position', new THREE.BufferAttribute(ePos, 3));
        eGeo.setAttribute('color', new THREE.BufferAttribute(eCol, 3));
        emberMat = new THREE.PointsMaterial({
          map: glowTexture,
          size: small ? 0.52 : 0.74,
          sizeAttenuation: true,
          vertexColors: true,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        emberSparks = new THREE.Points(eGeo, emberMat);
        emberSparks.frustumCulled = false;
        incursionRig.add(emberSparks);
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
          uranusSpin.rotation.y = Math.PI / 2 - cfg.th;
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

          uranusProcedural = createUranus({ targetRadius: cfg.r * 1.45 });
          uranusSpin.add(uranusProcedural.group);

          const hitMesh = new THREE.Mesh(
            new THREE.SphereGeometry(cfg.r * 1.15, 12, 12),
            new THREE.MeshBasicMaterial({ visible: false })
          );
          hitMesh.userData = { index: idx, name: item.name || 'Uranus', desc: item.sub || 'Milestones' };
          uranusMount.add(hitMesh);
          hitMeshes.push(hitMesh);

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
            queueModelLoad(moonModel.modelSrc, (gltf) => {
              moonSpinGroup.remove(moonPlaceholder);
              normalizeAndAttachModel(gltf, moonSpinGroup, cfg.r * 0.94, {}, maxAnisotropy);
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
            queueModelLoad(item.modelSrc, (gltf) => {
              spinGroup.remove(placeholder);
              normalizeAndAttachModel(gltf, spinGroup, cfg.r, cfg, maxAnisotropy);
              if (gltf.animations?.length) {
                const mixer = new THREE.AnimationMixer(gltf.scene);
                gltf.animations.forEach((clip) => mixer.clipAction(clip).play());
                mixers.push(mixer);
              }
            });
          }

          bodies.push({ cfg, pos, anchor, spinGroup, orbitLine, baseY: 0 });
        }
      });

      const triggerModelLoads = () => {
        if (modelsStarted) return;
        modelsStarted = true;
        if (pendingModelLoads.length === 0) {
          callbacksRef.current.onSceneModelsReady?.();
          return;
        }
        pendingModelLoads.forEach((fn) => fn());
      };
      startModelLoadRef.current = triggerModelLoads;
      if (startSceneLoadRef.current || enteredRef.current) {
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

      const entryStart = keyframes[0]
        ? keyframes[0].pos.clone().add(new THREE.Vector3(24, 30, 125))
        : new THREE.Vector3(24, 36, 140);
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
        camera.fov = activeBaseFov + 8;
        camera.updateProjectionMatrix();
      }

      const clock = new THREE.Clock();
      let lastReportedIdx = -1;
      const entryDurSec = 5.0;
      const tmpWorld = new THREE.Vector3();
      const tmpAway = new THREE.Vector3();

      const tick = () => {
        if (!running) return;
        rafId = requestAnimationFrame(tick);

        const elapsed = still ? 0 : clock.elapsedTime;
        clock.getDelta();
        const entryElapsed = enteredRef.current
          ? (performance.now() - entryStartMsRef.current) / 1000
          : 0;
        const entryRaw =
          still || forceReadyRef.current
            ? 1
            : enteredRef.current
              ? Math.min(1, entryElapsed / entryDurSec)
              : 0;

        // 5-second Earth + Mars Hit & Smash -> Fire/Splash Burst -> Portfolio Entry
        // Phase 1 (0.00..0.47 = 0.00..2.35s): Earth & Mars race head-on surface-to-surface
        // Phase 2 (0.47..0.60 = 2.35..3.00s): Hard kinetic hit, crunch recoil & shatter
        // Phase 3 (0.47..0.88 = 2.35..4.40s): Fireball, perpendicular splash jet, shards & sparks
        // Phase 4 (0.72..1.00 = 3.60..5.00s): Clear embers & enter Hero Sun + Portfolio
        const impactAt = 0.47;
        const approachT = Math.min(1, entryRaw / impactAt);
        const impactT = Math.max(0, entryRaw - impactAt) / (1 - impactAt);
        const travelEase =
          entryRaw < 0.5
            ? 4 * entryRaw * entryRaw * entryRaw
            : 1 - Math.pow(-2 * entryRaw + 2, 3) / 2;

        const postWarpBell =
          still || !enteredRef.current || entryRaw < impactAt || entryRaw >= 0.94
            ? 0
            : Math.sin(Math.min(1, (entryRaw - impactAt) / (0.94 - impactAt)) * Math.PI);
        const smashKick =
          still || !enteredRef.current || entryRaw < impactAt
            ? 0
            : Math.exp(-impactT * 4.8) * Math.min(1, (entryRaw - impactAt) * 24);

        if (!still) {
          const targetFov =
            entryRaw < impactAt
              ? activeBaseFov + 8 - approachT * 6
              : activeBaseFov + (1 - impactT) * 5 + smashKick * (small ? 18 : 24) + postWarpBell * 9;
          if (Math.abs(camera.fov - targetFov) > 0.04) {
            camera.fov = targetFov;
            camera.updateProjectionMatrix();
          }
        }

        mixers.forEach((m) => m.update(0.016));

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
            const diveLook = entryLookStart
              .clone()
              .lerp(kA.look.clone().lerp(kB.look, f), travelEase);
            camPos.copy(bezierPos);
            camLook.copy(diveLook);

            // Hard kinetic collision jolt at moment of impact, decaying cleanly
            const shake = smashKick * 0.56 + postWarpBell * 0.05;
            camera.position.set(
              camPos.x + Math.sin(elapsed * 58.0) * shake,
              camPos.y + Math.cos(elapsed * 51.0) * shake,
              camPos.z
            );
            camera.lookAt(camLook);
            camera.rotateZ(Math.sin(travelEase * Math.PI) * 0.045 + smashKick * 0.07);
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

        // Update 5s Earth vs Mars Kinetic Smash + Fire + Splash Rig
        if (!still && enteredRef.current && entryRaw < 0.96) {
          const rigFade = 1 - Math.pow(Math.max(0, (entryRaw - 0.72) / 0.24), 2);
          incursionRig.visible = rigFade > 0.01;
          incursionRig.position.copy(camera.position);
          incursionRig.quaternion.copy(camera.quaternion);

          const startSpreadX = small ? 11.2 : 18.5;
          const startSpreadY = small ? 2.4 : 4.1;
          const zFocus = -14;
          const contactHalfSpan = incRadius * 0.9; // Surface-to-surface crust contact (NOT passing through!)
          const shatterDur = 0.13; // 0.47 .. 0.60 recoil crunch & shatter window

          if (entryRaw < impactAt) {
            const pEase = Math.pow(approachT, 1.55);
            const currX = startSpreadX * (1 - pEase) + contactHalfSpan * pEase;
            const currY = startSpreadY * (1 - pEase);
            const currZ = -32 + pEase * (zFocus + 32);

            incEarthMount.visible = true;
            incMarsMount.visible = true;
            incEarthMount.position.set(-currX, currY, currZ);
            incMarsMount.position.set(currX, -currY, currZ);
            incEarthMount.rotation.set(0, 0, 0);
            incMarsMount.rotation.set(0, 0, 0);
            incEarthMount.scale.setScalar(1);
            incMarsMount.scale.setScalar(1);
            incEarthSpin.rotation.y = elapsed * 1.45;
            incMarsSpin.rotation.y = -elapsed * 1.6;
            smashFireLight.intensity = 0;
          } else if (entryRaw < impactAt + shatterDur) {
            // Hard kinetic SMASH: both planets collide surface-to-surface, recoil back slightly & fracture!
            const sFrac = (entryRaw - impactAt) / shatterDur; // 0 -> 1
            const recoilOut = Math.sin(sFrac * Math.PI * 0.75) * incRadius * 0.48;
            const jitterX = Math.sin(elapsed * 95) * 0.16 * (1 - sFrac);
            const jitterY = Math.cos(elapsed * 82) * 0.16 * (1 - sFrac);
            const shatterScale = Math.max(0.01, 1 - Math.pow(sFrac, 2.2));

            incEarthMount.visible = shatterScale > 0.04;
            incMarsMount.visible = shatterScale > 0.04;
            incEarthMount.position.set(-(contactHalfSpan + recoilOut) + jitterX, jitterY, zFocus);
            incMarsMount.position.set(contactHalfSpan + recoilOut - jitterX, -jitterY, zFocus);
            // Impact torque tilts crusts away violently during breakup
            incEarthMount.rotation.set(sFrac * 0.45, -sFrac * 0.55, sFrac * 0.35);
            incMarsMount.rotation.set(-sFrac * 0.45, sFrac * 0.55, -sFrac * 0.35);
            incEarthMount.scale.setScalar(shatterScale);
            incMarsMount.scale.setScalar(shatterScale);
          } else {
            incEarthMount.visible = false;
            incMarsMount.visible = false;
          }

          if (entryRaw >= impactAt) {
            const postSec = entryElapsed - impactAt * entryDurSec;
            const fireEnv = Math.max(0, 1 - impactT / 0.68);
            const splashEnv = Math.max(0, 1 - impactT / 0.85);

            smashFireLight.intensity = Math.pow(fireEnv, 1.3) * 95;

            // Inner white-gold fire core + outer billowing flame sphere
            fireCoreMesh.visible = fireEnv > 0.01;
            fireCoreMesh.scale.setScalar(0.75 + Math.pow(impactT, 0.48) * 14.5);
            fireCoreUniforms.uTime.value = elapsed;
            fireCoreUniforms.uAlpha.value = Math.pow(fireEnv, 1.3);

            fireOuterMesh.visible = fireEnv > 0.01;
            fireOuterMesh.scale.setScalar(1.1 + Math.pow(impactT, 0.56) * 21.5);
            fireOuterMesh.rotation.y = elapsed * 0.85;
            fireOuterUniforms.uTime.value = elapsed + 1.4;
            fireOuterUniforms.uAlpha.value = Math.pow(fireEnv, 1.65) * 0.82;

            // Supersonic shockwave rings
            const ringScale = 1.2 + Math.pow(impactT, 0.58) * 48.0;
            const ringAlpha = Math.max(0, 1 - impactT / 0.78);
            shockRingA.visible = ringAlpha > 0.01;
            shockRingB.visible = ringAlpha > 0.01;
            shockRingA.scale.setScalar(ringScale);
            shockRingB.scale.setScalar(ringScale * 0.92);
            shockMatA.uniforms.uAlpha.value = Math.pow(ringAlpha, 1.25) * 0.95;
            shockMatB.uniforms.uAlpha.value = Math.pow(ringAlpha, 1.35) * 0.88;

            // Smashed Earth/Mars rock & lava chunks blasting outward
            if (debrisMesh) {
              debrisMesh.visible = rigFade > 0.02;
              debrisMesh.material.opacity = rigFade * Math.min(1, postSec * 6);
              for (let k = 0; k < debrisSeeds.length; k++) {
                const d = debrisSeeds[k];
                dummyObj.position.set(d.vx * postSec, d.vy * postSec, zFocus + d.vz * postSec);
                dummyObj.rotation.set(postSec * d.vrx, postSec * d.vry, 0);
                dummyObj.scale.setScalar(d.scale * (0.55 + Math.min(1, postSec * 4) * 0.55));
                dummyObj.updateMatrix();
                debrisMesh.setMatrixAt(k, dummyObj.matrix);
              }
              debrisMesh.instanceMatrix.needsUpdate = true;
            }

            // Perpendicular Contact Splash Jet (ocean steam, fire droplets & crust spray)
            if (splashPoints && splashMat) {
              splashPoints.visible = splashEnv > 0.02;
              const sAttr = splashPoints.geometry.getAttribute('position');
              for (let s = 0; s < splashSeeds.length; s++) {
                const sp = splashSeeds[s];
                sAttr.setXYZ(s, sp.vx * postSec, sp.vy * postSec, zFocus + sp.vz * postSec);
              }
              sAttr.needsUpdate = true;
              splashMat.opacity = Math.pow(splashEnv, 1.1) * Math.min(1, postSec * 8);
            }

            // Blazing radial fire sparks & embers
            if (emberSparks && emberMat) {
              emberSparks.visible = rigFade > 0.02;
              const eAttr = emberSparks.geometry.getAttribute('position');
              for (let s = 0; s < emberSeeds.length; s++) {
                const sp = emberSeeds[s];
                eAttr.setXYZ(s, sp.vx * postSec, sp.vy * postSec, zFocus + sp.vz * postSec);
              }
              eAttr.needsUpdate = true;
              emberMat.opacity = Math.pow(rigFade, 1.15) * Math.min(1, postSec * 8);
            }
          } else {
            fireCoreMesh.visible = false;
            fireOuterMesh.visible = false;
            shockRingA.visible = false;
            shockRingB.visible = false;
            if (debrisMesh) debrisMesh.visible = false;
            if (splashPoints) splashPoints.visible = false;
            if (emberSparks) emberSparks.visible = false;
          }
        } else {
          incursionRig.visible = false;
        }

        const emergeT =
          still || !enteredRef.current ? 1 : Math.max(0, Math.min(1, (entryRaw - 0.7) / 0.3));
        const emergeScale = 0.25 + 0.75 * (1 - Math.pow(1 - emergeT, 3));
        const showBodies = still || !enteredRef.current || entryRaw >= 0.68;

        const spinBase = elapsed * 0.14 + scrollTop * 0.00045;
        bodies.forEach((b, idx) => {
          b.anchor.visible = showBodies;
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
          const bodyScale = idx === 0 ? 0.55 + 0.45 * travelEase : emergeScale;
          b.anchor.scale.setScalar(bodyScale);
        });
        if (saturnProcedural) {
          saturnProcedural.update(still ? 0 : elapsed + scrollTop * 0.002, camera);
        }
        if (neptuneProcedural) {
          neptuneProcedural.update(still ? 0 : elapsed + scrollTop * 0.002, camera);
        }
        if (uranusProcedural) {
          uranusProcedural.update(still ? 0 : elapsed + scrollTop * 0.002, camera);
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
        uranusProcedural?.dispose();
        scene.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => m?.dispose?.());
          }
        });
        envRT?.dispose();
        glowTexture?.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === mount) {
          mount.removeChild(renderer.domElement);
        }
      };
    } catch {
      envRT?.dispose();
      glowTexture?.dispose();
      renderer.dispose();
      callbacksRef.current.onSceneModelsReady?.();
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
