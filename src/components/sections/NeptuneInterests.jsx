import React from 'react';

export default function NeptuneInterests() {
  const interests = [
    { title: 'Fullstack Development', icon: '💻', desc: 'Building web applications and improving interface experiences.' },
    { title: 'AI-Powered Apps', icon: '🤖', desc: 'Exploring generative AI and smart application concepts.' },
    { title: 'Web Stack Development', icon: '🌐', desc: 'Learning modern web stacks and building full-stack proofs of concept.' },
    { title: 'Problem Solving', icon: '🧠', desc: 'Solving coding challenges and improving algorithmic thinking.' }
  ];

  const styling = `
    .interests-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-top: 1rem;
    }
    .interest-card {
      background: rgba(255, 255, 255, 0.01);
      border: 1px solid rgba(91, 142, 230, 0.08);
      border-radius: 12px;
      padding: 12px;
      display: flex;
      gap: 12px;
      align-items: flex-start;
      transition: all 0.25s ease;
    }
    .interest-card:hover {
      background: rgba(255, 255, 255, 0.03);
      border-color: rgba(91, 142, 230, 0.35);
      box-shadow: 0 4px 15px rgba(91, 142, 230, 0.08);
      transform: translateY(-1px);
    }
    .interest-icon {
      font-size: 1.3rem;
      flex-shrink: 0;
      background: rgba(91, 142, 230, 0.1);
      width: 34px;
      height: 34px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .interest-info {
      flex-grow: 1;
    }
    .interest-title {
      font-size: 0.8rem;
      font-weight: 700;
      color: #FFFFFF;
      margin-bottom: 2px;
    }
    .interest-desc {
      font-size: 0.7rem;
      line-height: 1.4;
      color: rgba(218, 228, 255, 0.7);
    }
    @media (max-width: 500px) {
      .interests-grid {
        grid-template-columns: 1fr;
      }
    }
  `;

  return (
    <>
      <style>{styling}</style>
      <div className="interests-grid">
        {interests.map((item, idx) => (
          <div key={idx} className="interest-card">
            <div className="interest-icon">{item.icon}</div>
            <div className="interest-info">
              <div className="interest-title">{item.title}</div>
              <div className="interest-desc">{item.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
