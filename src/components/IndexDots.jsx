import React from 'react';

export default function IndexDots({ planets, onClick, isHidden }) {
  const styling = `
    .index-dots-container {
      position: fixed;
      right: 1.5rem;
      top: 50%;
      transform: translateY(-50%);
      z-index: 50;
      display: flex;
      flex-direction: column;
      gap: 12px;
      pointer-events: auto;
    }
    .idot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      cursor: pointer;
      opacity: 0.45;
      transition: transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275), 
                  opacity 0.25s ease, 
                  box-shadow 0.25s ease;
    }
    .idot:hover {
      transform: scale(2.0);
      opacity: 1;
    }
  `;

  return (
    <>
      <style>{styling}</style>
      <div
        className="index-dots-container"
        style={{
          opacity: isHidden ? 0 : 1,
          pointerEvents: isHidden ? 'none' : 'auto',
          transition: 'opacity 0.25s ease',
        }}
      >
        {planets.map((planet, index) => (
          <div
            key={index}
            className="idot"
            style={{
              background: planet.glow,
              boxShadow: `0 0 6px ${planet.glow}80`,
            }}
            title={planet.name}
            onClick={() => onClick(index)}
          />
        ))}
      </div>
    </>
  );
}
