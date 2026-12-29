import { useState, useRef, useEffect } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from 'motion/react';
import {
  Menu,
  X,
  ArrowRight,
  ArrowUpRight,
  GripVertical,
  PenTool,
  Sun,
  Droplets,
  Layers,
  Bookmark,
  Download,
  Check,
} from 'lucide-react';
import { useApp, ROUTES } from '../context/AppContext.jsx';
import {
  IMAGES,
  LANDING_PREVIEW_SWATCHES,
  LANDING_PALETTES,
  INSPIRATION_GALLERY,
} from '../data/mockData.js';
import {
  ARCHITECTURAL_EASE,
  AtelierReveal,
  MaskedLine,
  PlateAperture,
  PlateParallax,
  HairlineRule,
} from '../components/MotionPrimitives.jsx';

const HERO_CINEMATIC_IMAGE = '/src/assets/images/atelier_hero_fullbleed_1798547259935.jpg';

const PALETTE_TABS = [
  { key: 'neutrals', label: 'Neutrals' },
  { key: 'blues', label: 'Blues' },
  { key: 'greens', label: 'Greens' },
  { key: 'earthy', label: 'Earthy Tones' },
  { key: 'bold', label: 'Bold Pigments' },
];

const CRAFT_FEATURES = [
  {
    num: '01',
    icon: PenTool,
    title: 'Architectural Wall Selection',
    desc: 'Combine freehand Brush strokes with crisp Polygon vertices to isolate walls cleanly around furniture, skirting, and mouldings.',
  },
  {
    num: '02',
    icon: Sun,
    title: 'Light-Preserving Colour',
    desc: 'Multiply-calibrated pigment layers retain real window shadows, plaster grain, and warm afternoon falloff instead of flat fills.',
  },
  {
    num: '03',
    icon: Droplets,
    title: 'Opacity & Finish Calibration',
    desc: 'Shift fluidly from sheer mineral limewash to dense velvety matte, soft eggshell, satin, or reflective lacquer.',
  },
  {
    num: '04',
    icon: Layers,
    title: 'Dual-Tone Schemes',
    desc: 'Explore horizontal dado splits, vertical panelling contrasts, and complementary two-shade room compositions in one view.',
  },
  {
    num: '05',
    icon: Bookmark,
    title: 'Saved Monograph Archive',
    desc: 'Organize room iterations inside your personal library to revisit, favourite, duplicate, and refine across sessions.',
  },
  {
    num: '06',
    icon: Download,
    title: 'Specification-Ready Exports',
    desc: 'Download high-resolution previews paired with exact shade names and hex codes for decorators or paint mixing desks.',
  },
];

function isLightHex(hex) {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 165;
}

export function LandingPage() {
  const { navigate } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Interactive Light Study state
  const prefersReducedMotion = useReducedMotion();
  const [activeSwatch, setActiveSwatch] = useState(LANDING_PREVIEW_SWATCHES[0]);
  const [opacity, setOpacity] = useState(58);
  const [splitPct, setSplitPct] = useState(46);
  const [dragging, setDragging] = useState(false);
  const stageRef = useRef(null);
  const sliderRef = useRef(null);
  const dragMovedRef = useRef(false);
  const splitPctRef = useRef(46);

  const splitMv = useMotionValue(46);
  const splitSpring = useSpring(splitMv, { stiffness: 320, damping: 36, mass: 0.65 });
  const splitClipPath = useTransform(splitSpring, (v) => `inset(0 0 0 ${v}%)`);
  const splitLeft = useTransform(splitSpring, (v) => `${v}%`);

  const setSplitImmediate = (raw) => {
    const clamped = Math.max(8, Math.min(92, raw));
    splitPctRef.current = clamped;
    setSplitPct(clamped);
    splitMv.set(clamped);
    splitSpring.jump(clamped);
  };

  const setSplitAnimated = (raw) => {
    const clamped = Math.max(8, Math.min(92, raw));
    splitPctRef.current = clamped;
    setSplitPct(clamped);
    if (prefersReducedMotion) {
      splitMv.set(clamped);
      splitSpring.jump(clamped);
      return;
    }
    splitMv.set(clamped);
  };

  // Palette archive state
  const [activeCategory, setActiveCategory] = useState('neutrals');

  const heroRef = useRef(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroMediaY = useTransform(heroProgress, [0, 1], ['0%', '10%']);

  const ctaRef = useRef(null);
  const { scrollYProgress: ctaProgress } = useScroll({
    target: ctaRef,
    offset: ['start end', 'end end'],
  });
  const ctaMediaY = useTransform(ctaProgress, [0, 1], [-24, 24]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 56);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!dragging) return undefined;
    const handleMove = (e) => {
      if (!stageRef.current) return;
      dragMovedRef.current = true;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const rect = stageRef.current.getBoundingClientRect();
      const raw = ((clientX - rect.left) / rect.width) * 100;
      setSplitImmediate(raw);
    };
    const handleUp = () => {
      setDragging(false);
      setTimeout(() => {
        dragMovedRef.current = false;
      }, 0);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('touchmove', handleMove, { passive: true });
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('touchend', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchend', handleUp);
    };
  }, [dragging]);

  const handleStageClick = (e) => {
    if (dragMovedRef.current) {
      dragMovedRef.current = false;
      return;
    }
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const raw = ((e.clientX - rect.left) / rect.width) * 100;
    setSplitAnimated(raw);
    sliderRef.current?.focus({ preventScroll: true });
  };

  const handleSplitKeyDown = (e) => {
    const step = e.shiftKey ? 10 : 4;
    const current = splitPctRef.current;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      e.stopPropagation();
      setSplitImmediate(current - step);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      e.stopPropagation();
      setSplitImmediate(current + step);
    } else if (e.key === 'Home') {
      e.preventDefault();
      e.stopPropagation();
      setSplitImmediate(8);
    } else if (e.key === 'End') {
      e.preventDefault();
      e.stopPropagation();
      setSplitImmediate(92);
    }
  };

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleArchiveSwatchPick = (item) => {
    setActiveSwatch({ name: item.name, hex: item.hex });
    scrollToSection('visualizer-preview');
  };

  const paletteItems = LANDING_PALETTES[activeCategory] || LANDING_PALETTES.neutrals;
  const isArchiveSelection = !LANDING_PREVIEW_SWATCHES.some(
    (sw) => sw.hex.toLowerCase() === activeSwatch.hex.toLowerCase()
  );

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Editorial Navigation Bar (floats over hero, frosts on scroll) */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
          scrolled || mobileMenuOpen
            ? 'bg-light-surface/94 backdrop-blur-md border-b border-light-outline-variant/65 text-light-on-surface'
            : 'bg-transparent border-b border-transparent text-[#FCF9F4]'
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 h-16 sm:h-[72px] flex items-center justify-between gap-3 sm:gap-6">
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className={`flex items-center gap-3 text-left cursor-pointer rounded-sm shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
              scrolled || mobileMenuOpen
                ? 'focus-visible:ring-light-primary focus-visible:ring-offset-2'
                : 'focus-visible:ring-[#FCF9F4]'
            }`}
          >
            <span
              aria-hidden="true"
              className={`w-2.5 h-2.5 inline-block shrink-0 transition-colors duration-300 ${
                scrolled || mobileMenuOpen ? 'bg-light-primary' : 'bg-[#FCF9F4]'
              }`}
            />
            <span className="font-headline text-[19px] font-medium tracking-[-0.01em] whitespace-nowrap shrink-0">
              Smart Wall
            </span>
          </button>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-8">
            {[
              { id: 'how-it-works', label: 'Process' },
              { id: 'visualizer-preview', label: 'Light Study' },
              { id: 'explore-colours', label: 'Pigments' },
              { id: 'inspiration', label: 'Lookbook' },
            ].map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => scrollToSection(link.id)}
                className={`font-label text-[12px] font-medium uppercase tracking-[0.14em] whitespace-nowrap shrink-0 transition-colors cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 ${
                  scrolled || mobileMenuOpen
                    ? 'text-light-on-surface-variant hover:text-light-on-surface focus-visible:ring-light-primary'
                    : 'text-[#FCF9F4]/86 hover:text-[#FCF9F4] focus-visible:ring-[#FCF9F4]'
                }`}
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => navigate(ROUTES.DASHBOARD)}
              className={`font-label text-[12px] font-medium uppercase tracking-[0.14em] whitespace-nowrap shrink-0 transition-colors cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 ${
                scrolled || mobileMenuOpen
                  ? 'text-light-on-surface-variant hover:text-light-on-surface focus-visible:ring-light-primary'
                  : 'text-[#FCF9F4]/86 hover:text-[#FCF9F4] focus-visible:ring-[#FCF9F4]'
              }`}
            >
              Dashboard
            </button>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-5 shrink-0">
            <button
              type="button"
              onClick={() => navigate(ROUTES.LOGIN)}
              className={`hidden sm:inline-flex font-label text-[12px] font-medium uppercase tracking-[0.14em] whitespace-nowrap shrink-0 transition-colors cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 ${
                scrolled || mobileMenuOpen
                  ? 'text-light-on-surface-variant hover:text-light-on-surface focus-visible:ring-light-primary'
                  : 'text-[#FCF9F4]/86 hover:text-[#FCF9F4] focus-visible:ring-[#FCF9F4]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate(ROUTES.STUDIO)}
              className={`inline-flex items-center gap-2 rounded-sm px-4 sm:px-5 py-2.5 font-label text-[12px] font-semibold uppercase tracking-[0.12em] whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                scrolled || mobileMenuOpen
                  ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:ring-light-primary focus-visible:ring-offset-2'
                  : 'border border-[#FCF9F4]/55 text-[#FCF9F4] bg-[#1C1410]/18 backdrop-blur-xs hover:bg-[#FCF9F4] hover:text-[#1C1C19] hover:border-[#FCF9F4] focus-visible:ring-[#FCF9F4]'
              }`}
            >
              <span>Enter Studio</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className={`lg:hidden inline-flex items-center justify-center w-10 h-10 cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 ${
                scrolled || mobileMenuOpen
                  ? 'text-light-on-surface focus-visible:ring-light-primary'
                  : 'text-[#FCF9F4] focus-visible:ring-[#FCF9F4]'
              }`}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: ARCHITECTURAL_EASE }}
              className="lg:hidden border-t border-light-outline-variant/65 bg-light-surface px-5 py-6 flex flex-col gap-4"
            >
              {[
                { label: 'Process', action: () => scrollToSection('how-it-works') },
                { label: 'Light Study', action: () => scrollToSection('visualizer-preview') },
                { label: 'Pigments', action: () => scrollToSection('explore-colours') },
                { label: 'Lookbook', action: () => scrollToSection('inspiration') },
                {
                  label: 'Dashboard',
                  action: () => {
                    setMobileMenuOpen(false);
                    navigate(ROUTES.DASHBOARD);
                  },
                },
                {
                  label: 'Sign In',
                  action: () => {
                    setMobileMenuOpen(false);
                    navigate(ROUTES.LOGIN);
                  },
                },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="text-left font-headline text-2xl font-normal text-light-on-surface py-1 border-b border-light-outline-variant/40 cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1">
        {/* SECTION 1 — FULL-BLEED CINEMATIC ARCHITECTURAL HERO */}
        <section
          id="home"
          ref={heroRef}
          className="relative w-full min-h-[100svh] sm:min-h-[92vh] lg:min-h-[100svh] lg:max-h-[1080px] flex flex-col justify-end overflow-hidden bg-[#2B1810]"
        >
          {/* Full-Bleed Architectural Photograph with subtle entrance + scroll parallax */}
          <motion.div
            style={{ y: heroMediaY }}
            className="absolute inset-0 -bottom-[10%] will-change-transform"
          >
            <motion.img
              src={HERO_CINEMATIC_IMAGE}
              alt="Sunlit gallery living room with mineral terracotta limewash plaster wall, dappled olive-branch shadows, warm ivory linen sofa, and travertine table"
              loading="eager"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              initial={{ scale: 1.06, opacity: 0.92 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.35, ease: ARCHITECTURAL_EASE }}
              className="w-full h-full object-cover object-[74%_48%] sm:object-[68%_50%] lg:object-[64%_52%] will-change-transform"
            />
          </motion.div>

          {/* Subtle measured edge veils strictly where typography sits */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#1C1410]/48 via-[#1C1410]/14 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute inset-0 bg-gradient-to-r from-[#1C1410]/60 via-[#1C1410]/24 via-38% to-transparent to-64%"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 sm:h-56 bg-gradient-to-t from-[#1C1410]/76 via-[#1C1410]/34 sm:from-[#1C1410]/52 sm:via-[#1C1410]/16 to-transparent"
          />

          {/* Editorial Overlay Copy & Controls */}
          <div className="relative z-10 max-w-[1400px] mx-auto w-full px-5 sm:px-8 lg:px-12 pt-32 sm:pt-36 pb-8 sm:pb-10 lg:pb-12 flex flex-col gap-10 lg:gap-14">
            <div className="flex flex-col gap-6 sm:gap-7 max-w-2xl">
              <AtelierReveal immediate delay={0.08} y={12}>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FCF9F4]/80">
                  Atelier Edition
                  <span className="mx-2.5 text-[#FCF9F4]/45" aria-hidden="true">
                    ·
                  </span>
                  No. 01
                </p>
              </AtelierReveal>

              <h1 className="font-display font-medium text-[#FCF9F4] tracking-[-0.028em] leading-[1.03] text-[clamp(2.55rem,5.5vw,4.95rem)] text-balance">
                <MaskedLine delay={0.14}>Live with the</MaskedLine>
                <MaskedLine delay={0.22}>
                  <em className="italic font-normal text-[#F2D5C8]">shade</em> before
                </MaskedLine>
                <MaskedLine delay={0.3}>you open the tin.</MaskedLine>
              </h1>

              <AtelierReveal immediate delay={0.42} y={14}>
                <p className="font-body font-light text-[15px] sm:text-[17px] leading-[1.68] text-[#FCF9F4]/88 max-w-md text-pretty">
                  Photograph your interior, isolate architectural walls around trim and joinery, and
                  study curated pigments in honest daylight.
                </p>
              </AtelierReveal>

              <AtelierReveal immediate delay={0.5} y={14}>
                <div className="flex flex-wrap items-center gap-6 sm:gap-7 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate(ROUTES.UPLOAD)}
                    className="group inline-flex items-center gap-3 rounded-[2px] bg-[#FCF9F4] text-[#1C1C19] px-7 py-3.5 font-label text-[12px] font-semibold uppercase tracking-[0.14em] whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#F2D5C8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCF9F4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#2B1810] cursor-pointer"
                  >
                    <span>Begin a Room</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('explore-colours')}
                    className="inline-flex items-center gap-1.5 font-label text-[12px] font-semibold uppercase tracking-[0.14em] text-[#FCF9F4]/92 pb-1 border-b border-[#FCF9F4]/45 whitespace-nowrap shrink-0 hover:border-[#FCF9F4] hover:text-[#FCF9F4] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCF9F4]"
                  >
                    Explore Pigments
                  </button>
                </div>
              </AtelierReveal>
            </div>

            {/* Quiet Editorial Caption Baseline */}
            <AtelierReveal immediate delay={0.58} y={10}>
              <div className="pt-5 border-t border-[#FCF9F4]/25 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#FCF9F4]/76">
                  Fig. 01
                  <span className="mx-2 text-[#FCF9F4]/40" aria-hidden="true">
                    ·
                  </span>
                  Terracotta Clay Limewash
                  <span className="hidden sm:inline">
                    <span className="mx-2 text-[#FCF9F4]/40" aria-hidden="true">
                      ·
                    </span>
                    Late-Afternoon Light
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => scrollToSection('visualizer-preview')}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#FCF9F4]/90 whitespace-nowrap shrink-0 hover:text-[#F2D5C8] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCF9F4]"
                >
                  <span>Preview Shades</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </AtelierReveal>
          </div>
        </section>

        {/* SECTION 2 — THE ART OF SEEING COLOUR (EDITORIAL PROCESS) */}
        <section
          id="how-it-works"
          className="bg-light-surface py-24 sm:py-32 lg:py-40"
        >
          <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12">
            <HairlineRule className="mb-14 sm:mb-20 lg:mb-24" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-12 items-start">
              {/* Left Editorial Heading Column */}
              <div className="lg:col-span-5 lg:sticky lg:top-28 lg:pr-10">
                <AtelierReveal y={16}>
                  <p className="font-body text-[13px] font-medium tracking-[0.02em] text-light-primary mb-5">
                    The method
                  </p>
                  <h2 className="font-display font-medium text-[clamp(2.35rem,4.4vw,3.9rem)] leading-[1.06] tracking-[-0.025em] text-light-on-surface text-balance">
                    The art of
                    <br />
                    <em className="italic font-normal text-light-primary">seeing</em> colour
                  </h2>
                  <p className="font-body font-light text-[15px] sm:text-[16px] leading-[1.74] text-light-on-surface-variant max-w-sm mt-7 text-pretty">
                    Before a tin is opened, light has already written the rules of a room. Three
                    quiet stages let you observe how pigment lives across plaster, shadow, and
                    timber.
                  </p>
                  <div className="hidden lg:block mt-16 max-w-[220px]">
                    <div className="w-10 h-px bg-light-outline-variant mb-4" aria-hidden="true" />
                    <p className="font-body font-light text-[13px] leading-[1.6] text-light-on-surface-variant/85">
                      From first daylight frame to final sample pot.
                    </p>
                  </div>
                </AtelierReveal>
              </div>

              {/* Right Vertically Stacked Editorial Entries */}
              <div className="lg:col-span-6 lg:col-start-7 flex flex-col">
                {/* 01 — Capture (flush left, spacious lead-in) */}
                <AtelierReveal delay={0.05} y={18} className="pt-1 pb-12 sm:pb-16 lg:pb-20">
                  <div className="flex items-center gap-2.5 font-body text-[12px] tracking-[0.04em] text-light-primary tabular-nums mb-4">
                    <span>01</span>
                    <span className="text-light-outline-variant" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-medium">Capture</span>
                  </div>
                  <h3 className="font-display font-medium text-[clamp(1.65rem,2.5vw,2.2rem)] leading-[1.18] tracking-[-0.015em] text-light-on-surface max-w-md text-balance">
                    Photograph the room in honest light.
                  </h3>
                  <p className="font-body font-light text-[15px] leading-[1.72] text-light-on-surface-variant mt-4 max-w-md text-pretty">
                    Start with a straight-on daylight frame of your living room, bedroom, or
                    study—or open one of our calibrated interiors.
                  </p>
                </AtelierReveal>

                <HairlineRule delay={0.08} className="bg-light-outline-variant/70" />

                {/* 02 — Isolate (subtle desktop indent + side indicator rail) */}
                <AtelierReveal
                  delay={0.1}
                  y={18}
                  className="py-12 sm:py-16 lg:py-20 lg:pl-12 xl:pl-16"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-[88px_minmax(0,1fr)] gap-3 sm:gap-6 items-baseline">
                    <div className="flex items-center gap-2 font-body text-[12px] tracking-[0.04em] text-light-secondary tabular-nums whitespace-nowrap">
                      <span>02</span>
                      <span className="text-light-outline-variant" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-medium">Isolate</span>
                    </div>
                    <div>
                      <h3 className="font-display font-medium text-[clamp(1.5rem,2.2vw,1.95rem)] leading-[1.22] tracking-[-0.015em] text-light-on-surface max-w-md text-balance">
                        Trace architecture around trim and joinery.
                      </h3>
                      <p className="font-body font-light text-[15px] leading-[1.72] text-light-on-surface-variant mt-3.5 max-w-[26rem] text-pretty">
                        Outline crisp cornice lines with the Polygon tool or sweep organically over
                        plaster using a soft feather brush.
                      </p>
                    </div>
                  </div>
                </AtelierReveal>

                <HairlineRule delay={0.12} className="bg-light-outline-variant/70" />

                {/* 03 — Study (returns left with quiet horizontal split) */}
                <AtelierReveal delay={0.14} y={18} className="pt-12 sm:pt-16 lg:pt-20 pb-2">
                  <div className="flex items-center gap-2.5 font-body text-[12px] tracking-[0.04em] text-light-on-surface-variant tabular-nums mb-4">
                    <span>03</span>
                    <span className="text-light-outline-variant" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-medium">Study</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-8 items-start">
                    <h3 className="sm:col-span-7 font-display font-medium text-[clamp(1.6rem,2.35vw,2.1rem)] leading-[1.18] tracking-[-0.015em] text-light-on-surface text-balance">
                      Judge pigment, opacity, and <em className="italic font-normal">sheen</em>{' '}
                      together.
                    </h3>
                    <p className="sm:col-span-5 font-body font-light text-[14.5px] leading-[1.74] text-light-on-surface-variant sm:pt-1 text-pretty">
                      Preserve natural shadows and highlights while comparing finishes side by side
                      before ordering a single sample pot.
                    </p>
                  </div>
                </AtelierReveal>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3 — SELECTIVE CHARCOAL VIEWING BOOTH (INTERACTIVE LIGHT STUDY) */}
        <section
          id="visualizer-preview"
          className="bg-dark-surface-container-low text-dark-on-surface py-20 sm:py-28"
        >
          <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 flex flex-col gap-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-white/12 pb-8">
              <AtelierReveal className="max-w-2xl">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-dark-primary mb-3">
                  Interactive Viewing Booth
                </p>
                <h2 className="font-display font-medium text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.1] tracking-[-0.02em] text-dark-on-background">
                  See how <em className="italic font-normal text-dark-primary">pigment</em> meets
                  daylight.
                </h2>
              </AtelierReveal>

              <AtelierReveal delay={0.08} className="flex items-center gap-4 shrink-0">
                <span
                  aria-hidden="true"
                  className="w-8 h-8 rounded-[2px] border border-white/20 transition-colors duration-300"
                  style={{ backgroundColor: activeSwatch.hex }}
                />
                <div className="flex flex-col">
                  <span className="font-headline text-[16px] text-dark-on-background leading-tight">
                    {activeSwatch.name}
                  </span>
                  <span className="font-mono text-[11px] text-dark-on-surface-variant tabular-nums">
                    {activeSwatch.hex} · {opacity}% coverage
                  </span>
                </div>
              </AtelierReveal>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* Interactive Before/After Room Stage */}
              <div className="lg:col-span-9">
                <div
                  ref={stageRef}
                  onClick={handleStageClick}
                  className="relative w-full aspect-[16/10] overflow-hidden rounded-[2px] bg-[#0E0E0C] select-none cursor-ew-resize"
                >
                  <img
                    src={IMAGES.livingWarm}
                    alt="Living room interactive wall paint preview"
                    className="w-full h-full object-cover block pointer-events-none"
                    draggable={false}
                  />
                  <motion.div
                    className="absolute inset-0 pointer-events-none transition-colors duration-300"
                    style={{
                      backgroundColor: activeSwatch.hex,
                      opacity: opacity / 100,
                      mixBlendMode: 'multiply',
                      clipPath: splitClipPath,
                    }}
                  />

                  {/* Subtle Divider Handle */}
                  <motion.div
                    className="absolute inset-y-0 z-10 pointer-events-none"
                    style={{ left: splitLeft }}
                  >
                    <div className="w-px h-full bg-[#FCF9F4]/90 shadow-[0_0_12px_rgba(0,0,0,0.45)]" />
                    <button
                      ref={sliderRef}
                      type="button"
                      tabIndex={0}
                      role="slider"
                      aria-orientation="horizontal"
                      aria-label="Drag, click anywhere, or use arrow keys to compare before and after paint"
                      aria-valuemin={8}
                      aria-valuemax={92}
                      aria-valuenow={Math.round(splitPct)}
                      aria-valuetext={`${Math.round(splitPct)}% original, ${Math.round(100 - splitPct)}% ${activeSwatch.name}`}
                      onClick={(e) => e.stopPropagation()}
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        e.currentTarget.focus({ preventScroll: true });
                        dragMovedRef.current = false;
                        setDragging(true);
                      }}
                      onTouchStart={(e) => {
                        e.stopPropagation();
                        dragMovedRef.current = false;
                        setDragging(true);
                      }}
                      onKeyDown={handleSplitKeyDown}
                      className="pointer-events-auto absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-11 h-11 rounded-full bg-[#FCF9F4] text-[#1C1C19] shadow-[0_8px_24px_rgba(0,0,0,0.35)] flex items-center justify-center cursor-ew-resize touch-none transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C1C19]"
                    >
                      <GripVertical className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </motion.div>

                  {/* Minimal Stage Corner Captions */}
                  <div className="absolute bottom-4 inset-x-4 flex items-center justify-between pointer-events-none">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FCF9F4] bg-[#1C1C19]/75 px-3 py-1.5 backdrop-blur-xs">
                      Original Wall
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FCF9F4] bg-[#1C1C19]/75 px-3 py-1.5 backdrop-blur-xs">
                      {activeSwatch.name}
                    </span>
                  </div>
                </div>
              </div>

              {/* Minimal Right Specimen Controls */}
              <div className="lg:col-span-3 flex flex-col gap-8">
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-dark-on-surface-variant">
                      Select Pigment
                    </span>
                    <span className="font-mono text-[11px] text-dark-on-surface-variant/75 tabular-nums">
                      {LANDING_PREVIEW_SWATCHES.length} tones
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {LANDING_PREVIEW_SWATCHES.map((swatch) => {
                      const isSelected = swatch.hex.toLowerCase() === activeSwatch.hex.toLowerCase();
                      const light = isLightHex(swatch.hex);
                      return (
                        <button
                          key={swatch.hex}
                          type="button"
                          aria-pressed={isSelected}
                          aria-label={`Preview ${swatch.name} (${swatch.hex})`}
                          onClick={() => setActiveSwatch(swatch)}
                          className="group relative text-left flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-dark-surface-container-low rounded-[2px]"
                        >
                          <div
                            className="h-14 w-full rounded-[2px] relative flex items-start justify-end p-1.5 transition-transform duration-200 group-hover:scale-[1.02]"
                            style={{ backgroundColor: swatch.hex }}
                          >
                            {isSelected && (
                              <motion.span
                                layoutId="booth-swatch-check"
                                transition={{ type: 'spring', stiffness: 420, damping: 38 }}
                                className={`w-5 h-5 rounded-full flex items-center justify-center ${
                                  light ? 'bg-[#1C1C19]/85 text-[#FCF9F4]' : 'bg-[#FCF9F4]/92 text-[#1C1C19]'
                                }`}
                              >
                                <Check className="w-3 h-3" aria-hidden="true" />
                              </motion.span>
                            )}
                          </div>
                          <span className="pt-1.5 text-[12px] font-medium text-dark-on-background truncate">
                            {swatch.name}
                          </span>
                          <span className="font-mono text-[10px] text-dark-on-surface-variant tabular-nums">
                            {swatch.hex}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <AnimatePresence initial={false}>
                    {isArchiveSelection && (
                      <motion.div
                        key={activeSwatch.hex}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.22, ease: ARCHITECTURAL_EASE }}
                        className="flex items-center justify-between gap-3 pt-3 border-t border-white/12"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            aria-hidden="true"
                            className="w-8 h-8 rounded-[2px] border border-white/20 shrink-0"
                            style={{ backgroundColor: activeSwatch.hex }}
                          />
                          <div className="min-w-0">
                            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-dark-primary">
                              From Archive
                            </p>
                            <p className="text-[12px] font-medium text-dark-on-background truncate">
                              {activeSwatch.name}
                              <span className="ml-2 font-mono text-[10px] text-dark-on-surface-variant tabular-nums">
                                {activeSwatch.hex}
                              </span>
                            </p>
                          </div>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                            isLightHex(activeSwatch.hex)
                              ? 'bg-[#FCF9F4] text-[#1C1C19]'
                              : 'bg-white/16 text-[#FCF9F4]'
                          }`}
                        >
                          <Check className="w-3 h-3" aria-hidden="true" />
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Opacity Hairline Control */}
                <label className="flex flex-col gap-3 pt-6 border-t border-white/12">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-dark-on-surface-variant">
                      Pigment Density
                    </span>
                    <span className="font-mono text-[12px] text-dark-on-background tabular-nums">
                      {opacity}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="85"
                    value={opacity}
                    onChange={(e) => setOpacity(Number(e.target.value))}
                    className="editorial-range"
                  />
                  <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.08em] text-dark-on-surface-variant/70">
                    <span>Limewash</span>
                    <span>Dense Matte</span>
                  </div>
                </label>

                <button
                  type="button"
                  onClick={() => navigate(ROUTES.STUDIO)}
                  className="group w-full inline-flex items-center justify-between rounded-[2px] border border-white/25 hover:border-[#FCF9F4] hover:bg-[#FCF9F4] hover:text-[#1C1C19] px-5 py-3.5 font-label text-[12px] font-semibold uppercase tracking-[0.14em] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary"
                >
                  <span>Open Full Studio</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4 — PHYSICAL PAINT-FAN ARCHIVE */}
        <section id="explore-colours" className="bg-light-surface py-20 sm:py-28">
          <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 flex flex-col gap-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <AtelierReveal className="max-w-xl">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-light-primary mb-3">
                  Pigment Archive
                </p>
                <h2 className="font-display font-medium text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.1] tracking-[-0.02em] text-light-on-surface">
                  Curated architectural <em className="italic font-normal">palettes.</em>
                </h2>
              </AtelierReveal>

              {/* Minimal Underline Tabs with Gliding Terracotta Rule */}
              <div
                role="tablist"
                aria-label="Colour categories"
                className="flex flex-wrap items-center gap-6 sm:gap-8 border-b border-light-outline-variant/65 pb-0.5"
              >
                {PALETTE_TABS.map((tab) => {
                  const isActive = activeCategory === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(tab.key)}
                      className={`relative pb-3 font-label text-[12px] font-semibold uppercase tracking-[0.13em] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm ${
                        isActive
                          ? 'text-light-on-surface'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {tab.label}
                      {isActive && (
                        <motion.span
                          layoutId="palette-underline"
                          transition={{ type: 'spring', stiffness: 420, damping: 38 }}
                          className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-light-primary"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fan-Deck Swatch Plates */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: ARCHITECTURAL_EASE }}
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5"
              >
                {paletteItems.map((item, idx) => {
                  const isPreviewing = activeSwatch.hex.toLowerCase() === item.hex.toLowerCase();
                  return (
                    <motion.button
                      key={`${activeCategory}-${item.hex}`}
                      type="button"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.34,
                        delay: idx * 0.035,
                        ease: ARCHITECTURAL_EASE,
                      }}
                      onClick={() => handleArchiveSwatchPick(item)}
                      aria-label={`Preview ${item.name} (${item.hex}) in Viewing Booth`}
                      className="group text-left flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-4"
                    >
                      <div
                        className="w-full aspect-[3/4] rounded-[2px] relative overflow-hidden transition-transform duration-300 ease-out group-hover:-translate-y-1.5 border border-black/6"
                        style={{ backgroundColor: item.hex }}
                      >
                        <span
                          className={`absolute top-3 left-3 font-mono text-[10px] tracking-[0.12em] ${
                            isLightHex(item.hex) ? 'text-[#1C1C19]/55' : 'text-[#FCF9F4]/70'
                          }`}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        {isPreviewing && (
                          <span
                            className={`absolute bottom-3 right-3 font-mono text-[10px] uppercase tracking-[0.12em] flex items-center gap-1 ${
                              isLightHex(item.hex) ? 'text-[#1C1C19]' : 'text-[#FCF9F4]'
                            }`}
                          >
                            <Check className="w-3 h-3" aria-hidden="true" />
                            Active
                          </span>
                        )}
                      </div>
                      <div className="pt-3.5 pb-2 border-b border-light-outline-variant/60 group-hover:border-light-primary transition-colors flex flex-col gap-0.5">
                        <span className="font-headline text-[16px] text-light-on-surface group-hover:text-light-primary transition-colors">
                          {item.name}
                        </span>
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                            {item.hex}
                          </span>
                          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-light-primary opacity-0 group-hover:opacity-100 transition-opacity">
                            Preview ↑
                          </span>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* SECTION 5 — ASYMMETRICAL EDITORIAL LOOKBOOK */}
        <section
          id="inspiration"
          className="bg-light-surface-container-low/65 py-20 sm:py-28 border-t border-light-outline-variant/60"
        >
          <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 flex flex-col gap-16 sm:gap-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
              <AtelierReveal className="lg:col-span-7">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-light-primary mb-3">
                  Design Lookbook
                </p>
                <h2 className="font-display font-medium text-[clamp(2rem,3.8vw,3.3rem)] leading-[1.08] tracking-[-0.02em] text-light-on-surface">
                  Rooms composed in <em className="italic font-normal">tone &amp; shadow.</em>
                </h2>
              </AtelierReveal>
              <AtelierReveal delay={0.1} className="lg:col-span-4 lg:col-start-9">
                <p className="font-body font-light text-[15px] leading-[1.68] text-light-on-surface-variant">
                  Six real-world pairings spanning calm Scandinavian plaster, muted sage joinery,
                  and deep slate panelling.
                </p>
              </AtelierReveal>
            </div>

            {/* Spread A — Portrait + Wide Feature */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <AtelierReveal className="lg:col-span-5">
                <figure className="group">
                  <PlateAperture>
                    <PlateParallax
                      src={INSPIRATION_GALLERY[0].img}
                      alt={INSPIRATION_GALLERY[0].alt}
                      offset={24}
                      className="aspect-[4/5] rounded-[2px] bg-light-surface-container-high"
                      hoverClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </PlateAperture>
                  <figcaption className="pt-4 border-b border-light-outline-variant/60 pb-3 flex items-baseline justify-between gap-4">
                    <div>
                      <span className="font-headline text-[19px] text-light-on-surface block">
                        {INSPIRATION_GALLERY[0].title}
                      </span>
                      <span className="font-body text-[13px] text-light-on-surface-variant">
                        {INSPIRATION_GALLERY[0].combo}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-light-on-surface-variant shrink-0">
                      01
                    </span>
                  </figcaption>
                </figure>
              </AtelierReveal>

              <AtelierReveal delay={0.1} className="lg:col-span-7 lg:pt-20">
                <figure className="group">
                  <PlateAperture>
                    <PlateParallax
                      src={INSPIRATION_GALLERY[4].img}
                      alt={INSPIRATION_GALLERY[4].alt}
                      offset={28}
                      className="aspect-[16/10] rounded-[2px] bg-light-surface-container-high"
                      hoverClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </PlateAperture>
                  <figcaption className="pt-4 border-b border-light-outline-variant/60 pb-3 flex items-baseline justify-between gap-4">
                    <div>
                      <span className="font-headline text-[19px] text-light-on-surface block">
                        {INSPIRATION_GALLERY[4].title}
                      </span>
                      <span className="font-body text-[13px] text-light-on-surface-variant">
                        {INSPIRATION_GALLERY[4].combo}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-light-on-surface-variant shrink-0">
                      02
                    </span>
                  </figcaption>
                </figure>
              </AtelierReveal>
            </div>

            {/* Spread B — Wide Feature + Portrait */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <AtelierReveal className="lg:col-span-7 lg:pt-12 order-2 lg:order-1">
                <figure className="group">
                  <PlateAperture>
                    <PlateParallax
                      src={INSPIRATION_GALLERY[1].img}
                      alt={INSPIRATION_GALLERY[1].alt}
                      offset={26}
                      className="aspect-[16/10] rounded-[2px] bg-light-surface-container-high"
                      hoverClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </PlateAperture>
                  <figcaption className="pt-4 border-b border-light-outline-variant/60 pb-3 flex items-baseline justify-between gap-4">
                    <div>
                      <span className="font-headline text-[19px] text-light-on-surface block">
                        {INSPIRATION_GALLERY[1].title}
                      </span>
                      <span className="font-body text-[13px] text-light-on-surface-variant">
                        {INSPIRATION_GALLERY[1].combo}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-light-on-surface-variant shrink-0">
                      03
                    </span>
                  </figcaption>
                </figure>
              </AtelierReveal>

              <AtelierReveal delay={0.1} className="lg:col-span-5 order-1 lg:order-2">
                <figure className="group">
                  <PlateAperture>
                    <PlateParallax
                      src={INSPIRATION_GALLERY[3].img}
                      alt={INSPIRATION_GALLERY[3].alt}
                      offset={24}
                      className="aspect-[4/5] rounded-[2px] bg-light-surface-container-high"
                      hoverClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </PlateAperture>
                  <figcaption className="pt-4 border-b border-light-outline-variant/60 pb-3 flex items-baseline justify-between gap-4">
                    <div>
                      <span className="font-headline text-[19px] text-light-on-surface block">
                        {INSPIRATION_GALLERY[3].title}
                      </span>
                      <span className="font-body text-[13px] text-light-on-surface-variant">
                        {INSPIRATION_GALLERY[3].combo}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-light-on-surface-variant shrink-0">
                      04
                    </span>
                  </figcaption>
                </figure>
              </AtelierReveal>
            </div>

            {/* Spread C — Balanced Diptych */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
              {[
                { item: INSPIRATION_GALLERY[2], num: '05' },
                { item: INSPIRATION_GALLERY[5], num: '06' },
              ].map(({ item, num }, i) => (
                <AtelierReveal key={item.title} delay={i * 0.08}>
                  <figure className="group">
                    <div className="aspect-[16/10] overflow-hidden rounded-[2px] bg-light-surface-container-high">
                      <img
                        src={item.img}
                        alt={item.alt}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                    <figcaption className="pt-4 border-b border-light-outline-variant/60 pb-3 flex items-baseline justify-between gap-4">
                      <div>
                        <span className="font-headline text-[19px] text-light-on-surface block">
                          {item.title}
                        </span>
                        <span className="font-body text-[13px] text-light-on-surface-variant">
                          {item.combo}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-light-on-surface-variant shrink-0">
                        {num}
                      </span>
                    </figcaption>
                  </figure>
                </AtelierReveal>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 6 — CRAFT & PRECISION INDEX */}
        <section id="features" className="bg-light-surface py-20 sm:py-28">
          <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <AtelierReveal className="lg:col-span-4 lg:sticky lg:top-28 self-start">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-light-primary mb-3">
                Capabilities
              </p>
              <h2 className="font-display font-medium text-[clamp(2rem,3.4vw,2.85rem)] leading-[1.1] tracking-[-0.02em] text-light-on-surface mb-4">
                Built for deliberate <em className="italic font-normal">interior</em> decisions.
              </h2>
              <p className="font-body font-light text-[15px] leading-[1.68] text-light-on-surface-variant">
                Every tool inside the visualizer stays quiet until needed, giving homeowners and
                interior studios clear control over colour.
              </p>
            </AtelierReveal>

            <div className="lg:col-span-8 border-t border-light-outline-variant/70">
              {CRAFT_FEATURES.map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <AtelierReveal
                    key={feat.title}
                    delay={idx * 0.04}
                    className="py-7 border-b border-light-outline-variant/70 grid grid-cols-1 sm:grid-cols-[56px_minmax(0,1fr)_auto] gap-3 sm:gap-6 items-start group"
                  >
                    <span className="font-mono text-[11px] text-light-on-surface-variant pt-1 tabular-nums">
                      {feat.num}
                    </span>
                    <div className="flex flex-col gap-1.5">
                      <h3 className="font-headline text-[20px] font-medium text-light-on-surface group-hover:text-light-primary transition-colors">
                        {feat.title}
                      </h3>
                      <p className="font-body font-light text-[14px] sm:text-[15px] leading-[1.65] text-light-on-surface-variant max-w-xl">
                        {feat.desc}
                      </p>
                    </div>
                    <Icon
                      className="w-4 h-4 text-light-primary/80 mt-1.5 hidden sm:block shrink-0"
                      aria-hidden="true"
                    />
                  </AtelierReveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 7 — ATMOSPHERIC CLOSING FINALE */}
        <section
          id="cta-section"
          ref={ctaRef}
          className="relative bg-dark-surface-container-low text-dark-on-background overflow-hidden py-24 sm:py-32"
        >
          <motion.img
            src={IMAGES.slateStudy}
            alt=""
            aria-hidden="true"
            style={{ y: prefersReducedMotion ? 0 : ctaMediaY, scale: 1.06 }}
            className="absolute inset-x-0 -top-10 w-full h-[calc(100%+5rem)] object-cover object-center opacity-50 pointer-events-none will-change-transform"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#1C1C19]/78 via-[#1C1C19]/48 to-[#1C1C19]/68 pointer-events-none"
          />

          <div className="relative z-10 max-w-3xl mx-auto px-5 sm:px-8 text-center flex flex-col items-center gap-7">
            <AtelierReveal>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-dark-primary">
                Begin Your Study
              </p>
            </AtelierReveal>
            <AtelierReveal delay={0.08}>
              <h2 className="font-display font-medium text-[clamp(2.2rem,4.6vw,3.9rem)] leading-[1.06] tracking-[-0.025em] text-[#FCF9F4] text-balance">
                Certainty before a <em className="italic font-normal text-dark-primary">single brush</em>{' '}
                touches the wall.
              </h2>
            </AtelierReveal>
            <AtelierReveal delay={0.16}>
              <p className="font-body font-light text-[16px] leading-[1.68] text-dark-on-surface/85 max-w-lg">
                Upload a photograph of your room and explore curated architectural palettes inside
                the studio in minutes.
              </p>
            </AtelierReveal>
            <AtelierReveal delay={0.24}>
              <button
                type="button"
                onClick={() => navigate(ROUTES.STUDIO)}
                className="group inline-flex items-center gap-3 rounded-[2px] bg-[#FCF9F4] text-[#1C1C19] px-8 py-4 font-label text-[12px] font-semibold uppercase tracking-[0.14em] transition-colors duration-200 hover:bg-dark-primary hover:text-[#1C1C19] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C1C19] cursor-pointer"
              >
                <span>Enter Visualizer Studio</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </AtelierReveal>
          </div>
        </section>
      </main>

      {/* Editorial Footer */}
      <footer className="bg-light-surface border-t border-light-outline-variant/65 py-12 sm:py-16">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 flex flex-col gap-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="w-2.5 h-2.5 bg-light-primary inline-block" />
              <div>
                <div className="font-headline text-[18px] text-light-on-surface leading-tight">
                  Smart Wall Paint Visualizer
                </div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-light-on-surface-variant mt-0.5">
                  Imagine It · Paint It · See It
                </div>
              </div>
            </div>

            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-7">
              {[
                { label: 'Process', action: () => scrollToSection('how-it-works') },
                { label: 'Pigments', action: () => scrollToSection('explore-colours') },
                { label: 'Lookbook', action: () => scrollToSection('inspiration') },
                { label: 'Dashboard', action: () => navigate(ROUTES.DASHBOARD) },
                { label: 'Admin', action: () => navigate(ROUTES.ADMIN) },
              ].map((link) => (
                <button
                  key={link.label}
                  type="button"
                  onClick={link.action}
                  className="font-label text-[12px] font-medium uppercase tracking-[0.13em] text-light-on-surface-variant hover:text-light-on-surface transition-colors cursor-pointer"
                >
                  {link.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="pt-6 border-t border-light-outline-variant/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="font-body text-[12px] leading-[1.6] text-light-on-surface-variant max-w-2xl">
              Virtual paint previews are intended for planning and tonal comparison. Physical paint
              appearance varies with room orientation, artificial lighting, display calibration, and
              surface texture.
            </p>
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-light-on-surface-variant shrink-0">
              © 2026 Smart Wall
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
