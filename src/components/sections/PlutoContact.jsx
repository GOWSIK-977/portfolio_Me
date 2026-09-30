import React, { useState } from 'react';

export default function PlutoContact() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: '', email: '', message: '' });
    }, 3000);
  };

  const styling = `
    .contact-layout {
      display: flex;
      flex-direction: column;
      gap: 16px;
      margin-top: 1rem;
    }
    .contact-form {
      display: flex;
      flex-direction: column;
      gap: 10px;
      background: rgba(255, 255, 255, 0.01);
      border: 1px solid rgba(189, 168, 202, 0.1);
      border-radius: 12px;
      padding: 14px;
    }
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .form-group label {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.65rem;
      font-weight: 600;
      color: #BDA8CA;
      letter-spacing: 0.5px;
    }
    .form-input {
      background: rgba(6, 10, 32, 0.6);
      border: 1.5px solid rgba(189, 168, 202, 0.15);
      border-radius: 6px;
      padding: 8px 10px;
      color: #FFFFFF;
      font-size: 0.76rem;
      font-family: 'Exo 2', sans-serif;
      outline: none;
      transition: all 0.25s ease;
    }
    .form-input:focus {
      border-color: #BDA8CA;
      box-shadow: 0 0 8px rgba(189, 168, 202, 0.35);
      background: rgba(6, 10, 32, 0.9);
    }
    .form-submit-btn {
      background: linear-gradient(90deg, #8B7898 0%, #BDA8CA 100%);
      color: #FFFFFF;
      border: none;
      border-radius: 6px;
      padding: 9px 12px;
      cursor: pointer;
      font-family: 'Orbitron', sans-serif;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 1px;
      box-shadow: 0 0 10px rgba(189, 168, 202, 0.3);
      transition: all 0.25s ease;
      text-transform: uppercase;
      margin-top: 4px;
    }
    .form-submit-btn:hover {
      box-shadow: 0 0 15px rgba(189, 168, 202, 0.65);
      transform: translateY(-1px);
    }
    .form-success {
      font-size: 0.76rem;
      color: #81C784;
      text-align: center;
      padding: 8px;
      background: rgba(129, 199, 132, 0.1);
      border: 0.5px solid rgba(129, 199, 132, 0.3);
      border-radius: 6px;
      animation: formSuccessFade 0.3s ease;
    }
    @keyframes formSuccessFade {
      from { opacity: 0; transform: translateY(5px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `;

  return (
    <>
      <style>{styling}</style>
      <div className="contact-layout">
        {submitted ? (
          <div className="form-success">
            ✨ Message sent successfully! I will respond soon.
          </div>
        ) : (
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="c-name">Name</label>
              <input
                type="text"
                id="c-name"
                className="form-input"
                placeholder="Your Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="c-email">Email Address</label>
              <input
                type="email"
                id="c-email"
                className="form-input"
                placeholder="yourname@domain.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="c-msg">Message</label>
              <textarea
                id="c-msg"
                rows="3"
                className="form-input"
                style={{ resize: 'none' }}
                placeholder="Tell me about your opportunity or project..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="form-submit-btn">Send Message</button>
          </form>
        )}
      </div>
    </>
  );
}
