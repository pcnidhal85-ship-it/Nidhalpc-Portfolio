import { lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { primaryProfileId, profile, projects, viewerProfiles, type ProfileId, type Project, type SectionId } from './data/portfolio';
import { SmoothScrollProvider, useSmoothScroll } from './hooks/smoothScroll';
import CustomCursor from './components/CustomCursor';
import OpeningSequence from './components/OpeningSequence';
import ProfileSelector from './components/ProfileSelector';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ContinueWatching from './components/ContinueWatching';
import Scene from './components/Scene';
import About from './components/About';
import Seasons from './components/Seasons';
import Originals, { scrollToProjectElement } from './components/Originals';
import TopPicks from './components/TopPicks';
import Skills, { type SelectedSkillTarget } from './components/Skills';
import Achievements from './components/Achievements';
import ResumeSection from './components/ResumeViewer';
import FinalCTA from './components/FinalCTA';
import { EASE } from './components/fx';

// Overlays are only needed on demand — split them out of the first load.
const PlayIntro = lazy(() => import('./components/PlayIntro'));
const ProjectModal = lazy(() => import('./components/ProjectModal'));
const ResumeModal = lazy(() => import('./components/ResumeModal'));
const CommandPalette = lazy(() => import('./components/CommandPalette'));

type Stage = 'opening' | 'profiles' | 'home';

const STORAGE_KEY = profile.storageKey;

function setUrlHash(hash: string) {
  try {
    const next = hash ? `#${hash}` : `${window.location.pathname}${window.location.search}`;
    if (window.location.hash !== (hash ? `#${hash}` : '')) {
      window.history.replaceState(null, '', next);
    }
  } catch {
    /* history unavailable */
  }
}

function readStoredProfile(): ProfileId | null {
  try {
    const v = sessionStorage.getItem(STORAGE_KEY);
    return viewerProfiles.some((p) => p.id === v) ? (v as ProfileId) : null;
  } catch {
    return null;
  }
}

export default function App() {
  return (
    <SmoothScrollProvider>
      <Series />
    </SmoothScrollProvider>
  );
}

function Series() {
  const stored = readStoredProfile();
  const [stage, setStage] = useState<Stage>(stored ? 'home' : 'opening');
  const [profileId, setProfileId] = useState<ProfileId>(stored ?? primaryProfileId);
  const [playing, setPlaying] = useState(false);
  const [project, setProject] = useState<Project | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState<SelectedSkillTarget>(null);
  const [toast, setToast] = useState<string | null>(null);
  const { scrollTo, lock, unlock } = useSmoothScroll();

  const order = viewerProfiles.find((p) => p.id === profileId)!.order;

  useEffect(() => {
    if (stage === 'home') return;
    lock();
    return unlock;
  }, [stage, lock, unlock]);

  const pickProfile = useCallback(
    (id: ProfileId) => {
      setProfileId(id);
      try {
        sessionStorage.setItem(STORAGE_KEY, id);
      } catch {
        /* storage unavailable — profile simply won't persist */
      }
      if (stage !== 'home') {
        window.scrollTo(0, 0);
        setStage('home');
      } else {
        const p = viewerProfiles.find((v) => v.id === id)!;
        setToast(`Now watching as ${p.name} — ${p.blurb.toLowerCase()}`);
        scrollTo(0, { offset: 0 });
      }
    },
    [stage, scrollTo],
  );

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (stage !== 'home') {
      setPaletteOpen(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stage]);

  const closeIntro = useCallback(() => setPlaying(false), []);
  const closeProject = useCallback(() => {
    setProject(null);
    if (window.location.hash.startsWith('#project-')) setUrlHash('originals');
  }, []);
  const closeResume = useCallback(() => setResumeOpen(false), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);

  const clearOverlays = useCallback(() => {
    setPlaying(false);
    setProject(null);
    setResumeOpen(false);
  }, []);

  const openProject = useCallback(
    (p: Project, jumpToCard = false) => {
      setUrlHash(`project-${p.id}`);
      if (jumpToCard) {
        scrollToProjectElement(p.id, scrollTo, { immediate: true, force: true });
      }
      setProject(p);
    },
    [scrollTo],
  );

  const navigateFromPalette = useCallback(
    (id: string) => {
      clearOverlays();
      setUrlHash(id);
      scrollTo(`#${id}`, { offset: id === 'top' || id === 'originals' ? 0 : -64 });
    },
    [clearOverlays, scrollTo],
  );

  const selectSkillFromPalette = useCallback(
    (categoryId: string, name: string) => {
      clearOverlays();
      setSelectedSkill({ categoryId, name, key: Date.now() });
      setToast(`Skill highlighted — ${name}`);
      setUrlHash('skills');
      scrollTo('#skills', { offset: -64 });
    },
    [clearOverlays, scrollTo],
  );

  useEffect(() => {
    if (stage !== 'home') return;
    const applyHash = () => {
      const raw = window.location.hash.slice(1);
      if (!raw) return;
      if (raw.startsWith('project-')) {
        const target = projects.find((p) => p.id === raw.slice('project-'.length));
        if (target) openProject(target, true);
        return;
      }
      if (raw === 'top' || raw === 'contact' || order.includes(raw as SectionId)) {
        scrollTo(`#${raw}`, { offset: raw === 'top' || raw === 'originals' ? 0 : -64 });
      }
    };
    const raf = requestAnimationFrame(applyHash);
    window.addEventListener('hashchange', applyHash);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('hashchange', applyHash);
    };
  }, [stage, order, openProject, scrollTo]);

  const sections: Record<SectionId, ReactNode> = {
    about: <About />,
    journey: <Seasons />,
    originals: <Originals onOpen={(p) => openProject(p, false)} />,
    picks: <TopPicks />,
    skills: <Skills selectedSkill={selectedSkill} />,
    moments: <Achievements />,
    story: <ResumeSection onView={() => setResumeOpen(true)} />,
  };

  return (
    <LayoutGroup>
      <div className="grain" aria-hidden />
      <CustomCursor />

      <AnimatePresence>
        {stage === 'opening' && (
          <OpeningSequence
            key="opening"
            onDone={() => {
              window.scrollTo(0, 0);
              setStage('home');
            }}
          />
        )}
        {stage === 'profiles' && <ProfileSelector key="profiles" onPick={pickProfile} />}
      </AnimatePresence>

      {stage === 'home' && (
        <motion.div initial={{ opacity: 0, scale: 1.03, filter: 'blur(10px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} transition={{ duration: 1, ease: EASE }}>
          <Navbar order={order} profileId={profileId} onSwitch={pickProfile} onOpenSearch={() => setPaletteOpen(true)} />
          <main>
            <Hero key={`hero-${profileId}`} onPlay={() => setPlaying(true)} onResume={() => setResumeOpen(true)} profileId={profileId} />
            <ContinueWatching order={order} />
            {order.map((id) => (
              <Scene key={id} id={id} className={id === 'originals' ? '!py-0 sm:!py-0' : ''}>
                {sections[id]}
              </Scene>
            ))}
            <FinalCTA onReplay={() => setStage('opening')} />
          </main>
        </motion.div>
      )}

      <Suspense fallback={null}>
        <AnimatePresence>{playing && <PlayIntro key="intro" onClose={closeIntro} />}</AnimatePresence>
        <AnimatePresence>{project && <ProjectModal key="project" project={project} onClose={closeProject} onSwitch={(p) => openProject(p, true)} />}</AnimatePresence>
        <AnimatePresence>{resumeOpen && <ResumeModal key="resume" onClose={closeResume} />}</AnimatePresence>
        <AnimatePresence>
          {paletteOpen && (
            <CommandPalette
              key="palette"
              order={order}
              profileId={profileId}
              onClose={closePalette}
              onNavigate={navigateFromPalette}
              onOpenProject={(p) => {
                clearOverlays();
                openProject(p, true);
              }}
              onSelectSkill={selectSkillFromPalette}
              onSwitchProfile={(id) => {
                clearOverlays();
                pickProfile(id);
              }}
              onPlayIntro={() => {
                clearOverlays();
                setPlaying(true);
              }}
              onOpenResume={() => {
                clearOverlays();
                setResumeOpen(true);
              }}
              onReplayOpening={() => {
                clearOverlays();
                setStage('opening');
              }}
            />
          )}
        </AnimatePresence>
      </Suspense>

      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            className="glass fixed bottom-6 left-1/2 z-[150] w-[min(92vw,420px)] -translate-x-1/2 rounded-xl px-5 py-3 text-center text-sm text-bone"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </LayoutGroup>
  );
}
