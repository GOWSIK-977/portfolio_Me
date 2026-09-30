import React from 'react';

export default function JupiterEducation() {
  const credentials = [
    {
      type: 'Degree',
      title: 'B.Tech in Information Technology',
      institution: 'Kangu Engineering College',
      period: '2024 – 2028',
      details: 'Third-year undergraduate focused on software development, AI applications, and campus project delivery.'
    },
    {
      type: 'Academic',
      title: 'Higher Secondary Education',
      institution: 'Sathyamatha Matric Hr. Sec. School',
      period: '2022 – 2024',
      details: 'Scored 98/100 in HSE, with strong interests in computing, problem solving, and academic excellence.'
    }
  ];

  const styling = `
    .edu-container {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-top: 1rem;
    }
    .edu-card {
      background: rgba(255, 255, 255, 0.01);
      border: 1px solid rgba(212, 160, 96, 0.08);
      border-radius: 12px;
      padding: 14px;
      position: relative;
      overflow: hidden;
      transition: all 0.25s ease;
    }
    .edu-card:hover {
      background: rgba(255, 255, 255, 0.03);
      border-color: rgba(212, 160, 96, 0.35);
      box-shadow: 0 4px 15px rgba(212, 160, 96, 0.08);
      transform: translateX(2px);
    }
    .edu-badge {
      position: absolute;
      top: 0;
      right: 0;
      font-size: 0.58rem;
      font-weight: 700;
      background: rgba(212, 160, 96, 0.15);
      color: #D4A060;
      padding: 3px 10px;
      border-bottom-left-radius: 8px;
      text-transform: uppercase;
      font-family: 'Orbitron', sans-serif;
      letter-spacing: 0.5px;
    }
    .edu-title {
      font-size: 0.84rem;
      font-weight: 700;
      color: #FFFFFF;
      margin-bottom: 3px;
      padding-right: 70px;
    }
    .edu-inst {
      font-size: 0.74rem;
      color: #D4A060;
      font-family: 'Orbitron', sans-serif;
      font-weight: 600;
      margin-bottom: 6px;
      letter-spacing: 0.2px;
    }
    .edu-period {
      font-size: 0.68rem;
      color: #7986CB;
      margin-bottom: 6px;
    }
    .edu-details {
      font-size: 0.74rem;
      line-height: 1.45;
      color: rgba(218, 228, 255, 0.75);
    }
  `;

  return (
    <>
      <style>{styling}</style>
      <div className="edu-container">
        {credentials.map((cred, idx) => (
          <div key={idx} className="edu-card">
            <div className="edu-badge">{cred.type}</div>
            <div className="edu-title">{cred.title}</div>
            <div className="edu-inst">{cred.institution}</div>
            <div className="edu-period">📅 {cred.period}</div>
            <div className="edu-details">{cred.details}</div>
          </div>
        ))}
      </div>
    </>
  );
}
