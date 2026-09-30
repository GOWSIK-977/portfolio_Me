import React from 'react';

export default function SpeedControl({ speedMul, onChange, isHidden }) {
  const styling = `
    .speed-control-container {
      position: fixed;
      bottom: 1.5rem;
      left: 50%;
      transform: translateX(-50%);
      z-index: 50;
      display: flex;
      align-items: center;
      gap: 14px;
      background: rgba(6, 10, 32, 0.85);
      border: 1px solid rgba(100, 181, 246, 0.18);
      backdrop-filter: blur(8px);
      border-radius: 28px;
      padding: 8px 22px;
      pointer-events: auto;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
    }
    .speed-control-container label {
      font-family: 'Orbitron', sans-serif;
      font-size: 8px;
      font-weight: 600;
      letter-spacing: 2px;
      color: #7986CB;
      text-transform: uppercase;
      user-select: none;
    }
    .speed-slider {
      -webkit-appearance: none;
      width: 100px;
      height: 3px;
      background: rgba(100, 181, 246, 0.22);
      border-radius: 2px;
      outline: none;
      transition: background 0.2s ease;
    }
    .speed-slider:hover {
      background: rgba(100, 181, 246, 0.35);
    }
    .speed-slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: #64B5F6;
      cursor: pointer;
      box-shadow: 0 0 8px rgba(100, 181, 246, 0.8);
      transition: transform 0.15s ease, background-color 0.15s ease;
    }
    .speed-slider::-webkit-slider-thumb:hover {
      transform: scale(1.2);
      background: #90CAF9;
    }
  `;

  return (
    <>
      <style>{styling}</style>
      <div
        className="speed-control-container"
        style={{
          opacity: isHidden ? 0 : 1,
          pointerEvents: isHidden ? 'none' : 'auto',
          transition: 'opacity 0.25s ease',
        }}
      >
        <label>ORBIT SPEED</label>
        <input
          type="range"
          className="speed-slider"
          min="0.1"
          max="3"
          step="0.1"
          value={speedMul}
          onChange={(e) => onChange(parseFloat(e.target.value))}
        />
      </div>
    </>
  );
}
