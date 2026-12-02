import { useMemo, useState } from 'react';

const SKILL_NODES = [
  { name: 'Java', category: 'Languages', short: 'JV', color: '#F89820' },
  { name: 'C', category: 'Languages', short: 'C', color: '#659AD2' },
  { name: 'Python', category: 'Languages', short: 'PY', color: '#FFD43B' },
  { name: 'React.js', category: 'Frontend', short: '⚛', color: '#61DAFB' },
  { name: 'React Native', category: 'Frontend', short: 'RN', color: '#38BDF8' },
  { name: 'HTML', category: 'Frontend', short: 'H5', color: '#E34F26' },
  { name: 'CSS', category: 'Frontend', short: 'C3', color: '#2965F1' },
  { name: 'Node.js', category: 'Backend & DB', short: 'JS', color: '#68A063' },
  { name: 'Flask', category: 'Backend & DB', short: 'FL', color: '#E2E8F0' },
  { name: 'MongoDB', category: 'Backend & DB', short: 'MG', color: '#47A248' },
  { name: 'PostgreSQL', category: 'Backend & DB', short: 'PG', color: '#336791' },
  { name: 'Git', category: 'Tools', short: 'GT', color: '#F05032' },
  { name: 'Vercel', category: 'Tools', short: '▲', color: '#FFFFFF' },
  { name: 'Render', category: 'Tools', short: 'RD', color: '#46E3B7' },
  { name: 'Three.js', category: 'Tools', short: '3D', color: '#7ECEF4' },
];

const FILTERS = ['All', 'Languages', 'Frontend', 'Backend & DB', 'Tools'];

export default function SkillsArsenal({ modelSrc, modelBoxRef, modelViewerRef, eyebrow = '03 — SKILLS', planetName = 'Mars' }) {
  const [activeFilter, setActiveFilter] = useState('All');
  const [hoveredSkill, setHoveredSkill] = useState(null);

  const visibleNodes = useMemo(() => {
    if (activeFilter === 'All') return SKILL_NODES;
    return SKILL_NODES.filter((s) => s.category === activeFilter);
  }, [activeFilter]);

  return (
    <div className="arsenal-wrap">
      <div className="section-eyebrow centered">{eyebrow}</div>
      <h2 className="section-display centered">
        My <span className="accent-cyan">Arsenal</span>
      </h2>
      <p className="arsenal-sub">
        Core programming languages, full-stack frameworks, databases, and 3D deployment tools.
      </p>

      <div className="arsenal-filters" role="tablist" aria-label="Skill categories">
        {FILTERS.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeFilter === tab}
            className={`arsenal-tab${activeFilter === tab ? ' active' : ''}`}
            onClick={() => setActiveFilter(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Circular Orbital Ring (Image 2 Inspired, Space Centerpiece) */}
      <div className="arsenal-stage">
        <div className="arsenal-ring-track" />
        <div className="arsenal-ring-track inner" />

        {/* Center 3D Planet (scroll-animated via shared refs) */}
        <div ref={modelBoxRef} className="arsenal-center-planet model-box">
          {modelSrc && (
            <model-viewer
              ref={modelViewerRef}
              src={modelSrc}
              alt={`${planetName} — Technical Skills`}
              loading="eager"
              reveal="auto"
              auto-rotate
              autoplay
              camera-controls
              disable-zoom
              interaction-prompt="none"
              exposure="1.35"
              shadow-intensity="0"
              field-of-view="30deg"
              camera-orbit="0deg 85deg 4.1m"
              style={{
                width: '100%',
                height: '100%',
                background: 'transparent',
              }}
            />
          )}
        </div>

        {/* Orbital Skill Badges */}
        {visibleNodes.map((skill, idx) => {
          const angle = (idx / visibleNodes.length) * Math.PI * 2 - Math.PI / 2;
          const radiusPct = 42; // % from center of square stage
          const leftPct = 50 + Math.cos(angle) * radiusPct;
          const topPct = 50 + Math.sin(angle) * radiusPct;
          const isHovered = hoveredSkill?.name === skill.name;

          return (
            <button
              key={skill.name}
              type="button"
              className={`skill-orbit-node${isHovered ? ' hovered' : ''}`}
              style={{
                left: `${leftPct.toFixed(2)}%`,
                top: `${topPct.toFixed(2)}%`,
                '--node-color': skill.color,
              }}
              onMouseEnter={() => setHoveredSkill(skill)}
              onMouseLeave={() => setHoveredSkill(null)}
              onFocus={() => setHoveredSkill(skill)}
              onBlur={() => setHoveredSkill(null)}
            >
              <span className="skill-node-circle" style={{ color: skill.color }}>
                {skill.short}
              </span>
              <span className="skill-node-label">{skill.name}</span>
            </button>
          );
        })}
      </div>

      <div className="arsenal-caption">
        {hoveredSkill
          ? `${hoveredSkill.name} · ${hoveredSkill.category}`
          : `${visibleNodes.length} technologies${
              activeFilter !== 'All' ? ` in ${activeFilter}` : ''
            } · Hover or filter to inspect`}
      </div>
    </div>
  );
}
