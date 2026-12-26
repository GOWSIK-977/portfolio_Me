import * as THREE from 'three';
import { surfaceVertex, surfaceFragment } from './SunShader.js';
import { coronaVertex, coronaFragment } from './CoronaShader.js';
import { prominenceVertex, prominenceFragment } from './ProminenceShader.js';

// Positions matched to the reference, as seen from +Z:
// [angle in degrees, depth toward camera, loop height, footprint]
const SITES = [
  [95, 0.0, 0.16, 0.16],
  [68, -0.1, 0.13, 0.12],
  [192, 0.05, 0.1, 0.13],
  [224, 0.0, 0.22, 0.26],   // big lower-left flare
  [312, -0.05, 0.12, 0.18],
];

const dirOf = ([deg, z]) => {
  const a = THREE.MathUtils.degToRad(deg);
  return new THREE.Vector3(Math.cos(a), Math.sin(a), z).normalize();
};

export function createSun({ radius = 1, quality = 'auto', intensity = 1 } = {}) {
  const low = quality === 'low' ||
    (quality === 'auto' && window.matchMedia('(pointer: coarse)').matches);
  const defines = { OCT: low ? 3 : 5 };
  const shared = { uTime: { value: 0 }, uIntensity: { value: intensity }, uRadius: { value: radius } };
  const glow = {
    transparent: true, depthWrite: false, blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  };
  const group = new THREE.Group();

  const surface = new THREE.Mesh(
    new THREE.SphereGeometry(radius, low ? 64 : 128, low ? 48 : 96),
    new THREE.ShaderMaterial({ defines, uniforms: shared,
      vertexShader: surfaceVertex, fragmentShader: surfaceFragment }),
  );

  const corona = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 3.4),
    new THREE.ShaderMaterial({ ...glow, defines,
      uniforms: { ...shared, uHot: { value: SITES.map(dirOf) } },
      vertexShader: coronaVertex, fragmentShader: coronaFragment }),
  );
  corona.frustumCulled = false;
  group.add(surface, corona);

  const strands = low ? 3 : 6;
  SITES.forEach((site, s) => {
    const [, , height, width] = site;
    const n = dirOf(site);
    const side = new THREE.Vector3(-n.y, n.x, 0).normalize();
    for (let i = 0; i < strands; i++) {
      const k = i / strands;
      const depth = new THREE.Vector3().crossVectors(n, side).multiplyScalar((k - 0.5) * 0.09);
      const h = height * (0.45 + 0.75 * ((i * 0.618) % 1));
      const points = Array.from({ length: 9 }, (_, j) => {
        const u = j / 8;
        return n.clone()
          .addScaledVector(side, (u - 0.5) * width * (0.6 + k * 0.6))
          .addScaledVector(depth, 1)
          .normalize()
          .multiplyScalar(radius * (0.99 + Math.sin(u * Math.PI) * h));
      });
      group.add(new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), low ? 32 : 64,
          radius * (0.007 + 0.009 * ((i * 0.37) % 1)), 6),
        new THREE.ShaderMaterial({ ...glow, defines,
          uniforms: { ...shared, uSeed: { value: s * 7 + i * 1.9 } },
          vertexShader: prominenceVertex, fragmentShader: prominenceFragment }),
      ));
    }
  });

  return {
    group,   // add to your scene; move, scale uniformly or rotate freely
    update(delta, spin = 0.1) {
      shared.uTime.value += delta;
      group.rotation.y += delta * spin;
    },
    dispose() {
      group.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
      group.removeFromParent();
    },
  };
}
