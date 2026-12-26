const ICON_PROPS = {
  width: 30,
  height: 30,
  viewBox: '0 0 32 32',
  fill: 'none',
  'aria-hidden': true,
};

const SKILL_LOGOS = {
  Java: () => (
    <svg {...ICON_PROPS}>
      <path
        d="M12.5 21.8s-1.2.7.9.9c2.5.3 3.8.2 6.6-.3 0 0 .7.4 1.7.8-6.1 2.6-13.8-.1-9.2-1.4Zm-.8-3.1s-1.4 1 .7 1.2c2.7.3 4.8.3 8.5-.4 0 0 .5.5 1.3.8-7.4 2.1-15.6.2-10.5-1.6Z"
        fill="#5382A1"
      />
      <path
        d="M17.4 13.7c1.6 1.8-.4 3.5-.4 3.5s4-2.1 2.2-4.6c-1.7-2.4-3-3.6 4.1-7.7 0 0-11.2 2.8-5.9 8.8Z"
        fill="#F89820"
      />
      <path
        d="M25.6 24.4s.9.7-1 1.3c-3.5 1.1-14.7 1.4-17.8.1-1.1-.5 1-1.2 1.6-1.3.7-.1 1-.1 1-.1-1.2-.8-7.7 1.6-3.3 2.4 11.9 1.9 21.7-.9 19.5-2.4Z"
        fill="#5382A1"
      />
      <path
        d="M13.2 15.8s-5.7 1.3-2 1.8c1.5.2 4.6.2 7.5-.1 2.3-.2 4.7-.6 4.7-.6s-.8.4-1.4.8c-5.8 1.5-17 .8-13.8-.7 2.8-1.3 5-.9 5-.2Zm9.9 4.8c5.9-3.1 3.2-6 1.3-5.6-.5.1-.7.2-.7.2s.2-.3.5-.4c3.9-1.4 6.9 4-1.3 6.2 0 0 .1-.2.2-.4Z"
        fill="#5382A1"
      />
      <path
        d="M18.9 4s3.3 3.3-3.1 8.3c-5.1 4-1.2 6.3 0 8.9-3-2.7-5.2-5.1-3.7-7.3 2.1-3.2 8-4.8 6.8-9.9Z"
        fill="#F89820"
      />
    </svg>
  ),
  C: () => (
    <svg {...ICON_PROPS}>
      <path
        d="M16 3.2 27.1 9.6v12.8L16 28.8 4.9 22.4V9.6L16 3.2Z"
        fill="#283593"
        stroke="#659AD2"
        strokeWidth="1.6"
      />
      <path
        d="M21.2 19.8A6.8 6.8 0 1 1 21.1 12l-3 1.7a3.4 3.4 0 1 0 .1 4.4l3 1.7Z"
        fill="#FFFFFF"
      />
    </svg>
  ),
  Python: () => (
    <svg {...ICON_PROPS}>
      <path
        d="M15.8 4.2c-5.4 0-5.1 2.4-5.1 2.4v2.5h5.2v.8H8.6S5 9.5 5 14.9c0 5.4 3.1 5.2 3.1 5.2h1.9v-2.5s-.1-3.1 3.1-3.1h5.1s2.9 0 2.9-2.8V7.1s.4-2.9-5.3-2.9Zm-2.8 1.7a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z"
        fill="#3776AB"
      />
      <path
        d="M16.2 27.8c5.4 0 5.1-2.4 5.1-2.4v-2.5h-5.2v-.8h7.3s3.6.4 3.6-5c0-5.4-3.1-5.2-3.1-5.2H22v2.5s.1 3.1-3.1 3.1h-5.1s-2.9 0-2.9 2.8v4.6s-.4 2.9 5.3 2.9Zm2.8-1.7a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"
        fill="#FFD43B"
      />
    </svg>
  ),
  'React.js': () => (
    <svg {...ICON_PROPS}>
      <circle cx="16" cy="16" r="2.6" fill="#61DAFB" />
      <ellipse cx="16" cy="16" rx="12" ry="4.6" stroke="#61DAFB" strokeWidth="1.6" />
      <ellipse
        cx="16"
        cy="16"
        rx="12"
        ry="4.6"
        transform="rotate(60 16 16)"
        stroke="#61DAFB"
        strokeWidth="1.6"
      />
      <ellipse
        cx="16"
        cy="16"
        rx="12"
        ry="4.6"
        transform="rotate(120 16 16)"
        stroke="#61DAFB"
        strokeWidth="1.6"
      />
    </svg>
  ),
  'React Native': () => (
    <svg {...ICON_PROPS}>
      <circle cx="16" cy="16" r="2.7" fill="#38BDF8" />
      <ellipse cx="16" cy="16" rx="12.2" ry="4.8" stroke="#38BDF8" strokeWidth="1.7" />
      <ellipse
        cx="16"
        cy="16"
        rx="12.2"
        ry="4.8"
        transform="rotate(60 16 16)"
        stroke="#7DD3FC"
        strokeWidth="1.7"
      />
      <ellipse
        cx="16"
        cy="16"
        rx="12.2"
        ry="4.8"
        transform="rotate(120 16 16)"
        stroke="#38BDF8"
        strokeWidth="1.7"
      />
    </svg>
  ),
  HTML: () => (
    <svg {...ICON_PROPS}>
      <path d="M5.5 4.5h21l-1.9 21.1-8.6 2.4-8.6-2.4L5.5 4.5Z" fill="#E34F26" />
      <path d="M16 6.3v19.8l6.9-1.9 1.6-17.9H16Z" fill="#EF652A" />
      <path
        d="M16 13.7h-4.1l-.3-3.2H16V7.4H8.4l.1.8.8 8.6H16v-3.1Zm0 8.1-.1.1-3.4-.9-.2-2.4H9.1l.4 4.9 6.4 1.8.1-.1v-3.4Z"
        fill="#EBEBEB"
      />
      <path
        d="M16 13.7v3.1h3.8l-.4 4-3.4.9v3.4l6.4-1.8.1-.6.7-8.2.1-.8H16Zm0-6.3v3.1h7.3l.1-.7.1-1.6.1-.8H16Z"
        fill="#FFFFFF"
      />
    </svg>
  ),
  CSS: () => (
    <svg {...ICON_PROPS}>
      <path d="M5.5 4.5h21l-1.9 21.1-8.6 2.4-8.6-2.4L5.5 4.5Z" fill="#264DE4" />
      <path d="M16 6.3v19.8l6.9-1.9 1.6-17.9H16Z" fill="#2965F1" />
      <path
        d="M16 13.7h-4.4l-.2-2.7H16V7.8H8.3l.1.8.7 8.1H16v-3Zm0 8.2-3.4-.9-.2-2.3H9.3l.4 4.8 6.3 1.8v-3.4Z"
        fill="#EBEBEB"
      />
      <path
        d="M16 13.7v3h3.6l-.3 3.9-3.3.9v3.4l6.3-1.8.8-9.4H16Zm0-5.9v3.2h7.3l.3-3.2H16Z"
        fill="#FFFFFF"
      />
    </svg>
  ),
  'Node.js': () => (
    <svg {...ICON_PROPS}>
      <path
        d="M16 3.2 27.1 9.6v12.8L16 28.8 4.9 22.4V9.6L16 3.2Z"
        fill="#1E3A24"
        stroke="#68A063"
        strokeWidth="1.8"
      />
      <path
        d="M13.2 12.1v6.2c0 1.4-.7 2-2 2-.6 0-1.1-.1-1.5-.4l.4-1.4c.3.2.6.3 1 .3.5 0 .7-.2.7-.9v-5.8h1.4Zm5.2 8.2c-1.1 0-2-.3-2.5-.6l.4-1.3c.5.3 1.2.5 2 .5.9 0 1.3-.3 1.3-.9 0-.5-.4-.8-1.4-1.2-1.3-.5-2.2-1.2-2.2-2.4 0-1.3 1.1-2.3 2.9-2.3.9 0 1.6.2 2.1.5l-.4 1.3c-.4-.2-1-.4-1.7-.4-.8 0-1.2.4-1.2.8 0 .5.4.8 1.5 1.2 1.4.5 2.1 1.2 2.1 2.4 0 1.4-1.1 2.4-2.9 2.4Z"
        fill="#83CD29"
      />
    </svg>
  ),
  Flask: () => (
    <svg {...ICON_PROPS}>
      <path
        d="M12.5 5h7m-5.5 0v6.2l-5.6 9.8a2.3 2.3 0 0 0 2 3.5h11.2a2.3 2.3 0 0 0 2-3.5L18 11.2V5"
        stroke="#E2E8F0"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.6 19.2c1.8-.9 3.8.8 6.4 0 2-.6 3.4-.2 4.6.4l1.4 2.4a1.1 1.1 0 0 1-1 1.6H11a1.1 1.1 0 0 1-1-1.6l-.4-2.8Z"
        fill="#19E2C8"
        fillOpacity="0.75"
      />
      <circle cx="14.5" cy="17.2" r="1" fill="#E2E8F0" />
      <circle cx="18" cy="15.4" r="0.8" fill="#7CEFE2" />
    </svg>
  ),
  MongoDB: () => (
    <svg {...ICON_PROPS}>
      <path
        d="M16 3.8c-.4 1.2-6.2 6.8-6.2 14.3 0 4.6 3.2 8 5.6 9.2l.6 1.7.6-1.7c2.4-1.2 5.6-4.6 5.6-9.2C22.2 10.6 16.4 5 16 3.8Z"
        fill="#47A248"
      />
      <path
        d="M16 3.8v23.5c2.4-1.2 5.6-4.6 5.6-9.2C21.6 10.6 16.4 5 16 3.8Z"
        fill="#59B85B"
      />
      <path d="M16 10.5v18.2" stroke="#C8E6C9" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  ),
  PostgreSQL: () => (
    <svg {...ICON_PROPS}>
      <path
        d="M22.2 17.5c.8 2.8-.2 5.6-1.7 5.9-1 .2-1.8-.8-2-2.6-.2-1.5-.1-2.5-.6-2.5-.5 0-.8 1.7-1.1 3.7-.3 2.2-1 3.8-2.3 3.8-1.4 0-2.1-1.5-2.3-3.6-.3-2.6-1.9-3-3.6-4.6-2-1.8-3.1-4.8-2.2-8.2C7.3 5.9 10.7 4 14.8 4c2.8 0 5.4 1.1 7.2 2.9 2.2 0 4.1 1.7 4.1 4.2 0 2.5-1.5 4.8-3.9 6.4Z"
        fill="#336791"
        stroke="#8BB9E8"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <circle cx="14.2" cy="11.2" r="1.2" fill="#FFFFFF" />
      <circle cx="14.4" cy="11.2" r="0.55" fill="#0F172A" />
      <path
        d="M20.4 12.2c.2 2.7-.2 5.8.8 7.5"
        stroke="#D8ECFF"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  ),
  Git: () => (
    <svg {...ICON_PROPS}>
      <rect
        x="16"
        y="3.5"
        width="17.7"
        height="17.7"
        rx="2.6"
        transform="rotate(45 16 3.5)"
        fill="#F05032"
      />
      <path
        d="M13 8.8 17.2 13m-1.2 1.2v6.6m1.2-6.6 3.4 3.4"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="16" cy="14" r="2" fill="#FFFFFF" />
      <circle cx="16" cy="21" r="2" fill="#FFFFFF" />
      <circle cx="20.7" cy="17.7" r="2" fill="#FFFFFF" />
    </svg>
  ),
  Vercel: () => (
    <svg {...ICON_PROPS}>
      <path d="M16 5.5 27.5 25.5H4.5L16 5.5Z" fill="#FFFFFF" />
    </svg>
  ),
  Render: () => (
    <svg {...ICON_PROPS}>
      <path
        d="M20.8 6.5a6.6 6.6 0 0 0-6.5 6.6v1.6c0 1.4-1.1 2.5-2.5 2.5H6.5V25h8.2v-5.3c0-1.4 1.1-2.5 2.5-2.5h3.6a5.4 5.4 0 0 0 0-10.7Z"
        fill="#46E3B7"
      />
      <circle cx="10.2" cy="10.2" r="3.4" fill="#A7F3D0" />
    </svg>
  ),
  'Three.js': () => (
    <svg {...ICON_PROPS}>
      <path
        d="M7.5 6.5 25.5 11.4 12.4 24.6 7.5 6.5Z"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 9 10 15.5l8.9 2.4M10 15.5l2.4 9.1M16.5 9l2.4 8.9M14.4 11.1l1.5 5.4-5.5-1.5"
        stroke="#7ECEF4"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  ),
  JavaScript: () => (
    <svg {...ICON_PROPS}>
      <rect x="4" y="4" width="24" height="24" rx="4" fill="#F7DF1E" />
      <path
        d="M14.2 14.5v8.2c0 1.8-.9 2.7-2.4 2.7-.9 0-1.6-.3-2.1-.9l1.3-1.4c.3.4.6.6 1 .6.5 0 .7-.3.7-.9v-8.3h1.5Zm4.7 10.9c-1.3 0-2.4-.4-3.1-1.1l1-1.5c.6.6 1.3.9 2.1.9.8 0 1.3-.3 1.3-.9s-.4-.9-1.5-1.3c-1.5-.6-2.4-1.3-2.4-2.8 0-1.5 1.2-2.6 3-2.6 1.1 0 2 .3 2.7.9l-.9 1.5c-.5-.4-1.1-.7-1.8-.7-.7 0-1.1.3-1.1.8 0 .5.4.8 1.5 1.2 1.6.6 2.5 1.3 2.5 2.8 0 1.7-1.3 2.8-3.3 2.8Z"
        fill="#1E1E1E"
      />
    </svg>
  ),
  'Express.js': () => (
    <svg {...ICON_PROPS}>
      <circle cx="16" cy="16" r="12" fill="#182234" stroke="#E2E8F0" strokeWidth="1.5" />
      <text
        x="16"
        y="19.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="monospace"
      >
        ex
      </text>
    </svg>
  ),
  FastAPI: () => (
    <svg {...ICON_PROPS}>
      <circle cx="16" cy="16" r="12" fill="#059669" />
      <path d="M17.5 6.8 10.8 17h4.5l-1.2 8.2L21.5 14h-4.6l.6-7.2Z" fill="#FFFFFF" />
    </svg>
  ),
  SQL: () => (
    <svg {...ICON_PROPS}>
      <ellipse cx="16" cy="8.5" rx="9" ry="3.2" fill="#38BDF8" />
      <path
        d="M7 8.5v5.5c0 1.8 4 3.2 9 3.2s9-1.4 9-3.2V8.5M7 14v5.5c0 1.8 4 3.2 9 3.2s9-1.4 9-3.2V14M7 19.5V24c0 1.8 4 3.2 9 3.2s9-1.4 9-3.2v-4.5"
        stroke="#7DD3FC"
        strokeWidth="1.5"
        fill="rgba(56, 189, 248, 0.25)"
      />
    </svg>
  ),
  GitHub: () => (
    <svg {...ICON_PROPS}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M16 4.5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.5-.3-5.2-1.3-5.2-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.2 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 16 4.5Z"
        fill="#F8FAFC"
      />
    </svg>
  ),
};

export default function SkillLogo({ name }) {
  const Icon = SKILL_LOGOS[name];
  return Icon ? <Icon /> : null;
}
