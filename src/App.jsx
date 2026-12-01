import React, { useEffect, useState } from 'react';
import { PLANETS } from './data';
import BackgroundCanvas from './components/BackgroundCanvas';

export default function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => setIsLoading(false), 2400);
    return () => clearTimeout(timeout);
  }, []);

  // Sun model and all planets
  const SUN = {
    name: 'Sun',
    glow: '#FFC800',
    css: 'radial-gradient(circle at 35% 35%, #FFF9B0, #FFD700 35%, #FF4500)',
    modelSrc: '/models/sun/Sun_Animated.glb',
    modelScale: 0.85,
    cameraOrbit: '0deg 78deg 1.1m',
    fieldOfView: '45deg',
    data: {
      heading: 'Welcome to My Portfolio',
      desc: 'Gowsik B - A passionate developer exploring the digital universe. Navigate through my portfolio to discover my journey, skills, projects, and aspirations.',
      items: ['Full-stack Development', 'AI Applications', 'Web Development', 'Problem Solving'],
      label1: 'Experience',
      val1: '2+ Years',
      label2: 'Projects',
      val2: '10+',
      tags: ['Developer', 'Student', 'Innovator', 'Learner'],
    }
  };

  // All items including sun
  const allItems = [SUN, ...PLANETS];

  const styling = `
    *, *::before, *::after {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    html, body {
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #020410;
      font-family: 'Exo 2', sans-serif;
      color: #E8EAF6;
      cursor: default;
      user-select: none;
    }
    .app-container {
      position: fixed;
      inset: 0;
      display: flex;
      background: linear-gradient(135deg, #0a0e27 0%, #1a0033 50%, #0f0620 100%);
      overflow: hidden;
    }
    .space-stars {
      position: absolute;
      inset: 0;
      z-index: 0;
    }
    .scroll-container {
      position: relative;
      z-index: 10;
      flex: 1;
      width: 100%;
      height: 100%;
      overflow-y: auto;
      overflow-x: hidden;
      scroll-behavior: smooth;
    }
    .scroll-container::-webkit-scrollbar {
      width: 8px;
    }
    .scroll-container::-webkit-scrollbar-track {
      background: transparent;
    }
    .scroll-container::-webkit-scrollbar-thumb {
      background: rgba(100, 181, 246, 0.3);
      border-radius: 4px;
    }
    .items-wrapper {
      display: flex;
      flex-direction: column;
      padding: 2rem 0;
      gap: 0;
    }
    .item-row {
      display: flex;
      min-height: 600px;
      gap: 2rem;
      padding: 2rem;
      align-items: stretch;
    }
    .item-slot {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .model-container {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
    }
    .model-box {
      width: 100%;
      height: 100%;
      border-radius: 0;
      overflow: hidden;
      border: none;
      box-shadow: none;
      background: transparent;
      animation: slideInUp 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .model-box model-viewer {
      width: 100%;
      height: 100%;
      filter: brightness(1.3) contrast(1.1);
      background: transparent;
    }
    @keyframes slideInUp {
      from {
        transform: translateY(30px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }
    .details-box {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 1rem;
      min-height: 0;
    }
    .item-header {
      display: flex;
      gap: 1rem;
      align-items: flex-start;
    }
    .item-icon {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      flex-shrink: 0;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
      animation: float 3s ease-in-out infinite;
    }
    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-8px); }
    }
    .item-info {
      flex: 1;
    }
    .item-category {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: rgba(100, 181, 246, 0.7);
      margin-bottom: 0.4rem;
    }
    .item-title {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.6rem;
      font-weight: 900;
      letter-spacing: 0.5px;
      background: linear-gradient(135deg, #E8EAF6, #90CAF9);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 0.3rem;
    }
    .item-subtitle {
      font-size: 0.85rem;
      color: rgba(226, 232, 255, 0.6);
      letter-spacing: 0.5px;
    }
    .description-box {
      font-size: 0.9rem;
      line-height: 1.8;
      color: rgba(226, 232, 255, 0.75);
      padding: 1.2rem;
      background: rgba(100, 181, 246, 0.08);
      border-left: 4px solid rgba(100, 181, 246, 0.3);
      border-radius: 10px;
    }
    .items-list {
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
    }
    .item-box {
      font-size: 0.85rem;
      padding: 0.8rem 1rem;
      background: rgba(255, 255, 255, 0.04);
      border: 0.5px solid rgba(100, 181, 246, 0.2);
      border-radius: 8px;
      transition: all 0.2s ease;
    }
    .item-box:hover {
      background: rgba(100, 181, 246, 0.12);
      border-color: rgba(100, 181, 246, 0.35);
      transform: translateX(4px);
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    .metric-card {
      padding: 0.9rem;
      background: rgba(255, 255, 255, 0.04);
      border: 0.5px solid rgba(100, 181, 246, 0.2);
      border-radius: 8px;
      text-align: center;
    }
    .metric-label {
      font-size: 0.7rem;
      color: rgba(100, 181, 246, 0.6);
      margin-bottom: 0.4rem;
      letter-spacing: 1px;
      text-transform: uppercase;
    }
    .metric-value {
      font-size: 1rem;
      font-weight: 700;
      color: #64B5F6;
    }
    .tags-container {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
    }
    .tag {
      font-size: 0.7rem;
      padding: 5px 12px;
      background: rgba(100, 181, 246, 0.15);
      border: 0.5px solid rgba(100, 181, 246, 0.3);
      border-radius: 18px;
      color: #64B5F6;
      font-weight: 600;
      transition: all 0.2s ease;
    }
    .tag:hover {
      background: rgba(100, 181, 246, 0.25);
      border-color: rgba(100, 181, 246, 0.5);
      transform: translateY(-2px);
    }
    .loading-overlay {
      position: fixed;
      inset: 0;
      background: radial-gradient(circle at top, rgba(10, 25, 80, 0.92), rgba(2, 4, 16, 0.95));
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 500;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition: opacity 0.5s ease, visibility 0.5s ease;
    }
    .loading-overlay.visible {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
    }
    .loading-card {
      max-width: 420px;
      width: min(92vw, 420px);
      text-align: center;
      border-radius: 24px;
      padding: 32px 26px;
      background: rgba(10, 16, 42, 0.92);
      border: 1px solid rgba(255, 255, 255, 0.08);
      box-shadow: 0 24px 80px rgba(0, 0, 0, 0.35);
      backdrop-filter: blur(18px);
    }
    .loading-mark {
      font-size: 2.8rem;
      margin-bottom: 14px;
      color: #72b4ff;
      animation: float 2.2s ease-in-out infinite;
    }
    .loading-title {
      font-family: 'Orbitron', sans-serif;
      font-size: clamp(2rem, 4vw, 3rem);
      letter-spacing: 0.18em;
      color: #ffffff;
      margin-bottom: 10px;
    }
    .loading-subtitle {
      font-size: 0.96rem;
      line-height: 1.75;
      color: rgba(226, 232, 255, 0.82);
      margin-bottom: 24px;
    }
    .loading-bars {
      display: flex;
      justify-content: center;
      gap: 10px;
    }
    .loading-bars span {
      width: 10px;
      height: 10px;
      border-radius: 999px;
      background: linear-gradient(180deg, #72b4ff, #3b83ff);
      animation: pop 0.9s ease-in-out infinite;
      opacity: 0.5;
    }
    .loading-bars span:nth-child(1) {
      animation-delay: 0s;
    }
    .loading-bars span:nth-child(2) {
      animation-delay: 0.18s;
    }
    .loading-bars span:nth-child(3) {
      animation-delay: 0.36s;
    }
    @keyframes pop {
      0%, 100% { transform: scale(0.85); opacity: 0.5; }
      50% { transform: scale(1.3); opacity: 1; }
    }
    @media (max-width: 1024px) {
      .item-row {
        flex-direction: column;
        min-height: auto;
      }
      .model-box {
        width: 100%;
      }
    }
  `;

  return (
    <>
      <style>{styling}</style>
      
      <div className={`loading-overlay${isLoading ? ' visible' : ''}`}>
        <div className="loading-card">
          <div className="loading-mark">✦</div>
          <div className="loading-title">Gowsik B</div>
          <div className="loading-subtitle">Loading portfolio experience...</div>
          <div className="loading-bars">
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>

      <div className="app-container">
        <BackgroundCanvas speedMul={1} />
        
        <div className="scroll-container">
          <div className="items-wrapper">
            {allItems.map((item, index) => {
              // Determine if model goes left or right
              // Even indices (0, 2, 4...) = model on left, details on right
              // Odd indices (1, 3, 5...) = model on right, details on left
              const modelOnLeft = index % 2 === 0;
              
              const modelContent = (
                <div className="model-container">
                  <div className="model-box">
                    {item.modelSrc && (
                      <model-viewer
                        src={item.modelSrc}
                        alt={item.name}
                        auto-rotate
                        autoplay
                        camera-controls
                        disable-zoom
                        interaction-prompt="none"
                        exposure={item.name === 'Sun' ? '1.4' : item.name === 'Mars' || item.name === 'Saturn' || item.name === 'Neptune' ? '1.5' : '1.3'}
                        shadow-intensity="0"
                        field-of-view="30deg"
                        camera-orbit="0deg 85deg 4.5m"
                        style={{
                          width: '100%',
                          height: '100%',
                          borderRadius: '0',
                          background: 'transparent'
                        }}
                      />
                    )}
                  </div>
                </div>
              );

              const detailsContent = (
                <div className="details-box">
                  <div className="item-header">
                    <div 
                      className="item-icon"
                      style={{
                        background: item.css,
                        boxShadow: `0 4px 16px ${item.glow}40`
                      }}
                    />
                    <div className="item-info">
                      <div className="item-category">{item.sub || 'PORTFOLIO'}</div>
                      <div className="item-title" style={{ color: item.glow }}>
                        {item.data.heading}
                      </div>
                      <div className="item-subtitle">{item.name.toUpperCase()}</div>
                    </div>
                  </div>
                  {item.data.desc && (
                    <div className="description-box">{item.data.desc}</div>
                  )}
                  {item.data.items && (
                    <div className="items-list">
                      {item.data.items.map((itm, idx) => (
                        <div key={idx} className="item-box">{itm}</div>
                      ))}
                    </div>
                  )}
                  {item.data.label1 && (
                    <div className="metrics-grid">
                      <div className="metric-card">
                        <div className="metric-label">{item.data.label1}</div>
                        <div className="metric-value" style={{ color: item.glow }}>
                          {item.data.val1}
                        </div>
                      </div>
                      <div className="metric-card">
                        <div className="metric-label">{item.data.label2}</div>
                        <div className="metric-value" style={{ color: item.glow }}>
                          {item.data.val2}
                        </div>
                      </div>
                    </div>
                  )}
                  {item.data.tags && (
                    <div className="tags-container">
                      {item.data.tags.map((tag, idx) => (
                        <span key={idx} className="tag">{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
              );

              return (
                <div key={`item-${index}`} className="item-row">
                  {modelOnLeft ? (
                    <>
                      <div className="item-slot">
                        {modelContent}
                      </div>
                      <div className="item-slot">
                        {detailsContent}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="item-slot">
                        {detailsContent}
                      </div>
                      <div className="item-slot">
                        {modelContent}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
