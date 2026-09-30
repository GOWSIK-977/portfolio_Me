import React, { useEffect } from 'react';
import { PLANETS, SUN_DATA } from '../data';

// Import individual planet-specific section components
import MercuryAbout from './sections/MercuryAbout';
import VenusSkills from './sections/VenusSkills';
import EarthExperience from './sections/EarthExperience';
import MarsProjects from './sections/MarsProjects';
import JupiterEducation from './sections/JupiterEducation';
import SaturnGoals from './sections/SaturnGoals';
import UranusAchievements from './sections/UranusAchievements';
import NeptuneInterests from './sections/NeptuneInterests';
import PlutoContact from './sections/PlutoContact';

export default function PlanetModal({ activeIndex, onClose, onNavigate, inlineMode = false }) {
  const isOpen = activeIndex !== null;

  // Handle Escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleBackdropClick = (e) => {
    if (e.target.classList.contains('modal-overlay')) {
      onClose();
    }
  };

  const renderSection = (index) => {
    switch (index) {
      case 0: return <MercuryAbout />;
      case 1: return <VenusSkills />;
      case 2: return <EarthExperience />;
      case 3: return <MarsProjects />;
      case 4: return <JupiterEducation />;
      case 5: return <SaturnGoals />;
      case 6: return <UranusAchievements />;
      case 7: return <NeptuneInterests />;
      case 8: return <PlutoContact />;
      default: return null;
    }
  };

  const renderingSunContent = () => {
    return (
      <div style={{ textAlign: 'center' }}>
        <div 
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            margin: '0 auto 1.2rem',
            background: 'radial-gradient(circle at 38% 38%, #FFF9B0, #FFD700 38%, #FF4500)',
            boxShadow: '0 0 24px 10px rgba(255, 200, 0, 0.45)'
          }} 
        />
        <div className="mt" style={{ color: '#FFD700' }}>{SUN_DATA.heading}</div>
        <div className="ms">{SUN_DATA.sub}</div>
        <div className="mb" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>{SUN_DATA.desc}</div>
        
        <div className="sun-grid">
          {PLANETS.map((p, ii) => (
            <div 
              key={ii} 
              className="sun-grid-item"
              onClick={() => {
                onClose();
                setTimeout(() => onNavigate(ii), 200);
              }}
            >
              <span className="sun-grid-name" style={{ color: p.glow }}>{p.name}</span>
              <span className="sun-grid-sub">{p.sub}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderingPlanetContent = () => {
    const p = PLANETS[activeIndex];
    const d = p.data;
    const prevIdx = (activeIndex - 1 + PLANETS.length) % PLANETS.length;
    const nextIdx = (activeIndex + 1) % PLANETS.length;

    return (
      <div>
        <div 
          style={{
            width: '46px',
            height: '46px',
            borderRadius: '50%',
            background: p.css,
            boxShadow: `0 0 18px 6px ${p.glow}66`,
            marginBottom: '1rem'
          }} 
        />
        <div className="ml">{p.sub}</div>
        <div className="mt" style={{ color: p.glow }}>{d.heading}</div>
        <div className="ms">{p.name.toUpperCase()} · SECTION {activeIndex + 1} OF 9</div>
        <div className="mb">{d.desc}</div>
        
        {/* Render the custom planet section */}
        {renderSection(activeIndex)}

        {d.label1 && (
          <div className="metrics-grid">
            <div className="metric-box">
              <div className="ml" style={{ marginTop: 0 }}>{d.label1}</div>
              <div className="metric-val" style={{ color: p.glow }}>{d.val1}</div>
            </div>
            <div className="metric-box">
              <div className="ml" style={{ marginTop: 0 }}>{d.label2}</div>
              <div className="metric-val" style={{ color: p.glow }}>{d.val2}</div>
            </div>
          </div>
        )}

        <div className="ml" style={{ marginTop: '1.4rem' }}>TAGS</div>
        <div className="tags">
          {d.tags.map((tag, idx) => (
            <span 
              key={idx} 
              className="tag" 
              style={{
                background: d.tb,
                color: d.tc,
                borderColor: `${d.tc}44`
              }}
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="modal-nav-footer">
          <button 
            className="navBtn" 
            onClick={() => onNavigate(prevIdx)}
          >
            ← {PLANETS[prevIdx].name}
          </button>
          <button 
            className="navBtn" 
            onClick={() => onNavigate(nextIdx)}
          >
            {PLANETS[nextIdx].name} →
          </button>
        </div>
      </div>
    );
  };

  const styling = `
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(2, 4, 16, 0.82);
      backdrop-filter: blur(8px);
      z-index: 300;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.3s cubic-bezier(0.25, 1, 0.5, 1);
    }
    .modal-overlay.active {
      opacity: 1;
      pointer-events: auto;
    }
    .modal-card {
      background: rgba(6, 10, 32, 0.96);
      border: 1px solid rgba(100, 181, 246, 0.22);
      border-radius: 20px;
      padding: 2.2rem 2.4rem;
      max-width: 530px;
      width: 92%;
      max-height: 82vh;
      overflow-y: auto;
      position: relative;
      transform: scale(0.88) translateY(24px);
      transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5), 
                  0 0 30px rgba(100, 181, 246, 0.05);
    }
    .modal-overlay.active .modal-card {
      transform: scale(1) translateY(0);
    }
    .modal-card::-webkit-scrollbar {
      width: 4px;
    }
    .modal-card::-webkit-scrollbar-thumb {
      background: rgba(100, 181, 246, 0.3);
      border-radius: 4px;
    }
    .modal-card::-webkit-scrollbar-thumb:hover {
      background: rgba(100, 181, 246, 0.5);
    }
    .ml {
      font-family: 'Orbitron', sans-serif;
      font-size: 8.5px;
      font-weight: 700;
      letter-spacing: 2.5px;
      text-transform: uppercase;
      color: #7986CB;
      margin-bottom: 0.4rem;
      margin-top: 1.2rem;
    }
    .mt {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.35rem;
      font-weight: 900;
      margin-bottom: 0.3rem;
      line-height: 1.25;
      letter-spacing: 0.5px;
    }
    .ms {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.75rem;
      font-weight: 500;
      color: #7986CB;
      letter-spacing: 1.5px;
      margin-bottom: 1.1rem;
    }
    .mb {
      font-size: 0.88rem;
      line-height: 1.8;
      color: rgba(218, 228, 255, 0.85);
      margin-bottom: 0.5rem;
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-top: 1.1rem;
    }
    .metric-box {
      background: rgba(255, 255, 255, 0.03);
      border: 0.5px solid rgba(255, 255, 255, 0.08);
      border-radius: 10px;
      padding: 10px 12px;
      transition: background-color 0.2s ease, border-color 0.2s ease;
    }
    .metric-box:hover {
      background: rgba(255, 255, 255, 0.06);
      border-color: rgba(100, 181, 246, 0.15);
    }
    .metric-val {
      font-size: 0.82rem;
      font-weight: 600;
    }
    .tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 0.6rem;
    }
    .tag {
      font-size: 0.68rem;
      padding: 4px 10px;
      border-radius: 18px;
      font-weight: 600;
      border: 0.5px solid;
      letter-spacing: 0.5px;
      transition: transform 0.2s ease, filter 0.2s ease;
    }
    .tag:hover {
      transform: translateY(-1px);
      filter: brightness(1.15);
    }
    #mX {
      position: absolute;
      top: 1.2rem;
      right: 1.4rem;
      background: none;
      border: none;
      color: #7986CB;
      font-size: 1.4rem;
      cursor: pointer;
      line-height: 1;
      transition: color 0.2s ease, transform 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      border-radius: 50%;
    }
    #mX:hover {
      color: #E8EAF6;
      transform: rotate(90deg);
      background: rgba(255, 255, 255, 0.04);
    }
    .modal-nav-footer {
      display: flex;
      justify-content: space-between;
      margin-top: 1.5rem;
      padding-top: 1rem;
      border-top: 0.5px solid rgba(100, 181, 246, 0.15);
    }
    .navBtn {
      background: none;
      border: 0.5px solid rgba(100, 181, 246, 0.22);
      color: #64B5F6;
      border-radius: 8px;
      padding: 6px 14px;
      cursor: pointer;
      font-size: 0.76rem;
      font-family: 'Exo 2', sans-serif;
      font-weight: 500;
      transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
    }
    .navBtn:hover {
      background: rgba(100, 181, 246, 0.1);
      border-color: rgba(100, 181, 246, 0.45);
      color: #90CAF9;
    }
    .sun-grid {
      margin-top: 1.2rem;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    .sun-grid-item {
      background: rgba(255, 255, 255, 0.03);
      border: 0.5px solid rgba(255, 255, 255, 0.06);
      border-radius: 10px;
      padding: 8px 12px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      transition: background-color 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
    }
    .sun-grid-item:hover {
      background: rgba(255, 255, 255, 0.08);
      border-color: rgba(100, 181, 246, 0.2);
      transform: translateY(-2px);
    }
    .sun-grid-name {
      font-weight: 700;
      font-size: 0.78rem;
      font-family: 'Orbitron', sans-serif;
      letter-spacing: 0.5px;
    }
    .sun-grid-sub {
      color: #7986CB;
      font-size: 0.66rem;
      margin-top: 2px;
      letter-spacing: 0.5px;
    }
    @media (max-width: 500px) {
      .sun-grid {
        grid-template-columns: 1fr;
      }
      .metrics-grid {
        grid-template-columns: 1fr;
      }
    }
  `;

  return (
    <>
      <style>{styling}</style>
      {inlineMode ? (
        <div style={{ width: '100%' }}>
          {activeIndex === -1 ? renderingSunContent() : renderingPlanetContent()}
        </div>
      ) : (
        <div 
          className={`modal-overlay${isOpen ? ' active' : ''}`} 
          onClick={handleBackdropClick}
        >
          <div className="modal-card">
            <button id="mX" onClick={onClose} title="Close">✕</button>
            {activeIndex === -1 ? renderingSunContent() : renderingPlanetContent()}
          </div>
        </div>
      )}
    </>
  );
}
