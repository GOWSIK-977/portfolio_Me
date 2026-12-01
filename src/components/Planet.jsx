import React, { useEffect, useRef } from 'react';

const YTILT = 0.38;

export default function Planet({ 
  index, 
  name, 
  size, 
  orbitR, 
  speed, 
  glow, 
  css, 
  hasRing, 
  modelSrc,
  cameraOrbit,
  fieldOfView,
  modelScale = 1,
  speedMul, 
  isHidden, 
  isAnyZoomed,
  isZoomTarget,
  onClick 
}) {
  const planetRef = useRef(null);
  const angleRef = useRef(Math.random() * Math.PI * 2);
  const speedMulRef = useRef(speedMul);
  const isHoveredRef = useRef(false);
  const effectiveModelSrc = modelSrc || '/models/planet_earth/scene.gltf';
  const hasModel = Boolean(effectiveModelSrc);
  const displaySize = hasModel ? Math.max(size * 2.2 * modelScale, size + 32) : Math.max(size * 1.8, size + 24);

  // Keep speed multiplier ref updated
  useEffect(() => {
    speedMulRef.current = speedMul;
  }, [speedMul]);

  useEffect(() => {
    let animationFrameId;
    let lastTime = performance.now();

    const updatePosition = (now) => {
      const el = planetRef.current;
      if (!el) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Always increment angle so planets keep revolving
      const deltaAngle = speed * 0.008 * speedMulRef.current;
      angleRef.current += deltaAngle;

      const x = Math.cos(angleRef.current) * orbitR;
      const y = Math.sin(angleRef.current) * orbitR * YTILT;

      // Calculate 3D scale based on orbit Y depth
      const scale = 0.86 + (y / (orbitR * YTILT) + 1) * 0.07;

      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.zIndex = Math.round(y + 1000);

      // Only apply base scale transform if not hovered (CSS hover handles hovered transform scale)
      if (!isHoveredRef.current) {
        el.style.transform = `translate(-50%, -50%) scale(${scale})`;
      }

      animationFrameId = requestAnimationFrame(updatePosition);
    };

    animationFrameId = requestAnimationFrame(updatePosition);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [orbitR, speed, isAnyZoomed]);

  const handleMouseEnter = () => {
    isHoveredRef.current = true;
    if (planetRef.current) {
      planetRef.current.style.transform = 'translate(-50%, -50%) scale(1.2)';
    }
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
  };

  const styling = `
    .planet {
      position: absolute;
      border-radius: 50%;
      cursor: pointer !important;
      pointer-events: auto;
      transition: filter 0.25s ease, transform 0.2s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.2s ease;
      transform-style: preserve-3d;
    }
    .planet model-viewer, .planet * {
      cursor: pointer !important;
    }
    .planet {
      filter: brightness(1.18) saturate(1.2);
      box-shadow: 0 0 24px rgba(255,255,255,0.12);
    }
    .planet:hover {
      filter: brightness(1.45) saturate(1.3) drop-shadow(0 0 18px rgba(255, 255, 255, 0.55));
      transform: translate(-50%, -50%) scale(1.3);
    }
    .planet-label {
      position: absolute;
      top: calc(100% + 8px);
      left: 50%;
      transform: translateX(-50%);
      font-family: 'Orbitron', sans-serif;
      font-size: 7.5px;
      font-weight: 600;
      letter-spacing: 1.6px;
      color: rgba(200, 220, 255, 0.7);
      white-space: nowrap;
      pointer-events: none;
      text-transform: uppercase;
      text-shadow: 0 0 4px rgba(0, 0, 0, 0.8);
      transition: color 0.2s ease, opacity 0.3s ease;
    }
    .planet:hover .planet-label {
      color: #FFFFFF;
    }
    .saturn-ring {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 72px;
      height: 15px;
      border-radius: 50%;
      border: 5px solid rgba(210, 180, 120, 0.5);
      transform: translate(-50%, -50%) rotateX(8deg);
      pointer-events: none;
      box-shadow: 0 0 8px rgba(210, 180, 120, 0.2);
    }
  `;

  return (
    <>
      <style>{styling}</style>
      <div
        ref={planetRef}
        id={`p${index}`}
        className="planet"
        style={{
          width: `${displaySize}px`,
          height: `${displaySize}px`,
          background: hasModel ? 'transparent' : css,
          boxShadow: hasModel ? `0 0 ${displaySize * 0.35}px ${displaySize * 0.12}px rgba(255,255,255,0.12)` : `0 0 ${size * 0.5}px ${size * 0.22}px ${glow}40`,
          color: glow,
          opacity: isHidden ? 0 : isAnyZoomed ? (isZoomTarget ? 1 : 0.18) : 1,
          pointerEvents: isAnyZoomed && !isZoomTarget ? 'none' : 'auto',
          transition: 'opacity 0.4s ease',
          overflow: 'hidden'
        }}
        onClick={() => onClick(index)}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {effectiveModelSrc ? (
          <model-viewer
            src={effectiveModelSrc}
            alt={name}
            auto-rotate
            autoplay
            auto-rotate-delay="0"
            camera-controls
            disable-zoom
            interaction-prompt="none"
            exposure="1.2"
            shadow-intensity="0"
            field-of-view={fieldOfView || '45deg'}
            camera-orbit={cameraOrbit || '0deg 80deg 1.5m'}
            style={{
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              overflow: 'hidden',
              background: 'transparent',
              transform: `scale(${modelScale * 1.15})`,
              transformOrigin: 'center center',
              filter: 'brightness(1.18) contrast(1.08)'
            }}
          />
        ) : null}
        <div 
          className="planet-label"
          style={{ opacity: isAnyZoomed ? 0 : 1 }}
        >
          {name}
        </div>
        {hasRing && !hasModel && <div className="saturn-ring" />}
      </div>
    </>
  );
}
