import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createNeptune } from '../utils/createNeptune';

export default function Neptune({ height = '100vh', transparent = true }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: transparent });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(transparent ? 0x000000 : 0x010103, transparent ? 0 : 1);
    renderer.domElement.style.display = 'block';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 500);
    const neptuneObj = createNeptune({ targetRadius: 2.65 });
    scene.add(neptuneObj.group);

    let starGeo = null;
    let starMat = null;
    if (!transparent) {
      const starPos = [];
      for (let i = 0; i < 2500; i++) {
        const y = Math.random() * 2 - 1;
        const a = Math.random() * Math.PI * 2;
        const s = Math.sqrt(1 - y * y);
        const v = new THREE.Vector3(s * Math.cos(a), y, s * Math.sin(a)).multiplyScalar(
          100 + Math.random() * 100
        );
        starPos.push(v.x, v.y, v.z);
      }
      starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
      starMat = new THREE.PointsMaterial({
        color: 0xbfc8dd,
        size: 1.3,
        sizeAttenuation: false,
      });
      scene.add(new THREE.Points(starGeo, starMat));
    }

    let yaw = 0;
    let pitch = 0.22;
    let zoom = 1;
    let fit = 7;
    let last = null;
    const el = renderer.domElement;
    el.style.touchAction = 'pan-y';
    el.style.cursor = 'grab';

    const down = (e) => {
      last = [e.clientX, e.clientY];
      el.setPointerCapture(e.pointerId);
    };
    const move = (e) => {
      if (!last) return;
      yaw -= (e.clientX - last[0]) * 0.005;
      pitch = Math.max(-1.2, Math.min(1.2, pitch + (e.clientY - last[1]) * 0.005));
      last = [e.clientX, e.clientY];
    };
    const up = () => {
      last = null;
    };
    const wheel = (e) => {
      e.preventDefault();
      zoom = Math.max(0.55, Math.min(2, zoom * (1 + e.deltaY * 0.001)));
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', wheel, { passive: false });

    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      fit = Math.max(7, 7.2 / camera.aspect);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    resize();

    const start = performance.now();
    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const dist = fit * zoom;
      camera.position
        .set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
        .multiplyScalar(dist);
      camera.lookAt(0, 0, 0);
      neptuneObj.update((performance.now() - start) / 1000, camera);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('wheel', wheel);
      neptuneObj.dispose();
      starGeo?.dispose();
      starMat?.dispose();
      renderer.dispose();
      if (el.parentNode === mount) {
        mount.removeChild(el);
      }
    };
  }, [transparent]);

  return <div ref={mountRef} style={{ width: '100%', height, overflow: 'hidden' }} />;
}
