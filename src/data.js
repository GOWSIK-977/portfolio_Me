export const PLANETS = [
  {
    name: 'Mercury',
    sub: 'ABOUT ME',
    size: 14,
    orbitR: 110,
    speed: 4.1,
    glow: '#B5A9A0',
    css: 'radial-gradient(circle at 38% 38%, #D4CAC6, #B5A9A0 55%, #7A706C)',
    modelSrc: '/models/mercury_sharp/scene.gltf',
    modelScale: 1.0,
    cameraOrbit: '0deg 78deg 1.1m',
    fieldOfView: '45deg',
    data: {
      heading: 'Hello, World!',
      desc: "I'm Gowsik, a third-year B.Tech Information Technology student at Kangu Engineering College with a passion for full-stack development, AI-powered applications, and practical software solutions.",
      label1: 'Location',
      val1: 'Karukadu, Tamil Nadu',
      label2: 'Focus',
      val2: 'Full-stack & AI Apps',
      items: [
        'Strong foundation in Java, C++, and C programming',
        'Experience building campus and civic applications',
        'Skilled in teamwork, leadership, critical thinking, and time management',
        'Driven to learn new technologies and build real-world software'
      ],
      tags: ['IT Student', 'Fullstack Developer', 'AI Enthusiast', 'Student Leader'],
      tc: '#B5A9A0',
      tb: 'rgba(181, 169, 160, 0.15)'
    }
  },
  {
    name: 'Venus',
    sub: 'SKILLS',
    size: 20,
    orbitR: 170,
    speed: 1.6,
    glow: '#E8C56D',
    css: 'radial-gradient(circle at 38% 38%, #F5E4A0, #E8C56D 55%, #C49A2A)',
    modelSrc: '/models/venus/scene.gltf',
    modelScale: 1.05,
    cameraOrbit: '0deg 78deg 1.1m',
    fieldOfView: '45deg',
    data: {
      heading: 'Core Skills',
      desc: 'Developing software skills through academic projects, technical problem solving, and student-led application builds.',
      items: [
        'Programming: Java, C++, C and object-oriented design',
        'Web Development: HTML, CSS, JavaScript and responsive interfaces',
        'AI Interest: AI-powered applications, generative AI experiments, and modern workflows',
        'Soft Skills: Teamwork, time management, leadership and critical thinking'
      ],
      tags: ['Java', 'C++', 'Web Development', 'AI', 'Teamwork', 'Problem Solving'],
      tc: '#E8C56D',
      tb: 'rgba(232, 197, 109, 0.15)'
    }
  },
  {
    name: 'Earth',
    sub: 'EXPERIENCE',
    size: 22,
    orbitR: 235,
    speed: 1.0,
    glow: '#4A9ECA',
    css: 'radial-gradient(circle at 38% 38%, #7ECEF4, #4A9ECA 45%, #2E7D32 70%, #1B5E20)',
    modelSrc: '/models/planet_earth/scene.gltf',
    modelScale: 1.05,
    cameraOrbit: '0deg 78deg 1.1m',
    fieldOfView: '45deg',
    data: {
      heading: 'Student Experience',
      desc: 'Third-year IT student building software projects, collaborating on campus teams, and applying practical programming skills.',
      items: [
        '📘 Third-year B.Tech IT student at Kangu Engineering College (2024–2028)',
        '🧑‍💻 Built campus and civic application prototypes using Java, C++ and web technologies',
        '🤝 Worked in small teams for project design, planning, and successful delivery',
      ],
      tags: ['IT Student', 'Academic Projects', 'Teamwork', 'Problem Solving'],
      tc: '#4A9ECA',
      tb: 'rgba(74, 158, 202, 0.15)'
    }
  },
  {
    name: 'Mars',
    sub: 'PROJECTS',
    size: 17,
    orbitR: 305,
    speed: 0.53,
    glow: '#D4614A',
    css: 'radial-gradient(circle at 38% 38%, #F08070, #D4614A 55%, #9C3D2A)',
    modelSrc: '/models/mars/Mars.glb',
    modelScale: 1.15,
    cameraOrbit: '0deg 78deg 1.05m',
    fieldOfView: '50deg',
    data: {
      heading: 'Projects & Achievements',
      desc: 'Student projects that reflect academic learning, practical problem solving, and application development.',
      items: [
        '🏛️ CivicConnect — SIH2025 civic engagement prototype for citizen service coordination',
        '🗂️ Staff Duty Allocation — Automated staff scheduling and roster management tool',
        '🌿 Virtual Herbal Garden — Interactive herbal learning application with plant insights',
        '🧠 MindBlossom — Productivity and wellbeing app for students and learners',
        '💻 Console App — Java/C++ command-line utility for development practice'
      ],
      tags: ['Java', 'C++', 'Web', 'AI', 'Student Project'],
      tc: '#D4614A',
      tb: 'rgba(212, 97, 74, 0.15)'
    }
  },
  {
    name: 'Jupiter',
    sub: 'EDUCATION',
    size: 44,
    orbitR: 460,
    speed: 0.084,
    glow: '#D4A060',
    css: 'radial-gradient(circle at 38% 38%, #EDD090, #D4A060 40%, #A0623A 65%, #C8844A 80%, #A0623A)',
    modelSrc: '/models/jupiter/scene.gltf',
    modelScale: 1.35,
    cameraOrbit: '0deg 78deg 2.2m',
    fieldOfView: '40deg',
    data: {
      heading: 'Academic Journey',
      desc: 'A dedicated third-year IT student with strong academic performance and practical software development interests.',
      items: [
        '🎓 B.Tech Information Technology — Kangu Engineering College (2024–2028)',
        '📍 Currently in 3rd year, building full-stack and AI-capable applications',
        '🏫 Higher Secondary — Sathyamatha Matric Hr. Sec. School (2022–2024)',
        '📈 Scored 98/100 in HSE and strengthened computing fundamentals'
      ],
      tags: ['B.Tech IT', '3rd Year Student', 'High Scorer', 'Academic Projects'],
      tc: '#D4A060',
      tb: 'rgba(212, 160, 96, 0.15)'
    }
  },
  {
    name: 'Saturn',
    sub: 'GOALS',
    size: 34,
    orbitR: 580,
    speed: 0.034,
    hasRing: true,
    glow: '#D4C090',
    css: 'radial-gradient(circle at 38% 38%, #EED8A8, #D4C090 50%, #AA9868)',
    modelSrc: '/models/saturn/Saturn.glb',
    modelScale: 1.15,
    cameraOrbit: '0deg 75deg 2.5m',
    fieldOfView: '38deg',
    data: {
      heading: 'Future Goals',
      desc: 'Ambitions for college, internship experience, and early career growth in software engineering.',
      items: [
        '🌟 Short-term: Secure an internship and build portfolio-ready projects',
        '🚀 Mid-term: Complete B.Tech with strong software and AI experience',
        '🌍 Long-term: Start a career as a product-focused software engineer'
      ],
      tags: ['Internship Ready', 'Product Development', 'AI Learning', 'Career Growth'],
      tc: '#D4C090',
      tb: 'rgba(212, 192, 144, 0.15)'
    }
  },
  {
    name: 'Uranus',
    sub: 'ACHIEVEMENTS',
    size: 28,
    orbitR: 695,
    speed: 0.012,
    glow: '#7FCDCD',
    css: 'radial-gradient(circle at 38% 38%, #B2E8E8, #7FCDCD 55%, #4AAEAE)',
    modelSrc: '/models/uranus/uranus1.glb',
    modelScale: 1.05,
    cameraOrbit: '0deg 78deg 1.3m',
    fieldOfView: '45deg',
    data: {
      heading: 'Highlights',
      desc: 'Academic and project achievements that demonstrate dedication, skill, and growth.',
      items: [
        '🎓 Scored 98/100 in Higher Secondary Examination',
        '🏅 Selected for SIH2025 participation with CivicConnect',
        '💡 Delivered five+ academic and campus projects in Java, C++, and web development'
      ],
      tags: ['High Scorer', 'Project Builder', 'SIH2025', 'Student Achiever'],
      tc: '#7FCDCD',
      tb: 'rgba(127, 205, 205, 0.15)'
    }
  },
  {
    name: 'Neptune',
    sub: 'INTERESTS',
    size: 26,
    orbitR: 810,
    speed: 0.006,
    glow: '#5B8EE6',
    css: 'radial-gradient(circle at 38% 38%, #8CB4F8, #5B8EE6 55%, #2C4FAA)',
    modelSrc: '/models/neptune/neptune1.glb',
    modelScale: 1.05,
    cameraOrbit: '0deg 78deg 1.3m',
    fieldOfView: '45deg',
    data: {
      heading: 'Beyond Work',
      desc: 'What fuels my creativity outside of standard programming hours.',
      items: [
        '🎵 Music production — electronic synthesis and DAW tracks',
        '📷 Urban photography — astrophotography and night views',
        '🌱 Low-carbon web engineering — building sustainable web systems'
      ],
      tags: ['Music', 'Photography', 'Green Tech', 'AI Research'],
      tc: '#5B8EE6',
      tb: 'rgba(91, 142, 230, 0.15)'
    }
  },
  {
    name: 'Pluto',
    sub: 'CONTACT',
    size: 11,
    orbitR: 930,
    speed: 0.004,
    glow: '#BDA8CA',
    css: 'radial-gradient(circle at 38% 38%, #D8C8E8, #BDA8CA 55%, #8B7898)',
    modelSrc: '/models/pluto/astronaut_by_jungle_jim (1).glb',
    modelScale: 0.95,
    cameraOrbit: '0deg 78deg auto',
    fieldOfView: '50deg',
    data: {
      heading: 'Let\'s Connect',
      desc: 'Available for internships, student collaborations, and entry-level development opportunities.',
      label1: 'Availability',
      val1: 'Open for internships',
      label2: 'Timezone',
      val2: 'IST (UTC +5:30)',
      items: [
        '📧 gowsik.b24@gmail.com',
        '📍 Karukadu, Tamil Nadu',
        '💼 LinkedIn | GitHub'
      ],
      tags: ['Student Roles', 'Internships', 'Campus Projects', 'Learning Ready'],
      tc: '#BDA8CA',
      tb: 'rgba(189, 168, 202, 0.15)'
    }
  }
];

export const SUN_DATA = {
  heading: 'Gowsik | Portfolio Universe',
  desc: 'Explore sections by clicking orbiting planets. Zoom in to view full-stack student projects, academic milestones, and resume-aligned portfolio highlights.',
  sub: 'PORTFOLIO DIRECTORY NAVIGATION',
  tc: '#FFD700',
  tb: 'rgba(255, 215, 0, 0.15)'
};
