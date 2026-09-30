import React from 'react';

export default function EarthExperience() {
  const experiences = [
    {
      role: 'IT Undergraduate',
      company: 'Kangu Engineering College',
      period: '2024 – Present',
      bullets: [
        'Pursuing B.Tech in Information Technology while building practical software applications',
        'Completed full-stack and console-based projects using Java, C++, and web technologies',
        'Collaborated with peers on campus problem-solving, design, and project delivery'
      ]
    },
    {
      role: 'Project Contributor',
      company: 'Student Innovation Hub',
      period: '2024 – Present',
      bullets: [
        'Contributed to SIH2025 CivicConnect and other student-led application prototypes',
        'Improved project workflow through planning, testing, and version control habits',
        'Gained exposure to end-to-end software development and user-driven solutions'
      ]
    }
  ];

  const styling = `
    .timeline {
      position: relative;
      margin-top: 1.2rem;
      padding-left: 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .timeline-line {
      position: absolute;
      left: 6px;
      top: 4px;
      bottom: 4px;
      width: 2px;
      background: linear-gradient(180deg, #4A9ECA 0%, rgba(74, 158, 202, 0.1) 100%);
      box-shadow: 0 0 6px rgba(74, 158, 202, 0.4);
    }
    .timeline-node {
      position: relative;
    }
    .timeline-dot {
      position: absolute;
      left: -19px;
      top: 5px;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #7ECEF4;
      border: 2px solid #060a20;
      box-shadow: 0 0 8px #4A9ECA;
      z-index: 2;
    }
    .timeline-card {
      background: rgba(255, 255, 255, 0.01);
      border: 1px solid rgba(74, 158, 202, 0.1);
      border-radius: 10px;
      padding: 12px 14px;
      transition: all 0.25s ease;
    }
    .timeline-card:hover {
      background: rgba(255, 255, 255, 0.03);
      border-color: rgba(74, 158, 202, 0.35);
      box-shadow: 0 0 12px rgba(74, 158, 202, 0.08);
      transform: translateY(-1px);
    }
    .timeline-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 6px;
      flex-wrap: wrap;
      gap: 4px;
    }
    .timeline-role {
      font-size: 0.84rem;
      font-weight: 700;
      color: #FFFFFF;
    }
    .timeline-comp {
      color: #4A9ECA;
      font-family: 'Orbitron', sans-serif;
      font-size: 0.74rem;
      font-weight: 600;
      letter-spacing: 0.5px;
      margin-left: 5px;
    }
    .timeline-time {
      font-size: 0.7rem;
      color: #7986CB;
      font-weight: 500;
    }
    .timeline-bullets {
      list-style-type: none;
      padding-left: 0;
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .timeline-bullet {
      font-size: 0.74rem;
      color: rgba(218, 228, 255, 0.78);
      line-height: 1.45;
      display: flex;
      align-items: flex-start;
      gap: 6px;
    }
    .timeline-bullet-marker {
      color: #4A9ECA;
      font-weight: 700;
    }
  `;

  return (
    <>
      <style>{styling}</style>
      <div className="timeline">
        <div className="timeline-line" />
        {experiences.map((exp, idx) => (
          <div key={idx} className="timeline-node">
            <div className="timeline-dot" />
            <div className="timeline-card">
              <div className="timeline-header">
                <div>
                  <span className="timeline-role">{exp.role}</span>
                  <span className="timeline-comp">@ {exp.company}</span>
                </div>
                <span className="timeline-time">{exp.period}</span>
              </div>
              <ul className="timeline-bullets">
                {exp.bullets.map((bullet, bulletIdx) => (
                  <li key={bulletIdx} className="timeline-bullet">
                    <span className="timeline-bullet-marker">›</span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
