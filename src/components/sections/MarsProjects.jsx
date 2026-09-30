import React from 'react';

export default function MarsProjects() {
  const projects = [
    {
      title: 'CivicConnect',
      desc: 'SIH2025 civic engagement prototype for citizen service coordination and smarter access to public support.',
      tags: ['Civic Tech', 'Student Project', 'UI/UX'],
      link: 'https://github.com'
    },
    {
      title: 'Staff Duty Allocation',
      desc: 'Automated staff scheduling system designed to assign duties and manage academic roster planning.',
      tags: ['Scheduling', 'Java', 'Efficiency'],
      link: 'https://github.com'
    },
    {
      title: 'Virtual Herbal Garden',
      desc: 'Interactive herbal garden application showcasing plant details, health benefits, and learning paths.',
      tags: ['Web App', 'Herbal Tech', 'Learning'],
      link: 'https://github.com'
    },
    {
      title: 'MindBlossom',
      desc: 'Student wellbeing app to plan goals, track tasks, and support mindful study habits.',
      tags: ['Wellbeing', 'Student Tool', 'AI Concepts'],
      link: 'https://github.com'
    }
  ];

  const styling = `
    .projects-container {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-top: 1rem;
    }
    .project-card {
      background: rgba(255, 255, 255, 0.01);
      border: 1px solid rgba(212, 97, 74, 0.08);
      border-radius: 12px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      transition: all 0.25s cubic-bezier(0.25, 0.8, 0.25, 1);
    }
    .project-card:hover {
      background: rgba(255, 255, 255, 0.03);
      border-color: rgba(212, 97, 74, 0.35);
      box-shadow: 0 4px 15px rgba(212, 97, 74, 0.08);
      transform: translateY(-2px);
    }
    .project-title-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
    }
    .project-title {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.82rem;
      font-weight: 700;
      color: #FFFFFF;
      letter-spacing: 0.5px;
    }
    .project-link-icon {
      font-size: 0.85rem;
      color: #D4614A;
      text-decoration: none;
      transition: color 0.2s ease;
    }
    .project-link-icon:hover {
      color: #FFF;
    }
    .project-desc {
      font-size: 0.72rem;
      line-height: 1.45;
      color: rgba(218, 228, 255, 0.75);
      margin-bottom: 10px;
    }
    .project-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }
    .project-tag {
      font-size: 0.62rem;
      padding: 2px 7px;
      border-radius: 12px;
      background: rgba(212, 97, 74, 0.12);
      color: #D4614A;
      border: 0.5px solid rgba(212, 97, 74, 0.25);
      font-weight: 600;
    }
    @media (max-width: 500px) {
      .projects-container {
        grid-template-columns: 1fr;
      }
    }
  `;

  return (
    <>
      <style>{styling}</style>
      <div className="projects-container">
        {projects.map((proj, idx) => (
          <div key={idx} className="project-card">
            <div>
              <div className="project-title-row">
                <span className="project-title">{proj.title}</span>
                <a href={proj.link} target="_blank" rel="noopener noreferrer" className="project-link-icon" title="View Source">
                  🔗
                </a>
              </div>
              <div className="project-desc">{proj.desc}</div>
            </div>
            <div className="project-tags">
              {proj.tags.map((tag, tagIdx) => (
                <span key={tagIdx} className="project-tag">{tag}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
