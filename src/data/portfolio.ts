/**
 * Central portfolio data for PC Nidhal Mohammed.
 * Every fact on the site comes from this file.
 */

export type Palette = { from: string; via: string; to: string; accent: string };

const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

export const profile = {
  fullName: 'PC Nidhal Mohammed',
  displayName: 'PC Nidhal',
  firstName: 'PC NIDHAL',
  seriesTag: 'THE SERIES',
  /** Monogram initial & wordmark used on poster badges and the top-left series mark. */
  brandInitial: 'PC',
  brandWord: 'NIDHAL',
  /** Session storage key used to remember the selected viewer profile. */
  storageKey: 'nidhal-series-profile',
  /** Fictional studio card shown at the very start of the opening sequence. */
  originalLabel: 'A PC NIDHAL ORIGINAL',
  role: 'Python Full Stack Developer',
  tagline: ['Python Full Stack Developer', 'Django · Web Apps', 'Learning React'],
  intro:
    'A passionate fresher developer interested in building practical web applications and solving real-world problems through technology.',
  aboutParagraph:
    'Currently completing a BBA at MES College Kuthuparamba (2026) while finishing Python Full Stack training at Technodot Academy. Passionate about web development, actively learning React, and focused on building practical, real-world applications with clean code.',
  motto: 'Building practical digital solutions with clean code and continuous learning.',
  location: 'Kerala, India',
  country: 'India',
  completionYear: '2026',
  email: '',
  links: {
    linkedin: '',
    github: '',
  },
  githubHandle: '',
  socialLinks: [] as { label: string; href: string }[],
  resumePdf: '',
  resumeFileName: 'PC_Nidhal_Mohammed_Resume.pdf',
  resumeTitle: 'PC Nidhal Mohammed resume',
  portrait: {
    src: asset('assets/avatar/avatar-main.webp'),
    heroSrc: asset('assets/avatar/avatar-hero.webp'),
    aboutSrc: asset('assets/avatar/avatar-about.webp'),
    srcSet: `${asset('assets/avatar/avatar-420.webp')} 420w, ${asset('assets/avatar/avatar-main.webp')} 720w, ${asset('assets/avatar/avatar-hero.webp')} 896w`,
    avatarSrc: asset('assets/avatar/avatar-profile.webp'),
    transparentPng: asset('assets/avatar/avatar-transparent.png'),
    transparentWebp: asset('assets/avatar/avatar-transparent.webp'),
    alt: 'AI developer portrait of PC Nidhal Mohammed',
  },
  interests: ['Web Development', 'React (Currently Learning)', 'Clean Code', 'Real-World Applications'],
  /** Configurable copy & highlights used across Hero, About, Originals, Top Picks, Moments & Resume. */
  hero: {
    badge: 'DEV',
    periodLabel: 'BBA · 2026',
    educationLabel: 'MES College Kuthuparamba',
    stackHighlight: 'Python · Django · JS',
    stackSublabel: 'Learning React',
  },
  about: {
    currentRole: 'BBA (Completing 2026)',
    primarySkillLabel: 'Core Stack',
    primarySkillValue: 'Python & Django',
    primarySkillDetail: 'HTML, CSS, JavaScript · Learning React',
  },
  originalsIntro:
    'Three practical web applications — a clinic management system, a POS & retail integration project, and an expense tracker. Open any title to inspect its scope and stack.',
  topPicksKicker: 'Highlights · Core Stack & Builds',
  topPicksTitle: "PC Nidhal's Top Picks",
  momentsKicker: 'Education & Training',
  momentsTitle: 'Verified Milestones',
  resumeExperienceHeading: 'Training & Project Experience',
};

export const education = [
  {
    school: 'MES College Kuthuparamba',
    place: 'Kerala, India',
    degree: 'Bachelor of Business Administration (BBA)',
    period: 'Completing 2026',
    score: 'Class of 2026',
  },
];

export const experience = [
  {
    company: 'Technodot Academy',
    role: 'Python Full Stack Training',
    place: 'Kerala, India',
    period: 'Training Program',
    points: [
      'Trained in Python Full Stack development covering Python, Django, HTML, CSS, JavaScript, and relational databases (SQLite & PostgreSQL).',
      'Built and designed practical web applications including ClinicHub, Wasla Retailer, and CashTrack using Django, REST APIs, and SQL databases.',
      'Practicing Git and GitHub workflows while expanding frontend skills by currently learning React.',
    ],
  },
];

export type Metric = { value: string; label: string };

export type Project = {
  id: string;
  title: string;
  year: string;
  genre: string;
  logline: string;
  stack: string[];
  build: string[];
  features: string[];
  metrics: Metric[];
  /** Omit when the repository isn't public or not yet linked — the GitHub button is hidden instead of linking to a 404. */
  github?: string;
  /** Omit when a live deployment URL is not yet available. */
  liveUrl?: string;
  palette: Palette;
  motif: 'shield' | 'flow' | 'tenants';
};

export const projects: Project[] = [
  {
    id: 'clinichub',
    title: 'ClinicHub',
    year: '2026',
    genre: 'Clinic Management System',
    logline: 'A clinic management application designed to organize clinic operations and manage patient-related workflows.',
    stack: ['Python', 'Django', 'HTML', 'CSS', 'JavaScript', 'SQLite'],
    build: [
      'Designed as a clinic management web application to organize clinic operations and structure patient-related workflows.',
      'Built on Python and Django with an HTML, CSS, and JavaScript frontend and SQLite database storage.',
    ],
    features: [
      'Clinic operations organization',
      'Patient-related workflow management',
      'Django backend with HTML, CSS & JavaScript UI',
      'SQLite database persistence',
    ],
    metrics: [],
    palette: { from: '#2a0610', via: '#7a0f24', to: '#0b0710', accent: '#ff3d5a' },
    motif: 'shield',
  },
  {
    id: 'wasla-retailer',
    title: 'Wasla Retailer',
    year: '2026',
    genre: 'POS & Retail Web Integration',
    logline: 'A retail web application project designed to connect an existing POS system with an online product catalog and customer shopping workflow.',
    stack: ['Python', 'Django', 'PostgreSQL', 'REST APIs', 'SQL Server'],
    build: [
      'Designed to bridge an existing POS system (SQL Server) with an online product catalog and customer shopping workflow via Python, Django, PostgreSQL, and REST APIs.',
      'Planned vs. completed status: individual module completion is not claimed until verified in the repository; React storefront integration is planned / conditional.',
    ],
    features: [
      'Target scope: POS-to-web integration with SQL Server & REST APIs',
      'Target scope: online product catalog & customer shopping workflow',
      'Backend stack: Python, Django & PostgreSQL',
      'Planned / conditional: React frontend integration',
    ],
    metrics: [],
    palette: { from: '#1a0d02', via: '#8a4a07', to: '#0a0806', accent: '#ffb547' },
    motif: 'flow',
  },
  {
    id: 'cashtrack',
    title: 'CashTrack',
    year: '2026',
    genre: 'Expense Tracking Application',
    logline: 'An expense tracking application for recording and monitoring personal expenses.',
    stack: ['Python', 'Django', 'PostgreSQL', 'HTML', 'CSS', 'JavaScript'],
    build: [
      'Built as a personal expense tracking web application for recording and monitoring everyday expenses.',
      'Implemented with Python and Django, PostgreSQL for relational data storage, and HTML, CSS, and JavaScript for the interface.',
    ],
    features: [
      'Personal expense recording',
      'Expense monitoring workflow',
      'Django backend with PostgreSQL database',
      'HTML, CSS & JavaScript frontend',
    ],
    metrics: [],
    palette: { from: '#04121f', via: '#0f4c6e', to: '#05080d', accent: '#4cc9ff' },
    motif: 'tenants',
  },
];

export type Achievement = {
  id: string;
  title: string;
  org: string;
  detail: string;
  laurel: string;
  link?: string;
};

export const achievements: Achievement[] = [
  {
    id: 'bba-degree',
    title: 'BBA Candidate',
    org: 'MES College Kuthuparamba',
    detail: 'Completing Bachelor of Business Administration in 2026 while building practical software skills.',
    laurel: 'Education · 2026',
  },
  {
    id: 'technodot-training',
    title: 'Python Full Stack',
    org: 'Technodot Academy',
    detail: 'Training in Python, Django, HTML, CSS, JavaScript, REST APIs, SQLite, PostgreSQL, Git, and GitHub.',
    laurel: 'Full-Stack Training',
  },
  {
    id: 'real-world-builds',
    title: '3 Web Projects',
    org: 'ClinicHub · Wasla Retailer · CashTrack',
    detail: 'Hands-on web applications spanning clinic operations, POS retail integration, and personal expense tracking.',
    laurel: 'Project Portfolio',
  },
];

export type Certification = { issuer: string; name: string; link: string };

export const certifications: Certification[] = [];

export type Skill = { name: string; mono: string; note?: string };
export type SkillCategory = { id: string; title: string; subtitle: string; skills: Skill[] };

export const skillCategories: SkillCategory[] = [
  {
    id: 'backend',
    title: 'Backend & APIs',
    subtitle: 'Server-side web applications',
    skills: [
      { name: 'Python', mono: 'Py' },
      { name: 'Django', mono: 'Dj' },
      { name: 'REST APIs', mono: 'Ap' },
    ],
  },
  {
    id: 'frontend',
    title: 'Frontend',
    subtitle: 'Web UI & ongoing learning',
    skills: [
      { name: 'HTML', mono: 'Ht' },
      { name: 'CSS', mono: 'Cs' },
      { name: 'JavaScript', mono: 'Js' },
      { name: 'React', mono: 'Re', note: 'Learning' },
    ],
  },
  {
    id: 'databases',
    title: 'Databases',
    subtitle: 'Relational data storage',
    skills: [
      { name: 'PostgreSQL', mono: 'Pg' },
      { name: 'SQLite', mono: 'Sq' },
    ],
  },
  {
    id: 'tooling',
    title: 'Version Control',
    subtitle: 'Source tracking & collaboration',
    skills: [
      { name: 'Git', mono: 'Gt' },
      { name: 'GitHub', mono: 'Gh' },
    ],
  },
];

/**
 * Factual cross-references shown when a skill card is hovered/tapped:
 * where the skill appears across projects or current learning.
 */
export const skillEvidence: Record<string, string[]> = {
  Python: ['ClinicHub', 'Wasla Retailer', 'CashTrack', 'Technodot Academy'],
  Django: ['ClinicHub', 'Wasla Retailer', 'CashTrack'],
  'REST APIs': ['Wasla Retailer'],
  HTML: ['ClinicHub', 'CashTrack'],
  CSS: ['ClinicHub', 'CashTrack'],
  JavaScript: ['ClinicHub', 'CashTrack'],
  React: ['Currently learning', 'Planned storefront skill'],
  PostgreSQL: ['Wasla Retailer', 'CashTrack'],
  SQLite: ['ClinicHub'],
  Git: ['Source control workflow'],
  GitHub: ['Code hosting & repositories'],
};

export type Episode = {
  code: string;
  title: string;
  description: string;
  tags: string[];
  runtime: string;
  palette: Palette;
};

export type Season = {
  number: number;
  title: string;
  period: string;
  synopsis: string;
  episodes: Episode[];
};

const crimson: Palette = { from: '#24060b', via: '#6e0d1d', to: '#09070a', accent: '#ff3d5a' };
const amber: Palette = { from: '#1c1003', via: '#6b3c06', to: '#0a0806', accent: '#ffb547' };
const ocean: Palette = { from: '#04121f', via: '#0f4c6e', to: '#05080d', accent: '#4cc9ff' };
const violet: Palette = { from: '#120822', via: '#3d1a6e', to: '#07060c', accent: '#b98bff' };
const jade: Palette = { from: '#03150f', via: '#0d5a40', to: '#050a08', accent: '#46e3a8' };

export const seasons: Season[] = [
  {
    number: 1,
    title: 'Academic Foundation',
    period: 'MES College Kuthuparamba · 2026',
    synopsis: 'Pursuing a Bachelor of Business Administration (BBA) at MES College Kuthuparamba in Kerala, India.',
    episodes: [
      {
        code: 'S01 E01',
        title: 'BBA Studies',
        description: 'Completing BBA at MES College Kuthuparamba (2026) while building a strong interest in web development and practical software.',
        tags: ['BBA', 'MES College Kuthuparamba', 'Kerala'],
        runtime: 'Completing 2026',
        palette: amber,
      },
    ],
  },
  {
    number: 2,
    title: 'Python Full Stack',
    period: 'Technodot Academy',
    synopsis: 'Focused full-stack training with Python, Django, frontend fundamentals, relational databases, and Git.',
    episodes: [
      {
        code: 'S02 E01',
        title: 'The Training Arc',
        description: 'Python Full Stack training at Technodot Academy — learning backend logic with Python & Django alongside HTML, CSS, JavaScript, SQLite, PostgreSQL, REST APIs, Git, and GitHub.',
        tags: ['Python', 'Django', 'HTML/CSS/JS', 'SQL'],
        runtime: 'Technodot Academy',
        palette: ocean,
      },
    ],
  },
  {
    number: 3,
    title: 'Practical Builds',
    period: 'Project Portfolio',
    synopsis: 'Three web application projects addressing clinic workflows, retail POS integration, and personal finance tracking.',
    episodes: [
      {
        code: 'S03 E01',
        title: 'ClinicHub',
        description: 'A clinic management application designed to organize clinic operations and manage patient-related workflows using Python, Django, HTML, CSS, JavaScript, and SQLite.',
        tags: ['Python', 'Django', 'SQLite'],
        runtime: 'Clinic Management',
        palette: crimson,
      },
      {
        code: 'S03 E02',
        title: 'Wasla Retailer',
        description: 'A retail web application project designed to connect an existing POS system with an online product catalog and customer shopping workflow.',
        tags: ['Django', 'PostgreSQL', 'REST APIs', 'SQL Server'],
        runtime: 'POS Integration',
        palette: amber,
      },
      {
        code: 'S03 E03',
        title: 'CashTrack',
        description: 'An expense tracking application for recording and monitoring personal expenses with Python, Django, PostgreSQL, HTML, CSS, and JavaScript.',
        tags: ['Python', 'Django', 'PostgreSQL'],
        runtime: 'Expense Tracking',
        palette: jade,
      },
    ],
  },
  {
    number: 4,
    title: "What's Next",
    period: 'Currently Learning',
    synopsis: 'Building practical digital solutions with clean code and continuous learning.',
    episodes: [
      {
        code: 'S04 E01',
        title: 'Learning React',
        description: 'Expanding frontend capabilities with React while continuing to build real-world full-stack web applications.',
        tags: ['React (Learning)', 'Clean Code', 'Web Apps'],
        runtime: 'In progress',
        palette: violet,
      },
    ],
  },
];

export type TopPick = { label: string; title: string; detail: string; palette: Palette };

export const topPicks: TopPick[] = [
  { label: 'Core language', title: 'Python', detail: 'Backend logic across all three projects', palette: amber },
  { label: 'Web framework', title: 'Django', detail: 'Full-stack architecture & ORM', palette: crimson },
  { label: 'Project 01', title: 'ClinicHub', detail: 'Clinic operations & patient workflows', palette: ocean },
  { label: 'Project 02', title: 'Wasla Retailer', detail: 'POS & retail web integration scope', palette: amber },
  { label: 'Project 03', title: 'CashTrack', detail: 'Personal expense recording & monitoring', palette: jade },
  { label: 'Databases', title: 'PostgreSQL & SQLite', detail: 'Relational storage for web apps', palette: violet },
  { label: 'Integration', title: 'REST APIs', detail: 'Connecting POS & web workflows', palette: ocean },
  { label: 'Frontend', title: 'HTML · CSS · JS', detail: 'Core browser interfaces', palette: crimson },
  { label: 'Currently learning', title: 'React', detail: 'Modern component-based UI', palette: jade },
  { label: 'Training', title: 'Technodot Academy', detail: 'Python Full Stack training', palette: violet },
];

/** Slides for the "▶ Play Intro" cinematic sequence. */
export type IntroSlide = { kicker: string; title: string; lines: string[]; chips?: string[] };

export const introSlides: IntroSlide[] = [
  {
    kicker: 'Identity',
    title: 'PC Nidhal Mohammed',
    lines: ['Python Full Stack Developer', 'Based in Kerala, India'],
  },
  {
    kicker: 'Education',
    title: 'BBA · Class of 2026',
    lines: ['MES College Kuthuparamba', 'Completing 2026'],
  },
  {
    kicker: 'Training',
    title: 'Python Full Stack',
    lines: ['Technodot Academy', 'Web applications, databases & APIs'],
  },
  {
    kicker: 'Tech Stack',
    title: 'Core Toolkit',
    lines: ['Python · Django · HTML · CSS · JavaScript', 'SQLite · PostgreSQL · REST APIs · Git · GitHub'],
    chips: ['Python', 'Django', 'JavaScript', 'PostgreSQL', 'SQLite', 'React (Learning)'],
  },
  {
    kicker: 'Projects',
    title: 'Three Originals',
    lines: ['ClinicHub — Clinic Management System', 'Wasla Retailer — POS & Retail Web Integration', 'CashTrack — Expense Tracking Application'],
  },
  {
    kicker: 'Mission',
    title: 'Continuous Learning',
    lines: ['Currently learning React', 'Building practical digital solutions with clean code'],
  },
];

export type ProfileId = 'main' | 'recruiter' | 'developer' | 'creative';
export type SectionId = 'about' | 'journey' | 'originals' | 'picks' | 'skills' | 'moments' | 'story';

export const primaryProfileId: ProfileId = 'main';

export const viewerProfiles: {
  id: ProfileId;
  name: string;
  blurb: string;
  color: string;
  isPrimary?: boolean;
  glyph?: string;
  order: SectionId[];
}[] = [
  {
    id: 'main',
    name: 'PC Nidhal',
    blurb: 'The full series, in order',
    color: '#e5132b',
    isPrimary: true,
    order: ['about', 'journey', 'originals', 'picks', 'skills', 'moments', 'story'],
  },
  {
    id: 'recruiter',
    name: 'Recruiter',
    blurb: 'Resume, skills & projects first',
    color: '#4cc9ff',
    glyph: 'R',
    order: ['story', 'skills', 'originals', 'moments', 'about', 'journey', 'picks'],
  },
  {
    id: 'developer',
    name: 'Developer',
    blurb: 'Projects, stack & workflow first',
    color: '#46e3a8',
    glyph: '</>',
    order: ['originals', 'skills', 'journey', 'moments', 'about', 'picks', 'story'],
  },
  {
    id: 'creative',
    name: 'Creative',
    blurb: 'The story arc & highlights first',
    color: '#ffb547',
    glyph: '✦',
    order: ['journey', 'picks', 'originals', 'moments', 'about', 'skills', 'story'],
  },
];

export const sectionMeta: Record<SectionId, { nav: string; card: string; meta: string; glyph: string; palette: Palette }> = {
  about: { nav: 'About', card: 'About Me', meta: 'The Pilot • Education & training', glyph: profile.brandInitial, palette: violet },
  journey: {
    nav: 'Journey',
    card: 'My Journey',
    meta: `${seasons.length} Seasons • ${seasons.reduce((n, s) => n + s.episodes.length, 0)} Episodes`,
    glyph: `S${String(seasons[0]?.number ?? 1).padStart(2, '0')}`,
    palette: amber,
  },
  originals: {
    nav: 'Originals',
    card: 'My Projects',
    meta: `${projects.length} Originals • 2026`,
    glyph: String(projects.length),
    palette: crimson,
  },
  picks: { nav: 'Top Picks', card: 'Top Picks', meta: `Top ${topPicks.length} highlights`, glyph: String(topPicks.length), palette: jade },
  skills: { nav: 'Skills', card: 'My Skills', meta: `${skillCategories.length} Categories`, glyph: '{ }', palette: ocean },
  moments: {
    nav: 'Milestones',
    card: 'Milestones',
    meta: `${achievements.length} Verified Milestones`,
    glyph: '★',
    palette: crimson,
  },
  story: { nav: 'Resume', card: 'The Full Story', meta: 'Overview & profile sheet', glyph: 'CV', palette: violet },
};
