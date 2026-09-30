import React from 'react';

export default function VenusSkills() {
  const categories = [
    { name: 'Programming Languages', skills: ['Java', 'C++', 'C', 'OOP'], val: 94 },
    { name: 'Web Fundamentals', skills: ['HTML', 'CSS', 'JavaScript', 'Responsive UI'], val: 88 },
    { name: 'AI & Applications', skills: ['AI-powered concepts', 'Generative AI', 'Problem Solving'], val: 84 },
    { name: 'Soft Skills', skills: ['Teamwork', 'Leadership', 'Time Management', 'Critical Thinking'], val: 92 },
    { name: 'Student Projects', skills: ['Campus Apps', 'Console Utilities', 'Academic Builds'], val: 86 }
  ];

  const styling = `
    .skills-grid {
      display: flex;
      flex-direction: column;
      gap: 14px;
      margin-top: 1rem;
    }
    .skill-cat {
      background: rgba(255, 255, 255, 0.01);
      border: 1px solid rgba(232, 197, 109, 0.08);
      border-radius: 10px;
      padding: 12px 14px;
      transition: all 0.25s ease;
    }
    .skill-cat:hover {
      background: rgba(255, 255, 255, 0.03);
      border-color: rgba(232, 197, 109, 0.25);
      box-shadow: 0 0 10px rgba(232, 197, 109, 0.05);
      transform: translateX(2px);
    }
    .skill-cat-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
    }
    .skill-cat-title {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.76rem;
      font-weight: 700;
      letter-spacing: 0.8px;
      color: #E8C56D;
    }
    .skill-cat-val {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.72rem;
      font-weight: 600;
      color: #FFFFFF;
    }
    .skill-bar-bg {
      width: 100%;
      height: 4px;
      background: rgba(232, 197, 109, 0.12);
      border-radius: 2px;
      overflow: hidden;
      margin-bottom: 8px;
    }
    .skill-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, #C49A2A 0%, #E8C56D 100%);
      box-shadow: 0 0 8px #E8C56D;
      border-radius: 2px;
    }
    .skill-labels {
      font-size: 0.7rem;
      color: rgba(218, 228, 255, 0.65);
      line-height: 1.4;
    }
  `;

  return (
    <>
      <style>{styling}</style>
      <div className="skills-grid">
        {categories.map((cat, idx) => (
          <div key={idx} className="skill-cat">
            <div className="skill-cat-header">
              <span className="skill-cat-title">{cat.name}</span>
              <span className="skill-cat-val">{cat.val}%</span>
            </div>
            <div className="skill-bar-bg">
              <div className="skill-bar-fill" style={{ width: `${cat.val}%` }} />
            </div>
            <div className="skill-labels">{cat.skills.join(' · ')}</div>
          </div>
        ))}
      </div>
    </>
  );
}
