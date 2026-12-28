import { useState, useRef, useEffect } from 'react';
import {
  PaintRoller,
  Menu,
  X,
  Brush,
  Camera,
  Pentagon,
  Palette,
  GripVertical,
  ArrowRight,
  PenTool,
  Sun,
  Droplets,
  Layers,
  Bookmark,
  Download,
} from 'lucide-react';
import { useApp, ROUTES } from '../context/AppContext.jsx';
import {
  IMAGES,
  LANDING_PREVIEW_SWATCHES,
  LANDING_PALETTES,
  INSPIRATION_GALLERY,
} from '../data/mockData.js';

const PALETTE_TABS = [
  { key: 'neutrals', label: 'Neutrals' },
  { key: 'blues', label: 'Blues' },
  { key: 'greens', label: 'Greens' },
  { key: 'earthy', label: 'Earthy Tones' },
  { key: 'bold', label: 'Bold Colours' },
];

export function LandingPage() {
  const { navigate } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Interactive preview state
  const [activeSwatch, setActiveSwatch] = useState(LANDING_PREVIEW_SWATCHES[0]);
  const [opacity, setOpacity] = useState(55);
  const [splitPct, setSplitPct] = useState(48);
  const [dragging, setDragging] = useState(false);
  const stageRef = useRef(null);

  // Palette tabs
  const [activeCategory, setActiveCategory] = useState('neutrals');

  useEffect(() => {
    if (!dragging) return;
    const handleMove = (e) => {
      if (!stageRef.current) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const rect = stageRef.current.getBoundingClientRect();
      const raw = ((clientX - rect.left) / rect.width) * 100;
      setSplitPct(Math.max(8, Math.min(92, raw)));
    };
    const handleUp = () => setDragging(false);

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('touchmove', handleMove);
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('touchend', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchend', handleUp);
    };
  }, [dragging]);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const paletteItems = LANDING_PALETTES[activeCategory] || LANDING_PALETTES.neutrals;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      {/* Navigation Bar */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-sm flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="flex items-center gap-gutter-sm rounded-full pr-gutter-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <PaintRoller className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-light-on-surface leading-tight">
                Smart Wall
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant leading-tight hidden sm:block">
                Imagine It. Paint It. See It.
              </span>
            </div>
          </button>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-gutter-lg">
            <button
              type="button"
              onClick={() => scrollToSection('home')}
              className="font-label text-label-lg text-light-on-surface hover:text-light-primary transition-colors duration-state-change"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('explore-colours')}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
            >
              Explore Colours
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => navigate(ROUTES.DASHBOARD)}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
            >
              Dashboard
            </button>
          </nav>

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => navigate(ROUTES.LOGIN)}
              className="hidden sm:inline-flex items-center justify-center rounded-full px-gutter-md py-gutter-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => navigate(ROUTES.STUDIO)}
              className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:scale-95"
            >
              Get Started
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-md flex flex-col gap-gutter-sm">
            <button
              type="button"
              onClick={() => scrollToSection('home')}
              className="text-left font-label text-label-lg text-light-on-surface py-gutter-xs"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="text-left font-label text-label-lg text-light-on-surface-variant py-gutter-xs"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('explore-colours')}
              className="text-left font-label text-label-lg text-light-on-surface-variant py-gutter-xs"
            >
              Explore Colours
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="text-left font-label text-label-lg text-light-on-surface-variant py-gutter-xs"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate(ROUTES.DASHBOARD);
              }}
              className="text-left font-label text-label-lg text-light-on-surface-variant py-gutter-xs"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate(ROUTES.LOGIN);
              }}
              className="text-left font-label text-label-lg text-light-on-surface-variant py-gutter-xs"
            >
              Login
            </button>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section id="home" className="bg-light-surface py-section">
          <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
                See Your Walls in a Whole New Colour.
              </h1>
              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
                Upload a photograph of your room, trace your walls with precision, and preview
                architectural paint shades in natural daylight before buying a single tin.
              </p>
              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.UPLOAD)}
                  className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-md font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95"
                >
                  <Brush className="w-5 h-5" aria-hidden="true" />
                  <span>Visualize My Room</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('explore-colours')}
                  className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant px-gutter-lg py-gutter-md font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <span>Explore Palettes</span>
                </button>
              </div>
            </div>

            {/* Hero Before/After Room Transformation */}
            <div className="lg:col-span-7">
              <div className="relative rounded-xl overflow-hidden border border-light-outline-variant shadow-md bg-light-surface-container-highest aspect-video">
                <img
                  src={IMAGES.heroRoom}
                  alt="Modern living room before and after virtual terracotta wall paint transformation"
                  className="w-full h-full object-cover block"
                />
                <div
                  className="absolute inset-y-0 right-0 w-1/2 pointer-events-none overflow-hidden"
                  style={{
                    backgroundColor: 'rgba(184, 74, 50, 0.42)',
                    mixBlendMode: 'multiply',
                  }}
                />
                <div className="absolute inset-y-0 left-1/2 w-0.5 bg-light-surface-container-lowest shadow-sm pointer-events-none" />
                <div className="absolute top-gutter-md inset-x-gutter-md flex items-center justify-between pointer-events-none">
                  <span className="rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-md py-gutter-xs font-label text-label-sm shadow-sm">
                    Original Room
                  </span>
                  <span className="rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-sm shadow-sm">
                    Sunlit Terracotta
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="bg-light-surface-container-low py-section border-y border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg flex flex-col gap-gutter-xl">
            <div className="max-w-2xl flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                Three calm steps from photo to finished room
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                No guesswork or wasted sample pots. Test every shade under your room&apos;s actual
                lighting.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              <article className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md transition-transform duration-surface-enter hover:-translate-y-1">
                <div className="w-12 h-12 rounded-full bg-light-surface-variant text-light-on-surface-variant flex items-center justify-center">
                  <Camera className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-headline text-headline-sm text-light-on-surface">
                    Upload Your Room
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    Take a daylight photograph of your living room, bedroom, or hallway and open it
                    directly in the studio.
                  </p>
                </div>
              </article>

              <article className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md transition-transform duration-surface-enter hover:-translate-y-1">
                <div className="w-12 h-12 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
                  <Pentagon className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-headline text-headline-sm text-light-on-surface">
                    Select Your Walls
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    Outline sharp architectural corners with the Polygon tool or glide over surfaces
                    with the soft Brush.
                  </p>
                </div>
              </article>

              <article className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md transition-transform duration-surface-enter hover:-translate-y-1">
                <div className="w-12 h-12 rounded-full bg-light-surface-container text-light-primary flex items-center justify-center">
                  <Palette className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-headline text-headline-sm text-light-on-surface">
                    Explore Your Colours
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    Apply curated shades, adjust opacity and finish sheen, and compare
                    before-and-after results side by side.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Interactive Visualizer Preview */}
        <section id="visualizer-preview" className="bg-light-surface py-section">
          <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg flex flex-col gap-gutter-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm max-w-xl">
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                  Try the interactive wall preview
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Click a paint swatch below and drag the comparison handle across the room.
                </p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Active Shade:
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface bg-light-surface-container px-gutter-md py-gutter-xs rounded-full border border-light-outline-variant">
                  {activeSwatch.name} · {activeSwatch.hex}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
              <div className="lg:col-span-9">
                <div
                  ref={stageRef}
                  className="relative w-full aspect-video rounded-xl overflow-hidden border border-light-outline-variant shadow-md bg-light-surface-container-highest select-none"
                >
                  <img
                    src={IMAGES.livingWarm}
                    alt="Living room interactive wall paint preview"
                    className="w-full h-full object-cover block pointer-events-none"
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      backgroundColor: activeSwatch.hex,
                      opacity: opacity / 100,
                      mixBlendMode: 'multiply',
                      clipPath: `inset(0 0 0 ${splitPct}%)`,
                    }}
                  />
                  <div
                    className="absolute inset-y-0 z-10 pointer-events-none"
                    style={{ left: `${splitPct}%` }}
                  >
                    <div className="w-0.5 h-full bg-light-surface-container-lowest shadow-sm" />
                    <button
                      type="button"
                      onMouseDown={() => setDragging(true)}
                      onTouchStart={() => setDragging(true)}
                      aria-label="Drag to compare before and after paint"
                      className="pointer-events-auto absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant shadow-md flex items-center justify-center cursor-ew-resize focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                    >
                      <GripVertical className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="absolute top-gutter-md inset-x-gutter-md flex items-center justify-between pointer-events-none">
                    <span className="rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-md py-gutter-xs font-label text-label-sm shadow-sm">
                      Before
                    </span>
                    <span className="rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-sm shadow-sm">
                      After
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-3 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
                <div className="flex flex-col gap-gutter-sm">
                  <span className="font-title text-title-md text-light-on-surface">
                    Paint Swatches
                  </span>
                  <div className="grid grid-cols-2 gap-gutter-sm">
                    {LANDING_PREVIEW_SWATCHES.map((swatch) => {
                      const isSelected = swatch.hex === activeSwatch.hex;
                      return (
                        <button
                          key={swatch.hex}
                          type="button"
                          onClick={() => setActiveSwatch(swatch)}
                          className={
                            isSelected
                              ? 'flex items-center gap-gutter-sm p-gutter-xs rounded-md border-2 border-light-primary bg-light-surface-container-low text-left'
                              : 'flex items-center gap-gutter-sm p-gutter-xs rounded-md border border-light-outline-variant hover:border-light-primary text-left'
                          }
                        >
                          <span
                            className="w-7 h-7 rounded-sm border border-light-outline-variant shrink-0"
                            style={{ backgroundColor: swatch.hex }}
                          />
                          <span className="font-body text-body-sm text-light-on-surface truncate">
                            {swatch.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-light-on-surface">Opacity</span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {opacity}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="85"
                    value={opacity}
                    onChange={(e) => setOpacity(Number(e.target.value))}
                    className="w-full h-2 rounded-full bg-light-surface-container-highest accent-light-primary cursor-pointer"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => navigate(ROUTES.STUDIO)}
                  className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-gutter-md py-gutter-sm font-label text-label-md transition-colors duration-state-change hover:bg-light-primary-container"
                >
                  <span>Open Full Studio</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Explore Colour Palettes */}
        <section
          id="explore-colours"
          className="bg-light-surface-container-low py-section border-y border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                Explore curated colour palettes
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant">
                Browse architectural shades organized by mood, undertone, and natural light
                response.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm" role="tablist" aria-label="Colour categories">
              {PALETTE_TABS.map((tab) => {
                const isActive = activeCategory === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(tab.key)}
                    className={
                      isActive
                        ? 'rounded-full px-gutter-lg py-gutter-sm font-label text-label-md bg-light-primary text-light-on-primary transition-colors duration-state-change'
                        : 'rounded-full px-gutter-lg py-gutter-sm font-label text-label-md bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:text-light-on-surface transition-colors duration-state-change'
                    }
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-gutter-md">
              {paletteItems.map((item) => (
                <article
                  key={`${activeCategory}-${item.hex}`}
                  className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-sm shadow-sm flex flex-col gap-gutter-sm transition-transform duration-state-change hover:-translate-y-0.5"
                >
                  <div
                    className="w-full h-24 rounded-md border border-light-outline-variant"
                    style={{ backgroundColor: item.hex }}
                  />
                  <div className="px-gutter-xs pb-gutter-xs flex flex-col gap-gutter-xs">
                    <span className="font-title text-title-md text-light-on-surface truncate">
                      {item.name}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {item.hex}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Design Inspiration Gallery */}
        <section id="inspiration" className="bg-light-surface py-section">
          <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                Design inspiration gallery
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant">
                Real-world colour combinations across living rooms, serene bedrooms, and
                contemporary studies.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
              {INSPIRATION_GALLERY.map((item) => (
                <article
                  key={item.title}
                  className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden shadow-sm flex flex-col h-full"
                >
                  <img src={item.img} alt={item.alt} className="w-full h-56 object-cover" />
                  <div className="p-gutter-md flex flex-col gap-gutter-xs">
                    <h3 className="font-title text-title-lg text-light-on-surface">
                      {item.title}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {item.combo}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Key Features */}
        <section
          id="features"
          className="bg-light-surface-container-low py-section border-y border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                Built for precision interior decisions
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant">
                Every tool in Smart Wall Paint Visualizer helps homeowners and designers test colour
                with confidence.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
              {[
                {
                  icon: PenTool,
                  title: 'Manual Wall Selection',
                  desc: 'Combine freehand Brush strokes and crisp Polygon corners to isolate walls around furniture and trim.',
                },
                {
                  icon: Sun,
                  title: 'Realistic Colour Application',
                  desc: 'Preserves natural room shadows, window highlights, and plaster texture rather than flat digital fills.',
                },
                {
                  icon: Droplets,
                  title: 'Opacity Adjustment',
                  desc: 'Fine-tune paint intensity and sheen from sheer mineral limewash to rich matte coverage.',
                },
                {
                  icon: Layers,
                  title: 'Dual-Tone Designs',
                  desc: 'Test accent walls, dado rails, and complementary two-tone room schemes in one view.',
                },
                {
                  icon: Bookmark,
                  title: 'Saved Projects',
                  desc: 'Organize room iterations in your personal dashboard to revisit and compare with family or clients.',
                },
                {
                  icon: Download,
                  title: 'Downloadable Previews',
                  desc: 'Export clean high-resolution renders with shade codes ready for your paint store or decorator.',
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <article
                    key={feat.title}
                    className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-sm"
                  >
                    <Icon className="w-6 h-6 text-light-primary" aria-hidden="true" />
                    <h3 className="font-title text-title-lg text-light-on-surface">
                      {feat.title}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {feat.desc}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section id="cta-section" className="bg-light-surface py-section">
          <div className="max-w-4xl mx-auto px-gutter-md sm:px-gutter-lg text-center flex flex-col items-center gap-gutter-lg">
            <h2 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
              Your Dream Room Starts With the Right Colour.
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant max-w-xl text-pretty">
              Imagine It. Paint It. See It. Start visualizing your own space in minutes.
            </p>
            <button
              type="button"
              onClick={() => navigate(ROUTES.STUDIO)}
              className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-gutter-xl py-gutter-md font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95"
            >
              <span>Start Visualizing</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-light-surface-container-low border-t border-light-outline-variant py-gutter-xl">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
            <div className="flex items-center gap-gutter-sm">
              <span className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
                <PaintRoller className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <div className="font-headline text-title-md text-light-on-surface">
                  Smart Wall Paint Visualizer
                </div>
                <div className="font-body text-body-sm text-light-on-surface-variant">
                  Imagine It. Paint It. See It.
                </div>
              </div>
            </div>

            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-gutter-lg">
              <button
                type="button"
                onClick={() => scrollToSection('how-it-works')}
                className="font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('explore-colours')}
                className="font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface"
              >
                Explore Colours
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('features')}
                className="font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface"
              >
                Features
              </button>
              <button
                type="button"
                onClick={() => navigate(ROUTES.DASHBOARD)}
                className="font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface"
              >
                Dashboard
              </button>
              <button
                type="button"
                onClick={() => navigate(ROUTES.ADMIN)}
                className="font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface"
              >
                Admin
              </button>
            </nav>
          </div>

          <div className="pt-gutter-md border-t border-light-outline-variant flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm">
            <p className="font-body text-body-sm text-light-on-surface-variant max-w-2xl">
              Disclaimer: Virtual paint previews are for planning purposes. Actual paint results may
              vary depending on natural and artificial lighting, screen calibration, and wall
              surface texture.
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant shrink-0">
              © 2026 Smart Wall
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
