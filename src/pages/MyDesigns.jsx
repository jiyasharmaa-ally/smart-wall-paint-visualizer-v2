import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  Heart,
  MoreHorizontal,
  Eye,
  Edit3,
  Copy,
  Download,
  Trash2,
  X,
  PenLine,
  ArrowRight,
  ArrowUpRight,
  SlidersHorizontal,
  Check,
  ImageOff,
} from 'lucide-react';
import { useApp, ROUTES } from '../context/AppContext.jsx';
import { AppSidebar } from '../components/AppSidebar.jsx';
import { AppTopBar } from '../components/AppTopBar.jsx';
import { ToastBanner } from '../components/ToastBanner.jsx';
import {
  ARCHITECTURAL_EASE,
  INTERACTION_EASE,
  MaskedLine,
  PlateAperture,
  HairlineRule,
} from '../components/MotionPrimitives.jsx';

const ROOM_FILTERS = ['All', 'Living Room', 'Bedroom', 'Kitchen', 'Dining Room', 'Other'];

const PREVIEW_STATES = [
  { id: 'gallery', label: 'Gallery' },
  { id: 'loading', label: 'Loading' },
  { id: 'empty', label: 'Empty' },
];

const SORT_OPTIONS = [
  { value: 'updated', label: 'Recently Updated' },
  { value: 'created', label: 'Date Created' },
  { value: 'name', label: 'Name (A–Z)' },
];

function ArchivePlateImage({
  src,
  alt,
  hex,
  showTint = true,
  tintOpacity = 0.42,
  className = '',
  imgClassName = '',
  onClick,
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const content = failed || !src ? (
    <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-light-surface-container to-light-surface-container-high text-light-on-surface-variant px-4 text-center">
      <ImageOff strokeWidth={1.35} className="w-6 h-6 opacity-60" aria-hidden="true" />
      <span className="font-headline italic text-[14px] text-light-on-surface/80">{alt}</span>
    </div>
  ) : (
    <>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover block transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${imgClassName}`}
      />
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ opacity: showTint ? tintOpacity : 0 }}
        transition={{ duration: 0.32, ease: ARCHITECTURAL_EASE }}
        className="wall-mask-region absolute inset-0 pointer-events-none"
        style={{
          backgroundColor: hex,
          mixBlendMode: 'multiply',
        }}
      />
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`Inspect ${alt}`}
        className={`relative block w-full h-full overflow-hidden bg-light-surface-container-high cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary ${className}`}
      >
        {content}
      </button>
    );
  }

  return (
    <div className={`relative w-full h-full overflow-hidden bg-light-surface-container-high ${className}`}>
      {content}
    </div>
  );
}

export default function MyDesigns() {
  const { navigate, designs, setDesigns, setActiveProject } = useApp();
  const prefersReducedMotion = useReducedMotion();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [roomFilter, setRoomFilter] = useState('All');
  const [onlyFavourites, setOnlyFavourites] = useState(false);
  const [sortBy, setSortBy] = useState('updated'); // 'updated' | 'created' | 'name'
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [previewState, setPreviewState] = useState('gallery'); // 'gallery' | 'loading' | 'empty'
  const [stateMenuOpen, setStateMenuOpen] = useState(false);

  const [openMenuId, setOpenMenuId] = useState(null);
  const [detailDesign, setDetailDesign] = useState(null);
  const [detailShowPainted, setDetailShowPainted] = useState(true);
  const [renameTarget, setRenameTarget] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const renameInputRef = useRef(null);

  const anyModalOpen = Boolean(detailDesign || renameTarget || deleteTarget);

  useEffect(() => {
    if (!toastMsg) return undefined;
    const t = setTimeout(() => setToastMsg(''), 3200);
    return () => clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    const closeMenus = () => {
      setOpenMenuId(null);
      setStateMenuOpen(false);
    };
    document.addEventListener('click', closeMenus);
    return () => document.removeEventListener('click', closeMenus);
  }, []);

  useEffect(() => {
    if (!anyModalOpen && openMenuId === null && !stateMenuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenMenuId(null);
        setStateMenuOpen(false);
        setDetailDesign(null);
        setRenameTarget(null);
        setDeleteTarget(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [anyModalOpen, openMenuId, stateMenuOpen]);

  useEffect(() => {
    if (!anyModalOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [anyModalOpen]);

  useEffect(() => {
    if (renameTarget && renameInputRef.current) {
      renameInputRef.current.focus();
      renameInputRef.current.select();
    }
  }, [renameTarget]);

  const filteredDesigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = designs.filter((d) => {
      if (onlyFavourites && !d.fav) return false;
      if (roomFilter !== 'All' && d.room !== roomFilter) return false;
      if (q) {
        return (
          d.name.toLowerCase().includes(q) ||
          d.colour.toLowerCase().includes(q) ||
          d.room.toLowerCase().includes(q) ||
          d.hex.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'created') return (a.sortDate || 0) - (b.sortDate || 0);
      return (b.sortDate || 0) - (a.sortDate || 0);
    });
  }, [designs, searchQuery, roomFilter, onlyFavourites, sortBy]);

  const lastUpdatedLabel = useMemo(() => {
    if (designs.length === 0) return '—';
    const mostRecent = [...designs].sort((a, b) => (b.sortDate || 0) - (a.sortDate || 0))[0];
    return mostRecent?.modified || '—';
  }, [designs]);

  const favCount = useMemo(() => designs.filter((d) => d.fav).length, [designs]);

  const toggleFav = (id) => {
    setDesigns((prev) => prev.map((d) => (d.id === id ? { ...d, fav: !d.fav } : d)));
    setDetailDesign((prev) => (prev && prev.id === id ? { ...prev, fav: !prev.fav } : prev));
  };

  const openDetails = (design) => {
    setDetailDesign(design);
    setDetailShowPainted(true);
  };

  const handleOpenInStudio = (design) => {
    setActiveProject((prev) => ({
      ...prev,
      name: design.name,
      roomType: design.room,
      image: design.img,
      selectedColour: { name: design.colour, hex: design.hex },
      finish: design.finish || 'Matte',
    }));
    navigate(ROUTES.STUDIO);
  };

  const handleDuplicate = (design) => {
    const now = Date.now();
    const copy = {
      ...design,
      id: now,
      name: `${design.name} (Copy)`,
      modified: 'Just now',
      sortDate: now,
    };
    setDesigns((prev) => [copy, ...prev]);
    setToastMsg(`Duplicated "${design.name}".`);
  };

  const handleDownload = (design) => {
    setToastMsg(`Prepared "${design.name}" high-resolution preview download.`);
  };

  const startRename = (design) => {
    setRenameTarget(design);
    setRenameValue(design.name);
  };

  const confirmRename = (e) => {
    e.preventDefault();
    const trimmed = renameValue.trim();
    if (!trimmed || !renameTarget) return;
    // Preserve sortDate so renaming does not cause unintended reordering.
    setDesigns((prev) =>
      prev.map((d) =>
        d.id === renameTarget.id ? { ...d, name: trimmed, modified: 'Just now' } : d,
      ),
    );
    setDetailDesign((prev) =>
      prev && prev.id === renameTarget.id ? { ...prev, name: trimmed, modified: 'Just now' } : prev,
    );
    setToastMsg(`Renamed project to "${trimmed}".`);
    setRenameTarget(null);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setDesigns((prev) => prev.filter((d) => d.id !== deleteTarget.id));
    if (detailDesign?.id === deleteTarget.id) setDetailDesign(null);
    setToastMsg(`Deleted "${deleteTarget.name}" from My Designs.`);
    setDeleteTarget(null);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setRoomFilter('All');
    setOnlyFavourites(false);
  };

  const hasActiveFilters = searchQuery.trim() !== '' || roomFilter !== 'All' || onlyFavourites;
  const featuredDesign = filteredDesigns[0] || null;
  const secondaryDesigns = filteredDesigns.slice(1);
  const currentPreviewLabel = PREVIEW_STATES.find((s) => s.id === previewState)?.label || 'Gallery';

  // Group secondary projects into deliberate asymmetrical editorial pairings
  const secondaryRows = useMemo(() => {
    const rows = [];
    for (let i = 0; i < secondaryDesigns.length; i += 2) {
      rows.push({
        items: secondaryDesigns.slice(i, i + 2),
        rowIndex: rows.length,
        startNum: i + 2,
      });
    }
    return rows;
  }, [secondaryDesigns]);

  const renderActionMenu = (design, align = 'right') => {
    const isOpen = openMenuId === design.id;
    return (
      <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={() => setOpenMenuId((prev) => (prev === design.id ? null : design.id))}
          aria-label={`More actions for ${design.name}`}
          aria-expanded={isOpen}
          aria-haspopup="menu"
          className={`w-8 h-8 inline-flex items-center justify-center rounded-[2px] border cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/50 ${
            isOpen
              ? 'border-light-primary text-light-primary bg-light-surface-container-low'
              : 'border-light-outline-variant/70 text-light-on-surface-variant hover:border-light-on-surface/50 hover:text-light-on-surface'
          }`}
        >
          <MoreHorizontal strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              key={`menu-${design.id}`}
              role="menu"
              aria-label={`Actions for ${design.name}`}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
              transition={{ duration: 0.18, ease: ARCHITECTURAL_EASE }}
              className={`absolute ${
                align === 'left'
                  ? 'left-0'
                  : align === 'list-responsive'
                    ? 'left-0 lg:left-auto lg:right-0'
                    : 'right-0'
              } mt-2 w-48 rounded-[2px] bg-light-surface border border-light-outline-variant/90 shadow-[0_16px_38px_rgba(28,28,25,0.12)] px-4 py-1.5 z-30`}
            >
              {[
                {
                  label: 'View Design',
                  icon: Eye,
                  action: () => openDetails(design),
                },
                {
                  label: 'Edit Project',
                  icon: Edit3,
                  action: () => handleOpenInStudio(design),
                },
                {
                  label: 'Duplicate',
                  icon: Copy,
                  action: () => handleDuplicate(design),
                },
                {
                  label: 'Download',
                  icon: Download,
                  action: () => handleDownload(design),
                },
                {
                  label: 'Rename',
                  icon: PenLine,
                  action: () => startRename(design),
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpenMenuId(null);
                      item.action();
                    }}
                    className="group w-full flex items-center justify-between py-2.5 border-b border-light-outline-variant/35 font-body text-[12.5px] text-light-on-surface hover:text-light-primary cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 focus-visible:ring-inset"
                  >
                    <span className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[2px]">
                      {item.label}
                    </span>
                    <Icon strokeWidth={1.4} className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" aria-hidden="true" />
                  </button>
                );
              })}

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpenMenuId(null);
                  setDeleteTarget(design);
                }}
                className="group w-full flex items-center justify-between py-2.5 font-body text-[12.5px] text-light-on-surface-variant hover:text-light-error cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 focus-visible:ring-inset"
              >
                <span className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[2px]">
                  Delete
                </span>
                <Trash2 strokeWidth={1.4} className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const renderFavButton = (design) => (
    <motion.button
      type="button"
      whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
      transition={{ duration: 0.14, ease: INTERACTION_EASE }}
      onClick={() => toggleFav(design.id)}
      aria-label={design.fav ? `Remove ${design.name} from favourites` : `Add ${design.name} to favourites`}
      aria-pressed={design.fav}
      className={`w-8 h-8 inline-flex items-center justify-center rounded-[2px] border cursor-pointer transition-colors duration-200 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/50 ${
        design.fav
          ? 'border-light-primary/55 bg-light-surface-variant/45 text-light-primary'
          : 'border-light-outline-variant/70 text-light-on-surface-variant hover:border-light-primary/55 hover:text-light-primary'
      }`}
    >
      <Heart
        strokeWidth={1.5}
        className={`w-3.5 h-3.5 transition-colors duration-200 ${design.fav ? 'fill-current' : ''}`}
        aria-hidden="true"
      />
    </motion.button>
  );

  const renderSecondaryStudy = (design, numLabel, aspectClass, offsetClass = '') => (
    <motion.article
      key={design.id}
      layout="position"
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
      transition={{ duration: prefersReducedMotion ? 0.14 : 0.55, ease: ARCHITECTURAL_EASE }}
      className={`group/study flex flex-col gap-4 min-w-0 ${offsetClass}`}
    >
      {/* Photo container ONLY clips the image — menus live strictly outside */}
      <div className={`relative w-full ${aspectClass} overflow-hidden bg-light-surface-container-high`}>
        <ArchivePlateImage
          src={design.img}
          alt={design.name}
          hex={design.hex}
          tintOpacity={0.38}
          imgClassName="group-hover/study:scale-[1.035]"
          onClick={() => openDetails(design)}
        />
      </div>

      {/* Tactile pigment specimen edge bar */}
      <div className="flex items-center gap-3 min-w-0 -mt-1.5">
        <span
          aria-hidden="true"
          className="h-[3px] flex-1"
          style={{ backgroundColor: design.hex }}
        />
        <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-light-on-surface-variant/75 tabular-nums shrink-0">
          Plate {numLabel}
        </span>
      </div>

      {/* Unboxed Editorial Metadata */}
      <div className="flex flex-col gap-3 min-w-0 pb-4 border-b border-light-outline-variant/55">
        <div className="flex items-start justify-between gap-3 min-w-0">
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-light-on-surface-variant/80">
              {design.room} · {design.modified}
            </p>
            <button
              type="button"
              onClick={() => openDetails(design)}
              className="mt-1 text-left w-full font-display font-medium text-[clamp(1.2rem,1.7vw,1.5rem)] leading-[1.2] tracking-[-0.015em] text-light-on-surface hover:text-light-primary transition-colors duration-200 cursor-pointer truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
              title={design.name}
            >
              {design.name}
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
            {renderFavButton(design)}
            {renderActionMenu(design)}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              aria-hidden="true"
              className="w-4 h-4 shrink-0 border border-black/10"
              style={{ backgroundColor: design.hex }}
            />
            <span className="font-body text-[12.5px] font-medium text-light-on-surface truncate">
              {design.colour}
            </span>
            <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums shrink-0">
              {design.hex}
            </span>
            <span aria-hidden="true" className="text-light-outline-variant">
              ·
            </span>
            <span className="font-body text-[12px] text-light-on-surface-variant shrink-0">
              {design.finish}
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleOpenInStudio(design)}
            className="group/link inline-flex items-center gap-1 font-body text-[12.5px] font-medium text-light-primary hover:text-light-on-surface whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
          >
            <span>Open Studio</span>
            <ArrowUpRight
              strokeWidth={1.6}
              className="w-3.5 h-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </motion.article>
  );

  return (
    <div className="min-h-screen flex bg-light-surface text-light-on-surface font-body">
      <AppSidebar
        activeKey={onlyFavourites ? 'favourites' : 'my-designs'}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onFavouritesClick={() => setOnlyFavourites((prev) => !prev)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <AppTopBar
          breadcrumbs={[
            { label: 'Dashboard', route: ROUTES.DASHBOARD },
            { label: onlyFavourites ? 'Favourites' : 'My Designs' },
          ]}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search designs, rooms, or colours..."
        />

        <main className="flex-1 min-w-0 w-full">
          <div className="w-full max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16 pt-8 sm:pt-11 lg:pt-13 pb-16 lg:pb-24 flex flex-col gap-10 lg:gap-12 min-w-0">
            {/* 1. EDITORIAL ARCHIVE MASTHEAD */}
            <header className="flex flex-col gap-8 min-w-0">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-10 min-w-0">
                <div className="flex flex-col gap-3 max-w-2xl min-w-0">
                  <motion.p
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0.12 : 0.45,
                      ease: ARCHITECTURAL_EASE,
                    }}
                    className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-light-on-surface-variant"
                  >
                    The Atelier Design Archive · {onlyFavourites ? 'Curated Favourites' : 'Private Collection'}
                  </motion.p>

                  <h1 className="font-display font-medium text-[clamp(2.25rem,4.3vw,3.5rem)] leading-[1.06] tracking-[-0.024em] text-light-on-surface text-balance">
                    <MaskedLine delay={0.04} duration={prefersReducedMotion ? 0.12 : 0.72}>
                      {onlyFavourites ? 'Favourite ' : 'Saved '}
                      <em className="italic font-normal text-light-primary">studies</em>
                      <span>.</span>
                    </MaskedLine>
                  </h1>

                  <motion.p
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0.12 : 0.55,
                      delay: prefersReducedMotion ? 0 : 0.16,
                      ease: ARCHITECTURAL_EASE,
                    }}
                    className="font-body text-[15px] sm:text-[16px] leading-[1.6] text-light-on-surface-variant max-w-[54ch] text-pretty"
                  >
                    Review, compare, rename, and reopen your interior pigment studies whenever you
                    are ready to refine a space.
                  </motion.p>
                </div>

                {/* Right Masthead Controls */}
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.12 : 0.5,
                    delay: prefersReducedMotion ? 0 : 0.22,
                    ease: ARCHITECTURAL_EASE,
                  }}
                  className="flex flex-wrap items-center gap-5 shrink-0"
                >
                  {/* Discreet Preview State Dropdown */}
                  <div className="relative" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => setStateMenuOpen((prev) => !prev)}
                      aria-expanded={stateMenuOpen}
                      aria-haspopup="menu"
                      className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-light-on-surface-variant/80 hover:text-light-on-surface border-b border-light-outline-variant/60 hover:border-light-on-surface/50 py-1.5 whitespace-nowrap cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
                    >
                      <SlidersHorizontal strokeWidth={1.5} className="w-3 h-3" aria-hidden="true" />
                      <span>Preview: {currentPreviewLabel}</span>
                    </button>

                    <AnimatePresence>
                      {stateMenuOpen && (
                        <motion.div
                          key="archive-preview-menu"
                          role="menu"
                          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                          transition={{ duration: 0.18, ease: INTERACTION_EASE }}
                          className="absolute left-0 lg:left-auto lg:right-0 mt-2 w-40 rounded-[2px] bg-light-surface border border-light-outline-variant/90 shadow-[0_14px_32px_rgba(28,28,25,0.1)] px-4 py-1.5 z-30"
                        >
                          {PREVIEW_STATES.map((st) => {
                            const selected = previewState === st.id;
                            return (
                              <button
                                key={st.id}
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setPreviewState(st.id);
                                  setStateMenuOpen(false);
                                }}
                                className={`w-full flex items-center justify-between py-2 border-b last:border-b-0 border-light-outline-variant/35 font-body text-[12.5px] cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 ${
                                  selected
                                    ? 'text-light-primary font-medium'
                                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                                }`}
                              >
                                <span>{st.label}</span>
                                {selected && (
                                  <span aria-hidden="true" className="w-1.5 h-1.5 bg-light-primary shrink-0" />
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
                    onClick={() => navigate(ROUTES.UPLOAD)}
                    className="group/new relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-[2px] bg-light-primary text-light-on-primary px-5 py-2.5 font-body text-[13px] font-medium tracking-[0.02em] whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-light-primary-container origin-left scale-x-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/new:scale-x-100"
                    />
                    <Plus strokeWidth={1.8} className="relative z-10 w-4 h-4" aria-hidden="true" />
                    <span className="relative z-10">Create New Design</span>
                  </button>
                </motion.div>
              </div>

              {/* Hairline Archive Ledger */}
              <motion.dl
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0.12 : 0.5,
                  delay: prefersReducedMotion ? 0 : 0.28,
                  ease: ARCHITECTURAL_EASE,
                }}
                className="flex flex-wrap items-baseline gap-x-8 gap-y-3 pt-4 border-t border-light-outline-variant/65"
              >
                <div className="flex items-baseline gap-2.5">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-light-on-surface-variant/80">
                    Total Projects
                  </dt>
                  <dd className="font-display text-[22px] leading-none text-light-on-surface tabular-nums">
                    {String(designs.length).padStart(2, '0')}
                  </dd>
                </div>
                <span aria-hidden="true" className="hidden sm:inline text-light-outline-variant">
                  ·
                </span>
                <div className="flex items-baseline gap-2.5">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-light-on-surface-variant/80">
                    Favourites
                  </dt>
                  <dd className="font-display text-[22px] leading-none text-light-on-surface tabular-nums">
                    {String(favCount).padStart(2, '0')}
                  </dd>
                </div>
                <span aria-hidden="true" className="hidden sm:inline text-light-outline-variant">
                  ·
                </span>
                <div className="flex items-baseline gap-2.5 min-w-0">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-light-on-surface-variant/80">
                    Last Updated
                  </dt>
                  <dd className="font-body text-[13px] font-medium text-light-on-surface truncate">
                    {lastUpdatedLabel}
                  </dd>
                </div>
              </motion.dl>
            </header>

            {/* 2. UNDERSTATED EDITORIAL FILTER & VIEW RAIL */}
            <section
              aria-label="Filter and sort saved designs"
              className="flex flex-col gap-4 border-y border-light-outline-variant/65 py-3.5 min-w-0"
            >
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 min-w-0">
                {/* Room Typographic Underline Filters */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 min-w-0">
                  {ROOM_FILTERS.map((room) => {
                    const active = roomFilter === room;
                    return (
                      <button
                        key={room}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setRoomFilter(room)}
                        className={`relative py-1 font-body text-[13px] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px] ${
                          active
                            ? 'text-light-on-surface font-medium'
                            : 'text-light-on-surface-variant hover:text-light-on-surface'
                        }`}
                      >
                        <span>{room}</span>
                        {active && (
                          <motion.span
                            layoutId="archive-room-rule"
                            transition={
                              prefersReducedMotion
                                ? { duration: 0.12 }
                                : { duration: 0.3, ease: ARCHITECTURAL_EASE }
                            }
                            aria-hidden="true"
                            className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-light-primary"
                          />
                        )}
                      </button>
                    );
                  })}

                  <span aria-hidden="true" className="hidden sm:inline h-3.5 w-px bg-light-outline-variant/65" />

                  <button
                    type="button"
                    aria-pressed={onlyFavourites}
                    onClick={() => setOnlyFavourites((p) => !p)}
                    className={`inline-flex items-center gap-1.5 py-1 font-body text-[13px] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px] ${
                      onlyFavourites
                        ? 'text-light-primary font-medium'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    <Heart
                      strokeWidth={1.5}
                      className={`w-3.5 h-3.5 ${onlyFavourites ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                    <span>Favourites</span>
                  </button>
                </div>

                {/* Right Utility Controls: mobile-only search (< sm avoids duplication with AppTopBar), sort, view switch */}
                <div className="flex flex-wrap items-center gap-4 sm:gap-5 shrink-0">
                  <div className="relative sm:hidden flex-1 min-w-[160px]">
                    <Search
                      strokeWidth={1.4}
                      className="w-3.5 h-3.5 text-light-on-surface-variant absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search designs..."
                      aria-label="Search designs"
                      className="w-full border-b border-light-outline-variant/75 bg-transparent pl-5 pr-5 py-1.5 font-body text-[12.5px] text-light-on-surface placeholder:text-light-on-surface-variant/65 focus:outline-none focus:border-light-primary"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        className="absolute right-0 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-primary cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="archive-sort-select"
                      className="font-mono text-[10px] uppercase tracking-[0.12em] text-light-on-surface-variant/80 whitespace-nowrap"
                    >
                      Sort
                    </label>
                    <select
                      id="archive-sort-select"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      aria-label="Sort designs"
                      className="bg-transparent border-b border-light-outline-variant/75 py-1 pr-2 font-body text-[12.5px] font-medium text-light-on-surface focus:outline-none focus:border-light-primary cursor-pointer"
                    >
                      {SORT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div
                    role="group"
                    aria-label="Display layout"
                    className="inline-flex items-center gap-3 pl-2 sm:border-l border-light-outline-variant/65"
                  >
                    {[
                      { id: 'grid', label: 'Grid', icon: LayoutGrid },
                      { id: 'list', label: 'List', icon: List },
                    ].map((v) => {
                      const Icon = v.icon;
                      const active = viewMode === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          aria-pressed={active}
                          aria-label={`${v.label} view`}
                          onClick={() => setViewMode(v.id)}
                          className={`relative inline-flex items-center gap-1.5 py-1 font-body text-[12.5px] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px] ${
                            active
                              ? 'text-light-primary font-medium'
                              : 'text-light-on-surface-variant hover:text-light-on-surface'
                          }`}
                        >
                          <Icon strokeWidth={1.5} className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{v.label}</span>
                          {active && (
                            <motion.span
                              layoutId="archive-view-rule"
                              transition={
                                prefersReducedMotion
                                  ? { duration: 0.12 }
                                  : { duration: 0.28, ease: ARCHITECTURAL_EASE }
                              }
                              aria-hidden="true"
                              className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-light-primary"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <AnimatePresence initial={false}>
                {hasActiveFilters && (
                  <motion.div
                    key="active-filter-strip"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: INTERACTION_EASE }}
                    className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-light-outline-variant/40 text-[12px]"
                  >
                    <span className="font-body text-light-on-surface-variant">
                      Showing{' '}
                      <strong className="font-medium text-light-on-surface tabular-nums">
                        {filteredDesigns.length}
                      </strong>{' '}
                      of <span className="tabular-nums">{designs.length}</span> designs
                      {roomFilter !== 'All' ? ` in ${roomFilter}` : ''}
                      {onlyFavourites ? ' · Favourites' : ''}
                      {searchQuery.trim() ? ` · “${searchQuery.trim()}”` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="font-body text-[12px] font-medium text-light-primary hover:text-light-on-surface border-b border-light-primary/60 hover:border-light-on-surface pb-0.5 whitespace-nowrap cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
                    >
                      Clear filters
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>

            {/* 3. ARCHIVE GALLERY STATES */}
            <AnimatePresence mode="wait" initial={false}>
              {/* STATE: LOADING */}
              {previewState === 'loading' && (
                <motion.section
                  key="archive-loading"
                  aria-label="Loading designs"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  className="flex flex-col gap-12 animate-pulse"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-8 aspect-[16/10] bg-light-surface-container-high" />
                    <div className="lg:col-span-4 flex flex-col gap-4 pt-2">
                      <div className="h-3 w-28 bg-light-surface-container-high" />
                      <div className="h-8 w-4/5 bg-light-surface-container-high" />
                      <div className="h-14 w-full bg-light-surface-container" />
                      <div className="h-px w-full bg-light-surface-container-high my-2" />
                      <div className="h-4 w-2/3 bg-light-surface-container" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                    <div className="md:col-span-7 aspect-[4/3] bg-light-surface-container-high" />
                    <div className="md:col-span-5 md:mt-12 aspect-[4/5] bg-light-surface-container-high" />
                  </div>
                </motion.section>
              )}

              {/* STATE: EMPTY */}
              {previewState === 'empty' && (
                <motion.section
                  key="archive-empty"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: ARCHITECTURAL_EASE }}
                  className="relative py-20 sm:py-24 px-6 border border-light-outline-variant/65 bg-light-surface-container-low/65 text-center flex flex-col items-center gap-4"
                >
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                    Archive · 00 Studies
                  </span>
                  <h2 className="font-display font-medium text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.12] tracking-[-0.02em] text-light-on-surface">
                    No saved designs <em className="italic font-normal text-light-primary">yet</em>
                  </h2>
                  <p className="font-body text-[15px] leading-[1.6] text-light-on-surface-variant max-w-md text-balance">
                    Upload a daylight room photograph, isolate a wall plane, and preserve your
                    favourite colour studies here.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate(ROUTES.UPLOAD)}
                    className="group/first relative overflow-hidden mt-2 inline-flex items-center justify-center gap-2 rounded-[2px] bg-light-primary text-light-on-primary px-6 py-3 font-body text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/60"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-light-primary-container origin-left scale-x-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/first:scale-x-100"
                    />
                    <Plus strokeWidth={1.8} className="relative z-10 w-4 h-4" aria-hidden="true" />
                    <span className="relative z-10">Upload Your First Room</span>
                  </button>
                </motion.section>
              )}

              {/* STATE: FILTERED EMPTY */}
              {previewState === 'gallery' && filteredDesigns.length === 0 && (
                <motion.section
                  key="archive-no-matches"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease: ARCHITECTURAL_EASE }}
                  className="py-16 px-6 border-b border-light-outline-variant/60 text-center flex flex-col items-center gap-3"
                >
                  <h2 className="font-display text-[26px] font-medium text-light-on-surface">
                    No matching designs found
                  </h2>
                  <p className="font-body text-[14.5px] text-light-on-surface-variant max-w-md">
                    Try adjusting your room filter, favourites toggle, or search query to reveal
                    more archived studies.
                  </p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-2 inline-flex items-center font-body text-[13px] font-medium text-light-primary hover:text-light-on-surface border-b border-light-primary pb-0.5 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
                  >
                    Reset Filters
                  </button>
                </motion.section>
              )}

              {/* STATE: EDITORIAL PORTFOLIO GRID */}
              {previewState === 'gallery' && filteredDesigns.length > 0 && viewMode === 'grid' && (
                <motion.section
                  key="archive-grid-view"
                  aria-label="Saved design portfolio"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: prefersReducedMotion ? 0.14 : 0.36, ease: ARCHITECTURAL_EASE }}
                  className="flex flex-col gap-16 lg:gap-20 min-w-0"
                >
                  {/* Featured Lead Monograph */}
                  {featuredDesign && (
                    <motion.article
                      layout="position"
                      className="group/lead grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start min-w-0"
                    >
                      <div className="lg:col-span-8 min-w-0">
                        <PlateAperture
                          immediate
                          delay={0.08}
                          duration={prefersReducedMotion ? 0.16 : 0.9}
                          className="aspect-[16/10] w-full overflow-hidden bg-light-surface-container-high"
                        >
                          <ArchivePlateImage
                            src={featuredDesign.img}
                            alt={featuredDesign.name}
                            hex={featuredDesign.hex}
                            tintOpacity={0.42}
                            imgClassName="group-hover/lead:scale-[1.03]"
                            onClick={() => openDetails(featuredDesign)}
                          />
                        </PlateAperture>
                      </div>

                      <div className="lg:col-span-4 flex flex-col justify-between gap-6 min-w-0 pt-0 lg:pt-1">
                        <div className="flex flex-col gap-4 min-w-0">
                          <div className="flex items-center justify-between gap-3 border-b border-light-outline-variant/65 pb-3">
                            <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-primary">
                              Featured · Plate 01
                            </span>
                            <div className="flex items-center gap-1.5">
                              {renderFavButton(featuredDesign)}
                              {renderActionMenu(featuredDesign)}
                            </div>
                          </div>

                          <div className="min-w-0">
                            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface-variant/80">
                              {featuredDesign.room}
                            </p>
                            <button
                              type="button"
                              onClick={() => openDetails(featuredDesign)}
                              className="mt-1.5 text-left w-full font-display font-medium text-[clamp(1.65rem,2.6vw,2.2rem)] leading-[1.12] tracking-[-0.02em] text-light-on-surface hover:text-light-primary transition-colors duration-200 cursor-pointer break-words focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
                            >
                              {featuredDesign.name}
                            </button>
                          </div>

                          {/* Colour Specimen Plate */}
                          <div className="pt-2 flex flex-col gap-2.5">
                            <div
                              className="w-full h-14 border border-black/8 transition-colors duration-300"
                              style={{ backgroundColor: featuredDesign.hex }}
                              aria-hidden="true"
                            />
                            <div className="flex flex-wrap items-baseline justify-between gap-2 min-w-0">
                              <span className="font-headline italic text-[17px] text-light-on-surface truncate">
                                {featuredDesign.colour}
                              </span>
                              <span className="font-mono text-[11.5px] text-light-on-surface-variant tabular-nums">
                                {featuredDesign.hex}
                              </span>
                            </div>
                          </div>

                          {/* Hairline Record Metadata */}
                          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 py-4 border-y border-light-outline-variant/55">
                            <div className="flex flex-col gap-0.5 min-w-0">
                              <dt className="font-mono text-[10px] uppercase tracking-[0.13em] text-light-on-surface-variant/75">
                                Finish
                              </dt>
                              <dd className="font-body text-[13px] font-medium text-light-on-surface">
                                {featuredDesign.finish}
                              </dd>
                            </div>
                            <div className="flex flex-col gap-0.5 min-w-0">
                              <dt className="font-mono text-[10px] uppercase tracking-[0.13em] text-light-on-surface-variant/75">
                                Modified
                              </dt>
                              <dd className="font-body text-[13px] font-medium text-light-on-surface truncate">
                                {featuredDesign.modified}
                              </dd>
                            </div>
                          </dl>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                          <button
                            type="button"
                            onClick={() => handleOpenInStudio(featuredDesign)}
                            className="group/open relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-[2px] bg-light-primary text-light-on-primary px-5 py-2.5 font-body text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/60"
                          >
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 bg-light-primary-container origin-left scale-x-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/open:scale-x-100"
                            />
                            <span className="relative z-10">Open Studio</span>
                            <ArrowRight
                              strokeWidth={1.7}
                              className="relative z-10 w-3.5 h-3.5 transition-transform duration-200 group-hover/open:translate-x-1"
                              aria-hidden="true"
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => openDetails(featuredDesign)}
                            className="inline-flex items-center gap-1.5 font-body text-[13px] font-medium text-light-on-surface hover:text-light-primary border-b border-light-outline-variant hover:border-light-primary pb-0.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
                          >
                            <span>Inspect Plate</span>
                          </button>
                        </div>
                      </div>
                    </motion.article>
                  )}

                  {/* Asymmetrical Remaining Archive */}
                  {secondaryRows.length > 0 && (
                    <div className="flex flex-col gap-14 lg:gap-20 min-w-0">
                      <HairlineRule />

                      {secondaryRows.map(({ items, rowIndex, startNum }) => {
                        if (items.length === 1) {
                          return (
                            <div
                              key={`row-${rowIndex}`}
                              className="grid grid-cols-1 md:grid-cols-12 gap-8 min-w-0"
                            >
                              {renderSecondaryStudy(
                                items[0],
                                String(startNum).padStart(2, '0'),
                                'aspect-[16/10]',
                                'md:col-span-8',
                              )}
                            </div>
                          );
                        }

                        const flip = rowIndex % 2 === 1;
                        return (
                          <div
                            key={`row-${rowIndex}`}
                            className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 lg:gap-12 items-start min-w-0"
                          >
                            {flip ? (
                              <>
                                {renderSecondaryStudy(
                                  items[0],
                                  String(startNum).padStart(2, '0'),
                                  'aspect-[4/5]',
                                  'md:col-span-5 md:mt-10',
                                )}
                                {renderSecondaryStudy(
                                  items[1],
                                  String(startNum + 1).padStart(2, '0'),
                                  'aspect-[4/3]',
                                  'md:col-span-7',
                                )}
                              </>
                            ) : (
                              <>
                                {renderSecondaryStudy(
                                  items[0],
                                  String(startNum).padStart(2, '0'),
                                  'aspect-[4/3]',
                                  'md:col-span-7',
                                )}
                                {renderSecondaryStudy(
                                  items[1],
                                  String(startNum + 1).padStart(2, '0'),
                                  'aspect-[4/5]',
                                  'md:col-span-5 md:mt-14',
                                )}
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </motion.section>
              )}

              {/* STATE: EDITORIAL INDEX LIST VIEW (Full parity with Grid, zero horizontal table blowout) */}
              {previewState === 'gallery' && filteredDesigns.length > 0 && viewMode === 'list' && (
                <motion.section
                  key="archive-list-view"
                  aria-label="Saved design index"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: prefersReducedMotion ? 0.14 : 0.32, ease: ARCHITECTURAL_EASE }}
                  className="flex flex-col border-t border-light-outline-variant/65 divide-y divide-light-outline-variant/50 min-w-0"
                >
                  {/* Column Headers (desktop) */}
                  <div
                    aria-hidden="true"
                    className="hidden lg:grid lg:grid-cols-12 gap-4 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-light-on-surface-variant/75"
                  >
                    <span className="lg:col-span-4">Project</span>
                    <span className="lg:col-span-2">Room</span>
                    <span className="lg:col-span-3">Pigment Specimen</span>
                    <span className="lg:col-span-1">Modified</span>
                    <span className="lg:col-span-2 text-right">Actions</span>
                  </div>

                  {filteredDesigns.map((design, idx) => (
                    <motion.article
                      key={design.id}
                      layout="position"
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: prefersReducedMotion ? 0.12 : 0.32,
                        delay: prefersReducedMotion ? 0 : Math.min(idx * 0.03, 0.24),
                        ease: ARCHITECTURAL_EASE,
                      }}
                      className="group/row py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center hover:bg-light-surface-container-low/45 transition-colors duration-200 px-1 sm:px-2 -mx-1 sm:-mx-2 min-w-0"
                    >
                      {/* Project Thumbnail + Title */}
                      <div className="lg:col-span-4 flex items-center gap-4 min-w-0">
                        <span className="hidden sm:inline font-mono text-[10.5px] text-light-on-surface-variant/65 tabular-nums w-5 shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="w-20 h-14 shrink-0 overflow-hidden bg-light-surface-container-high">
                          <ArchivePlateImage
                            src={design.img}
                            alt={design.name}
                            hex={design.hex}
                            tintOpacity={0.4}
                            imgClassName="group-hover/row:scale-[1.06]"
                            onClick={() => openDetails(design)}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => openDetails(design)}
                            className="text-left w-full font-display font-medium text-[17px] leading-snug text-light-on-surface hover:text-light-primary truncate cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
                            title={design.name}
                          >
                            {design.name}
                          </button>
                          <p className="lg:hidden font-mono text-[10.5px] text-light-on-surface-variant mt-0.5 truncate">
                            {design.room} · {design.finish} · {design.modified}
                          </p>
                        </div>
                      </div>

                      {/* Room (desktop) */}
                      <div className="hidden lg:block lg:col-span-2 font-body text-[13px] text-light-on-surface-variant truncate">
                        {design.room}
                      </div>

                      {/* Pigment Specimen */}
                      <div className="lg:col-span-3 flex items-center gap-2.5 min-w-0">
                        <span
                          aria-hidden="true"
                          className="w-5 h-5 shrink-0 border border-black/10"
                          style={{ backgroundColor: design.hex }}
                        />
                        <div className="min-w-0">
                          <span className="font-body text-[13px] font-medium text-light-on-surface block truncate">
                            {design.colour}
                          </span>
                          <span className="font-mono text-[10.5px] text-light-on-surface-variant tabular-nums">
                            {design.hex} · {design.finish}
                          </span>
                        </div>
                      </div>

                      {/* Modified (desktop) */}
                      <div className="hidden lg:block lg:col-span-1 font-body text-[12px] text-light-on-surface-variant truncate">
                        {design.modified}
                      </div>

                      {/* Actions — Full Parity */}
                      <div className="lg:col-span-2 flex items-center lg:justify-end gap-1.5 shrink-0">
                        {renderFavButton(design)}
                        <button
                          type="button"
                          onClick={() => openDetails(design)}
                          title="View Design"
                          aria-label={`View ${design.name}`}
                          className="w-8 h-8 inline-flex items-center justify-center rounded-[2px] border border-light-outline-variant/70 text-light-on-surface-variant hover:border-light-on-surface/50 hover:text-light-on-surface cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45"
                        >
                          <Eye strokeWidth={1.5} className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenInStudio(design)}
                          title="Open in Studio"
                          aria-label={`Open ${design.name} in Studio`}
                          className="w-8 h-8 inline-flex items-center justify-center rounded-[2px] border border-light-outline-variant/70 text-light-on-surface-variant hover:border-light-primary hover:text-light-primary cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45"
                        >
                          <Edit3 strokeWidth={1.5} className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        {renderActionMenu(design, 'list-responsive')}
                      </div>
                    </motion.article>
                  ))}
                </motion.section>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Floating Non-Shifting Toast Notification */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            key="archive-toast"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: 0.22, ease: ARCHITECTURAL_EASE }}
            className="fixed bottom-5 right-5 z-50 max-w-[calc(100vw-2.5rem)] shadow-[0_14px_34px_rgba(28,28,25,0.14)]"
          >
            <ToastBanner message={toastMsg} onDismiss={() => setToastMsg('')} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Project Detail Presentation Modal */}
      <AnimatePresence>
        {detailDesign && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
            <motion.div
              key="detail-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: INTERACTION_EASE }}
              className="fixed inset-0 bg-dark-surface/55 backdrop-blur-[2px]"
              onClick={() => setDetailDesign(null)}
              aria-hidden="true"
            />

            <motion.div
              key="detail-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="detail-dialog-title"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.99 }}
              transition={{ duration: prefersReducedMotion ? 0.14 : 0.3, ease: ARCHITECTURAL_EASE }}
              className="relative z-10 w-full max-w-4xl max-h-[90dvh] rounded-[2px] bg-light-surface border border-light-outline-variant/85 shadow-[0_28px_72px_rgba(28,28,25,0.22)] flex flex-col overflow-hidden"
            >
              {/* Modal Top Bar */}
              <div className="shrink-0 px-5 sm:px-7 py-4 border-b border-light-outline-variant/60 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-light-on-surface-variant">
                    Archive Entry · {detailDesign.room}
                  </p>
                  <h2
                    id="detail-dialog-title"
                    className="font-display font-medium text-[20px] sm:text-[24px] leading-tight text-light-on-surface truncate"
                  >
                    {detailDesign.name}
                  </h2>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {renderFavButton(detailDesign)}
                  <button
                    type="button"
                    onClick={() => setDetailDesign(null)}
                    aria-label="Close project details"
                    className="w-8 h-8 inline-flex items-center justify-center rounded-[2px] border border-light-outline-variant/70 text-light-on-surface-variant hover:border-light-primary hover:text-light-primary cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/50"
                  >
                    <X strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Scroll-safe Exhibition Body */}
              <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
                {/* Large Room Photograph */}
                <div className="lg:col-span-8 flex flex-col bg-light-surface-container-low/60 border-b lg:border-b-0 lg:border-r border-light-outline-variant/55">
                  <div className="relative aspect-[16/10] lg:aspect-auto lg:flex-1 lg:min-h-[360px] w-full overflow-hidden bg-light-surface-container-high">
                    <ArchivePlateImage
                      src={detailDesign.img}
                      alt={detailDesign.name}
                      hex={detailDesign.hex}
                      showTint={detailShowPainted}
                      tintOpacity={0.52}
                    />
                  </div>

                  {/* Painted / Original Toggle Bar */}
                  <div className="shrink-0 px-5 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 border-t border-light-outline-variant/50 bg-light-surface">
                    <div
                      role="group"
                      aria-label="Preview mode"
                      className="inline-flex items-center gap-5"
                    >
                      {[
                        { label: 'Painted', value: true },
                        { label: 'Original', value: false },
                      ].map((opt) => {
                        const active = detailShowPainted === opt.value;
                        return (
                          <button
                            key={opt.label}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setDetailShowPainted(opt.value)}
                            className={`relative py-1 font-body text-[12.5px] whitespace-nowrap cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px] ${
                              active
                                ? 'text-light-primary font-medium'
                                : 'text-light-on-surface-variant hover:text-light-on-surface'
                            }`}
                          >
                            <span>{opt.label}</span>
                            {active && (
                              <motion.span
                                layoutId="detail-compare-rule"
                                transition={
                                  prefersReducedMotion
                                    ? { duration: 0.12 }
                                    : { duration: 0.24, ease: ARCHITECTURAL_EASE }
                                }
                                aria-hidden="true"
                                className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-light-primary"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <span className="font-mono text-[10.5px] text-light-on-surface-variant">
                      {detailShowPainted ? 'Showing applied pigment' : 'Showing original photograph'}
                    </span>
                  </div>
                </div>

                {/* Curatorial Accession Sheet */}
                <div className="lg:col-span-4 p-5 sm:p-6 flex flex-col justify-between gap-6">
                  <div className="flex flex-col gap-5">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-light-on-surface-variant/75 mb-2">
                        Colour Specimen
                      </p>
                      <div
                        className="w-full h-24 border border-black/10 transition-colors duration-300"
                        style={{ backgroundColor: detailDesign.hex }}
                        aria-hidden="true"
                      />
                      <div className="flex items-baseline justify-between gap-2 mt-2.5">
                        <span className="font-headline italic text-[19px] text-light-on-surface">
                          {detailDesign.colour}
                        </span>
                        <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                          {detailDesign.hex}
                        </span>
                      </div>
                    </div>

                    <dl className="flex flex-col divide-y divide-light-outline-variant/45 border-y border-light-outline-variant/55">
                      <div className="py-2.5 flex items-baseline justify-between gap-4">
                        <dt className="font-mono text-[10px] uppercase tracking-[0.13em] text-light-on-surface-variant/75">
                          Finish
                        </dt>
                        <dd className="font-body text-[13px] font-medium text-light-on-surface">
                          {detailDesign.finish}
                        </dd>
                      </div>
                      <div className="py-2.5 flex items-baseline justify-between gap-4">
                        <dt className="font-mono text-[10px] uppercase tracking-[0.13em] text-light-on-surface-variant/75">
                          Room
                        </dt>
                        <dd className="font-body text-[13px] font-medium text-light-on-surface">
                          {detailDesign.room}
                        </dd>
                      </div>
                      <div className="py-2.5 flex items-baseline justify-between gap-4">
                        <dt className="font-mono text-[10px] uppercase tracking-[0.13em] text-light-on-surface-variant/75">
                          Created
                        </dt>
                        <dd className="font-body text-[13px] text-light-on-surface-variant">
                          {detailDesign.created}
                        </dd>
                      </div>
                      <div className="py-2.5 flex items-baseline justify-between gap-4">
                        <dt className="font-mono text-[10px] uppercase tracking-[0.13em] text-light-on-surface-variant/75">
                          Modified
                        </dt>
                        <dd className="font-body text-[13px] text-light-on-surface-variant">
                          {detailDesign.modified}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        const target = detailDesign;
                        setDetailDesign(null);
                        handleOpenInStudio(target);
                      }}
                      className="group/edit relative overflow-hidden w-full inline-flex items-center justify-center gap-2 rounded-[2px] bg-light-primary text-light-on-primary px-5 py-3 font-body text-[13px] font-medium whitespace-nowrap cursor-pointer transition-transform duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/60"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 bg-light-primary-container origin-left scale-x-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/edit:scale-x-100"
                      />
                      <Edit3 strokeWidth={1.6} className="relative z-10 w-3.5 h-3.5" aria-hidden="true" />
                      <span className="relative z-10">Edit Design</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownload(detailDesign)}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-[2px] border border-light-outline-variant/85 bg-transparent text-light-on-surface hover:border-light-primary hover:text-light-primary px-5 py-2.5 font-body text-[13px] font-medium whitespace-nowrap cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45"
                    >
                      <Download strokeWidth={1.6} className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Rename Modal */}
      <AnimatePresence>
        {renameTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              key="rename-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: INTERACTION_EASE }}
              className="fixed inset-0 bg-dark-surface/50 backdrop-blur-[2px]"
              onClick={() => setRenameTarget(null)}
              aria-hidden="true"
            />

            <motion.form
              key="rename-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="rename-dialog-title"
              onSubmit={confirmRename}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.99 }}
              transition={{ duration: prefersReducedMotion ? 0.14 : 0.24, ease: ARCHITECTURAL_EASE }}
              className="relative z-10 w-full max-w-sm rounded-[2px] bg-light-surface border border-light-outline-variant/85 shadow-[0_24px_60px_rgba(28,28,25,0.18)] p-6 flex flex-col gap-4"
            >
              <div>
                <h3 id="rename-dialog-title" className="font-display text-[22px] font-medium text-light-on-surface">
                  Rename Project
                </h3>
                <p className="font-body text-[13px] text-light-on-surface-variant mt-1">
                  Choose a new title for this saved design.
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="rename-design-input"
                  className="font-mono text-[10px] uppercase tracking-[0.13em] text-light-on-surface-variant"
                >
                  Project title
                </label>
                <input
                  id="rename-design-input"
                  ref={renameInputRef}
                  type="text"
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  className="w-full rounded-[2px] px-3 py-2 border border-light-outline-variant bg-light-surface-container-low font-body text-[14px] text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary/30 focus:border-light-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRenameTarget(null)}
                  className="px-4 py-2 rounded-[2px] border border-light-outline-variant text-light-on-surface font-body text-[12.5px] font-medium hover:border-light-on-surface/60 whitespace-nowrap cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!renameValue.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] bg-light-primary text-light-on-primary font-body text-[12.5px] font-medium whitespace-nowrap cursor-pointer hover:bg-light-primary-container disabled:opacity-45 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/60"
                >
                  <Check strokeWidth={1.7} className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Save Name</span>
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              key="delete-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: INTERACTION_EASE }}
              className="fixed inset-0 bg-dark-surface/50 backdrop-blur-[2px]"
              onClick={() => setDeleteTarget(null)}
              aria-hidden="true"
            />

            <motion.div
              key="delete-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-dialog-title"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.99 }}
              transition={{ duration: prefersReducedMotion ? 0.14 : 0.24, ease: ARCHITECTURAL_EASE }}
              className="relative z-10 w-full max-w-sm rounded-[2px] bg-light-surface border border-light-outline-variant/85 shadow-[0_24px_60px_rgba(28,28,25,0.18)] p-6 flex flex-col gap-4"
            >
              <div>
                <h3 id="delete-dialog-title" className="font-display text-[22px] font-medium text-light-on-surface">
                  Delete Design?
                </h3>
                <p className="font-body text-[13.5px] leading-relaxed text-light-on-surface-variant mt-1.5 break-words">
                  Are you sure you want to permanently remove{' '}
                  <strong className="font-medium text-light-on-surface">
                    &ldquo;{deleteTarget.name}&rdquo;
                  </strong>
                  ? This action cannot be undone.
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 rounded-[2px] border border-light-outline-variant text-light-on-surface font-body text-[12.5px] font-medium hover:border-light-on-surface/60 whitespace-nowrap cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="px-4 py-2 rounded-[2px] bg-light-error text-white font-body text-[12.5px] font-medium whitespace-nowrap cursor-pointer hover:opacity-90 transition-opacity duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error/50"
                >
                  Delete Design
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
