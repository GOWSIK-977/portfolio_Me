import { useEffect } from 'react';
import { PROFILE } from '../data';

export default function ResumeModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="resume-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="resume-modal-sheet">
        <div className="resume-modal-bar no-print">
          <span>RESUME · GOWSIK B</span>
          <div className="resume-modal-actions">
            <button type="button" className="btn-cyan-outline" onClick={() => window.print()}>
              Print / Save PDF
            </button>
            <button type="button" className="resume-close-btn" onClick={onClose} aria-label="Close">
              ✕
            </button>
          </div>
        </div>

        <div className="resume-doc">
          <div className="resume-doc-head">
            <div>
              <h2>{PROFILE.name}</h2>
              <p>
                {PROFILE.phone} · {PROFILE.email} · {PROFILE.location}
              </p>
            </div>
            <div className="resume-doc-links">
              <a href={PROFILE.links.github} target="_blank" rel="noopener noreferrer">
                github.com/GOWSIK-977
              </a>
              <a href={PROFILE.links.linkedin} target="_blank" rel="noopener noreferrer">
                linkedin.com/in/gowsik-b-5205b532a
              </a>
              <a href={PROFILE.links.leetcode} target="_blank" rel="noopener noreferrer">
                leetcode.com/u/Gowsik_977
              </a>
            </div>
          </div>

          <section>
            <h3>Career Objective</h3>
            <p>{PROFILE.objective}</p>
          </section>

          <section>
            <h3>Education</h3>
            <ul>
              <li>
                <strong>B.Tech Information Technology</strong> — Kongu Engineering College (2024–2028)
                · <strong>CGPA: 8.51* (Till 4th Semester)</strong>
              </li>
              <li>
                <strong>Higher Secondary</strong> — Sahayamatha Matric Hr. Sec. School (2022–2024) ·{' '}
                <strong>88%</strong>
              </li>
              <li>
                <strong>Secondary</strong> — Sahayamatha Matric Hr. Sec. School (2021–2022) ·{' '}
                <strong>89.2%</strong>
              </li>
            </ul>
          </section>

          <section>
            <h3>Projects</h3>
            <ul>
              <li>
                <strong>Smart Blind Stick System</strong> (Python, YOLOv8, React Native, IoT, Edge
                AI) — IoT smart navigation with real-time Edge AI detection, TTS feedback, vibration
                alerts, GPS live location sharing, and SOS broadcasting.
              </li>
              <li>
                <strong>CivicConnect – Smart India Hackathon 2025</strong> (React.js, Node.js,
                MongoDB, AI, Data Analytics) — AI & analytics platform for reporting and tracking
                urban infrastructure issues.
              </li>
              <li>
                <strong>Virtual Herbal Garden</strong> (HTML, CSS, JavaScript, Python, Flask) —
                Interactive AYUSH herbal information app with nearby shop locations and AI chatbot.
              </li>
            </ul>
          </section>

          <section>
            <h3>Technical Skills</h3>
            <p>
              <strong>Languages:</strong> Java, C, Python · <strong>Frontend:</strong> React.js,
              React Native, HTML, CSS · <strong>Backend:</strong> Node.js, Flask ·{' '}
              <strong>Database:</strong> MongoDB, PostgreSQL · <strong>Tools:</strong> Git, Vercel,
              Render, Three.js
            </p>
          </section>

          <section>
            <h3>Achievements & Certifications</h3>
            <ul>
              <li>
                1st Prize in Paper Presentation – EKNA&apos;25 National Level Techno Cultural Fest,
                Anna University Regional Campus, Coimbatore (Oct 2025)
              </li>
              <li>Smart India Hackathon 2025 – Participated among 600+ college-level teams</li>
              <li>BALANCE-BYTES 7H Hackathon (Jan 2026) & Madathon 8H Hackathon (Dec 2025) – KEC</li>
              <li>Technical Paper & Project Events – GCE Salem (Mar 2026)</li>
              <li>
                Certifications: Advanced Data Structures (KEC), Power BI 30 Hours (KEC),
                Typewriting English Senior – First Class (Aug 2023)
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
