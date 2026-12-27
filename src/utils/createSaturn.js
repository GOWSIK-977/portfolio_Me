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
  float ringDensity(float r, float ang) {
    float d = band(r, 1.24, 1.52) * 0.25     // C ring
            + band(r, 1.53, 1.95) * 0.94     // B ring
            + band(r, 1.95, 2.03) * 0.06     // Cassini Division
            + band(r, 2.03, 2.27) * 0.74;    // A ring
    d *= 1.0 - 0.85 * band(r, 2.205, 2.225); // Encke Gap
    float spoke = noise(vec3(cos(ang * 3.0) * 3.5, sin(ang * 3.0) * 3.5, r * 14.0));
    float grain = noise(vec3(r * 70.0, 0.0, 0.0)) * 0.52
                + noise(vec3(r * 230.0, 5.0, 0.0)) * 0.24
                + spoke * 0.34;
    return clamp(d * (0.52 + 0.92 * grain), 0.0, 1.0);
  }
`;

const PLANET_VERT = `
  varying vec3 vPos;
  void main() {
    vPos = position * vec3(1.0, 0.9, 1.0);   // Saturn is flattened at the poles
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PLANET_FRAG = `
  varying vec3 vPos;
  ${COMMON}

  void main() {
    vec3 p = normalize(vPos / vec3(1.0, 0.9, 1.0));

    float warp = fbm(p * vec3(3.0, 9.0, 3.0)) - 0.5;
    float lat = p.y + warp * 0.065;
    float bands = fbm(vec3(lat * 13.0, 1.7, 0.3));
    float fine = noise(vec3(lat * 70.0, 4.0, 1.0));
    float swirl = fbm(p * vec3(9.0, 26.0, 9.0) + warp * 4.5);
    float spot = smoothstep(0.62, 0.86, noise(p * vec3(4.5, 11.0, 4.5)));

    vec3 col = mix(vec3(0.56, 0.43, 0.27), vec3(0.93, 0.82, 0.58),
                   smoothstep(0.25, 0.72, bands));
    col = mix(col, vec3(0.97, 0.91, 0.74), (1.0 - smoothstep(0.0, 0.25, abs(lat))) * 0.5);
    col *= 0.86 + 0.14 * fine + 0.22 * swirl;
    col = mix(col, vec3(0.98, 0.89, 0.66), spot * 0.28);
    col = mix(col, vec3(0.38, 0.43, 0.47), smoothstep(0.70, 0.95, abs(p.y))); // bluish poles

    vec3 n = normalize(vPos / vec3(1.0, 0.81, 1.0));
    vec3 v = normalize(uCam - vPos);
    float light = 0.3 + 0.7 * max(dot(n, uSun), 0.0);

    float limb = 0.55 + 0.45 * pow(max(dot(n, v), 0.0), 0.4);
    vec3 color = col * (light * 1.15 + 0.015) * limb;
    color += vec3(0.9, 0.75, 0.5) * pow(1.0 - max(dot(n, v), 0.0), 4.0) * light * 0.35;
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
    float ang = atan(vPos.z, vPos.x);
    float alpha = ringDensity(r, ang);

    float clump = 0.86 + 0.28 * noise(vec3(cos(ang * 2.0) * r * 2.8, sin(ang * 2.0) * r * 2.8, r * 9.0));
    vec3 col = mix(vec3(0.42, 0.34, 0.27), vec3(0.91, 0.83, 0.68), smoothstep(1.3, 1.75, r));
    col = mix(col, vec3(0.72, 0.68, 0.62), smoothstep(1.98, 2.08, r));
    col *= (0.75 + 0.5 * noise(vec3(r * 38.0, 9.0, 0.0))) * clump;

    gl_FragColor = vec4(col * 1.08, alpha);
  }
`;

export function createSaturn({ targetRadius = 2.3 } = {}) {
  const group = new THREE.Group();
  group.rotation.set(0.1, 0, -0.42); // axial tilt
  group.scale.setScalar(targetRadius / 2.3);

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
  planet.scale.y = 0.9;
  group.add(planet);

  const ringGeo = new THREE.RingGeometry(1.22, 2.3, 256, 1);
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
      // Physically spin both Saturn globe and icy rings around Saturn's tilted polar axis
      planet.rotation.y = timeSec * 0.85;
      rings.rotation.y = timeSec * 0.48;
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
