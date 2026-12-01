import React from 'react';

export default function Sun({ onClick, isDimmed }) {
  const styling = `
    .sun-body {
      position: absolute;
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: transparent;
      transform: translate(-50%, -50%);
      cursor: pointer;
      z-index: 10;
      transition: filter 0.3s ease, opacity 0.3s ease;
      opacity: ${isDimmed ? 0.35 : 1};
    }
    /* Sun model only: outer glow removed per request */
  `;

  return (
    <>
      <style>{styling}</style>
      <div 
        id="sun" 
        className="sun-body" 
        onClick={onClick}
        title="Open Guide"
      >
        <model-viewer
          src="/models/sun/Sun_Animated.glb"
          alt="Sun"
          auto-rotate
          autoplay
          camera-controls
          disable-zoom
          exposure="1"
          shadow-intensity="0"
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            overflow: 'hidden',
            background: 'transparent',
            pointerEvents: 'none'
          }}
        />
      </div>
    </>
  );
}
