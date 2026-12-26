import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createSun } from './createSun.js';

// Standalone transparent canvas. Fills its parent; drag to rotate.
export default function Sun({ quality = 'auto', intensity = 1, className, style }) {
  const host = useRef(null);

  useEffect(() => {
    const el = host.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return; // no WebGL: leave the space empty
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);
    const canvas = renderer.domElement;
    Object.assign(canvas.style, { display: 'block', touchAction: 'pan-y', cursor: 'grab' });
    el.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    const sun = createSun({ quality, intensity });
    scene.add(sun.group);

    const resize = () => {
      const w = el.clientWidth || 1, h = el.clientHeight || 1;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      // keep sun + corona framed prominently with full flare clearance in portrait and landscape
      camera.position.z = 4.95 / Math.min(1, camera.aspect);
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let drag = null;
    const down = (e) => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); };
    const move = (e) => {
      if (!drag) return;
      sun.group.rotation.y += (e.clientX - drag[0]) * 0.006;
      sun.group.rotation.x = THREE.MathUtils.clamp(
        sun.group.rotation.x + (e.clientY - drag[1]) * 0.006, -1.2, 1.2);
      drag = [e.clientX, e.clientY];
    };
    const up = () => { drag = null; };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock();
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);
    renderer.setAnimationLoop(() => {
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!visible) return;
      sun.update(still ? 0 : dt);
      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      io.disconnect();
      sun.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [quality, intensity]);

  return <div ref={host} className={className} style={{ width: '100%', height: '100%', ...style }} />;
}
