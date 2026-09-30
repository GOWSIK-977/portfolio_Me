import React from 'react';

export default function HUD({ isHidden }) {
  const styling = `
    .hud-container {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      padding: 1.5rem 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      z-index: 50;
      background: linear-gradient(to bottom, rgba(2, 4, 16, 0.75) 0%, rgba(2, 4, 16, 0) 100%);
      pointer-events: none;
    }
    .hud-left {
      pointer-events: auto;
    }
    .hud-name {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.2rem;
      font-weight: 900;
      letter-spacing: 4px;
      color: #FFFFFF;
      text-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
      text-transform: uppercase;
    }
    .hud-role {
      font-size: 0.72rem;
      color: #7986CB;
      letter-spacing: 2px;
      text-transform: uppercase;
      margin-top: 4px;
      font-weight: 500;
    }
    .hud-hint {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.7rem;
      color: rgba(100, 181, 246, 0.85);
      letter-spacing: 2px;
      animation: hudBlink 2.5s ease-in-out infinite;
      text-align: right;
      text-shadow: 0 0 8px rgba(100, 181, 246, 0.4);
      text-transform: uppercase;
    }
    @keyframes hudBlink {
      0%, 100% { opacity: 0.4; }
      50% { opacity: 1; }
    }
    @media (max-width: 600px) {
      .hud-container {
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
        padding: 1rem;
      }
      .hud-hint {
        text-align: left;
      }
    }
  `;

  return (
    <>
      <style>{styling}</style>
      <div
        className="hud-container"
        style={{
          opacity: isHidden ? 0 : 1,
          pointerEvents: isHidden ? 'none' : 'auto',
          transition: 'opacity 0.25s ease',
        }}
      >
        <div className="hud-left">
          <div className="hud-name">GOWSIK</div>
          <div className="hud-role">Software Developer · Designer · Creator</div>
        </div>
      </div>
    </>
  );
}
