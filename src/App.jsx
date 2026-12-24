import { useEffect, useMemo, useRef, useState } from 'react';
import { MOON_MODEL, PLANETS, PROFILE, PROJECT_MODELS, SUN_PROFILE } from './data';
import SpaceBackground from './components/SpaceBackground';
import LiveLeetCode from './components/LiveLeetCode';
import SkillsArsenal from './components/SkillsArsenal';
import ResumeModal from './components/ResumeModal';
import { preloadAllModels } from './utils/modelPreloader';

// Planet positions remain fixed; content order follows user layout:
// 0: Sun (About), 1: Mercury (Cosmos), 2: Venus (Education), 3: Mars (Skills),
// 4: Earth (Project 01), 5: Rocket (Project 02), 6: Spaceship CL-505 (Project 03),
// 7: Jupiter (LeetCode), 8: Saturn (Training), 9: Uranus (Milestones),
// 10: Neptune (Focus), 11: Pluto Astronaut (Contact Us)
const ORDERED_MODELS = [
  { key: 'sun', navLabel: 'About', data: SUN_PROFILE },
  { key: 'mercury', navLabel: 'Cosmos', data: PLANETS[0] },
  { key: 'venus', navLabel: 'Education', data: PLANETS[1] },
  { key: 'mars', navLabel: 'Skills', data: PLANETS[3] },
  { key: 'earth', navLabel: 'Project 01', data: PLANETS[2] },
  { key: 'rocket', navLabel: 'Project 02', data: PROJECT_MODELS[0] },
  { key: 'spaceship', navLabel: 'Project 03', data: PROJECT_MODELS[1] },
  { key: 'jupiter', navLabel: 'Telemetry', data: PLANETS[4] },
  { key: 'saturn', navLabel: 'Credentials', data: PLANETS[5] },
  { key: 'uranus', navLabel: 'Milestones', data: PLANETS[6] },
  { key: 'neptune', navLabel: 'Focus', data: PLANETS[7] },
  { key: 'pluto', navLabel: 'Contact', data: PLANETS[8] },
];

const PROJECT_SHOWCASES = [
  {
    itemIndex: 4,
    alt: 'Earth',
    vesselLabel: 'EARTH',
    fieldOfView: '30deg',
    cameraOrbit: '0deg 85deg 4.3m',
    exposure: '1.3',
    modelOnLeft: true,
  },
  {
    itemIndex: 5,
    alt: 'Rocket',
    vesselLabel: 'ROCKET',
    orientation: '-90deg 0deg 0deg',
    fieldOfView: '36deg',
    cameraOrbit: '0deg 78deg auto',
    exposure: '1.35',
    modelOnLeft: false,
  },
  {
    itemIndex: 6,
    alt: 'Spaceship CL-505',
    vesselLabel: 'SPACESHIP CL-505',
    fieldOfView: '36deg',
    cameraOrbit: '0deg 75deg auto',
    exposure: '1.35',
    modelOnLeft: true,
  },
];

export default function App() {
  const allItems = useMemo(() => ORDERED_MODELS.map((m) => m.data), []);
  const preloadItems = useMemo(() => [...allItems, MOON_MODEL], [allItems]);

  const [isLoading, setIsLoading] = useState(true);
  const [canSkipLoader, setCanSkipLoader] = useState(false);
  const [modelStates, setModelStates] = useState(() =>
    preloadItems.map((item) => ({
      name: item.name,
      glow: item.glow,
      modelSrc: item.modelSrc,
      status: 'pending',
      progress: 0,
      durationMs: 0,
    }))
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [achievementIndex, setAchievementIndex] = useState(0);
  const [isMilestonePaused, setIsMilestonePaused] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [copiedEmail, setCopiedEmail] = useState(false);

  const scrollContainerRef = useRef(null);
  const rowRefs = useRef([]);
  const modelBoxRefs = useRef([]);
  const modelViewerRefs = useRef([]);
  const moonBoxRef = useRef(null);
  const moonViewerRef = useRef(null);
  const loadedViewersRef = useRef(new Set());
  const activeIndexRef = useRef(0);

  // Preload all 3D models silently behind the minimal animated name + single-line loader
  useEffect(() => {
    let cancelled = false;

    const skipTimer = setTimeout(() => {
      if (!cancelled) setCanSkipLoader(true);
    }, 3000);

    const waitForModelViewers = () =>
      new Promise((resolve) => {
        const expected = preloadItems.filter((item) => Boolean(item.modelSrc)).length;
        if (loadedViewersRef.current.size >= expected) {
          resolve();
          return;
        }
        const poll = setInterval(() => {
          if (loadedViewersRef.current.size >= expected || cancelled) {
            clearInterval(poll);
            resolve();
          }
        }, 100);
        setTimeout(() => {
          clearInterval(poll);
          resolve();
        }, 1600);
      });

    (async () => {
      await preloadAllModels(preloadItems, (nextStates) => {
        if (!cancelled) {
          setModelStates(nextStates);
        }
      });

      await waitForModelViewers();
      if (cancelled) return;

      setTimeout(() => {
        if (!cancelled) setIsLoading(false);
      }, 450);
    })();

    return () => {
      cancelled = true;
      clearTimeout(skipTimer);
    };
  }, [preloadItems]);

  useEffect(() => {
    const cleanups = [];
    const viewers = [...modelViewerRefs.current, moonViewerRef.current];
    viewers.forEach((mv, idx) => {
      if (!mv) return;
      const markReady = () => loadedViewersRef.current.add(idx);
      if (mv.loaded) {
        markReady();
      } else {
        mv.addEventListener('load', markReady, { once: true });
        mv.addEventListener('error', markReady, { once: true });
        cleanups.push(() => {
          mv.removeEventListener('load', markReady);
          mv.removeEventListener('error', markReady);
        });
      }
    });
    return () => cleanups.forEach((fn) => fn());
  }, [preloadItems]);

  // Scroll-driven orbital planet movement + dynamic 3D rotation
  useEffect(() => {
    const scroller = scrollContainerRef.current;
    if (!scroller) return;

    const smoothedRel = new Array(allItems.length).fill(0);
    const prevAzimuth = new Array(allItems.length).fill(null);
    let lastScrollTop = scroller.scrollTop;
    let scrollVelocity = 0;
    let rafId = 0;

    const animatePlanets = () => {
      rafId = requestAnimationFrame(animatePlanets);

      const currentScrollTop = scroller.scrollTop;
      const maxScroll = Math.max(1, scroller.scrollHeight - scroller.clientHeight);
      const scrollProgress = Math.min(1, Math.max(0, currentScrollTop / maxScroll));

      const delta = currentScrollTop - lastScrollTop;
      lastScrollTop = currentScrollTop;
      scrollVelocity = scrollVelocity * 0.85 + delta * 0.15;

      const viewportH = window.innerHeight || 800;
      const isCompact = window.innerWidth <= 1024;
      let closestIdx = 0;
      let closestDist = Infinity;

      for (let i = 0; i < allItems.length; i++) {
        const rowEl = rowRefs.current[i];
        const boxEl = modelBoxRefs.current[i];
        const mvEl = modelViewerRefs.current[i];
        if (!rowEl || !boxEl) continue;

        const rect = rowEl.getBoundingClientRect();
        const rowCenter = rect.top + rect.height / 2;
        const rawRel = (rowCenter - viewportH / 2) / viewportH;
        const clampedRel = Math.max(-1.4, Math.min(1.4, rawRel));

        const absDist = Math.abs(rawRel);
        if (absDist < closestDist) {
          closestDist = absDist;
          closestIdx = i;
        }

        smoothedRel[i] += (clampedRel - smoothedRel[i]) * 0.14;
        const rel = smoothedRel[i];
        const key = ORDERED_MODELS[i].key;

        // Skills center Mars stays centered inside the orbital ring while pulsing/rotating
        if (key === 'mars') {
          const ringScale = 1.04 - Math.min(Math.abs(rel), 1) * 0.12;
          boxEl.style.transform = `scale(${ringScale.toFixed(3)})`;
        } else {
          const modelOnLeft = key === 'uranus' ? true : i % 2 === 0;
          const arcRadius = isCompact ? 0 : 52;
          const arcX = Math.sin(rel * 1.35) * arcRadius * (modelOnLeft ? -1 : 1);
          const parallaxY = rel * (isCompact ? -16 : -40);
          const focusScale = 1.07 - Math.min(Math.abs(rel), 1) * 0.16;
          const tiltDeg = rel * (modelOnLeft ? -6 : 6);
          boxEl.style.transform = `translate3d(${arcX.toFixed(1)}px, ${parallaxY.toFixed(
            1
          )}px, 0) scale(${focusScale.toFixed(3)}) rotate(${tiltDeg.toFixed(2)}deg)`;

          if (key === 'uranus' && moonBoxRef.current) {
            const moonArcX = -arcX;
            const moonTiltDeg = -tiltDeg;
            moonBoxRef.current.style.transform = `translate3d(${moonArcX.toFixed(
              1
            )}px, ${parallaxY.toFixed(1)}px, 0) scale(${focusScale.toFixed(
              3
            )}) rotate(${moonTiltDeg.toFixed(2)}deg)`;
          }
        }

        if (mvEl && (Math.abs(scrollVelocity) > 0.08 || prevAzimuth[i] === null)) {
          const az = (i * 40 + scrollProgress * 540 + rel * 85) % 360;
          const polar = 82 + Math.sin(rel * 1.4) * 14;
          if (prevAzimuth[i] === null || Math.abs(az - prevAzimuth[i]) > 0.25) {
            prevAzimuth[i] = az;
            const dist =
              key === 'pluto'
                ? '3.4m'
                : key === 'saturn'
                  ? '5.2m'
                  : key === 'mars' ||
                    key === 'rocket' ||
                    key === 'spaceship' ||
                    key === 'uranus' ||
                    key === 'neptune'
                    ? 'auto'
                    : '4.3m';
            mvEl.setAttribute('camera-orbit', `${az.toFixed(1)}deg ${polar.toFixed(1)}deg ${dist}`);

            if (key === 'uranus' && moonViewerRef.current) {
              const moonAz = (az + 180) % 360;
              moonViewerRef.current.setAttribute(
                'camera-orbit',
                `${moonAz.toFixed(1)}deg ${polar.toFixed(1)}deg auto`
              );
            }
          }
        }
      }

      if (closestIdx !== activeIndexRef.current) {
        activeIndexRef.current = closestIdx;
        setActiveIndex(closestIdx);
      }
    };

    rafId = requestAnimationFrame(animatePlanets);
    return () => cancelAnimationFrame(rafId);
  }, [allItems.length]);

  // Interactive pointer spotlight glow across .glass-panel boxes (zero re-renders)
  useEffect(() => {
    const scroller = scrollContainerRef.current;
    if (!scroller) return undefined;

    const handlePointerMove = (e) => {
      const panel = e.target?.closest?.('.glass-panel');
      if (!panel) return;
      const rect = panel.getBoundingClientRect();
      panel.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
      panel.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
    };

    scroller.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => scroller.removeEventListener('pointermove', handlePointerMove);
  }, []);

  const scrollToSection = (index) => {
    const rowEl = rowRefs.current[index];
    if (rowEl) rowEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) return;
    const subject = encodeURIComponent(`Portfolio Inquiry from ${contactForm.name}`);
    const body = encodeURIComponent(
      `Name: ${contactForm.name}\nEmail: ${contactForm.email}\n\n${contactForm.message}`
    );
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
  };

  const projects = PLANETS[3].data.projects;
  const achievements = PLANETS[6].data.achievements;
  const activeAchievement = achievements[achievementIndex] || achievements[0];

  // Auto-advance Galactic Milestones cards every 4 seconds (pauses on hover)
  useEffect(() => {
    if (isMilestonePaused || achievements.length <= 1) return undefined;
    const timer = setTimeout(() => {
      setAchievementIndex((prev) => (prev + 1) % achievements.length);
    }, 4000);
    return () => clearTimeout(timer);
  }, [achievementIndex, achievements.length, isMilestonePaused]);

  const overallProgress =
    modelStates.reduce((sum, m) => sum + (m.progress || 0), 0) / Math.max(1, modelStates.length);
  const overallPct = Math.min(100, Math.round(overallProgress * 100));

  const styling = `
    *, *::before, *::after {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    html, body {
      width: 100%;
      height: 100%;
      height: 100dvh;
      overflow: hidden;
      background: #020612;
      font-family: 'Exo 2', sans-serif;
      color: #E8F1F8;
      cursor: default;
    }
    .app-container {
      position: fixed;
      inset: 0;
      height: 100dvh;
      display: flex;
      flex-direction: column;
      background: transparent;
      overflow: hidden;
    }

    /* Clean Top HUD */
    .top-hud {
      position: relative;
      z-index: 30;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 0.72rem 1.6rem;
      background: rgba(4, 12, 26, 0.72);
      border-bottom: 1px solid rgba(25, 226, 200, 0.14);
      backdrop-filter: blur(14px);
    }
    .hud-brand {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      flex-shrink: 0;
    }
    .hud-orb {
      width: 11px;
      height: 11px;
      border-radius: 50%;
    }
    .hud-name {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.9rem;
      font-weight: 800;
      letter-spacing: 0.14em;
      color: #FFFFFF;
    }
    .hud-nav {
      display: flex;
      align-items: center;
      gap: 0.38rem;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .hud-nav::-webkit-scrollbar {
      display: none;
    }
    .hud-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 5px 11px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      background: rgba(255, 255, 255, 0.03);
      color: rgba(215, 232, 248, 0.76);
      font-family: 'Orbitron', sans-serif;
      font-size: 0.63rem;
      font-weight: 600;
      letter-spacing: 0.06em;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.2s ease;
    }
    .hud-pill:hover {
      border-color: rgba(25, 226, 200, 0.5);
      color: #FFFFFF;
    }
    .hud-pill.active {
      color: #FFFFFF;
      background: rgba(25, 226, 200, 0.14);
      border-color: #19E2C8;
      box-shadow: 0 0 14px rgba(25, 226, 200, 0.22);
    }
    .hud-pill-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
    }
    .hud-actions {
      display: flex;
      align-items: center;
      gap: 0.45rem;
      flex-shrink: 0;
    }
    .hud-link {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.62rem;
      font-weight: 700;
      color: #7CEFE2;
      text-decoration: none;
      padding: 5px 10px;
      border-radius: 7px;
      border: 1px solid rgba(25, 226, 200, 0.25);
      background: rgba(25, 226, 200, 0.07);
      transition: all 0.2s ease;
    }
    .hud-link:hover {
      background: rgba(25, 226, 200, 0.2);
      color: #FFFFFF;
    }

    /* Scroll Container & Spacious Section Layout */
    .scroll-container {
      position: relative;
      z-index: 10;
      flex: 1;
      width: 100%;
      overflow-y: auto;
      overflow-x: hidden;
      scroll-behavior: smooth;
      -webkit-overflow-scrolling: touch;
      overscroll-behavior-y: contain;
    }
    .scroll-container::-webkit-scrollbar {
      width: 8px;
    }
    .scroll-container::-webkit-scrollbar-thumb {
      background: rgba(25, 226, 200, 0.28);
      border-radius: 4px;
    }
    .sections-wrapper {
      max-width: 1240px;
      margin: 0 auto;
      padding: 1.5rem 1.4rem 5rem;
      display: flex;
      flex-direction: column;
      gap: 4.5rem;
    }
    .section-row {
      min-height: 540px;
      display: flex;
      align-items: center;
      gap: 2.6rem;
      padding: 1rem 0;
    }
    .section-col {
      flex: 1;
      min-width: 0;
    }

    /* Typography matching Screenshots 1, 2, 3, 4 */
    .section-eyebrow {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.74rem;
      font-weight: 700;
      letter-spacing: 0.2em;
      color: #19E2C8;
      text-transform: uppercase;
      margin-bottom: 0.5rem;
    }
    .section-eyebrow.centered {
      text-align: center;
    }
    .section-display {
      font-family: 'Orbitron', sans-serif;
      font-size: clamp(2rem, 3.8vw, 2.9rem);
      font-weight: 900;
      line-height: 1.12;
      color: #FFFFFF;
      margin-bottom: 1.25rem;
    }
    .section-display.centered {
      text-align: center;
    }
    .accent-cyan {
      color: #19E2C8;
    }

    /* Luminous Frosted Glass Card with Interactive Spotlight, Rim & Top Light Beam */
    .glass-panel {
      position: relative;
      overflow: hidden;
      background: linear-gradient(145deg, rgba(12, 36, 66, 0.88) 0%, rgba(6, 18, 36, 0.92) 100%);
      border: 1px solid rgba(56, 238, 214, 0.46);
      border-radius: 20px;
      padding: 1.75rem 1.85rem;
      backdrop-filter: blur(18px);
      box-shadow:
        inset 0 1px 1px rgba(195, 255, 248, 0.5),
        inset 0 0 32px rgba(25, 226, 200, 0.12),
        0 0 46px rgba(25, 226, 200, 0.24),
        0 0 92px rgba(74, 158, 202, 0.14),
        0 22px 58px rgba(0, 0, 0, 0.5);
      transition: border-color 0.28s ease, box-shadow 0.28s ease, transform 0.28s ease;
    }
    .glass-panel::before {
      content: '';
      position: absolute;
      inset: -1px;
      background:
        radial-gradient(360px circle at var(--mx, 84%) var(--my, 12%), rgba(25, 226, 200, 0.24), rgba(91, 142, 230, 0.1) 44%, transparent 72%),
        radial-gradient(circle at 86% 8%, rgba(25, 226, 200, 0.24), transparent 46%),
        radial-gradient(circle at 12% 92%, rgba(91, 142, 230, 0.2), transparent 50%);
      pointer-events: none;
      z-index: 0;
      transition: opacity 0.25s ease;
    }
    .glass-panel::after {
      content: '';
      position: absolute;
      top: 0;
      left: 10%;
      right: 10%;
      height: 2px;
      background: linear-gradient(90deg, transparent, rgba(140, 248, 236, 0.96), transparent);
      box-shadow: 0 0 18px rgba(25, 226, 200, 0.9), 0 0 34px rgba(126, 206, 244, 0.55);
      pointer-events: none;
      z-index: 2;
      transition: left 0.3s ease, right 0.3s ease, box-shadow 0.3s ease;
    }
    .glass-panel > * {
      position: relative;
      z-index: 1;
    }
    .glass-panel:hover {
      transform: translateY(-3px);
      border-color: rgba(132, 248, 234, 0.85);
      box-shadow:
        inset 0 1px 1.5px rgba(215, 255, 250, 0.68),
        inset 0 0 42px rgba(25, 226, 200, 0.18),
        0 0 64px rgba(25, 226, 200, 0.38),
        0 0 112px rgba(74, 158, 202, 0.22),
        0 26px 68px rgba(0, 0, 0, 0.56);
    }
    .glass-panel:hover::after {
      left: 4%;
      right: 4%;
      box-shadow: 0 0 24px rgba(25, 226, 200, 1), 0 0 44px rgba(126, 206, 244, 0.72);
    }
    .prose-copy {
      font-size: 0.96rem;
      line-height: 1.75;
      color: rgba(226, 238, 248, 0.85);
      margin-bottom: 1rem;
    }
    .prose-copy:last-of-type {
      margin-bottom: 1.35rem;
    }
    .btn-ghost {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      padding: 0.68rem 1.2rem;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.22);
      background: rgba(255, 255, 255, 0.04);
      color: #FFFFFF;
      font-family: 'Exo 2', sans-serif;
      font-size: 0.88rem;
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
      transition: all 0.22s ease;
    }
    .btn-ghost:hover {
      border-color: #19E2C8;
      background: rgba(25, 226, 200, 0.12);
      transform: translateY(-2px);
    }
    .btn-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    /* Image 1: 3 Clean Stat Cards below About panel */
    .about-stats-row {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.9rem;
      margin-top: 1rem;
    }
    .about-stat-card {
      padding: 1rem 0.9rem;
      border-radius: 14px;
      background: linear-gradient(160deg, rgba(10, 30, 56, 0.84), rgba(6, 18, 34, 0.88));
      border: 1px solid rgba(25, 226, 200, 0.32);
      text-align: center;
      backdrop-filter: blur(12px);
      box-shadow:
        inset 0 1px 0 rgba(145, 248, 236, 0.32),
        0 0 26px rgba(25, 226, 200, 0.14);
      transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
    }
    .about-stat-card:hover {
      transform: translateY(-3px);
      border-color: rgba(126, 239, 226, 0.72);
      box-shadow:
        inset 0 1px 0 rgba(185, 255, 248, 0.52),
        0 0 36px rgba(25, 226, 200, 0.3),
        0 10px 26px rgba(0, 0, 0, 0.35);
    }
    .about-stat-num {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.45rem;
      font-family: 'Orbitron', sans-serif;
      font-size: 1.45rem;
      font-weight: 900;
      color: #19E2C8;
      margin-bottom: 0.25rem;
    }
    .about-stat-label {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.62rem;
      letter-spacing: 0.16em;
      color: rgba(204, 224, 240, 0.66);
      text-transform: uppercase;
    }

    /* 3D Model Container with Ambient Cosmic Lighting */
    .model-stage {
      position: relative;
      flex: 1;
      min-width: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 410px;
      perspective: 900px;
    }
    .model-stage::before {
      content: '';
      position: absolute;
      width: 310px;
      height: 310px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(25, 226, 200, 0.16) 0%, rgba(91, 142, 230, 0.08) 45%, transparent 72%);
      filter: blur(22px);
      pointer-events: none;
    }
    .model-box {
      width: 100%;
      height: 420px;
      background: transparent;
      will-change: transform;
    }
    .model-box model-viewer {
      width: 100%;
      height: 100%;
      background: transparent;
      touch-action: pan-y;
      filter: brightness(1.32) contrast(1.1) drop-shadow(0 0 26px rgba(126, 239, 226, 0.22));
    }
    .neptune-model-viewer {
      transform: scale(1.36);
    }

    /* Image 2: Circular Orbital Skills Arsenal */
    .skills-section {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 1rem 0 2rem;
    }
    .arsenal-wrap {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .arsenal-sub {
      font-size: 0.92rem;
      color: rgba(215, 232, 248, 0.72);
      text-align: center;
      margin-bottom: 1.25rem;
    }
    .arsenal-filters {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.6rem;
      margin-bottom: 2rem;
    }
    .arsenal-tab {
      padding: 0.5rem 1.05rem;
      border-radius: 999px;
      border: 1px solid rgba(25, 226, 200, 0.2);
      background: rgba(6, 20, 36, 0.7);
      color: rgba(226, 238, 248, 0.78);
      font-family: 'Exo 2', sans-serif;
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .arsenal-tab:hover {
      border-color: #19E2C8;
      color: #FFFFFF;
    }
    .arsenal-tab.active {
      background: rgba(25, 226, 200, 0.16);
      border-color: #19E2C8;
      color: #FFFFFF;
      box-shadow: 0 0 18px rgba(25, 226, 200, 0.25);
    }
    @keyframes orbitSpin {
      to { transform: rotate(360deg); }
    }
    .constellation-stage {
      position: relative;
      width: 100%;
      max-width: 1180px;
      height: 530px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .constellation-center {
      position: relative;
      width: 410px;
      height: 410px;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2;
    }
    .constellation-mars-aura {
      position: absolute;
      width: 390px;
      height: 390px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(212, 97, 74, 0.24) 0%, rgba(25, 226, 200, 0.1) 50%, transparent 72%);
      filter: blur(22px);
      pointer-events: none;
    }
    .constellation-mars-box {
      width: 410px;
      height: 410px;
      z-index: 2;
    }
    .constellation-arcs-layer {
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 4;
    }
    .skill-float-slot {
      position: absolute;
      left: calc(50% + var(--arc-x, 0px));
      top: calc(50% + var(--arc-y, 0px));
      transform: translate(-50%, -50%);
      pointer-events: auto;
    }
    .skill-float-node {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      background: none;
      border: none;
      cursor: pointer;
      animation: skillSpaceFloat var(--float-dur, 5s) ease-in-out var(--float-delay, 0s) infinite;
      transition: transform 0.25s ease;
    }
    @keyframes skillSpaceFloat {
      0%, 100% { transform: translate3d(0, 0, 0); }
      50% { transform: translate3d(0, -14px, 0); }
    }
    .skill-float-node:hover,
    .skill-float-node.hovered {
      animation-play-state: paused;
      transform: translate3d(0, -6px, 0) scale(1.18);
      z-index: 6;
    }
    .skill-node-circle {
      width: 58px;
      height: 58px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(8, 18, 36, 0.9);
      border: 1.5px solid rgba(25, 226, 200, 0.45);
      box-shadow: 0 0 18px rgba(25, 226, 200, 0.2), inset 0 0 12px rgba(255, 255, 255, 0.04);
      transition: box-shadow 0.25s ease, border-color 0.25s ease, background-color 0.25s ease;
    }
    .skill-float-node:hover .skill-node-circle,
    .skill-float-node.hovered .skill-node-circle {
      box-shadow: 0 0 24px var(--node-color, #19E2C8);
      border-color: var(--node-color, #19E2C8);
    }
    .skill-node-label {
      font-size: 0.7rem;
      font-weight: 600;
      color: rgba(232, 241, 248, 0.92);
      text-shadow: 0 2px 8px rgba(0, 0, 0, 0.95);
      white-space: nowrap;
    }
    .arsenal-caption {
      margin-top: 0.9rem;
      font-family: 'Orbitron', sans-serif;
      font-size: 0.72rem;
      letter-spacing: 0.08em;
      color: #7CEFE2;
    }

    /* Image 3: Numbered Project Spotlight Card */
    .projects-wrapper {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .proj-number-row {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.1rem;
    }
    .proj-big-num {
      font-family: 'Orbitron', sans-serif;
      font-size: 2rem;
      font-weight: 900;
      color: #128C96;
      line-height: 1;
    }
    .proj-accent-line {
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, rgba(25, 226, 200, 0.65), rgba(25, 226, 200, 0.08));
    }
    .proj-spot-title {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.35rem;
      font-weight: 800;
      color: #FFFFFF;
      margin-bottom: 0.85rem;
    }
    .proj-spot-desc {
      font-size: 0.94rem;
      line-height: 1.7;
      color: rgba(226, 238, 248, 0.82);
      margin-bottom: 1.15rem;
    }
    .proj-stack-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-bottom: 1.35rem;
    }
    .proj-pill {
      font-size: 0.74rem;
      font-weight: 600;
      padding: 4px 11px;
      border-radius: 7px;
      background: rgba(25, 226, 200, 0.08);
      border: 1px solid rgba(25, 226, 200, 0.28);
      color: #19E2C8;
    }
    .proj-card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.8rem;
    }
    .proj-vessel-badge {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.66rem;
      font-weight: 700;
      letter-spacing: 0.14em;
      color: #7CEFE2;
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid rgba(25, 226, 200, 0.32);
      background: rgba(25, 226, 200, 0.08);
    }

    /* Clean Education & Certifications Lists */
    .clean-list {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }
    .clean-item-card {
      padding: 1rem 1.15rem;
      border-radius: 13px;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.05), rgba(25, 226, 200, 0.04));
      border: 1px solid rgba(25, 226, 200, 0.28);
      box-shadow:
        inset 0 1px 0 rgba(155, 248, 238, 0.2),
        0 0 18px rgba(25, 226, 200, 0.08),
        0 8px 24px rgba(0, 0, 0, 0.24);
      transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease, background 0.22s ease;
    }
    .clean-item-card:hover {
      transform: translateX(4px);
      background: linear-gradient(135deg, rgba(25, 226, 200, 0.09), rgba(91, 142, 230, 0.07));
      border-color: rgba(126, 239, 226, 0.68);
      box-shadow:
        inset 0 1px 0 rgba(185, 255, 248, 0.38),
        0 0 28px rgba(25, 226, 200, 0.26);
    }
    .clean-item-top {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 0.75rem;
      flex-wrap: wrap;
      margin-bottom: 0.25rem;
    }
    .clean-item-title {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.9rem;
      font-weight: 700;
      color: #FFFFFF;
    }
    .clean-item-badge {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.7rem;
      color: #19E2C8;
      font-weight: 700;
    }
    .clean-item-sub {
      font-size: 0.84rem;
      color: rgba(226, 238, 248, 0.75);
    }

    /* Milestones: Uranus (Left) + Box-Free Auto-Changing Achievements (Center) + Moon (Right) */
    .honors-stage {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 1rem 0 2rem;
    }
    .cosmos-pedestal-grid {
      position: relative;
      width: 100%;
      max-width: 1280px;
      display: grid;
      grid-template-columns: minmax(260px, 370px) minmax(0, 1fr) minmax(260px, 370px);
      align-items: center;
      gap: 1.4rem;
      margin-top: 1.25rem;
    }
    .milestone-planet-stage {
      position: relative;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .milestone-planet-box {
      width: 100%;
      height: 390px;
    }
    .milestone-planet-box model-viewer {
      transform: scale(1.18);
    }
    .honors-center {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.25rem;
    }
    .holo-trophy-card {
      width: 100%;
      max-width: 500px;
      min-height: 210px;
      padding: 0.5rem 0.75rem;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      border: none;
      box-shadow: none;
    }
    .holo-slide-anim {
      width: 100%;
      animation: holoFadeIn 0.4s ease both;
    }
    @keyframes holoFadeIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }
    .holo-top {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.7rem;
      margin-bottom: 1rem;
    }
    .holo-pill {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 0.74rem;
      font-weight: 700;
      letter-spacing: 0.14em;
      color: #9CFBF0;
      background: rgba(25, 226, 200, 0.14);
      border: 1px solid rgba(25, 226, 200, 0.75);
      padding: 5px 14px;
      border-radius: 999px;
      box-shadow:
        0 0 14px rgba(25, 226, 200, 0.35),
        inset 0 0 10px rgba(25, 226, 200, 0.16);
      text-shadow: 0 0 10px rgba(25, 226, 200, 0.85);
    }
    .holo-body {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 0.95rem;
    }
    .holo-icon-badge {
      width: 74px;
      height: 74px;
      flex-shrink: 0;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2.35rem;
      line-height: 1;
      background: radial-gradient(circle, rgba(25, 226, 200, 0.28) 0%, rgba(91, 142, 230, 0.14) 55%, transparent 76%);
      border: 1px solid rgba(126, 239, 226, 0.48);
      box-shadow: 0 0 28px rgba(25, 226, 200, 0.34), inset 0 0 18px rgba(255, 215, 0, 0.14);
      filter: drop-shadow(0 0 12px rgba(25, 226, 200, 0.5));
    }
    .milestone-heading {
      font-family: 'Syne', sans-serif;
      letter-spacing: -0.01em;
    }
    .holo-title {
      font-family: 'Syne', sans-serif;
      font-size: clamp(1.32rem, 2.2vw, 1.68rem);
      font-weight: 800;
      color: #A8FFF4;
      margin-bottom: 0.45rem;
      line-height: 1.25;
      text-shadow:
        0 0 8px rgba(25, 226, 200, 0.85),
        0 0 20px rgba(25, 226, 200, 0.55),
        0 0 38px rgba(91, 142, 230, 0.45),
        0 2px 10px rgba(2, 6, 18, 0.95);
    }
    .holo-desc {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 1.02rem;
      line-height: 1.65;
      color: #C4F5FF;
      max-width: 460px;
      margin: 0 auto;
      text-shadow:
        0 0 8px rgba(126, 206, 244, 0.55),
        0 0 18px rgba(25, 226, 200, 0.35),
        0 2px 12px rgba(2, 6, 18, 0.96);
    }
    .pagination-bar {
      display: flex;
      align-items: center;
      gap: 0.8rem;
      margin-top: 0.4rem;
    }
    .page-arrow {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: 1px solid rgba(127, 205, 205, 0.35);
      background: rgba(6, 20, 38, 0.7);
      color: #FFFFFF;
      cursor: pointer;
      font-size: 0.9rem;
    }
    .page-dots {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .page-dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      border: none;
      background: rgba(255, 255, 255, 0.25);
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .page-dot.active {
      background: #F472B6;
      box-shadow: 0 0 10px #F472B6;
      transform: scale(1.25);
    }

    /* Zero-Gravity Floating Astronaut for Contact Us */
    .astronaut-float-shell {
      width: 100%;
      height: 440px;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: zeroGFloat 6s ease-in-out infinite;
    }
    .astronaut-aura {
      position: absolute;
      width: 290px;
      height: 290px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(189, 168, 202, 0.24), rgba(25, 226, 200, 0.08) 55%, transparent 72%);
      filter: blur(12px);
      pointer-events: none;
    }
    .astronaut-ring {
      position: absolute;
      width: 340px;
      height: 340px;
      border-radius: 50%;
      border: 1px dashed rgba(189, 168, 202, 0.3);
      pointer-events: none;
      animation: orbitSpin 30s linear infinite;
    }
    @keyframes zeroGFloat {
      0%, 100% {
        transform: translate3d(0, 0, 0) rotate(-1.5deg);
      }
      50% {
        transform: translate3d(0, -18px, 0) rotate(1.8deg);
      }
    }

    /* Contact Form */
    .contact-info-chips {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.7rem;
      margin-bottom: 1rem;
    }
    .contact-chip {
      padding: 0.75rem 0.9rem;
      border-radius: 10px;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.05), rgba(25, 226, 200, 0.05));
      border: 1px solid rgba(126, 239, 226, 0.32);
      box-shadow:
        inset 0 1px 0 rgba(185, 255, 248, 0.22),
        0 0 20px rgba(25, 226, 200, 0.1);
      transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
    }
    .contact-chip:hover {
      transform: translateY(-2px);
      border-color: rgba(126, 239, 226, 0.7);
      box-shadow:
        inset 0 1px 0 rgba(215, 255, 250, 0.38),
        0 0 26px rgba(25, 226, 200, 0.24);
    }
    .contact-chip-label {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.58rem;
      color: #BDA8CA;
      letter-spacing: 0.12em;
      margin-bottom: 0.25rem;
    }
    .contact-chip-val {
      font-size: 0.84rem;
      font-weight: 600;
      color: #FFFFFF;
      word-break: break-word;
    }
    .contact-form-box {
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
      margin-bottom: 1rem;
    }
    .contact-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.65rem;
    }
    .c-input {
      width: 100%;
      padding: 9px 11px;
      border-radius: 9px;
      border: 1px solid rgba(189, 168, 202, 0.28);
      background: rgba(4, 12, 28, 0.8);
      color: #FFFFFF;
      font-family: 'Exo 2', sans-serif;
      font-size: 0.84rem;
      outline: none;
    }
    .c-input:focus {
      border-color: #19E2C8;
    }
    .c-btn {
      padding: 9px 16px;
      border-radius: 9px;
      border: none;
      background: linear-gradient(90deg, #19E2C8, #7CEFE2);
      color: #03111E;
      font-family: 'Orbitron', sans-serif;
      font-size: 0.72rem;
      font-weight: 800;
      cursor: pointer;
    }

    /* Live LeetCode Styles (Compact) */
    .glass-panel.lc-panel {
      padding: 1.05rem 1.2rem;
    }
    .lc-telemetry {
      display: flex;
      flex-direction: column;
      gap: 0.62rem;
    }
    .lc-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      flex-wrap: wrap;
    }
    .lc-identity {
      display: flex;
      align-items: center;
      gap: 0.6rem;
    }
    .lc-pulse {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #00E5A3;
      box-shadow: 0 0 10px #00E5A3;
      animation: lcPulse 1.8s ease-in-out infinite;
    }
    .lc-pulse.cached { background: #FFB84D; box-shadow: 0 0 10px #FFB84D; }
    .lc-pulse.error { background: #FF5F7E; box-shadow: 0 0 10px #FF5F7E; animation: none; }
    @keyframes lcPulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.45; transform: scale(0.8); }
    }
    .lc-kicker {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.58rem;
      letter-spacing: 0.14em;
      color: #19E2C8;
    }
    .lc-handle {
      font-size: 0.86rem;
      font-weight: 700;
      color: #FFFFFF;
      text-decoration: none;
    }
    .lc-refresh-btn {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.62rem;
      font-weight: 700;
      padding: 6px 10px;
      border-radius: 8px;
      border: 1px solid rgba(25, 226, 200, 0.35);
      background: rgba(25, 226, 200, 0.1);
      color: #E8EAF6;
      cursor: pointer;
    }
    .lc-loading-state {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem 0;
      font-size: 0.84rem;
    }
    .lc-spinner {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      border: 2px solid rgba(25, 226, 200, 0.25);
      border-top-color: #19E2C8;
      animation: orbitSpin 0.8s linear infinite;
    }
    .lc-main-grid {
      display: grid;
      grid-template-columns: 108px 1fr;
      gap: 0.85rem;
      align-items: center;
    }
    .lc-orbit-gauge {
      position: relative;
      width: 108px;
      height: 108px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .lc-svg { width: 100%; height: 100%; }
    .lc-gauge-center {
      position: absolute;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .lc-total-num {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.02rem;
      font-weight: 900;
      color: #FFFFFF;
      line-height: 1;
    }
    .lc-total-sub {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.45rem;
      letter-spacing: 0.14em;
      color: #19E2C8;
      margin-top: 2px;
    }
    .lc-breakdown {
      display: flex;
      flex-direction: column;
      gap: 0.42rem;
    }
    .lc-diff-row { display: flex; flex-direction: column; gap: 2px; }
    .lc-diff-top { display: flex; justify-content: space-between; font-size: 0.7rem; }
    .lc-diff-name { font-family: 'Orbitron', sans-serif; font-weight: 700; font-size: 0.62rem; }
    .lc-diff-count { color: rgba(226, 232, 255, 0.75); font-size: 0.68rem; }
    .lc-diff-track {
      height: 5px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.08);
      overflow: hidden;
    }
    .lc-diff-fill { height: 100%; border-radius: 999px; }
    .lc-kpi-strip {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 0.4rem;
      margin-top: 0.15rem;
    }
    .lc-kpi {
      padding: 0.34rem 0.4rem;
      border-radius: 7px;
      background: rgba(255, 255, 255, 0.035);
      border: 1px solid rgba(25, 226, 200, 0.16);
      text-align: center;
    }
    .lc-kpi-label {
      display: block;
      font-family: 'Orbitron', sans-serif;
      font-size: 0.47rem;
      color: #7CEFE2;
      margin-bottom: 1px;
    }
    .lc-kpi-val { font-size: 0.72rem; font-weight: 700; color: #FFFFFF; }
    .lc-heatmap-wrap { display: flex; flex-direction: column; gap: 0.32rem; }
    .lc-heatmap-head {
      display: flex;
      justify-content: space-between;
      font-family: 'Orbitron', sans-serif;
      font-size: 0.54rem;
      letter-spacing: 0.08em;
      color: #7CEFE2;
    }
    .lc-heatmap-grid {
      display: grid;
      grid-template-columns: repeat(26, 1fr);
      grid-auto-flow: column;
      grid-template-rows: repeat(7, 1fr);
      gap: 2.5px;
    }
    .lc-heat-cell { width: 100%; aspect-ratio: 1; border-radius: 2px; min-height: 6px; max-height: 12px; }
    .lc-recent-list { display: flex; flex-direction: column; gap: 0.28rem; margin-top: 0.22rem; }
    .lc-recent-item {
      display: flex;
      justify-content: space-between;
      padding: 6px 9px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(25, 226, 200, 0.16);
      color: #FFFFFF;
      font-size: 0.76rem;
      text-decoration: none;
    }
    .lc-lang-pill {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.58rem;
      color: #19E2C8;
    }
    .lc-footer-meta {
      display: flex;
      justify-content: space-between;
      font-size: 0.66rem;
      color: rgba(226, 232, 255, 0.5);
    }
    .lc-error-box { font-size: 0.8rem; color: #FFB4A8; display: flex; flex-direction: column; gap: 0.6rem; }
    .lc-error-actions { display: flex; gap: 0.6rem; align-items: center; }
    .lc-profile-link { color: #19E2C8; font-size: 0.76rem; }

    /* Resume Modal */
    .resume-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 600;
      background: rgba(2, 8, 20, 0.85);
      backdrop-filter: blur(10px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
    }
    .resume-modal-sheet {
      width: min(94vw, 760px);
      max-height: 88vh;
      overflow-y: auto;
      border-radius: 16px;
      background: #081526;
      border: 1px solid rgba(25, 226, 200, 0.3);
      padding: 1.4rem 1.7rem;
      color: #E8F1F8;
    }
    .resume-modal-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 0.9rem;
      margin-bottom: 1rem;
      border-bottom: 1px solid rgba(25, 226, 200, 0.2);
      font-family: 'Orbitron', sans-serif;
      font-size: 0.76rem;
      color: #19E2C8;
    }
    .resume-modal-actions { display: flex; gap: 0.6rem; align-items: center; }
    .btn-cyan-outline {
      padding: 6px 12px;
      border-radius: 8px;
      border: 1px solid #19E2C8;
      background: rgba(25, 226, 200, 0.12);
      color: #FFFFFF;
      font-family: 'Orbitron', sans-serif;
      font-size: 0.66rem;
      cursor: pointer;
    }
    .resume-close-btn {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.2);
      background: transparent;
      color: #FFFFFF;
      cursor: pointer;
    }
    .resume-doc-head {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 0.8rem;
      margin-bottom: 1rem;
    }
    .resume-doc-head h2 { font-family: 'Orbitron', sans-serif; font-size: 1.3rem; color: #FFFFFF; }
    .resume-doc-head p { font-size: 0.84rem; color: rgba(226, 238, 248, 0.78); }
    .resume-doc-links { display: flex; flex-direction: column; gap: 2px; font-size: 0.78rem; }
    .resume-doc-links a { color: #19E2C8; text-decoration: none; }
    .resume-doc section { margin-bottom: 0.95rem; }
    .resume-doc h3 {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.78rem;
      color: #19E2C8;
      margin-bottom: 0.35rem;
      text-transform: uppercase;
    }
    .resume-doc p, .resume-doc li { font-size: 0.85rem; line-height: 1.55; color: rgba(226, 238, 248, 0.86); }
    .resume-doc ul { padding-left: 1.15rem; display: flex; flex-direction: column; gap: 0.3rem; }

    /* Deep-Space Opaque Loading Screen (No Background Bleed, Word-Safe Animation) */
    .loading-overlay {
      position: fixed;
      inset: 0;
      background-color: #020510;
      background:
        radial-gradient(circle at 22% 28%, rgba(86, 44, 148, 0.28) 0%, transparent 45%),
        radial-gradient(circle at 78% 72%, rgba(16, 118, 140, 0.24) 0%, transparent 48%),
        radial-gradient(circle at 50% 42%, #081c38 0%, #030816 58%, #01030a 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 500;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition: opacity 0.55s ease, visibility 0.55s ease;
      padding: 1.5rem;
      overflow: hidden;
    }
    .loading-overlay::before {
      content: '';
      position: absolute;
      inset: 0;
      background-image:
        radial-gradient(1.5px 1.5px at 12% 18%, rgba(255, 255, 255, 0.8), transparent),
        radial-gradient(1px 1px at 28% 76%, rgba(126, 206, 244, 0.75), transparent),
        radial-gradient(1.5px 1.5px at 44% 24%, rgba(255, 232, 168, 0.7), transparent),
        radial-gradient(1px 1px at 66% 14%, rgba(255, 255, 255, 0.75), transparent),
        radial-gradient(1.5px 1.5px at 84% 34%, rgba(25, 226, 200, 0.8), transparent),
        radial-gradient(1px 1px at 90% 82%, rgba(255, 255, 255, 0.7), transparent),
        radial-gradient(1.5px 1.5px at 18% 88%, rgba(126, 206, 244, 0.65), transparent),
        radial-gradient(1px 1px at 56% 84%, rgba(255, 255, 255, 0.65), transparent);
      background-size: 100% 100%;
      animation: starTwinkle 4s ease-in-out infinite alternate;
      pointer-events: none;
    }
    @keyframes starTwinkle {
      0% { opacity: 0.45; }
      100% { opacity: 0.95; }
    }
    .loading-overlay.visible { opacity: 1; visibility: visible; pointer-events: auto; }
    .loading-stage {
      position: relative;
      width: min(92vw, 660px);
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 1.15rem;
    }
    .loader-solar-emblem {
      position: relative;
      width: 112px;
      height: 112px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 0.15rem;
    }
    .loader-sun-core {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 35%, #FFF8B0, #FFD700 55%, #FF8C00);
      box-shadow: 0 0 26px rgba(255, 215, 0, 0.9), 0 0 54px rgba(25, 226, 200, 0.4);
      animation: nameHaloPulse 2.2s ease-in-out infinite;
    }
    .loader-orbit-ring {
      position: absolute;
      border-radius: 50%;
      border: 1px solid rgba(25, 226, 200, 0.3);
      animation: orbitSpin linear infinite;
    }
    .loader-orbit-ring.r1 {
      inset: 28px;
      border-color: rgba(255, 215, 0, 0.38);
      animation-duration: 3.6s;
    }
    .loader-orbit-ring.r2 {
      inset: 14px;
      border-color: rgba(25, 226, 200, 0.34);
      animation-duration: 5.4s;
      animation-direction: reverse;
    }
    .loader-orbit-ring.r3 {
      inset: 0;
      border-color: rgba(126, 206, 244, 0.24);
      animation-duration: 7.5s;
    }
    .loader-planet-dot {
      position: absolute;
      top: -3.5px;
      left: 50%;
      transform: translateX(-50%);
      width: 7px;
      height: 7px;
      border-radius: 50%;
    }
    .loader-planet-dot.p1 {
      background: #FFD700;
      box-shadow: 0 0 10px #FFD700;
    }
    .loader-planet-dot.p2 {
      background: #19E2C8;
      box-shadow: 0 0 12px #19E2C8;
      width: 8px;
      height: 8px;
      top: -4px;
    }
    .loader-planet-dot.p3 {
      background: #7ECEF4;
      box-shadow: 0 0 10px #7ECEF4;
    }
    .loader-eyebrow {
      font-family: 'Orbitron', sans-serif;
      font-size: clamp(0.62rem, 1.5vw, 0.74rem);
      font-weight: 700;
      letter-spacing: 0.28em;
      color: #7CEFE2;
      text-transform: uppercase;
      opacity: 0.9;
    }
    .loading-name-glow {
      position: absolute;
      width: min(86vw, 480px);
      height: 120px;
      top: 105px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(25, 226, 200, 0.26), rgba(91, 142, 230, 0.16) 55%, transparent 75%);
      filter: blur(28px);
      pointer-events: none;
      animation: nameHaloPulse 2.6s ease-in-out infinite;
    }
    @keyframes nameHaloPulse {
      0%, 100% { opacity: 0.75; transform: scale(0.95); }
      50% { opacity: 1; transform: scale(1.08); }
    }
    .loading-animated-name {
      position: relative;
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      column-gap: clamp(0.65rem, 2vw, 1.15rem);
      row-gap: 0.3rem;
      font-family: 'Syne', 'Orbitron', sans-serif;
      font-size: clamp(1.45rem, 4.5vw, 2.75rem);
      font-weight: 800;
      letter-spacing: 0.08em;
      line-height: 1.15;
    }
    .loading-word {
      display: inline-flex;
      white-space: nowrap;
    }
    .loading-char {
      display: inline-block;
      background: linear-gradient(120deg, #FFFFFF 0%, #7CEFE2 45%, #19E2C8 75%, #FFD700 100%);
      background-size: 240% auto;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      filter: drop-shadow(0 0 14px rgba(25, 226, 200, 0.38));
      animation:
        charRise 0.65s cubic-bezier(0.22, 1, 0.36, 1) both,
        charWave 2.6s ease-in-out infinite,
        nameShimmer 3.2s linear infinite;
    }
    .loader-tagline {
      font-family: 'Space Grotesk', 'Exo 2', sans-serif;
      font-size: clamp(0.82rem, 1.8vw, 0.96rem);
      color: rgba(215, 232, 248, 0.75);
      letter-spacing: 0.04em;
    }
    @keyframes charRise {
      from { opacity: 0; transform: translateY(16px) scale(0.9); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes charWave {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-5px); }
    }
    @keyframes nameShimmer {
      0% { background-position: 0% center; }
      100% { background-position: 240% center; }
    }
    .single-line-track {
      position: relative;
      width: min(86vw, 440px);
      height: 3px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.12);
      overflow: visible;
      margin-top: 0.25rem;
    }
    .single-line-fill {
      position: relative;
      height: 100%;
      border-radius: 999px;
      background: linear-gradient(90deg, rgba(25, 226, 200, 0.35), #19E2C8, #FFD700);
      box-shadow: 0 0 16px rgba(25, 226, 200, 0.75);
      transition: width 0.18s ease-out;
    }
    .single-line-fill::after {
      content: '';
      position: absolute;
      right: -2px;
      top: 50%;
      width: 9px;
      height: 9px;
      border-radius: 50%;
      transform: translateY(-50%);
      background: #FFFFFF;
      box-shadow: 0 0 12px #19E2C8, 0 0 22px #FFD700;
    }
    .skip-loader-btn {
      font-family: 'Orbitron', sans-serif;
      font-size: 0.66rem;
      font-weight: 700;
      padding: 6px 14px;
      border-radius: 999px;
      border: 1px solid rgba(25, 226, 200, 0.42);
      background: rgba(25, 226, 200, 0.12);
      color: #FFFFFF;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .skip-loader-btn:hover {
      background: rgba(25, 226, 200, 0.24);
      box-shadow: 0 0 16px rgba(25, 226, 200, 0.3);
    }

    @media (max-width: 1160px) {
      .constellation-arcs-layer {
        transform: scale(0.88);
      }
    }
    @media (max-width: 1024px) {
      .top-hud {
        padding: 0.65rem 1rem;
        gap: 0.65rem;
      }
      .sections-wrapper {
        padding: 1rem 1rem 4rem;
        gap: 3rem;
      }
      .section-row {
        flex-direction: column;
        min-height: auto;
        gap: 1.25rem;
        padding: 0.5rem 0;
      }
      .model-stage {
        order: -1;
        min-height: 260px;
        width: 100%;
      }
      .model-stage::before {
        width: 240px;
        height: 240px;
      }
      .model-box { height: 270px; }
      .astronaut-float-shell { height: 290px; }
      .astronaut-aura { width: 230px; height: 230px; }
      .astronaut-ring { width: 270px; height: 270px; }
      .cosmos-pedestal-grid {
        grid-template-columns: 1fr 1fr;
        gap: 1rem;
      }
      .honors-center {
        grid-column: 1 / -1;
        order: 2;
      }
      .milestone-planet-box { height: 210px; }
      .milestone-planet-box model-viewer { transform: scale(1.06); }
      .constellation-stage {
        height: auto;
        flex-direction: column;
        gap: 1.35rem;
        padding: 0.5rem 0;
      }
      .constellation-center,
      .constellation-mars-box {
        width: 270px;
        height: 270px;
      }
      .constellation-mars-aura {
        width: 250px;
        height: 250px;
      }
      .constellation-arcs-layer {
        position: static;
        transform: none;
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 1.2rem 1.35rem;
        width: 100%;
        pointer-events: auto;
      }
      .skill-float-slot {
        position: static;
        transform: none;
      }
    }
    @media (max-width: 768px) {
      .top-hud {
        flex-wrap: wrap;
        padding: 0.55rem 0.9rem;
        gap: 0.5rem;
      }
      .hud-brand {
        order: 1;
      }
      .hud-actions {
        display: flex;
        order: 2;
        margin-left: auto;
      }
      .hud-nav {
        order: 3;
        width: 100%;
        padding-top: 0.2rem;
        scroll-snap-type: x proximity;
        -webkit-overflow-scrolling: touch;
      }
      .hud-pill {
        scroll-snap-align: start;
        padding: 4px 10px;
        font-size: 0.58rem;
      }
      .hud-link {
        padding: 4px 8px;
        font-size: 0.58rem;
      }
    }
    @media (max-width: 640px) {
      .sections-wrapper {
        padding: 0.85rem 0.85rem 3.5rem;
        gap: 2.4rem;
      }
      .section-display {
        font-size: clamp(1.65rem, 6.8vw, 2.2rem);
        margin-bottom: 0.9rem;
      }
      .section-eyebrow {
        font-size: 0.66rem;
        letter-spacing: 0.16em;
      }
      .glass-panel {
        padding: 1.2rem 1.1rem;
        border-radius: 16px;
      }
      .prose-copy,
      .proj-spot-desc {
        font-size: 0.9rem;
        line-height: 1.65;
      }
      .model-stage { min-height: 230px; }
      .model-box { height: 240px; }
      .neptune-model-viewer { transform: scale(1.14); }
      .constellation-center,
      .constellation-mars-box,
      .constellation-mars-aura {
        width: 230px;
        height: 230px;
      }
      .constellation-arcs-layer {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 1rem 0.5rem;
      }
      .skill-node-circle { width: 48px; height: 48px; }
      .skill-node-circle svg { width: 24px; height: 24px; }
      .skill-node-label { font-size: 0.62rem; }
      .milestone-planet-box { height: 170px; }
      .milestone-planet-box model-viewer { transform: scale(1.02); }
      .holo-trophy-card { min-height: 185px; padding: 0.25rem; }
      .holo-desc { font-size: 0.92rem; }
      .astronaut-float-shell { height: 255px; }
      .astronaut-aura { width: 200px; height: 200px; }
      .astronaut-ring { width: 235px; height: 235px; }
      .about-stats-row,
      .contact-info-chips,
      .contact-row {
        grid-template-columns: 1fr;
      }
      .c-input { font-size: 16px; }
      .btn-ghost,
      .c-btn {
        min-height: 40px;
        justify-content: center;
      }
      .lc-main-grid { grid-template-columns: 1fr; justify-items: center; }
      .lc-kpi-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .lc-heatmap-grid { gap: 2px; }
      .resume-modal-sheet {
        width: 96vw;
        max-height: 90dvh;
        padding: 1rem;
      }
      .resume-modal-bar {
        flex-wrap: wrap;
        gap: 0.6rem;
      }
    }
    @media print {
      .no-print { display: none !important; }
    }
  `;

  return (
    <>
      <style>{styling}</style>

      {/* Deep-Space Solar-Orbit Loader (Opaque, World-Entry Wording) */}
      <div className={`loading-overlay${isLoading ? ' visible' : ''}`}>
        <div className="loading-stage">
          <div className="loader-solar-emblem" aria-hidden="true">
            <div className="loader-sun-core" />
            <div className="loader-orbit-ring r1">
              <span className="loader-planet-dot p1" />
            </div>
            <div className="loader-orbit-ring r2">
              <span className="loader-planet-dot p2" />
            </div>
            <div className="loader-orbit-ring r3">
              <span className="loader-planet-dot p3" />
            </div>
          </div>

          <div className="loader-eyebrow">IGNITING ORBITAL TELEMETRY</div>
          <div className="loading-name-glow" aria-hidden="true" />
          <div className="loading-animated-name" aria-label="ENTERING THE COSMOS">
            {['ENTERING', 'THE', 'COSMOS'].map((word, wIdx) => (
              <span key={word} className="loading-word">
                {word.split('').map((ch, cIdx) => {
                  const idx = wIdx * 8 + cIdx;
                  return (
                    <span
                      key={`${word}-${cIdx}`}
                      className="loading-char"
                      style={{
                        animationDelay: `${idx * 0.04}s, ${idx * 0.09}s, 0s`,
                      }}
                    >
                      {ch}
                    </span>
                  );
                })}
              </span>
            ))}
          </div>
          <div className="loader-tagline">Welcome to an Interactive 3D Solar System</div>

          <div
            className="single-line-track"
            role="progressbar"
            aria-valuenow={overallPct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="single-line-fill" style={{ width: `${Math.max(4, overallPct)}%` }} />
          </div>

          {canSkipLoader && overallPct < 100 && (
            <button
              type="button"
              className="skip-loader-btn"
              onClick={() => setIsLoading(false)}
            >
              Launch Universe →
            </button>
          )}
        </div>
      </div>

      <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />

      <div
        className="app-container"
        style={{
          opacity: isLoading ? 0 : 1,
          pointerEvents: isLoading ? 'none' : 'auto',
          transition: 'opacity 0.55s ease',
        }}
      >
        <SpaceBackground />

        <header className="top-hud">
          <div className="hud-brand">
            <span
              className="hud-orb"
              style={{
                background: allItems[activeIndex]?.glow || '#19E2C8',
                boxShadow: `0 0 12px ${allItems[activeIndex]?.glow || '#19E2C8'}`,
              }}
            />
            <span className="hud-name">GOWSIK B</span>
          </div>

          <nav className="hud-nav" aria-label="Portfolio sections">
            {ORDERED_MODELS.map((entry, idx) => (
              <button
                key={entry.key}
                type="button"
                className={`hud-pill${activeIndex === idx ? ' active' : ''}`}
                onClick={() => scrollToSection(idx)}
              >
                <span className="hud-pill-dot" style={{ background: entry.data.glow }} />
                {entry.navLabel}
              </button>
            ))}
          </nav>

          <div className="hud-actions">
            <a
              href={PROFILE.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hud-link"
            >
              GITHUB
            </a>
            <a
              href={PROFILE.links.leetcode}
              target="_blank"
              rel="noopener noreferrer"
              className="hud-link"
            >
              LEETCODE
            </a>
          </div>
        </header>

        <div ref={scrollContainerRef} className="scroll-container">
          <div className="sections-wrapper">
            {/* 00: HERO — SUN */}
            <section
              ref={(el) => {
                rowRefs.current[0] = el;
              }}
              className="section-row"
            >
              <div className="model-stage">
                <div
                  ref={(el) => {
                    modelBoxRefs.current[0] = el;
                  }}
                  className="model-box"
                >
                  <model-viewer
                    ref={(el) => {
                      modelViewerRefs.current[0] = el;
                    }}
                    src={allItems[0].modelSrc}
                    alt="Sun"
                    loading="eager"
                    reveal="auto"
                    auto-rotate
                    auto-rotate-delay="0"
                    rotation-per-second="20deg"
                    autoplay
                    camera-controls
                    disable-zoom
                    interaction-prompt="none"
                    exposure="1.4"
                    shadow-intensity="0"
                    field-of-view="30deg"
                    camera-orbit="0deg 85deg 4.3m"
                  />
                </div>
              </div>

              <div className="section-col">
                <div className="section-eyebrow">PORTFOLIO UNIVERSE · B.TECH INFORMATION TECHNOLOGY</div>
                <h1 className="section-display">
                  Gowsik <span className="accent-cyan">B</span>
                </h1>
                <div className="glass-panel">
                  <p className="prose-copy">
                    B.Tech Information Technology undergraduate at{' '}
                    <strong>Kongu Engineering College</strong> (8.51* CGPA) with a strong
                    foundation in software engineering, database systems, and applied AI. I design
                    and deliver scalable, reliable solutions across web platforms, data
                    architectures, and real-time intelligent systems.
                  </p>
                  <div className="btn-row">
                    <button type="button" className="c-btn" onClick={() => scrollToSection(1)}>
                      Explore Portfolio ↓
                    </button>
                    <a
                      href={PROFILE.links.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ghost"
                    >
                      GitHub ↗
                    </a>
                    <a
                      href={PROFILE.links.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ghost"
                    >
                      LinkedIn ↗
                    </a>
                  </div>
                </div>
              </div>
            </section>

            {/* 01: ABOUT — MERCURY (Image 1 Style) */}
            <section
              ref={(el) => {
                rowRefs.current[1] = el;
              }}
              className="section-row"
            >
              <div className="section-col">
                <div className="section-eyebrow">01 — ABOUT</div>
                <h2 className="section-display">
                  Exploring the <span className="accent-cyan">Cosmos</span>
                </h2>
                <div className="glass-panel">
                  <p className="prose-copy">
                    I&apos;m a motivated Information Technology undergraduate at Kongu Engineering
                    College (2024–2028) seeking to apply programming and problem-solving skills in
                    real-world software engineering environments.
                  </p>
                  <p className="prose-copy">
                    From architecting end-to-end applications and structured database systems with
                    React, Node.js, Flask, PostgreSQL, and MongoDB to engineering real-time Edge AI
                    solutions, I pair clean implementation with continuous algorithmic practice on
                    LeetCode to deliver impactful results across diverse technical teams.
                  </p>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => setResumeOpen(true)}
                  >
                    ⬇ Download Resume
                  </button>
                </div>

                <div className="about-stats-row">
                  <div className="about-stat-card">
                    <div className="about-stat-num">3+</div>
                    <div className="about-stat-label">PROJECTS</div>
                  </div>
                  <div className="about-stat-card">
                    <div className="about-stat-num">15+</div>
                    <div className="about-stat-label">TECHNOLOGIES</div>
                  </div>
                  <div className="about-stat-card">
                    <div className="about-stat-num" style={{ color: '#FFB84D' }}>
                      8.51*
                    </div>
                    <div className="about-stat-label">B.TECH CGPA</div>
                  </div>
                </div>
              </div>

              <div className="model-stage">
                <div
                  ref={(el) => {
                    modelBoxRefs.current[1] = el;
                  }}
                  className="model-box"
                >
                  <model-viewer
                    ref={(el) => {
                      modelViewerRefs.current[1] = el;
                    }}
                    src={allItems[1].modelSrc}
                    alt="Mercury"
                    loading="eager"
                    reveal="auto"
                    auto-rotate
                    autoplay
                    camera-controls
                    disable-zoom
                    interaction-prompt="none"
                    exposure="1.3"
                    shadow-intensity="0"
                    field-of-view="30deg"
                    camera-orbit="0deg 85deg 4.3m"
                  />
                </div>
              </div>
            </section>

            {/* 02: ACADEMIC ORBIT (EDUCATION) — VENUS */}
            <section
              ref={(el) => {
                rowRefs.current[2] = el;
              }}
              className="section-row"
            >
              <div className="section-col">
                <div className="section-eyebrow">02 — EDUCATION</div>
                <h2 className="section-display">
                  Academic <span className="accent-cyan">Orbit</span>
                </h2>
                <div className="glass-panel">
                  <div className="clean-list">
                    {PLANETS[4].data.education.map((edu) => (
                      <div key={`${edu.degree}-${edu.period}`} className="clean-item-card">
                        <div className="clean-item-top">
                          <span className="clean-item-title">{edu.degree}</span>
                          <span className="clean-item-badge">{edu.period}</span>
                        </div>
                        <div className="clean-item-sub">
                          {edu.institution} · <strong>{edu.score}</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="model-stage">
                <div
                  ref={(el) => {
                    modelBoxRefs.current[2] = el;
                  }}
                  className="model-box"
                >
                  <model-viewer
                    ref={(el) => {
                      modelViewerRefs.current[2] = el;
                    }}
                    src={allItems[2].modelSrc}
                    alt="Venus"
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
                    camera-orbit="0deg 85deg 4.3m"
                  />
                </div>
              </div>
            </section>

            {/* 03: SKILLS — MARS (Orbital Ring + Filters) */}
            <section
              ref={(el) => {
                rowRefs.current[3] = el;
              }}
              className="skills-section"
            >
              <SkillsArsenal
                eyebrow="03 — SKILLS"
                planetName="Mars"
                modelSrc={allItems[3].modelSrc}
                modelBoxRef={(el) => {
                  modelBoxRefs.current[3] = el;
                }}
                modelViewerRef={(el) => {
                  modelViewerRefs.current[3] = el;
                }}
              />
            </section>

            {/* 04: PROJECTS (COSMIC BUILDS) — EARTH, ROCKET & SPACESHIP CL-505 */}
            {PROJECT_SHOWCASES.map((showcase, projIdx) => {
              const proj = projects[projIdx];
              if (!proj) return null;
              const idx = showcase.itemIndex;

              const modelStageEl = (
                <div key="model" className="model-stage">
                  <div
                    ref={(el) => {
                      modelBoxRefs.current[idx] = el;
                    }}
                    className="model-box"
                  >
                    <model-viewer
                      ref={(el) => {
                        modelViewerRefs.current[idx] = el;
                      }}
                      src={allItems[idx].modelSrc}
                      alt={showcase.alt}
                      loading="eager"
                      reveal="auto"
                      auto-rotate
                      autoplay
                      camera-controls
                      disable-zoom
                      interaction-prompt="none"
                      exposure={showcase.exposure}
                      shadow-intensity="0"
                      orientation={showcase.orientation}
                      field-of-view={showcase.fieldOfView}
                      camera-orbit={showcase.cameraOrbit}
                    />
                  </div>
                </div>
              );

              const cardColEl = (
                <div key="card" className="section-col">
                  <div className="glass-panel">
                    <div className="proj-number-row">
                      <span className="proj-big-num">0{projIdx + 1}</span>
                      <span className="proj-accent-line" />
                      <span className="proj-vessel-badge">{showcase.vesselLabel}</span>
                    </div>

                    <h3 className="proj-spot-title">{proj.title}</h3>
                    <p className="proj-spot-desc">{proj.bullets.join(' ')}</p>

                    <div className="proj-stack-pills">
                      {proj.stack.map((tech) => (
                        <span key={tech} className="proj-pill">
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="proj-card-footer">
                      <a
                        href={proj.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-ghost"
                      >
                        View on GitHub ↗
                      </a>
                    </div>
                  </div>
                </div>
              );

              const rowContent = showcase.modelOnLeft
                ? [modelStageEl, cardColEl]
                : [cardColEl, modelStageEl];

              if (projIdx === 0) {
                return (
                  <section
                    key={showcase.alt}
                    ref={(el) => {
                      rowRefs.current[idx] = el;
                    }}
                    className="projects-wrapper"
                  >
                    <div>
                      <div className="section-eyebrow centered">04 — PROJECTS</div>
                      <h2 className="section-display centered">
                        Cosmic <span className="accent-cyan">Builds</span>
                      </h2>
                    </div>

                    <div className="section-row" style={{ minHeight: '420px', padding: 0 }}>
                      {rowContent}
                    </div>
                  </section>
                );
              }

              return (
                <section
                  key={showcase.alt}
                  ref={(el) => {
                    rowRefs.current[idx] = el;
                  }}
                  className="section-row"
                >
                  {rowContent}
                </section>
              );
            })}

            {/* 05: STELLAR TELEMETRY (PROBLEM SOLVING) — JUPITER */}
            <section
              ref={(el) => {
                rowRefs.current[7] = el;
              }}
              className="section-row"
            >
              <div className="section-col">
                <div className="section-eyebrow">05 — PROBLEM SOLVING</div>
                <h2 className="section-display">
                  Stellar <span className="accent-cyan">Telemetry</span>
                </h2>
                <div className="glass-panel lc-panel">
                  <LiveLeetCode username={PROFILE.leetcodeUsername} />
                </div>
              </div>

              <div className="model-stage">
                <div
                  ref={(el) => {
                    modelBoxRefs.current[7] = el;
                  }}
                  className="model-box"
                >
                  <model-viewer
                    ref={(el) => {
                      modelViewerRefs.current[7] = el;
                    }}
                    src={allItems[7].modelSrc}
                    alt="Jupiter"
                    loading="eager"
                    reveal="auto"
                    auto-rotate
                    autoplay
                    camera-controls
                    disable-zoom
                    interaction-prompt="none"
                    exposure="1.3"
                    shadow-intensity="0"
                    field-of-view="30deg"
                    camera-orbit="0deg 85deg 4.3m"
                  />
                </div>
              </div>
            </section>

            {/* 06: CELESTIAL CREDENTIALS (CERTIFICATIONS) — SATURN */}
            <section
              ref={(el) => {
                rowRefs.current[8] = el;
              }}
              className="section-row"
            >
              <div className="model-stage">
                <div
                  ref={(el) => {
                    modelBoxRefs.current[8] = el;
                  }}
                  className="model-box"
                >
                  <model-viewer
                    ref={(el) => {
                      modelViewerRefs.current[8] = el;
                    }}
                    src={allItems[8].modelSrc}
                    alt="Saturn"
                    loading="eager"
                    reveal="auto"
                    auto-rotate
                    auto-rotate-delay="0"
                    rotation-per-second="42deg"
                    autoplay
                    camera-controls
                    disable-zoom
                    interaction-prompt="none"
                    exposure="1.45"
                    shadow-intensity="0"
                    field-of-view="30deg"
                    camera-orbit="0deg 74deg 5.2m"
                  />
                </div>
              </div>

              <div className="section-col">
                <div className="section-eyebrow">06 — CERTIFICATIONS</div>
                <h2 className="section-display">
                  Celestial <span className="accent-cyan">Credentials</span>
                </h2>
                <div className="glass-panel">
                  <div className="clean-list">
                    {PLANETS[5].data.certifications.map((cert) => (
                      <div key={cert.title} className="clean-item-card">
                        <div className="clean-item-top">
                          <span className="clean-item-title">{cert.title}</span>
                        </div>
                        <div className="clean-item-sub" style={{ color: '#7CEFE2', marginBottom: 4 }}>
                          {cert.issuer}
                        </div>
                        <div className="clean-item-sub">{cert.detail}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* 07: GALACTIC MILESTONES (ACHIEVEMENTS) — URANUS (LEFT) & MOON (RIGHT) */}
            <section
              ref={(el) => {
                rowRefs.current[9] = el;
              }}
              className="honors-stage"
            >
              <div className="section-eyebrow centered">07 — MILESTONES</div>
              <h2 className="section-display centered milestone-heading">
                Galactic <span className="accent-cyan">Milestones</span>
              </h2>

              <div className="cosmos-pedestal-grid">
                <div className="milestone-planet-stage">
                  <div
                    ref={(el) => {
                      modelBoxRefs.current[9] = el;
                    }}
                    className="milestone-planet-box model-box"
                  >
                    <model-viewer
                      ref={(el) => {
                        modelViewerRefs.current[9] = el;
                      }}
                      src={allItems[9].modelSrc}
                      alt="Uranus"
                      loading="eager"
                      reveal="auto"
                      auto-rotate
                      autoplay
                      camera-controls
                      disable-zoom
                      interaction-prompt="none"
                      exposure="1.0"
                      shadow-intensity="0"
                      field-of-view="30deg"
                      camera-orbit="0deg 85deg auto"
                    />
                  </div>
                </div>

                <div
                  className="honors-center"
                  onMouseEnter={() => setIsMilestonePaused(true)}
                  onMouseLeave={() => setIsMilestonePaused(false)}
                >
                  <div className="holo-trophy-card">
                    <div key={achievementIndex} className="holo-slide-anim">
                      <div className="holo-top">
                        <span className="holo-pill">{activeAchievement.badge}</span>
                      </div>
                      <div className="holo-body">
                        <span className="holo-icon-badge" aria-hidden="true">
                          {activeAchievement.icon || '✦'}
                        </span>
                        <div>
                          <div className="holo-title">{activeAchievement.title}</div>
                          <div className="holo-desc">{activeAchievement.detail}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pagination-bar">
                    <button
                      type="button"
                      className="page-arrow"
                      aria-label="Previous milestone"
                      onClick={() =>
                        setAchievementIndex(
                          (prev) => (prev - 1 + achievements.length) % achievements.length
                        )
                      }
                    >
                      ←
                    </button>
                    <div className="page-dots">
                      {achievements.map((ach, idx) => (
                        <button
                          key={ach.title}
                          type="button"
                          aria-label={ach.title}
                          className={`page-dot${achievementIndex === idx ? ' active' : ''}`}
                          onClick={() => setAchievementIndex(idx)}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      className="page-arrow"
                      aria-label="Next milestone"
                      onClick={() =>
                        setAchievementIndex((prev) => (prev + 1) % achievements.length)
                      }
                    >
                      →
                    </button>
                  </div>
                </div>

                <div className="milestone-planet-stage">
                  <div ref={moonBoxRef} className="milestone-planet-box model-box">
                    <model-viewer
                      ref={moonViewerRef}
                      src={MOON_MODEL.modelSrc}
                      alt="Moon"
                      loading="eager"
                      reveal="auto"
                      auto-rotate
                      autoplay
                      camera-controls
                      disable-zoom
                      interaction-prompt="none"
                      exposure="1.2"
                      shadow-intensity="0"
                      field-of-view="30deg"
                      camera-orbit="0deg 85deg auto"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* 08: FOCUS & SOFT SKILLS — NEPTUNE */}
            <section
              ref={(el) => {
                rowRefs.current[10] = el;
              }}
              className="section-row"
            >
              <div className="model-stage">
                <div
                  ref={(el) => {
                    modelBoxRefs.current[10] = el;
                  }}
                  className="model-box"
                >
                  <model-viewer
                    ref={(el) => {
                      modelViewerRefs.current[10] = el;
                    }}
                    src={allItems[10].modelSrc}
                    alt="Neptune"
                    loading="eager"
                    reveal="auto"
                    auto-rotate
                    autoplay
                    camera-controls
                    disable-zoom
                    interaction-prompt="none"
                    className="neptune-model-viewer"
                    exposure="1.0"
                    shadow-intensity="0"
                    field-of-view="30deg"
                    camera-orbit="0deg 85deg auto"
                  />
                </div>
              </div>

              <div className="section-col">
                <div className="section-eyebrow">08 — INTERESTS & STRENGTHS</div>
                <h2 className="section-display">
                  Orbital <span className="accent-cyan">Focus</span>
                </h2>
                <div className="glass-panel">
                  <div className="clean-list">
                    <div className="clean-item-card">
                      <div className="clean-item-top">
                        <span className="clean-item-title">Database Management Systems</span>
                        <span className="clean-item-badge">AREA OF INTEREST</span>
                      </div>
                      <div className="clean-item-sub">
                        Relational & NoSQL schema design with PostgreSQL and MongoDB.
                      </div>
                    </div>
                    <div className="clean-item-card">
                      <div className="clean-item-top">
                        <span className="clean-item-title">Full Stack Development</span>
                        <span className="clean-item-badge">AREA OF INTEREST</span>
                      </div>
                      <div className="clean-item-sub">
                        Building responsive frontends in React & React Native with Node.js / Flask APIs.
                      </div>
                    </div>
                    <div className="clean-item-card">
                      <div className="clean-item-top">
                        <span className="clean-item-title">Problem Solving & Communication</span>
                        <span className="clean-item-badge">SOFT SKILLS</span>
                      </div>
                      <div className="clean-item-sub">
                        Consistent DSA practice on LeetCode and 1st Prize national technical presenter.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 09: ESTABLISH CONTACT — FLOATING ZERO-GRAVITY ASTRONAUT */}
            <section
              ref={(el) => {
                rowRefs.current[11] = el;
              }}
              className="section-row"
            >
              <div className="section-col">
                <div className="section-eyebrow">09 — TRANSMISSION</div>
                <h2 className="section-display">
                  Establish <span className="accent-cyan">Contact</span>
                </h2>
                <div className="glass-panel">
                  <div className="contact-info-chips">
                    <div className="contact-chip">
                      <div className="contact-chip-label">PHONE</div>
                      <div className="contact-chip-val">{PROFILE.phone}</div>
                    </div>
                    <div className="contact-chip">
                      <div className="contact-chip-label">EMAIL</div>
                      <div className="contact-chip-val">{PROFILE.email}</div>
                    </div>
                    <div className="contact-chip">
                      <div className="contact-chip-label">LOCATION</div>
                      <div className="contact-chip-val">{PROFILE.location}</div>
                    </div>
                    <div className="contact-chip">
                      <div className="contact-chip-label">PORTFOLIO</div>
                      <div className="contact-chip-val">portfolio-vert-ten-25.vercel.app</div>
                    </div>
                  </div>

                  <form className="contact-form-box" onSubmit={handleContactSubmit}>
                    <div className="contact-row">
                      <input
                        type="text"
                        className="c-input"
                        placeholder="Your Name"
                        value={contactForm.name}
                        onChange={(e) =>
                          setContactForm((prev) => ({ ...prev, name: e.target.value }))
                        }
                        required
                      />
                      <input
                        type="email"
                        className="c-input"
                        placeholder="Your Email"
                        value={contactForm.email}
                        onChange={(e) =>
                          setContactForm((prev) => ({ ...prev, email: e.target.value }))
                        }
                        required
                      />
                    </div>
                    <textarea
                      rows={3}
                      className="c-input"
                      style={{ resize: 'vertical' }}
                      placeholder="Write a message about internships, collaborations, or projects..."
                      value={contactForm.message}
                      onChange={(e) =>
                        setContactForm((prev) => ({ ...prev, message: e.target.value }))
                      }
                      required
                    />
                    <div className="btn-row">
                      <button type="submit" className="c-btn">
                        Send Message ↗
                      </button>
                      <button type="button" className="btn-ghost" onClick={handleCopyEmail}>
                        {copiedEmail ? 'Email Copied ✓' : 'Copy Email'}
                      </button>
                    </div>
                  </form>

                  <div className="btn-row">
                    <a
                      href={PROFILE.links.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ghost"
                    >
                      GitHub ↗
                    </a>
                    <a
                      href={PROFILE.links.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ghost"
                    >
                      LinkedIn ↗
                    </a>
                    <a
                      href={PROFILE.links.leetcode}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ghost"
                    >
                      LeetCode ↗
                    </a>
                  </div>
                </div>
              </div>

              {/* Floating Zero-Gravity Astronaut */}
              <div className="model-stage">
                <div className="astronaut-float-shell">
                  <div className="astronaut-aura" aria-hidden="true" />
                  <div className="astronaut-ring" aria-hidden="true" />
                  <div
                    ref={(el) => {
                      modelBoxRefs.current[11] = el;
                    }}
                    className="model-box"
                  >
                    <model-viewer
                      ref={(el) => {
                        modelViewerRefs.current[11] = el;
                      }}
                      src={allItems[11].modelSrc}
                      alt="Floating Astronaut — Contact"
                      loading="eager"
                      reveal="auto"
                      auto-rotate
                      auto-rotate-delay="0"
                      rotation-per-second="48deg"
                      autoplay
                      camera-controls
                      disable-zoom
                      interaction-prompt="none"
                      exposure="1.35"
                      shadow-intensity="0"
                      field-of-view="32deg"
                      camera-orbit="0deg 78deg 3.4m"
                    />
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
