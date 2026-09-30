import React from 'react';

export default function MercuryAbout() {
  const styling = `
    .about-profile {
      display: flex;
      align-items: center;
      gap: 20px;
      margin-bottom: 1.2rem;
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 12px;
      padding: 14px;
    }
    .about-avatar {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: radial-gradient(circle, #D4CAC6 0%, #B5A9A0 100%);
      box-shadow: 0 0 12px rgba(181, 169, 160, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.8rem;
    }
    .about-intro {
      font-size: 0.9rem;
      line-height: 1.5;
      color: rgba(218, 228, 255, 0.9);
    }
    .about-socials {
      display: flex;
      gap: 12px;
      margin-top: 1rem;
    }
    .social-btn {
      flex: 1;
      text-align: center;
      background: rgba(255, 255, 255, 0.03);
      border: 0.5px solid rgba(181, 169, 160, 0.3);
      color: #B5A9A0;
      border-radius: 8px;
      padding: 8px 10px;
      font-size: 0.72rem;
      text-decoration: none;
      font-weight: 600;
      font-family: 'Orbitron', sans-serif;
      transition: all 0.25s ease;
    }
    .social-btn:hover {
      background: rgba(181, 169, 160, 0.15);
      border-color: #B5A9A0;
      color: #FFFFFF;
      box-shadow: 0 0 8px rgba(181, 169, 160, 0.3);
      transform: translateY(-1px);
    }
  `;

  return (
    <>
      <style>{styling}</style>
      <div className="about-profile">
        <div className="about-avatar">🧑‍💻</div>
        <div className="about-intro">
          <strong>Gowsik</strong> — a third-year B.Tech IT student developing full-stack applications, AI-driven tools, and practical software solutions while strengthening academic foundations.
        </div>
      </div>

      <div className="about-socials">
        <a href="/Resume.pdf" target="_blank" rel="noopener noreferrer" className="social-btn">DOWNLOAD RESUME</a>
        <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="social-btn">GITHUB</a>
        <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="social-btn">LINKEDIN</a>
      </div>
    </>
  );
}
