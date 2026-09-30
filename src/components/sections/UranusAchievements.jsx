import React from 'react';

export default function UranusAchievements() {
  const achievements = [
    {
      title: 'HSE Score 98/100',
      desc: 'Achieved a high academic score demonstrating strong dedication and subject mastery.',
      badge: '🎓 ACADEMIC'
    },
    {
      title: 'SIH2025 Project Participant',
      desc: 'Selected to contribute to CivicConnect as part of the student innovation challenge.',
      badge: '🏅 INNOVATION'
    },
    {
      title: 'Multiple Student Projects',
      desc: 'Delivered several web and console applications using Java, C++, and modern interface design.',
      badge: '💡 PROJECTS'
    },
    {
      title: 'Team Collaboration',
      desc: 'Worked closely with peers to plan, test, and present campus technology initiatives.',
      badge: '🤝 TEAMWORK'
    }
  ];

  const styling = `
    .achievements-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-top: 1rem;
    }
    .ach-card {
      background: rgba(255, 255, 255, 0.01);
      border: 1px solid rgba(127, 205, 205, 0.08);
      border-radius: 12px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      transition: all 0.25s ease;
    }
    .ach-card:hover {
      background: rgba(255, 255, 255, 0.03);
      border-color: rgba(127, 205, 205, 0.35);
      box-shadow: 0 4px 15px rgba(127, 205, 205, 0.08);
      transform: translateY(-2px);
    }
    .ach-badge {
      align-self: flex-start;
      font-size: 0.62rem;
      font-weight: 700;
      background: rgba(127, 205, 205, 0.12);
      color: #7FCDCD;
      border: 0.5px solid rgba(127, 205, 205, 0.25);
      border-radius: 6px;
      padding: 2px 8px;
      margin-bottom: 8px;
      font-family: 'Orbitron', sans-serif;
      letter-spacing: 0.5px;
    }
    .ach-title {
      font-size: 0.82rem;
      font-weight: 700;
      color: #FFFFFF;
      margin-bottom: 4px;
    }
    .ach-desc {
      font-size: 0.72rem;
      line-height: 1.45;
      color: rgba(218, 228, 255, 0.75);
    }
    @media (max-width: 500px) {
      .achievements-grid {
        grid-template-columns: 1fr;
      }
    }
  `;

  return (
    <>
      <style>{styling}</style>
      <div className="achievements-grid">
        {achievements.map((ach, idx) => (
          <div key={idx} className="ach-card">
            <div>
              <div className="ach-badge">{ach.badge}</div>
              <div className="ach-title">{ach.title}</div>
            </div>
            <div className="ach-desc">{ach.desc}</div>
          </div>
        ))}
      </div>
    </>
  );
}
