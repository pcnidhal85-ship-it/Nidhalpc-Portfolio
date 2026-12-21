# PC NIDHAL — THE SERIES

A cinematic, streaming-inspired developer portfolio for **PC Nidhal Mohammed** — Python Full Stack Developer.
Built with a dark/crimson streaming interface where each section plays like an episode and every project is featured as an Original.

> A personal portfolio with a fictional streaming-platform aesthetic. It is not affiliated with Netflix or any other streaming service.

## Technologies Used

- **Frontend:** React 18, TypeScript, Vite 6
- **Styling:** Tailwind CSS 4 (`@tailwindcss/vite`)
- **Animations & Smooth Scroll:** Framer Motion 11, Lenis
- **Image Pipeline:** Sharp (`scripts/build-images.mjs`)

## Main Features

- **Opening Sequence & Profile Selector:** Animated title sequence leading into viewer profiles (`PC Nidhal`, `Recruiter`, `Developer`, `Creative`) that reorder sections via `sessionStorage`.
- **Interactive Highlight Reel (`▶ Play Intro`):** Keyboard-accessible slideshow (`Space`, `←`, `→`, `Esc`) summarizing education, training, tech stack, and projects.
- **Originals Showcase & Project Modal:** Horizontal pinned sequence on desktop (`lg+`) and swipe rail on touch devices, with shared-element modal transitions.
- **Skill Universe & Verified Milestones:** Filterable skill categories with cross-referenced evidence, plus verified education, training, and project milestones.
- **Resume Viewer (`The Full Story`):** Structured on-page profile sheet with optional PDF modal and download support when a resume PDF is configured.
- **Accessibility & Performance:** Respects `prefers-reduced-motion`, gates pointer-only effects (`CustomCursor`, `Tilt`, `Magnetic`) on fine pointers, and code-splits modals.

## Project Structure

```text
├── index.html                  # Document head, fonts & SEO metadata
├── package.json                # Dependencies & npm scripts
├── public/
│   ├── favicon.svg             # P monogram favicon
│   └── assets/
│       └── og-image.jpg        # Social-sharing preview image (generated)
├── scripts/
│   └── build-images.mjs        # Sharp pipeline for og-image.jpg & portrait WebPs
└── src/
    ├── App.tsx                 # App stages, section order & lazy modals
    ├── index.css               # Tailwind v4 theme tokens & utilities
    ├── main.tsx                # React root & MotionConfig
    ├── data/
    │   └── portfolio.ts        # Central portfolio data & branding config
    ├── hooks/
    │   ├── sectionProgress.ts  # Section watch progress tracking
    │   ├── smoothScroll.tsx    # Lenis smooth scroll & modal scroll lock
    │   └── useMedia.ts         # Pointer, viewport & reduced-motion queries
    └── components/             # UI sections, modals, cards & visual effects
```

## Installation & Running Locally

Requires **Node.js 18+**.

```bash
npm install
npm run dev
```

Vite serves the app at `http://localhost:5173/` by default.

## Production Build

```bash
npm run build
npm run preview
```

The production bundle is written to `dist/`.

## Adding Your Portrait & Resume Later

All personal content, links, and asset paths live in [`src/data/portfolio.ts`](src/data/portfolio.ts).

### Adding a Personal Portrait

1. Place your high-resolution photo at `pic1.jpeg` and a matching background-removed PNG cutout at `pic.png` in the project root.
2. Run the image pipeline to generate responsive WebP portraits (`public/assets/portrait-{420,720,1100}.webp`) and update `public/assets/og-image.jpg`:
   ```bash
   npm run images
   ```
3. Set `profile.portrait` in `src/data/portfolio.ts`:
   ```ts
   portrait: {
     src: '/assets/portrait-720.webp',
     srcSet: '/assets/portrait-420.webp 420w, /assets/portrait-720.webp 720w, /assets/portrait-1100.webp 1100w',
     avatarSrc: '/assets/portrait-420.webp',
     alt: 'Portrait of PC Nidhal Mohammed',
   },
   ```

### Adding a Resume PDF

1. Place your PDF file in `public/assets/` (for example `public/assets/PC_Nidhal_Mohammed_Resume.pdf`).
2. Set `profile.resumePdf` in `src/data/portfolio.ts`:
   ```ts
   resumePdf: '/assets/PC_Nidhal_Mohammed_Resume.pdf',
   ```
   Once `resumePdf` is non-empty, the download buttons and PDF preview iframe activate automatically.
