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
            <a
              href="/RESUME_0.pdf"
              download="GOWSIK_B_Resume.pdf"
              className="btn-cyan-outline"
              style={{ textDecoration: 'none' }}
            >
              ⬇ Download PDF
            </a>
            <button type="button" className="btn-cyan-outline" onClick={() => window.print()}>
              Print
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
              <a href={PROFILE.links.linkedin} target="_blank" rel="noopener noreferrer">
                linkedin.com/in/gowsik-b-5205b532a/
              </a>
              <a href={PROFILE.links.leetcode} target="_blank" rel="noopener noreferrer">
                leetcode.com/u/Gowsik_977/
              </a>
              <a href={PROFILE.links.github} target="_blank" rel="noopener noreferrer">
                github.com/GOWSIK-977
              </a>
              <a href={PROFILE.links.portfolio} target="_blank" rel="noopener noreferrer">
                gowsik007.vercel.app
              </a>
            </div>
          </div>

          <section>
            <h3>Professional Summary</h3>
            <p>{PROFILE.objective}</p>
          </section>

          <section>
            <h3>Education</h3>
            <ul>
              <li>
                <strong>B.Tech Information Technology</strong>, Kongu Engineering College (2024–2028)
                · <strong>CGPA: 8.45* (Till 5th Semester)</strong>
              </li>
              <li>
                <strong>Sahayamatha Matric Hr. Sec. School</strong> (2022–2024) ·{' '}
                <strong>88%</strong>
              </li>
              <li>
                <strong>Sahayamatha Matric Hr. Sec. School</strong> (2021–2022) ·{' '}
                <strong>89.2%</strong>
              </li>
            </ul>
          </section>

          <section>
            <h3>Technical Skills</h3>
            <p>
              <strong>Programming:</strong> Java, C, Python · <strong>Frontend:</strong> HTML, CSS,
              JavaScript, React.js, React Native · <strong>Backend:</strong> Node.js, Express.js,
              Flask, FastAPI · <strong>Database:</strong> MongoDB, PostgreSQL, SQL ·{' '}
              <strong>Tools:</strong> Git, GitHub, VS Code, Postman · <strong>Deployment:</strong>{' '}
              Vercel, Render
            </p>
          </section>

          <section>
            <h3>Projects</h3>
            <ul>
              <li>
                <strong>Smart Blind Stick System</strong> — Developed an IoT-based assistive
                navigation system integrating ultrasonic sensors and YOLOv8-based real-time object
                detection to identify obstacles and improve navigation safety. Implemented
                ESP32-based sensor communication, Flask backend integration, text-to-speech
                guidance, vibration alerts, GPS location sharing, and emergency SOS notifications.{' '}
                <em>
                  (Python, YOLOv8, OpenCV, ESP32, Flask, React Native, WebSockets, IoT)
                </em>
              </li>
              <li>
                <strong>CivicConnect – Smart India Hackathon 2025</strong> — Developed a full-stack
                civic issue reporting platform enabling citizens to submit and track urban
                infrastructure problems. Integrated AI-based issue classification, geolocation-based
                reporting, and role-based management to improve communication between citizens and
                responsible authorities.{' '}
                <em>(React.js, Node.js, Express.js, MongoDB, AI, REST APIs)</em>
              </li>
              <li>
                <strong>Virtual Herbal Garden</strong> — Developed an interactive web application
                providing digital access to herbal plants and AYUSH medicinal information.
                Integrated an AI-powered chatbot, medicinal plant information, and location-based
                shop discovery to enhance user interaction.{' '}
                <em>(HTML, CSS, JavaScript, Python, Flask)</em>
              </li>
            </ul>
          </section>

          <section>
            <h3>Achievements</h3>
            <ul>
              <li>
                <strong>1st Prize – Paper Presentation</strong>, EKNA&apos;25 National Level Techno
                Cultural Fest, Anna University Regional Campus, Coimbatore (Oct 2025).
              </li>
              <li>Smart India Hackathon 2025 – College-level participation among 600+ teams.</li>
              <li>BALANCE-BYTES 7H Hackathon – Kongu Engineering College (Jan 2026).</li>
              <li>Madathon 8H Hackathon – Kongu Engineering College (Dec 2025).</li>
              <li>
                Technical Paper and Project Events – Government College of Engineering, Salem (Mar
                2026).
              </li>
            </ul>
          </section>

          <section>
            <h3>Certifications</h3>
            <ul>
              <li>Advanced Data Structures – Non-Formal Course, Kongu Engineering College.</li>
              <li>Power BI – Non-Formal Course, Kongu Engineering College (30 Hours).</li>
              <li>Typewriting English Senior – First Class, Government of Tamil Nadu (Aug 2023).</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
