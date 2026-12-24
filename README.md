# Gowsik B — Interactive 3D Solar System Portfolio

An interactive, space-themed 3D portfolio built with **React**, **Vite**, **Three.js**, and **`@google/model-viewer`**. Each portfolio section is anchored to a 3D celestial body, spacecraft, or character with scroll-driven orbital motion, a procedural WebGL Milky Way background, interactive spotlight glass cards, and live LeetCode telemetry.

---

## Features

- **Procedural Deep-Space Shader Background (`SpaceBackground.jsx`)**: Custom Three.js GLSL fragment shader rendering a Milky Way dust band, fBm nebula clouds, twinkling starfields, shooting stars, and subtle parallax drift.
- **Preloaded 3D Model Showcase (`modelPreloader.js`)**: Silently preloads `.glb` and `.gltf` assets (plus `.bin` buffers and textures) behind an animated solar-orbit launch loader with progress tracking and a quick-launch fallback.
- **Scroll-Driven Orbital Motion & Interactive Glass UI (`App.jsx`)**:
  - Smooth scroll-linked orbital parallax and dynamic `camera-orbit` azimuth/polar rotation on every 3D `<model-viewer>`.
  - Responsive luminous frosted-glass panels (`.glass-panel`) with zero-rerender pointer spotlight tracking (`--mx` / `--my`), glowing top light beams, and hover elevation.
- **12 Cosmic Portfolio Sections**:
  - **00 — Hero (`Sun`)**: Role-versatile introduction and quick links to GitHub and LinkedIn.
  - **01 — Exploring the Cosmos (`Mercury`)**: Profile summary, key academic/project stats, and an interactive printable **Resume Modal** (`ResumeModal.jsx`).
  - **02 — Academic Orbit (`Venus`)**: Academic background (Kongu Engineering College B.Tech IT, HSC, SSLC).
  - **03 — Building the Universe (`Mars`)**: Full Mars model centered inside a double-arc floating **Tech Constellation** (`(( Mars ))`) displaying custom multi-color inline SVG logos (`SkillLogos.jsx`) for all 15 technologies (`SkillsArsenal.jsx`).
  - **04 — Cosmic Builds (`Earth`, `Rocket`, `Spaceship CL-505`)**: Three dedicated project showcase sections:
    1. **Smart Blind Stick System** (`Earth`)
    2. **CivicConnect – Smart India Hackathon 2025** (`Rocket`, horizontally oriented)
    3. **Virtual Herbal Garden** (`Spaceship CL-505`)
  - **05 — Stellar Telemetry (`Jupiter`)**: Live LeetCode profile widget (`LiveLeetCode.jsx`) with fallback API endpoints, 10-minute cache, difficulty breakdown gauge, acceptance stats, 26-week submission heatmap, and recent submissions.
  - **06 — Celestial Credentials (`Saturn`)**: Continuous spinning Saturn with full outer rings alongside certifications and coursework.
  - **07 — Galactic Milestones (`Uranus` & `Moon`)**: Dual-planet showcase (`uranus2.glb` left, `the_moon_sharp.glb` right) flanking auto-advancing neon achievement highlights (4-second interval with pause-on-hover and manual pagination).
  - **08 — Orbital Focus (`Goku`)**: Animated 3D character (`goku.glb`) paired with core engineering interests and soft skills.
  - **09 — Establish Contact (`Floating Astronaut`)**: Interactive contact form (`mailto:`), one-click email copy, and social links alongside a zero-gravity floating astronaut.

---

## Tech Stack

- **Frontend**: React `^19.2.6`, Vite `^8.0.12`
- **3D & Shaders**: Three.js `^0.187.0`, `@google/model-viewer`
- **Styling**: Scoped component CSS with `Orbitron`, `Exo 2`, `Space Grotesk`, and `Syne` fonts
- **Linting**: ESLint `^10.3.0` (`@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`)

---

## Project Structure

```text
├── index.html                  # Fonts, SEO metadata, and @google/model-viewer script
├── package.json                # Scripts and dependencies
├── vite.config.js              # Vite + React plugin configuration
├── public/
│   └── models/                 # 3D assets (.glb / .gltf, .bin, textures)
│       ├── sun/
│       ├── mercury_sharp/
│       ├── venus/
│       ├── planet_earth/
│       ├── mars/
│       ├── rocket/
│       ├── spaceship/
│       ├── jupiter/
│       ├── saturn/
│       ├── uranus/
│       ├── moon/
│       ├── goku/
│       └── pluto/
└── src/
    ├── main.jsx                # React root entry point
    ├── App.jsx                 # Main 12-section scroll layout, HUD, animations & styling
    ├── data.js                 # Profile details, planet/project/model configs & content
    ├── utils/
    │   └── modelPreloader.js   # Streaming asset preloader for GLB & GLTF models
    └── components/
        ├── SpaceBackground.jsx # Three.js procedural Milky Way & starfield canvas
        ├── SkillsArsenal.jsx   # Double-arc floating skills constellation around Mars
        ├── SkillLogos.jsx      # Inline multi-color SVG brand logos for all 15 skills
        ├── LiveLeetCode.jsx    # Real-time LeetCode telemetry & 26-week heatmap
        └── ResumeModal.jsx     # Interactive resume preview & print/save modal
```

---

## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**

### Installation & Development

```bash
# Install dependencies
npm install

# Start the Vite development server
npm run dev
```

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the local Vite development server with HMR |
| `npm run build` | Bundle the production build into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the project |

---

## Author & Links

- **Name**: Gowsik B
- **GitHub**: [github.com/GOWSIK-977](https://github.com/GOWSIK-977)
- **LinkedIn**: [linkedin.com/in/gowsik-b-5205b532a](https://www.linkedin.com/in/gowsik-b-5205b532a)
- **LeetCode**: [leetcode.com/u/Gowsik_977](https://leetcode.com/u/Gowsik_977)
- **Live Portfolio**: [portfolio-vert-ten-25.vercel.app](https://portfolio-vert-ten-25.vercel.app)
