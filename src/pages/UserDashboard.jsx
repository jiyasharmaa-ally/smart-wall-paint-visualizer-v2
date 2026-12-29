import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Plus,
  ArrowUpRight,
  ArrowRight,
  MoreHorizontal,
  ImagePlus,
  Bookmark,
  Trash2,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useApp, ROUTES } from '../context/AppContext.jsx';
import { AppSidebar } from '../components/AppSidebar.jsx';
import { AppTopBar } from '../components/AppTopBar.jsx';
import {
  ARCHITECTURAL_EASE,
  INTERACTION_EASE,
  AtelierReveal,
  MaskedLine,
  PlateAperture,
  HairlineRule,
} from '../components/MotionPrimitives.jsx';
import { IMAGES, RECOMMENDED_PALETTES } from '../data/mockData.js';

const STATE_OPTIONS = [
  { key: 'projects', label: 'Active' },
  { key: 'loading', label: 'Loading' },
  { key: 'empty-projects', label: 'No Projects' },
  { key: 'empty-designs', label: 'No Saved' },
];

export function UserDashboard() {
  const { user, navigate, recentProjects, setRecentProjects, designs, setActiveProject } =
    useApp();
  const prefersReducedMotion = useReducedMotion();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewState, setViewState] = useState('projects');
  const [stateControlOpen, setStateControlOpen] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [activePaletteIdx, setActivePaletteIdx] = useState(1);

  useEffect(() => {
    const closeMenus = () => {
      setOpenMenuId(null);
      setStateControlOpen(false);
    };
    window.addEventListener('click', closeMenus);
    return () => window.removeEventListener('click', closeMenus);
  }, []);

  useEffect(() => {
    if (!deleteTarget && openMenuId === null && !stateControlOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDeleteTarget(null);
        setOpenMenuId(null);
        setStateControlOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [deleteTarget, openMenuId, stateControlOpen]);

  const filteredProjects = recentProjects.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.colour.toLowerCase().includes(q) ||
      p.hex.toLowerCase().includes(q) ||
      (p.room || '').toLowerCase().includes(q)
    );
  });

  const featuredStudy = filteredProjects[0] || null;
  const secondaryStudies = filteredProjects.slice(1);
  const activePalette = RECOMMENDED_PALETTES[activePaletteIdx] || RECOMMENDED_PALETTES[0];
  const firstName = (user?.name || 'Designer').split(/\s+/)[0];

  const handleOpenProject = (project) => {
    setActiveProject((prev) => ({
      ...prev,
      name: project.name,
      roomType: project.room || 'Living Room',
      image: project.img,
      selectedColour: { name: project.colour, hex: project.hex },
      finish: project.finish || 'Matte',
    }));
    navigate(ROUTES.STUDIO);
  };

  const handleDuplicate = (project) => {
    const copy = {
      ...project,
      id: Date.now(),
      name: `${project.name} (Copy)`,
      modified: 'Edited just now',
    };
    setRecentProjects((prev) => [copy, ...prev]);
    setOpenMenuId(null);
  };

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      setRecentProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    }
    setDeleteTarget(null);
  };

  const studioMetrics = [
    { label: 'Projects', value: String(recentProjects.length + 9).padStart(2, '0') },
    { label: 'Saved Designs', value: String(designs.length).padStart(2, '0') },
    { label: 'Favourite Shades', value: '15' },
    { label: 'Recent Activity', value: '03' },
  ];

  const pathways = [
    {
      index: '01',
      title: 'Start New Project',
      description: 'Bring in a daylight photograph of your room to isolate trim, joinery, and wall planes.',
      cta: 'Launch Upload',
      action: () => navigate(ROUTES.UPLOAD),
    },
    {
      index: '02',
      title: 'Explore Colour Library',
      description: 'Compare earth pigments, quiet neutrals, and mineral undertones side by side.',
      cta: 'Browse Colours',
      action: () => navigate(ROUTES.PAINT_PREVIEW),
    },
    {
      index: '03',
      title: 'Browse Inspiration',
      description: 'Study finished interior rooms photographed under natural morning and evening light.',
      cta: 'View Gallery',
      action: () => navigate(ROUTES.LANDING, 'inspiration'),
    },
  ];

  const renderProjectMenu = (project) => (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpenMenuId((prev) => (prev === project.id ? null : project.id));
        }}
        aria-label={`Options for ${project.name}`}
        aria-expanded={openMenuId === project.id}
        aria-haspopup="menu"
        className={`w-9 h-9 inline-flex items-center justify-center border cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 ${
          openMenuId === project.id
            ? 'border-light-primary text-light-primary bg-light-surface-container-low/70'
            : 'border-light-outline-variant/65 text-light-on-surface-variant hover:border-light-on-surface/50 hover:text-light-on-surface'
        }`}
      >
        <MoreHorizontal strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
      </button>

      <AnimatePresence>
        {openMenuId === project.id && (
          <motion.div
            key={`menu-${project.id}`}
            role="menu"
            onClick={(e) => e.stopPropagation()}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.12 }
                : { duration: 0.2, ease: ARCHITECTURAL_EASE }
            }
            className="absolute right-0 mt-2 w-44 rounded-[2px] bg-light-surface border border-light-outline-variant/85 shadow-[0_14px_34px_rgba(28,28,25,0.09)] px-4 py-1.5 z-30"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpenMenuId(null);
                handleOpenProject(project);
              }}
              className="group w-full flex items-center justify-between py-2.5 border-b border-light-outline-variant/35 font-body text-[13px] text-light-on-surface hover:text-light-primary cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45"
            >
              <span className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[2px]">
                Open Studio
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-55 group-hover:opacity-100" aria-hidden="true" />
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => handleDuplicate(project)}
              className="group w-full flex items-center justify-between py-2.5 border-b border-light-outline-variant/35 font-body text-[13px] text-light-on-surface hover:text-light-primary cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45"
            >
              <span className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[2px]">
                Duplicate
              </span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpenMenuId(null);
                setDeleteTarget(project);
              }}
              className="group w-full flex items-center justify-between py-2.5 font-body text-[13px] text-light-on-surface-variant hover:text-light-error cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45"
            >
              <span className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[2px]">
                Delete
              </span>
              <Trash2 className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-light-surface">
      <AppSidebar
        activeKey="dashboard"
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <AppTopBar
          breadcrumbs={[
            { label: 'Home', route: ROUTES.LANDING },
            { label: 'Dashboard' },
          ]}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search projects or shades..."
        />

        <main className="flex-1 min-w-0 w-full flex flex-col">
          {/* 1. OPENING FOLIO SPREAD — Asymmetric Editorial Masthead + Dominant Architectural Plate */}
          <section
            aria-label="Welcome"
            className="w-full max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16 pt-8 sm:pt-12 lg:pt-14 pb-12 lg:pb-20"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-16 items-end">
              {/* Left Masthead Column */}
              <div className="lg:col-span-5 min-w-0 flex flex-col gap-7 lg:gap-9 lg:pb-3">
                <div className="flex flex-col gap-5">
                  <motion.p
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0.12 : 0.55,
                      delay: prefersReducedMotion ? 0 : 0.04,
                      ease: ARCHITECTURAL_EASE,
                    }}
                    className="font-mono text-[11px] uppercase tracking-[0.16em] text-light-on-surface-variant"
                  >
                    Studio Desk · {firstName}
                  </motion.p>

                  <h1 className="font-display font-medium text-[clamp(2.35rem,4.1vw,3.85rem)] leading-[1.06] tracking-[-0.025em] text-light-on-surface text-balance">
                    <MaskedLine delay={0.1} duration={0.72}>
                      Your rooms,
                    </MaskedLine>
                    <MaskedLine delay={0.2} duration={0.76}>
                      <em className="italic font-normal text-light-primary">
                        studied in pigment.
                      </em>
                    </MaskedLine>
                  </h1>

                  <motion.p
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0.12 : 0.65,
                      delay: prefersReducedMotion ? 0 : 0.3,
                      ease: ARCHITECTURAL_EASE,
                    }}
                    className="font-body text-[15px] leading-[1.68] text-light-on-surface-variant max-w-md text-pretty"
                  >
                    Revisit recent wall studies, test architectural colour pairings, or open the
                    canvas with a fresh photograph in daylight.
                  </motion.p>
                </div>

                {/* Primary Architectural CTA + Quiet Secondary Link */}
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.12 : 0.65,
                    delay: prefersReducedMotion ? 0 : 0.38,
                    ease: ARCHITECTURAL_EASE,
                  }}
                  className="flex flex-wrap items-center gap-x-6 gap-y-4"
                >
                  <button
                    type="button"
                    onClick={() => navigate(ROUTES.STUDIO)}
                    className="group relative overflow-hidden inline-flex items-center justify-center gap-2.5 whitespace-nowrap shrink-0 max-w-full rounded-[2px] bg-light-on-surface text-light-surface px-6 py-3.5 font-body text-[13px] font-medium tracking-[0.04em] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-light-primary origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                    />
                    <Plus
                      strokeWidth={1.75}
                      className="relative z-10 w-4 h-4 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-90"
                      aria-hidden="true"
                    />
                    <span className="relative z-10">Create New Project</span>
                    <ArrowRight
                      strokeWidth={1.6}
                      className="relative z-10 w-3.5 h-3.5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate(ROUTES.MY_DESIGNS)}
                    className="group relative inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1 font-body text-[13px] font-medium text-light-on-surface-variant hover:text-light-on-surface cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
                  >
                    <span>Saved designs</span>
                    <ArrowUpRight
                      strokeWidth={1.5}
                      className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 left-0 right-0 h-px origin-left scale-x-100 bg-light-outline-variant/80 transition-colors duration-200 group-hover:bg-light-primary"
                    />
                  </button>
                </motion.div>

                {/* Integrated Studio Ledger — replaces SaaS KPI boxes */}
                <div className="pt-2">
                  <HairlineRule delay={0.35} />
                  <motion.dl
                    aria-label="Statistics overview"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0.12 : 0.6,
                      delay: prefersReducedMotion ? 0 : 0.46,
                      ease: ARCHITECTURAL_EASE,
                    }}
                    className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-x-6 gap-y-5 pt-5"
                  >
                    {studioMetrics.map((metric) => (
                      <div key={metric.label} className="flex flex-col gap-1 min-w-0">
                        <dt className="font-mono text-[10px] uppercase tracking-[0.13em] text-light-on-surface-variant/80 truncate">
                          {metric.label}
                        </dt>
                        <dd className="font-display text-[28px] sm:text-[30px] leading-none font-normal tracking-[-0.02em] text-light-on-surface tabular-nums">
                          {metric.value}
                        </dd>
                      </div>
                    ))}
                  </motion.dl>
                </div>
              </div>

              {/* Right Dominant Architectural Plate */}
              <div className="lg:col-span-7 min-w-0">
                <PlateAperture
                  immediate
                  delay={0.12}
                  duration={0.95}
                  className="group relative aspect-[16/11] sm:aspect-[16/10] lg:aspect-[5/4] w-full overflow-hidden bg-light-surface-container-high"
                >
                  <button
                    type="button"
                    onClick={() => navigate(ROUTES.STUDIO)}
                    className="block w-full h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary"
                    aria-label="Open Visualizer Studio"
                  >
                    <img
                      src={IMAGES.sageLiving}
                      alt="Sage and oak living room interior study in natural daylight"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
                    />
                  </button>
                </PlateAperture>

                {/* Magazine Plate Caption Strip */}
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.12 : 0.6,
                    delay: prefersReducedMotion ? 0 : 0.5,
                    ease: ARCHITECTURAL_EASE,
                  }}
                  className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pt-3.5 pb-2 border-b border-light-outline-variant/55"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      aria-hidden="true"
                      className="w-5 h-5 shrink-0 border border-light-outline-variant/70"
                      style={{ backgroundColor: '#82917B' }}
                    />
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0">
                      <span className="font-headline italic text-[15px] text-light-on-surface truncate">
                        Sage &amp; Oak Living Room
                      </span>
                      <span aria-hidden="true" className="text-light-outline-variant">
                        ·
                      </span>
                      <span className="font-body text-[12px] text-light-on-surface-variant">
                        Sage Mist
                      </span>
                      <span className="font-mono text-[11px] text-light-on-surface-variant/80 tabular-nums">
                        #82917B
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(ROUTES.STUDIO)}
                    className="group inline-flex items-center gap-1.5 font-body text-[12px] font-medium tracking-[0.02em] text-light-primary hover:text-light-on-surface whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
                  >
                    <span>Open studio canvas</span>
                    <ArrowUpRight
                      strokeWidth={1.6}
                      className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </motion.div>
              </div>
            </div>
          </section>

          {/* 2. RECENT STUDIES — Editorial Feature Spread + Asymmetrical Secondary Pairing */}
          <section
            id="recent-projects"
            className="w-full max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16 pb-16 lg:pb-24"
          >
            <HairlineRule className="mb-10 lg:mb-12" />

            <AtelierReveal y={16} className="flex flex-wrap items-end justify-between gap-6 mb-10 lg:mb-14">
              <div className="flex flex-col gap-2">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                  Selected Archive · {String(filteredProjects.length).padStart(2, '0')}
                </p>
                <h2 className="font-display font-medium text-[clamp(1.85rem,3vw,2.6rem)] leading-[1.1] tracking-[-0.02em] text-light-on-surface">
                  Recent <em className="italic font-normal">studies</em>
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                {/* Discreet State Preview Toggle — keeps testing states intact without SaaS pill bars */}
                <div className="relative" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => setStateControlOpen((prev) => !prev)}
                    aria-expanded={stateControlOpen}
                    className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-light-on-surface-variant/75 hover:text-light-on-surface cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px] py-1"
                  >
                    <SlidersHorizontal strokeWidth={1.5} className="w-3 h-3" aria-hidden="true" />
                    <span>Preview: {STATE_OPTIONS.find((s) => s.key === viewState)?.label}</span>
                  </button>

                  <AnimatePresence>
                    {stateControlOpen && (
                      <motion.div
                        key="state-menu"
                        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                        transition={{ duration: 0.18, ease: INTERACTION_EASE }}
                        className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-44 rounded-[2px] bg-light-surface border border-light-outline-variant/85 shadow-[0_12px_28px_rgba(28,28,25,0.08)] px-4 py-1.5 z-30"
                      >
                        {STATE_OPTIONS.map((option) => {
                          const selected = viewState === option.key;
                          return (
                            <button
                              key={option.key}
                              type="button"
                              onClick={() => {
                                setViewState(option.key);
                                setStateControlOpen(false);
                              }}
                              className={`w-full flex items-center justify-between py-2 border-b last:border-b-0 border-light-outline-variant/35 font-body text-[12.5px] cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 ${
                                selected
                                  ? 'text-light-primary font-medium'
                                  : 'text-light-on-surface-variant hover:text-light-on-surface'
                              }`}
                            >
                              <span>{option.label}</span>
                              {selected && (
                                <span
                                  aria-hidden="true"
                                  className="w-1.5 h-1.5 bg-light-primary shrink-0"
                                />
                              )}
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(ROUTES.MY_DESIGNS)}
                  className="group relative inline-flex items-center gap-1.5 font-body text-[13px] font-medium text-light-on-surface hover:text-light-primary cursor-pointer transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px] py-1"
                >
                  <span>View All Projects</span>
                  <ArrowRight
                    strokeWidth={1.6}
                    className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 left-0 right-0 h-px bg-light-outline-variant/80 transition-colors duration-200 group-hover:bg-light-primary"
                  />
                </button>
              </div>
            </AtelierReveal>

            <AnimatePresence mode="wait">
              {viewState === 'projects' && (
                <motion.div
                  key="state-projects"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.12 : 0.35,
                    ease: ARCHITECTURAL_EASE,
                  }}
                  className="flex flex-col gap-16 lg:gap-20"
                >
                  {filteredProjects.length === 0 ? (
                    <div className="py-16 border-y border-light-outline-variant/55 text-center flex flex-col items-center gap-4">
                      <p className="font-headline italic text-[22px] text-light-on-surface">
                        No studies match &ldquo;{searchQuery}&rdquo;
                      </p>
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="inline-flex items-center gap-1.5 font-body text-[13px] text-light-primary border-b border-light-primary/60 pb-0.5 cursor-pointer hover:opacity-80"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Clear search</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* Featured Lead Study Spread */}
                      {featuredStudy && (
                        <article className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pb-12 lg:pb-16 border-b border-light-outline-variant/55">
                          <div className="lg:col-span-7 min-w-0">
                            <PlateAperture
                              delay={0.05}
                              duration={0.85}
                              className="group relative aspect-[16/10] w-full overflow-hidden bg-light-surface-container-high"
                            >
                              <button
                                type="button"
                                onClick={() => handleOpenProject(featuredStudy)}
                                className="block w-full h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary"
                                aria-label={`Open ${featuredStudy.name}`}
                              >
                                <img
                                  src={featuredStudy.img}
                                  alt={featuredStudy.name}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover transition-transform duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
                                />
                              </button>
                            </PlateAperture>
                          </div>

                          <div className="lg:col-span-5 min-w-0 flex flex-col gap-6">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex flex-col gap-2 min-w-0">
                                <p className="font-mono text-[10.5px] uppercase tracking-[0.15em] text-light-on-surface-variant">
                                  Study 01 · {featuredStudy.room || 'Interior'}
                                </p>
                                <h3 className="font-display font-medium text-[clamp(1.65rem,2.4vw,2.2rem)] leading-[1.12] tracking-[-0.02em] text-light-on-surface text-balance">
                                  {featuredStudy.name}
                                </h3>
                              </div>
                              {renderProjectMenu(featuredStudy)}
                            </div>

                            {/* Tactile Pigment Specimen Bar */}
                            <div className="flex flex-col gap-2.5">
                              <div
                                className="h-12 w-full border border-light-outline-variant/55 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] origin-left"
                                style={{ backgroundColor: featuredStudy.hex }}
                                aria-hidden="true"
                              />
                              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                <div className="flex items-baseline gap-2.5">
                                  <span className="font-headline italic text-[16px] text-light-on-surface">
                                    {featuredStudy.colour}
                                  </span>
                                  <span aria-hidden="true" className="text-light-outline-variant">
                                    ·
                                  </span>
                                  <span className="font-body text-[12px] text-light-on-surface-variant">
                                    {featuredStudy.finish || 'Matte'}
                                  </span>
                                </div>
                                <span className="font-mono text-[11.5px] text-light-on-surface-variant tabular-nums">
                                  {featuredStudy.hex}
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-light-outline-variant/45">
                              <span className="font-body text-[12.5px] text-light-on-surface-variant">
                                {featuredStudy.modified}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleOpenProject(featuredStudy)}
                                className="group inline-flex items-center gap-2 font-body text-[13px] font-medium text-light-on-surface hover:text-light-primary cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px] py-1"
                              >
                                <span>Edit Project</span>
                                <ArrowUpRight
                                  strokeWidth={1.6}
                                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                  aria-hidden="true"
                                />
                              </button>
                            </div>
                          </div>
                        </article>
                      )}

                      {/* Asymmetrical Secondary Studies Pairing */}
                      {secondaryStudies.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 items-start">
                          {secondaryStudies.map((project, idx) => {
                            const isWide = idx % 2 === 0;
                            const displayIndex = String(idx + 2).padStart(2, '0');
                            return (
                              <AtelierReveal
                                key={project.id}
                                delay={idx * 0.08}
                                y={20}
                                className={`min-w-0 ${
                                  isWide
                                    ? 'md:col-span-7'
                                    : 'md:col-span-5 md:mt-14'
                                }`}
                              >
                                <article className="flex flex-col gap-4">
                                  <div
                                    className={`group relative w-full overflow-hidden bg-light-surface-container-high ${
                                      isWide ? 'aspect-[4/3]' : 'aspect-[4/5]'
                                    }`}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => handleOpenProject(project)}
                                      className="block w-full h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary"
                                      aria-label={`Open ${project.name}`}
                                    >
                                      <img
                                        src={project.img}
                                        alt={project.name}
                                        loading="lazy"
                                        referrerPolicy="no-referrer"
                                        className="w-full h-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
                                      />
                                    </button>
                                  </div>

                                  {/* Pigment edge hairline */}
                                  <div
                                    aria-hidden="true"
                                    className="h-[3px] w-full"
                                    style={{ backgroundColor: project.hex }}
                                  />

                                  <div className="flex items-start justify-between gap-4">
                                    <div className="flex flex-col gap-1.5 min-w-0">
                                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-light-on-surface-variant">
                                        Study {displayIndex} · {project.room || 'Interior'}
                                      </p>
                                      <h3 className="font-display font-medium text-[22px] sm:text-[24px] leading-tight tracking-[-0.015em] text-light-on-surface truncate">
                                        {project.name}
                                      </h3>
                                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[12.5px] text-light-on-surface-variant">
                                        <span className="font-headline italic text-[14px] text-light-on-surface">
                                          {project.colour}
                                        </span>
                                        <span aria-hidden="true">·</span>
                                        <span className="font-mono text-[11px] tabular-nums">
                                          {project.hex}
                                        </span>
                                        <span aria-hidden="true">·</span>
                                        <span>{project.finish || 'Matte'}</span>
                                      </div>
                                    </div>
                                    {renderProjectMenu(project)}
                                  </div>

                                  <div className="flex items-center justify-between gap-4 pt-3 border-t border-light-outline-variant/45">
                                    <span className="font-body text-[12px] text-light-on-surface-variant">
                                      {project.modified}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleOpenProject(project)}
                                      className="group inline-flex items-center gap-1.5 font-body text-[12.5px] font-medium text-light-on-surface hover:text-light-primary whitespace-nowrap cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
                                    >
                                      <span>Edit Project</span>
                                      <ArrowRight
                                        strokeWidth={1.5}
                                        className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                                        aria-hidden="true"
                                      />
                                    </button>
                                  </div>
                                </article>
                              </AtelierReveal>
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}
                </motion.div>
              )}

              {viewState === 'loading' && (
                <motion.div
                  key="state-loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center animate-pulse"
                >
                  <div className="lg:col-span-7 aspect-[16/10] bg-light-surface-container-high" />
                  <div className="lg:col-span-5 flex flex-col gap-5">
                    <div className="h-3 w-32 bg-light-surface-container-high" />
                    <div className="h-8 w-3/4 bg-light-surface-container-high" />
                    <div className="h-12 w-full bg-light-surface-container" />
                    <div className="h-px w-full bg-light-surface-container-high" />
                    <div className="h-4 w-1/2 bg-light-surface-container" />
                  </div>
                </motion.div>
              )}

              {viewState === 'empty-projects' && (
                <motion.div
                  key="state-empty-projects"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.28, ease: ARCHITECTURAL_EASE }}
                  className="py-16 lg:py-20 border-y border-light-outline-variant/55 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
                >
                  <div className="lg:col-span-7 flex flex-col gap-3">
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.15em] text-light-on-surface-variant">
                      Archive Empty
                    </p>
                    <h3 className="font-display text-[clamp(1.65rem,2.6vw,2.2rem)] leading-tight text-light-on-surface">
                      No projects created <em className="italic font-normal">yet.</em>
                    </h3>
                    <p className="font-body text-[14.5px] leading-relaxed text-light-on-surface-variant max-w-lg">
                      Upload a photograph of your room to start selecting walls and testing new
                      paint shades in natural daylight.
                    </p>
                  </div>
                  <div className="lg:col-span-5 flex lg:justify-end">
                    <button
                      type="button"
                      onClick={() => navigate(ROUTES.UPLOAD)}
                      className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-[2px] bg-light-on-surface text-light-surface px-6 py-3.5 font-body text-[13px] font-medium tracking-[0.03em] hover:bg-light-primary transition-colors duration-300 cursor-pointer"
                    >
                      <ImagePlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Create Your First Project</span>
                    </button>
                  </div>
                </motion.div>
              )}

              {viewState === 'empty-designs' && (
                <motion.div
                  key="state-empty-designs"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.28, ease: ARCHITECTURAL_EASE }}
                  className="py-16 lg:py-20 border-y border-light-outline-variant/55 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
                >
                  <div className="lg:col-span-7 flex flex-col gap-3">
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.15em] text-light-on-surface-variant">
                      No Saved Plates
                    </p>
                    <h3 className="font-display text-[clamp(1.65rem,2.6vw,2.2rem)] leading-tight text-light-on-surface">
                      No saved designs <em className="italic font-normal">yet.</em>
                    </h3>
                    <p className="font-body text-[14.5px] leading-relaxed text-light-on-surface-variant max-w-lg">
                      Save your favourite room colour previews from the Visualizer Studio to
                      compare them side by side here.
                    </p>
                  </div>
                  <div className="lg:col-span-5 flex lg:justify-end">
                    <button
                      type="button"
                      onClick={() => navigate(ROUTES.STUDIO)}
                      className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-[2px] bg-light-on-surface text-light-surface px-6 py-3.5 font-body text-[13px] font-medium tracking-[0.03em] hover:bg-light-primary transition-colors duration-300 cursor-pointer"
                    >
                      <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Open Visualizer Studio</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* 3. RECOMMENDED COLOUR PALETTES — Tonal Linen Specimen Studio */}
          <section
            id="recommended-palettes"
            className="w-full bg-light-surface-container-low/75 border-y border-light-outline-variant/55"
          >
            <div className="w-full max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16 py-16 lg:py-24">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
                {/* Live Tactile Swatch Board */}
                <AtelierReveal y={18} className="lg:col-span-5 min-w-0 flex flex-col gap-6">
                  <div className="flex flex-col gap-2">
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                      Pigment Reference
                    </p>
                    <h2 className="font-display font-medium text-[clamp(1.75rem,2.7vw,2.35rem)] leading-[1.12] tracking-[-0.02em] text-light-on-surface">
                      Curated <em className="italic font-normal">palettes</em>
                    </h2>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activePalette.name}
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{
                        duration: prefersReducedMotion ? 0.12 : 0.28,
                        ease: ARCHITECTURAL_EASE,
                      }}
                      className="flex flex-col gap-4"
                    >
                      {/* Stacked Fandeck Swatch Strips */}
                      <div className="flex flex-col h-[220px] sm:h-[248px] border border-light-outline-variant/65 bg-light-surface-container-lowest overflow-hidden">
                        {activePalette.colors.map((hex) => (
                          <div
                            key={hex}
                            className="flex-1 flex items-end justify-end px-3.5 py-2 transition-[flex] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:flex-[1.6]"
                            style={{ backgroundColor: hex }}
                          >
                            <span className="font-mono text-[10px] tracking-[0.08em] tabular-nums px-1.5 py-0.5 bg-light-surface/85 text-light-on-surface">
                              {hex}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between gap-4 pt-1">
                        <span className="font-headline italic text-[19px] text-light-on-surface">
                          {activePalette.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => navigate(ROUTES.PAINT_PREVIEW)}
                          className="group inline-flex items-center gap-1.5 font-body text-[12.5px] font-medium text-light-primary hover:text-light-on-surface cursor-pointer transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
                        >
                          <span>Try in preview</span>
                          <ArrowUpRight
                            strokeWidth={1.6}
                            className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </AtelierReveal>

                {/* Hairline-Ruled Palette Index */}
                <div className="lg:col-span-7 min-w-0 lg:pt-12">
                  <div className="border-t border-light-outline-variant/55">
                    {RECOMMENDED_PALETTES.map((palette, idx) => {
                      const isActive = idx === activePaletteIdx;
                      return (
                        <button
                          key={palette.name}
                          type="button"
                          onMouseEnter={() => setActivePaletteIdx(idx)}
                          onFocus={() => setActivePaletteIdx(idx)}
                          onClick={() => navigate(ROUTES.PAINT_PREVIEW)}
                          className="group relative w-full py-5 sm:py-6 border-b border-light-outline-variant/55 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary/50"
                        >
                          <div className="flex items-baseline gap-4 min-w-0">
                            <span
                              aria-hidden="true"
                              className={`font-mono text-[10.5px] tracking-[0.12em] tabular-nums transition-colors duration-200 ${
                                isActive
                                  ? 'text-light-primary'
                                  : 'text-light-on-surface-variant/50'
                              }`}
                            >
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span
                              className={`font-headline text-[21px] sm:text-[24px] leading-none tracking-[-0.015em] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                isActive
                                  ? 'italic font-normal text-light-on-surface translate-x-1'
                                  : 'font-normal text-light-on-surface-variant group-hover:text-light-on-surface'
                              }`}
                            >
                              {palette.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-4 shrink-0">
                            <div className="flex items-center gap-1" aria-hidden="true">
                              {palette.colors.map((hex) => (
                                <span
                                  key={hex}
                                  className="w-6 h-6 border border-light-outline-variant/50"
                                  style={{ backgroundColor: hex }}
                                />
                              ))}
                            </div>
                            <ArrowRight
                              strokeWidth={1.5}
                              className={`w-4 h-4 transition-all duration-200 ${
                                isActive
                                  ? 'text-light-primary translate-x-0.5 opacity-100'
                                  : 'text-light-on-surface-variant/55 opacity-60 group-hover:opacity-100'
                              }`}
                              aria-hidden="true"
                            />
                          </div>

                          {isActive && (
                            <motion.span
                              layoutId="palette-index-underline"
                              transition={
                                prefersReducedMotion
                                  ? { duration: 0.12 }
                                  : { duration: 0.32, ease: ARCHITECTURAL_EASE }
                              }
                              aria-hidden="true"
                              className="pointer-events-none absolute -bottom-px left-0 right-0 h-[1.5px] bg-light-primary"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4. QUICK ACTIONS — Quiet Editorial Pathway Strip */}
          <section
            aria-label="Quick actions"
            className="w-full max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16 py-16 lg:py-24"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-14 items-start">
              {pathways.map((pathway, idx) => (
                <AtelierReveal
                  key={pathway.index}
                  delay={idx * 0.08}
                  y={16}
                  className="flex flex-col gap-5 min-w-0"
                >
                  <HairlineRule delay={idx * 0.08} />
                  <div className="flex flex-col gap-2.5">
                    <span className="font-mono text-[10.5px] tracking-[0.14em] text-light-primary tabular-nums">
                      {pathway.index}
                    </span>
                    <h3 className="font-display font-medium text-[22px] leading-tight tracking-[-0.015em] text-light-on-surface">
                      {pathway.title}
                    </h3>
                    <p className="font-body text-[14px] leading-[1.62] text-light-on-surface-variant text-pretty">
                      {pathway.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={pathway.action}
                    className="group relative self-start inline-flex items-center gap-2 pt-1 pb-1 font-body text-[13px] font-medium text-light-on-surface hover:text-light-primary cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
                  >
                    <span>{pathway.cta}</span>
                    <ArrowRight
                      strokeWidth={1.6}
                      className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 left-0 right-0 h-px bg-light-outline-variant/75 transition-colors duration-200 group-hover:bg-light-primary"
                    />
                  </button>
                </AtelierReveal>
              ))}
            </div>
          </section>
        </main>
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              key="delete-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.12 : 0.22, ease: INTERACTION_EASE }}
              onClick={() => setDeleteTarget(null)}
              aria-hidden="true"
              className="fixed inset-0 bg-dark-surface/50 backdrop-blur-[2px]"
            />

            <motion.div
              key="delete-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-modal-title"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
              transition={{
                duration: prefersReducedMotion ? 0.12 : 0.26,
                ease: ARCHITECTURAL_EASE,
              }}
              className="relative z-10 w-full max-w-md rounded-[2px] bg-light-surface border border-light-outline-variant/85 shadow-[0_20px_50px_rgba(28,28,25,0.16)] p-7 sm:p-8 flex flex-col gap-5"
            >
              <div className="flex items-start justify-between gap-4 border-b border-light-outline-variant/45 pb-4">
                <div className="flex flex-col gap-1">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-light-error">
                    Remove Study
                  </p>
                  <h3
                    id="delete-modal-title"
                    className="font-display font-medium text-[24px] leading-tight text-light-on-surface"
                  >
                    Delete Project?
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  aria-label="Close delete dialog"
                  className="w-8 h-8 flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45"
                >
                  <X strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <p className="font-body text-[14px] leading-relaxed text-light-on-surface-variant">
                Are you sure you want to delete &ldquo;{deleteTarget.name}&rdquo;? This action
                cannot be undone.
              </p>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-[2px] border border-light-outline-variant/80 text-light-on-surface px-5 py-2.5 font-body text-[13px] font-medium hover:border-light-on-surface/70 cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="rounded-[2px] bg-light-error text-light-on-error px-5 py-2.5 font-body text-[13px] font-medium hover:opacity-90 cursor-pointer transition-opacity duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error/55"
                >
                  Delete Project
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

