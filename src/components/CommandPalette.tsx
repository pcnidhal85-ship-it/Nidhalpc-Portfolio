import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  profile,
  projects,
  sectionMeta,
  skillCategories,
  skillEvidence,
  viewerProfiles,
  type ProfileId,
  type Project,
  type SectionId,
} from '../data/portfolio';
import { useScrollLock } from '../hooks/smoothScroll';
import { EASE } from './fx';

type CmdGroup = 'Projects' | 'Skills' | 'Sections' | 'Profiles' | 'Actions';

type CommandItem = {
  id: string;
  group: CmdGroup;
  title: string;
  subtitle: string;
  badge?: string;
  href?: string;
  hrefLabel?: string;
  keywords: string;
  accent?: string;
  run: () => void;
};

const GROUPS: ('All' | CmdGroup)[] = ['All', 'Projects', 'Skills', 'Sections', 'Profiles', 'Actions'];

export default function CommandPalette({
  order,
  profileId,
  onClose,
  onNavigate,
  onOpenProject,
  onSelectSkill,
  onSwitchProfile,
  onPlayIntro,
  onOpenResume,
  onReplayOpening,
}: {
  order: SectionId[];
  profileId: ProfileId;
  onClose: () => void;
  onNavigate: (id: string) => void;
  onOpenProject: (p: Project) => void;
  onSelectSkill: (categoryId: string, name: string) => void;
  onSwitchProfile: (id: ProfileId) => void;
  onPlayIntro: () => void;
  onOpenResume: () => void;
  onReplayOpening: () => void;
}) {
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<'All' | CmdGroup>('All');
  const [activeIndex, setActiveIndex] = useState(0);
  const [closing, setClosing] = useState(false);

  useScrollLock(!closing);

  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    inputRef.current?.focus({ preventScroll: true });
    return () => {
      prevFocus?.focus?.({ preventScroll: true });
    };
  }, []);

  const commands = useMemo<CommandItem[]>(() => {
    const items: CommandItem[] = [];

    // 1. Projects
    for (const p of projects) {
      const externalHref = p.liveUrl || p.github;
      const externalLabel = p.liveUrl ? 'Live ↗' : p.github ? 'GitHub ↗' : undefined;
      items.push({
        id: `project-${p.id}`,
        group: 'Projects',
        title: p.title,
        subtitle: `${p.genre} · ${p.stack.join(', ')}`,
        badge: p.year,
        href: externalHref,
        hrefLabel: externalLabel,
        accent: p.palette.accent,
        keywords: `${p.id} ${p.title} ${p.genre} ${p.logline} ${p.stack.join(' ')} ${p.liveUrl ?? ''} ${p.github ?? ''}`.toLowerCase(),
        run: () => onOpenProject(p),
      });
    }

    // 2. Skills
    for (const cat of skillCategories) {
      for (const s of cat.skills) {
        const ev = skillEvidence[s.name]?.join(' · ') ?? cat.subtitle;
        items.push({
          id: `skill-${cat.id}-${s.name}`,
          group: 'Skills',
          title: s.name,
          subtitle: `${cat.title} · ${ev}`,
          badge: s.note ?? s.mono,
          keywords: `${s.name} ${s.mono} ${cat.title} ${ev} ${s.note ?? ''}`.toLowerCase(),
          run: () => onSelectSkill(cat.id, s.name),
        });
      }
    }

    // 3. Sections
    items.push({
      id: 'section-top',
      group: 'Sections',
      title: 'Home',
      subtitle: `${profile.displayName} · Hero Billboard`,
      badge: 'TOP',
      keywords: `home top hero ${profile.displayName} ${profile.role}`.toLowerCase(),
      run: () => onNavigate('top'),
    });

    for (const id of order) {
      const meta = sectionMeta[id];
      items.push({
        id: `section-${id}`,
        group: 'Sections',
        title: meta.card,
        subtitle: meta.meta,
        badge: meta.nav.toUpperCase(),
        keywords: `${meta.nav} ${meta.card} ${meta.meta} ${id}`.toLowerCase(),
        run: () => onNavigate(id),
      });
    }

    items.push({
      id: 'section-contact',
      group: 'Sections',
      title: 'Contact & Replay',
      subtitle: 'The Next Episode · Final CTA',
      badge: 'END',
      keywords: 'contact email connect end credits replay'.toLowerCase(),
      run: () => onNavigate('contact'),
    });

    // 4. Viewer Profiles
    for (const vp of viewerProfiles) {
      items.push({
        id: `profile-${vp.id}`,
        group: 'Profiles',
        title: `Watch as ${vp.name}`,
        subtitle: vp.blurb,
        badge: vp.id === profileId ? 'ACTIVE' : 'SWITCH',
        accent: vp.color,
        keywords: `profile switch ${vp.name} ${vp.blurb}`.toLowerCase(),
        run: () => onSwitchProfile(vp.id),
      });
    }

    // 5. Quick Actions
    items.push(
      {
        id: 'action-play-intro',
        group: 'Actions',
        title: 'Play Intro Highlight Reel',
        subtitle: 'Launch full-screen summary slideshow',
        badge: '▶',
        keywords: 'play intro highlight reel slideshow'.toLowerCase(),
        run: onPlayIntro,
      },
      {
        id: 'action-view-resume',
        group: 'Actions',
        title: 'Open Resume Sheet',
        subtitle: 'View full education, training & project overview',
        badge: 'CV',
        keywords: 'resume cv sheet education training'.toLowerCase(),
        run: onOpenResume,
      },
      {
        id: 'action-replay-opening',
        group: 'Actions',
        title: 'Replay Opening Sequence',
        subtitle: 'Restart the cinematic particle intro with SFX',
        badge: '↺',
        keywords: 'replay opening sequence sound sfx intro restart'.toLowerCase(),
        run: onReplayOpening,
      },
    );

    return items;
  }, [
    order,
    profileId,
    onNavigate,
    onOpenProject,
    onSelectSkill,
    onSwitchProfile,
    onPlayIntro,
    onOpenResume,
    onReplayOpening,
  ]);

  const filtered = useMemo(() => {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return commands.filter((c) => {
      if (groupFilter !== 'All' && c.group !== groupFilter) return false;
      if (tokens.length === 0) return true;
      const hay = `${c.title} ${c.subtitle} ${c.group} ${c.keywords}`.toLowerCase();
      return tokens.every((t) => hay.includes(t));
    });
  }, [commands, query, groupFilter]);

  useEffect(() => {
    setActiveIndex(0);
    itemRefs.current.length = filtered.length;
  }, [query, groupFilter, filtered.length]);

  useEffect(() => {
    itemRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const handleClose = useCallback(() => {
    setClosing(true);
    onClose();
  }, [onClose]);

  const execute = useCallback(
    (item: CommandItem) => {
      setClosing(true);
      onClose();
      item.run();
    },
    [onClose],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        handleClose();
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        handleClose();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
        return;
      }
      if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        execute(filtered[activeIndex]);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [filtered, activeIndex, handleClose, execute]);

  return (
    <motion.div
      className="fixed inset-0 z-[150] flex items-start justify-center px-2.5 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-4 sm:pt-[max(4rem,10vh)]"
      role="dialog"
      aria-modal="true"
      aria-label="Quick command palette"
    >
      {/* Backdrop */}
      <motion.div
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={handleClose}
      />

      {/* Palette Panel */}
      <motion.div
        className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-ink-2/95 shadow-[0_32px_90px_rgba(0,0,0,0.85)] backdrop-blur-xl"
        initial={{ opacity: 0, y: -16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -12, scale: 0.97 }}
        transition={{ duration: 0.28, ease: EASE }}
        onClick={(e) => e.stopPropagation()}
      >
        <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-crimson-2/80 to-transparent" />

        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5 sm:px-5">
          <span className="font-mono text-xs font-bold tracking-[0.2em] text-crimson-2">⌘K</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to section, open project, filter skill (Python, Django, PostgreSQL)…"
            aria-label="Search commands, projects, skills, sections, and profiles"
            className="w-full bg-transparent text-sm text-bone placeholder:text-smoke focus:outline-none sm:text-[15px]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded px-2 py-0.5 text-[11px] font-medium text-mist hover:bg-white/10 hover:text-bone"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close command palette"
            data-cursor="close"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs text-mist transition hover:bg-white/20 hover:text-bone"
          >
            ✕
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="rail flex gap-1.5 overflow-x-auto border-b border-white/10 px-4 py-2.5 sm:px-5">
          {GROUPS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroupFilter(g)}
              className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide transition ${
                groupFilter === g
                  ? 'bg-crimson text-white'
                  : 'bg-white/[0.05] text-mist hover:bg-white/10 hover:text-bone'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        {/* Results List */}
        <div
          data-lenis-prevent
          role="listbox"
          aria-label="Command results"
          className="max-h-[min(56vh,420px)] overflow-y-auto overscroll-contain p-2"
        >
          {filtered.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <p className="text-sm font-medium text-bone">No matching commands</p>
              <p className="mt-1 text-xs text-smoke">Try &ldquo;ClinicHub&rdquo;, &ldquo;Django&rdquo;, &ldquo;PostgreSQL&rdquo;, &ldquo;Recruiter&rdquo;, or &ldquo;Replay&rdquo;.</p>
            </div>
          ) : (
            filtered.map((item, idx) => {
              const selected = idx === activeIndex;
              const prevGroup = idx > 0 ? filtered[idx - 1].group : null;
              const showHeader = groupFilter === 'All' && item.group !== prevGroup;

              return (
                <div key={item.id}>
                  {showHeader && (
                    <p className="px-3 pb-1 pt-3 text-[10px] font-bold uppercase tracking-[0.26em] text-smoke first:pt-1">
                      {item.group}
                    </p>
                  )}
                  <button
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => execute(item)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                      selected
                        ? 'bg-crimson/15 ring-1 ring-crimson-2/50'
                        : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        {item.accent && (
                          <span
                            aria-hidden
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ background: item.accent }}
                          />
                        )}
                        <span className="truncate text-sm font-semibold text-bone">{item.title}</span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-mist">{item.subtitle}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {item.href && item.hrefLabel && (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleClose();
                          }}
                          className="rounded-md border border-crimson-2/40 bg-crimson/15 px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] text-bone transition hover:border-crimson-2 hover:bg-crimson/35"
                        >
                          {item.hrefLabel}
                        </a>
                      )}
                      {item.badge && (
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold tracking-[0.14em] ${
                            item.badge === 'ACTIVE'
                              ? 'bg-crimson text-white'
                              : 'border border-white/15 bg-black/30 text-mist'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Hints */}
        <div className="flex items-center justify-between border-t border-white/10 px-4 py-2.5 text-[10px] tracking-[0.16em] text-smoke sm:px-5">
          <span>↑↓ NAVIGATE · ↵ OPEN · ESC CLOSE</span>
          <span className="hidden sm:inline">{filtered.length} RESULTS</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
