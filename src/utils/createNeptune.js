import * as THREE from 'three';

const COMMON = `
  uniform vec3 uSun;
  uniform vec3 uCam;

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
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }
  float band(float r, float a, float b) {
    return smoothstep(a - 0.008, a + 0.008, r) * (1.0 - smoothstep(b - 0.008, b + 0.008, r));
  }
  // Ring opacity by radius, in planet radii
  float ringDensity(float r) {
    float d = band(r, 1.67, 1.72) * 0.15     // Galle
            + band(r, 2.14, 2.16) * 0.45     // Le Verrier
            + band(r, 2.16, 2.31) * 0.08     // Lassell
            + band(r, 2.53, 2.55) * 0.55;    // Adams
    return clamp(d, 0.0, 1.0);
  }
`;

const PLANET_VERT = `
  varying vec3 vPos;
  void main() {
    vPos = position * vec3(1.0, 0.983, 1.0);   // Neptune is flattened at the poles
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PLANET_FRAG = `
  varying vec3 vPos;
  ${COMMON}

  void main() {
    vec3 p = normalize(vPos / vec3(1.0, 0.983, 1.0));
    float warp = fbm(p * vec3(3.0, 8.0, 3.0)) - 0.5;
    float bands = fbm(vec3((p.y + warp * 0.12) * 7.0, 2.0, 0.5));
    vec3 col = mix(vec3(0.10, 0.23, 0.62), vec3(0.28, 0.50, 0.86), smoothstep(0.25, 0.75, bands));
    float spot = length((p - normalize(vec3(0.3, -0.35, 0.9))) * vec3(1.0, 2.0, 1.0));
    col *= 1.0 - 0.45 * (1.0 - smoothstep(0.12, 0.3, spot));             // dark spot
    float cloud = smoothstep(0.55, 0.75, fbm(p * vec3(5.0, 28.0, 5.0) + warp * 3.0));
    col = mix(col, vec3(0.88, 0.94, 1.0), cloud * 0.65);                 // white streaks

    vec3 n = normalize(vPos / vec3(1.0, 0.9663, 1.0));
    vec3 v = normalize(uCam - vPos);
    float light = 0.3 + 0.7 * max(dot(n, uSun), 0.0);

    float limb = 0.55 + 0.45 * pow(max(dot(n, v), 0.0), 0.4);
    vec3 color = col * (light * 1.15 + 0.015) * limb;
    color += vec3(0.5, 0.75, 0.9) * pow(1.0 - max(dot(n, v), 0.0), 4.0) * light * 0.35;
    gl_FragColor = vec4(color, 1.0);
  }
`;

const RING_VERT = `
  varying vec3 vPos;
  void main() {
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RING_FRAG = `
  varying vec3 vPos;
  ${COMMON}

  void main() {
    float r = length(vPos.xz);
    float alpha = ringDensity(r);

    gl_FragColor = vec4(vec3(0.55, 0.60, 0.70), alpha);
  }
`;

export function createNeptune({ targetRadius = 2.65 } = {}) {
  const group = new THREE.Group();
  group.rotation.set(0.3, 0, -0.49); // axial tilt
  group.scale.setScalar(targetRadius / 2.65);

  const uniforms = {
    uSun: { value: new THREE.Vector3(-0.75, 0.42, 0.55).normalize() },
    uCam: { value: new THREE.Vector3(0, 1.5, 6) },
  };

  const planetGeo = new THREE.SphereGeometry(1, 160, 120);
  const planetMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: PLANET_VERT,
    fragmentShader: PLANET_FRAG,
  });
  const planet = new THREE.Mesh(planetGeo, planetMat);
  planet.scale.y = 0.983;
  group.add(planet);

  const ringGeo = new THREE.RingGeometry(1.5, 2.65, 256, 1);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: RING_VERT,
    fragmentShader: RING_FRAG,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const rings = new THREE.Mesh(ringGeo, ringMat);
  group.add(rings);

  const invWorldQuat = new THREE.Quaternion();
  const localCam = new THREE.Vector3();
  const worldSun = new THREE.Vector3();
  const yAxis = new THREE.Vector3(0, 1, 0);

  return {
    group,
    update(timeSec, camera) {
      planet.rotation.y = timeSec * 0.78;
      rings.rotation.y = timeSec * 0.42;
      if (camera) {
        planet.updateMatrixWorld();
        planet.getWorldQuaternion(invWorldQuat).invert();
        worldSun.set(-0.35, 0.3, 1).normalize().applyQuaternion(camera.quaternion);
        uniforms.uSun.value.copy(worldSun).applyQuaternion(invWorldQuat).normalize();
        group.worldToLocal(localCam.copy(camera.position));
        localCam.applyAxisAngle(yAxis, -planet.rotation.y);
        uniforms.uCam.value.copy(localCam);
      }
    },
    dispose() {
      planetGeo.dispose();
      planetMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      group.removeFromParent();
    },
  };
}
