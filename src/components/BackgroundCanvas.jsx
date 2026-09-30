import React, { useEffect, useRef } from 'react';

const YTILT = 0.38; // squish factor for 3D illusion
const BELT_INNER = 358;
const BELT_OUTER = 418;

export default function BackgroundCanvas({ speedMul }) {
  const canvasRef = useRef(null);
  const speedMulRef = useRef(speedMul);

  // Keep speedMul updated in ref to avoid recreating the animation loop
  useEffect(() => {
    speedMulRef.current = speedMul;
  }, [speedMul]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let cW = (canvas.width = window.innerWidth);
    let cH = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      cW = canvas.width = window.innerWidth;
      cH = canvas.height = window.innerHeight;
      buildStars();
      buildDrifters();
    };
    window.addEventListener('resize', handleResize);

    // Stars
    let stars = [];
    const buildStars = () => {
      stars = [];
      for (let i = 0; i < 340; i++) {
        stars.push({
          x: Math.random() * cW,
          y: Math.random() * cH,
          r: Math.random() * 1.1 + 0.18,
          o: Math.random() * 0.55 + 0.2,
          tw: Math.random() * 3 + 1.5,
        });
      }
    };

    // Asteroid belt rocks
    let beltRocks = [];
    const buildBelt = () => {
      beltRocks = [];
      for (let i = 0; i < 200; i++) {
        const radius = BELT_INNER + Math.random() * (BELT_OUTER - BELT_INNER);
        beltRocks.push({
          angle: Math.random() * Math.PI * 2,
          speed: (0.00035 + Math.random() * 0.0005) * (Math.random() < 0.5 ? 1 : -1),
          orbitR: radius,
          sx: 0.7 + Math.random() * 1.6,
          sy: 0.5 + Math.random() * 1.2,
          rot: Math.random() * Math.PI * 2,
          rotSpd: (Math.random() - 0.5) * 0.025,
          bright: Math.random() * 0.5 + 0.22,
          ox: (Math.random() - 0.5) * 14,
          oy: (Math.random() - 0.5) * 6,
        });
      }
    };

    // Free-drifting asteroids
    let drifters = [];
    const buildDrifters = () => {
      drifters = [];
      for (let i = 0; i < 26; i++) {
        drifters.push({
          x: Math.random() * cW,
          y: Math.random() * cH,
          vx: (Math.random() - 0.5) * 0.38,
          vy: (Math.random() - 0.5) * 0.22,
          sx: Math.random() * 2.4 + 0.7,
          sy: Math.random() * 1.4 + 0.4,
          rot: Math.random() * Math.PI * 2,
          rotSpd: (Math.random() - 0.5) * 0.018,
          bright: Math.random() * 0.38 + 0.18,
        });
      }
    };

    // Initialize elements
    buildStars();
    buildBelt();
    buildDrifters();

    let bgT = 0;
    const drawBg = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, cW, cH);
      bgT += 0.013;

      const currentSpeedMul = speedMulRef.current;

      // Draw Stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const a = s.o + Math.sin(bgT / s.tw) * 0.2;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 215, 255, ${Math.max(0.05, Math.min(a, 1))})`;
        ctx.fill();
      }

      // Draw Belt Rocks
      const cx = cW / 2;
      const cy = cH / 2;
      for (let i = 0; i < beltRocks.length; i++) {
        const r = beltRocks[i];
        r.angle += r.speed * currentSpeedMul;
        r.rot += r.rotSpd;
        const rx = cx + Math.cos(r.angle) * r.orbitR + r.ox;
        const ry = cy + Math.sin(r.angle) * r.orbitR * YTILT + r.oy;
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(r.rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, r.sx, r.sy, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(185, 170, 145, ${r.bright})`;
        ctx.fill();
        ctx.restore();
      }

      // Draw Drifters
      for (let i = 0; i < drifters.length; i++) {
        const d = drifters[i];
        d.x += d.vx * (currentSpeedMul * 0.4 + 0.6); // Scale drifter speed slightly with control
        d.y += d.vy * (currentSpeedMul * 0.4 + 0.6);
        d.rot += d.rotSpd;

        if (d.x < -15) d.x = cW + 15;
        if (d.x > cW + 15) d.x = -15;
        if (d.y < -15) d.y = cH + 15;
        if (d.y > cH + 15) d.y = -15;

        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, d.sx, d.sy, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(175, 160, 135, ${d.bright})`;
        ctx.fill();
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(drawBg);
    };

    drawBg();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const styling = `
    .bg-canvas {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 0;
      background: radial-gradient(circle at center, #060920 0%, #020410 100%);
    }
  `;

  return (
    <>
      <style>{styling}</style>
      <canvas ref={canvasRef} className="bg-canvas" />
    </>
  );
}
