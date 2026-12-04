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

// Double-arc coordinates (( Mars )) around center (0, 0) in px
function computeArcPositions(count, side, rx, ry) {
  if (count === 0) return [];
  const spreadDeg = count <= 1 ? 0 : count === 2 ? 36 : count === 3 ? 68 : 78;
  const baseAngle = side === 'left' ? 180 : 0;
  const startDeg = baseAngle - spreadDeg / 2;
  const step = count > 1 ? spreadDeg / (count - 1) : 0;

  return Array.from({ length: count }, (_, idx) => {
    const rad = ((startDeg + idx * step) * Math.PI) / 180;
    return {
      x: Math.round(Math.cos(rad) * rx),
      y: Math.round(Math.sin(rad) * ry),
      dur: (4.6 + ((idx * 7) % 5) * 0.4).toFixed(1),
      delay: (-0.6 - ((idx * 11) % 7) * 0.55).toFixed(2),
    };
  });
}

export default function SkillsArsenal({
  modelSrc,
  modelBoxRef,
  modelViewerRef,
  eyebrow = '03 — SKILLS',
  planetName = 'Mars',
}) {
  const [hoveredSkill, setHoveredSkill] = useState(null);

  const placedArcNodes = useMemo(() => {
    const leftInner = SKILL_NODES.slice(0, 4);
    const rightInner = SKILL_NODES.slice(4, 8);
    const rest = SKILL_NODES.slice(8);
    const outerHalf = Math.ceil(rest.length / 2);
    const leftOuter = rest.slice(0, outerHalf);
    const rightOuter = rest.slice(outerHalf);

    const groups = [
      { nodes: leftInner, coords: computeArcPositions(leftInner.length, 'left', 265, 205) },
      { nodes: rightInner, coords: computeArcPositions(rightInner.length, 'right', 265, 205) },
      { nodes: leftOuter, coords: computeArcPositions(leftOuter.length, 'left', 420, 230) },
      { nodes: rightOuter, coords: computeArcPositions(rightOuter.length, 'right', 420, 230) },
    ];

    return groups.flatMap(({ nodes, coords }) =>
      nodes.map((skill, idx) => ({
        skill,
        pos: coords[idx],
      }))
    );
  }, []);

  return (
    <div className="arsenal-wrap">
      <div className="section-eyebrow centered">{eyebrow}</div>
      <h2 className="section-display centered">
        Building the <span className="accent-cyan">Universe</span>
      </h2>

      {/* Center Full Mars + Double-Arc Floating Space Constellations (( Mars )) */}
      <div className="constellation-stage">
        <div className="constellation-center">
          <div className="constellation-mars-aura" aria-hidden="true" />
          <div ref={modelBoxRef} className="constellation-mars-box model-box">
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
                camera-orbit="0deg 85deg auto"
                style={{
                  width: '100%',
                  height: '100%',
                  background: 'transparent',
                }}
              />
            )}
          </div>
        </div>

        <div className="constellation-arcs-layer">
          {placedArcNodes.map(({ skill, pos }) => {
            const isHovered = hoveredSkill?.name === skill.name;
            return (
              <div
                key={skill.name}
                className="skill-float-slot"
                style={{
                  '--arc-x': `${pos.x}px`,
                  '--arc-y': `${pos.y}px`,
                  '--float-dur': `${pos.dur}s`,
                  '--float-delay': `${pos.delay}s`,
                }}
              >
                <button
                  type="button"
                  className={`skill-float-node${isHovered ? ' hovered' : ''}`}
                  style={{ '--node-color': skill.color }}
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
              </div>
            );
          })}
        </div>
      </div>

      <div className="arsenal-caption">
        {hoveredSkill
          ? `${hoveredSkill.name} · ${hoveredSkill.category}`
          : `${SKILL_NODES.length} technologies · Hover to inspect`}
      </div>
    </div>
  );
}
