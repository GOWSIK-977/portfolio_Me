import React from 'react';

export default function SaturnGoals() {
  const milestones = [
    {
      term: 'Short-Term Target',
      goal: 'Secure an Internship',
      desc: 'Gain hands-on experience with real software teams and strengthen applied development skills.',
      status: 'In Progress ⏳'
    },
    {
      term: 'Mid-Term Target',
      goal: 'Complete B.Tech Projects',
      desc: 'Deliver polished full-stack and AI-focused applications before graduation.',
      status: 'Planning 🎯'
    },
    {
      term: 'Long-Term Target',
      goal: 'Start a Software Career',
      desc: 'Join a product-driven engineering team building useful digital experiences.',
      status: 'Vision 🌌'
    }
  ];

  const styling = `
    .goals-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-top: 1rem;
    }
    .goal-item {
      background: rgba(255, 255, 255, 0.01);
      border: 1px solid rgba(212, 192, 144, 0.08);
      border-radius: 12px;
      padding: 12px 14px;
      display: flex;
      gap: 12px;
      align-items: flex-start;
      transition: all 0.25s ease;
    }
    .goal-item:hover {
      background: rgba(255, 255, 255, 0.03);
      border-color: rgba(212, 192, 144, 0.35);
      box-shadow: 0 4px 15px rgba(212, 192, 144, 0.08);
      transform: translateY(-1px);
    }
    .goal-status-badge {
      flex-shrink: 0;
      font-size: 0.64rem;
      font-weight: 700;
      background: rgba(212, 192, 144, 0.12);
      color: #D4C090;
      border: 0.5px solid rgba(212, 192, 144, 0.3);
      border-radius: 6px;
      padding: 3px 8px;
      text-transform: uppercase;
      font-family: 'Orbitron', sans-serif;
      letter-spacing: 0.5px;
    }
    .goal-content {
      flex-grow: 1;
    }
    .goal-term {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.65rem;
      font-weight: 600;
      letter-spacing: 0.5px;
      color: #7986CB;
      margin-bottom: 2px;
    }
    .goal-name {
      font-size: 0.84rem;
      font-weight: 700;
      color: #FFFFFF;
      margin-bottom: 4px;
    }
    .goal-desc {
      font-size: 0.74rem;
      line-height: 1.45;
      color: rgba(218, 228, 255, 0.75);
    }
  `;

  return (
    <>
      <style>{styling}</style>
      <div className="goals-list">
        {milestones.map((ms, idx) => (
          <div key={idx} className="goal-item">
            <div className="goal-content">
              <div className="goal-term">{ms.term}</div>
              <div className="goal-name">{ms.goal}</div>
              <div className="goal-desc">{ms.desc}</div>
            </div>
            <div className="goal-status-badge">{ms.status}</div>
          </div>
        ))}
      </div>
    </>
  );
}
