import React from 'react';

export default function OrbitRing({ orbitR, yTilt = 0.38, isHidden }) {
  return (
    <div
      className="orbit-ring"
      style={{
        position: 'absolute',
        borderRadius: '50%',
        border: '1px dashed rgba(180, 200, 255, 0.25)',
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
        opacity: 0.95,
        transition: 'opacity 0.35s ease',
        width: `${orbitR * 2}px`,
        height: `${orbitR * 2 * yTilt}px`,
        boxShadow: 'inset 0 0 6px rgba(180,200,255,0.02)',
      }}
    />
  );
}
