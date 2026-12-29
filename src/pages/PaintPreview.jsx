import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  Undo2,
  Redo2,
  Save,
  Download,
  Search,
  Maximize2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Check,
  Sparkles,
  PaintBucket,
  Layers,
  Grid,
  MoveHorizontal,
  X,
  Palette,
  Info,
  Sliders,
} from 'lucide-react';
import { useApp, ROUTES } from '../context/AppContext.jsx';
import {
  PAINT_CATEGORIES,
  PAINT_SWATCHES,
  DUAL_TONE_SWATCHES,
} from '../data/mockData.js';
import { ToastBanner } from '../components/ToastBanner.jsx';
import { ARCHITECTURAL_EASE } from '../components/MotionPrimitives.jsx';

const FINISH_OPTIONS = [
  { id: 'Matte', label: 'Matte', desc: 'Velvety, zero-glare depth' },
  { id: 'Satin', label: 'Satin', desc: 'Soft architectural sheen' },
  { id: 'Glossy', label: 'Glossy', desc: 'Reflective lacquer finish' },
];

const PATTERN_OPTIONS = [
  { id: 'floral', label: 'Floral', desc: 'Botanical vine motif' },
  { id: 'geometric', label: 'Geometric', desc: 'Crisp diagonal weave' },
  { id: 'abstract', label: 'Abstract', desc: 'Organic tonal wash' },
  { id: 'textured', label: 'Textured', desc: 'Fine plaster grain' },
];

function getPatternStyle(patternType, scale, hex) {
  const size = Math.round(scale * 0.6) + 20;
  switch (patternType) {
    case 'floral':
      return {
        backgroundImage: `radial-gradient(circle at 25% 25%, rgba(255,255,255,0.28) 2px, transparent 3px), radial-gradient(circle at 75% 75%, rgba(255,255,255,0.22) 3px, transparent 4px), radial-gradient(circle at 50% 50%, ${hex}55 1px, transparent 10px)`,
        backgroundSize: `${size}px ${size}px`,
      };
    case 'geometric':
      return {
        backgroundImage: `repeating-linear-gradient(45deg, rgba(255,255,255,0.16) 0, rgba(255,255,255,0.16) 2px, transparent 2px, transparent ${Math.round(size / 2)}px), repeating-linear-gradient(-45deg, rgba(0,0,0,0.08) 0, rgba(0,0,0,0.08) 2px, transparent 2px, transparent ${Math.round(size / 2)}px)`,
        backgroundSize: `${size}px ${size}px`,
      };
    case 'abstract':
      return {
        backgroundImage: `radial-gradient(ellipse at 20% 40%, rgba(255,255,255,0.26) 0%, transparent 50%), radial-gradient(ellipse at 80% 70%, rgba(0,0,0,0.16) 0%, transparent 55%), linear-gradient(120deg, rgba(255,255,255,0.12) 0%, transparent 60%)`,
        backgroundSize: `${size * 2.4}px ${size * 2.4}px`,
      };
    case 'textured':
    default:
      return {
        backgroundImage: `repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 3px), repeating-linear-gradient(90deg, rgba(0,0,0,0.05) 0px, rgba(0,0,0,0.05) 1px, transparent 1px, transparent 4px)`,
        backgroundSize: `${Math.max(12, Math.round(size / 2))}px ${Math.max(12, Math.round(size / 2))}px`,
      };
  }
}

export default function PaintPreview() {
  const { navigate, activeProject, setActiveProject, saveCurrentDesign } = useApp();
  const prefersReducedMotion = useReducedMotion();

  const initialSwatch = {
    name: activeProject.selectedColour?.name || 'Sage Mist',
    hex: activeProject.selectedColour?.hex || '#A3B09A',
  };

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [pendingSwatch, setPendingSwatch] = useState(initialSwatch);
  const [appliedSwatch, setAppliedSwatch] = useState(initialSwatch);

  const [viewMode, setViewMode] = useState('painted'); // 'original' | 'painted' | 'split'
  const [splitPosition, setSplitPosition] = useState(52);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);

  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [opacity, setOpacity] = useState(72);
  const [brightness, setBrightness] = useState(0);
  const [intensity, setIntensity] = useState(95);
  const [finish, setFinish] = useState(activeProject.finish || 'Matte');

  const [designMode, setDesignMode] = useState('solid'); // 'solid' | 'dual' | 'pattern'
  const [dualSwatch, setDualSwatch] = useState(DUAL_TONE_SWATCHES[0]);
  const [dualOrientation, setDualOrientation] = useState('horizontal'); // 'horizontal' | 'vertical'
  const [patternType, setPatternType] = useState('textured');
  const [patternScale, setPatternScale] = useState(50);

  const [history, setHistory] = useState([
    {
      swatch: initialSwatch,
      opacity: 72,
      brightness: 0,
      intensity: 95,
      finish: activeProject.finish || 'Matte',
      designMode: 'solid',
      dualSwatch: DUAL_TONE_SWATCHES[0],
      dualOrientation: 'horizontal',
      patternType: 'textured',
      patternScale: 50,
    },
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [downloadFormat, setDownloadFormat] = useState('PNG');
  const [toast, setToast] = useState(null);

  const previewFrameRef = useRef(null);
  const canvasBoxRef = useRef(null);

  const showToast = (message, tone = 'success') => {
    setToast({ message, tone });
  };

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const pushHistory = (nextState) => {
    setHistory((prev) => {
      const sliced = prev.slice(0, historyIndex + 1);
      return [...sliced, nextState];
    });
    setHistoryIndex((prev) => prev + 1);
  };

  const applySnapshot = (snap) => {
    setAppliedSwatch(snap.swatch);
    setPendingSwatch(snap.swatch);
    setOpacity(snap.opacity);
    setBrightness(snap.brightness);
    setIntensity(snap.intensity);
    setFinish(snap.finish);
    setDesignMode(snap.designMode);
    setDualSwatch(snap.dualSwatch);
    setDualOrientation(snap.dualOrientation);
    setPatternType(snap.patternType);
    setPatternScale(snap.patternScale);
  };

  const handleUndo = () => {
    if (historyIndex <= 0) return;
    const nextIdx = historyIndex - 1;
    setHistoryIndex(nextIdx);
    applySnapshot(history[nextIdx]);
    showToast('Undid last colour change', 'info');
  };

  const handleRedo = () => {
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    setHistoryIndex(nextIdx);
    applySnapshot(history[nextIdx]);
    showToast('Redid colour change', 'info');
  };

  const handleApplyColour = (swatchOverride) => {
    const nextSwatch = swatchOverride || pendingSwatch;
    setPendingSwatch(nextSwatch);
    setAppliedSwatch(nextSwatch);
    setActiveProject((prev) => ({
      ...prev,
      selectedColour: nextSwatch,
      finish,
    }));
    pushHistory({
      swatch: nextSwatch,
      opacity,
      brightness,
      intensity,
      finish,
      designMode,
      dualSwatch,
      dualOrientation,
      patternType,
      patternScale,
    });
    showToast(`Applied ${nextSwatch.name} (${nextSwatch.hex}) to selected wall.`);
  };

  const handleFinishChange = (nextFinish) => {
    setFinish(nextFinish);
    setActiveProject((prev) => ({ ...prev, finish: nextFinish }));
    pushHistory({
      swatch: appliedSwatch,
      opacity,
      brightness,
      intensity,
      finish: nextFinish,
      designMode,
      dualSwatch,
      dualOrientation,
      patternType,
      patternScale,
    });
  };

  const handleReset = () => {
    const base = {
      swatch: initialSwatch,
      opacity: 72,
      brightness: 0,
      intensity: 95,
      finish: 'Matte',
      designMode: 'solid',
      dualSwatch: DUAL_TONE_SWATCHES[0],
      dualOrientation: 'horizontal',
      patternType: 'textured',
      patternScale: 50,
    };
    applySnapshot(base);
    setZoom(1);
    setViewMode('painted');
    pushHistory(base);
    showToast('Preview reset to initial settings.', 'info');
  };

  const handleSaveDesign = () => {
    const saved = saveCurrentDesign({
      name: activeProject.name || 'Living Room Makeover',
      colour: appliedSwatch.name,
      hex: appliedSwatch.hex,
      finish,
      img: activeProject.image,
      room: activeProject.roomType,
    });
    showToast(`Saved "${saved.name}" with ${appliedSwatch.name} to My Designs.`);
  };

  const handleDownloadConfirm = () => {
    setShowDownloadModal(false);
    showToast(`Exported ${activeProject.name || 'room-preview'}.${downloadFormat.toLowerCase()} (High Resolution).`);
  };

  const toggleFullscreen = () => {
    if (!previewFrameRef.current) return;
    if (!document.fullscreenElement) {
      previewFrameRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (!showDownloadModal) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowDownloadModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showDownloadModal]);

  useEffect(() => {
    if (!isDraggingSplit) return undefined;
    const handleMove = (e) => {
      if (!canvasBoxRef.current) return;
      const rect = canvasBoxRef.current.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const pct = Math.max(5, Math.min(95, ((clientX - rect.left) / rect.width) * 100));
      setSplitPosition(pct);
    };
    const handleUp = () => setIsDraggingSplit(false);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('touchmove', handleMove);
    window.addEventListener('touchend', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleUp);
    };
  }, [isDraggingSplit]);

  const filteredSwatches = PAINT_SWATCHES.filter((sw) => {
    const matchesCategory = selectedCategory === 'All' || sw.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery = !q || sw.name.toLowerCase().includes(q) || sw.hex.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  const sheenOverlayStyle =
    finish === 'Glossy'
      ? {
          backgroundImage:
            'linear-gradient(125deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.08) 38%, rgba(255,255,255,0) 60%, rgba(255,255,255,0.22) 100%)',
          mixBlendMode: 'screen',
        }
      : finish === 'Satin'
      ? {
          backgroundImage:
            'linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 55%, rgba(255,255,255,0.12) 100%)',
          mixBlendMode: 'soft-light',
        }
      : null;

  const paintFilterStyle = {
    filter: `brightness(${100 + brightness}%) saturate(${intensity}%)`,
  };

  const renderPaintLayers = () => (
    <>
      <div
        className="wall-mask-region absolute inset-0 transition-[background-color,opacity,filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none"
        style={{
          backgroundColor: appliedSwatch.hex,
          opacity: opacity / 100,
          mixBlendMode: 'multiply',
          ...paintFilterStyle,
        }}
      />
      {designMode === 'dual' && (
        <div
          className="wall-mask-region absolute inset-0 transition-[background-color,opacity,filter,clip-path] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none"
          style={{
            backgroundColor: dualSwatch.hex,
            opacity: (opacity / 100) * 0.92,
            mixBlendMode: 'multiply',
            clipPath:
              dualOrientation === 'horizontal'
                ? 'polygon(30.5% 32%, 73% 32%, 73% 55%, 30.5% 55%)'
                : 'polygon(52% 5.5%, 73% 5.5%, 73% 55%, 52% 55%)',
            ...paintFilterStyle,
          }}
        />
      )}
      {designMode === 'pattern' && (
        <div
          className="wall-mask-region absolute inset-0 pointer-events-none transition-[opacity,background-size] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            ...getPatternStyle(patternType, patternScale, appliedSwatch.hex),
            opacity: Math.min(0.88, (opacity / 100) * 0.95),
          }}
        />
      )}
      {sheenOverlayStyle && (
        <div
          className="wall-mask-region absolute inset-0 pointer-events-none transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            ...sheenOverlayStyle,
            opacity: Math.min(0.85, opacity / 100),
          }}
        />
      )}
    </>
  );

  return (
    <div className="min-h-screen bg-light-background text-light-on-background font-body flex flex-col">
      <AnimatePresence>
        {toast && (
          <motion.div
            key="paint-preview-toast"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            transition={{ duration: 0.2, ease: ARCHITECTURAL_EASE }}
            className="fixed bottom-4 right-4 z-50 max-w-sm shadow-lg"
          >
            <ToastBanner
              message={toast.message}
              onDismiss={() => setToast(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 h-16 bg-light-surface-container-lowest/95 backdrop-blur border-b border-light-outline-variant/60 px-4 lg:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate(ROUTES.DASHBOARD)}
            className="flex items-center gap-2 shrink-0 group cursor-pointer"
          >
            <span className="w-8 h-8 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm">
              <Palette className="w-4 h-4" />
            </span>
            <span className="font-display text-lg font-semibold tracking-tight hidden sm:inline group-hover:text-light-primary transition-colors">
              Smart Wall
            </span>
          </button>

          <span className="text-light-outline-variant hidden md:inline">/</span>

          <div className="min-w-0 hidden md:block">
            <p className="text-sm font-semibold truncate">{activeProject.name}</p>
            <p className="text-xs text-light-on-surface-variant truncate">
              {activeProject.roomType} · Paint &amp; Colour Preview
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate(ROUTES.WALL_SELECTION)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container text-xs font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Wall Selection
          </button>

          <div className="flex items-center border border-light-outline-variant rounded-DEFAULT overflow-hidden bg-light-surface-container-lowest">
            <button
              type="button"
              onClick={handleUndo}
              disabled={historyIndex <= 0}
              title="Undo"
              className="p-2 hover:bg-light-surface-container disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <div className="w-px h-5 bg-light-outline-variant/60" />
            <button
              type="button"
              onClick={handleRedo}
              disabled={historyIndex >= history.length - 1}
              title="Redo"
              className="p-2 hover:bg-light-surface-container disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleSaveDesign}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container text-xs font-semibold transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Save Design</span>
          </button>

          <button
            type="button"
            onClick={() => setShowDownloadModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-DEFAULT bg-light-primary text-light-on-primary hover:opacity-90 text-xs font-semibold shadow-sm transition-opacity cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Download Preview</span>
          </button>
        </div>
      </header>

      {/* Progress Strip */}
      <div className="bg-light-surface-container-low border-b border-light-outline-variant/50 px-4 lg:px-6 py-2.5">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4 text-xs font-semibold">
            <button
              type="button"
              onClick={() => navigate(ROUTES.UPLOAD)}
              className="flex items-center gap-1.5 text-success cursor-pointer hover:underline"
            >
              <span className="w-5 h-5 rounded-full bg-success text-white flex items-center justify-center">
                <Check className="w-3 h-3" />
              </span>
              Upload Room
            </button>
            <span className="w-6 h-px bg-light-outline-variant" />
            <button
              type="button"
              onClick={() => navigate(ROUTES.WALL_SELECTION)}
              className="flex items-center gap-1.5 text-success cursor-pointer hover:underline"
            >
              <span className="w-5 h-5 rounded-full bg-success text-white flex items-center justify-center">
                <Check className="w-3 h-3" />
              </span>
              Select Wall
            </button>
            <span className="w-6 h-px bg-light-primary" />
            <div className="flex items-center gap-1.5 text-light-primary">
              <span className="w-5 h-5 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center text-[11px]">
                3
              </span>
              Paint Preview
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-light-on-surface-variant">
            <Info className="w-3.5 h-3.5 text-light-primary shrink-0" />
            <span>
              Selected wall masked &amp; calibrated for natural daylight. Try split mode to compare.
            </span>
          </div>
        </div>
      </div>

      {/* Main 3-Column Studio Workspace */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)_320px] lg:items-start gap-4 p-4 lg:p-5">
        {/* Left Panel: Paint Library */}
        <aside className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-4 flex flex-col lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-6.25rem)]">
          <div className="shrink-0 flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-semibold">Paint Library</h2>
            <span className="text-[11px] font-mono text-light-on-surface-variant bg-light-surface-container px-2 py-0.5 rounded-sm">
              {filteredSwatches.length} shades
            </span>
          </div>

          <div className="shrink-0 relative mb-3">
            <Search className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search colour or HEX..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low focus:outline-none focus:ring-2 focus:ring-light-primary/30 focus:border-light-primary"
            />
          </div>

          <div className="shrink-0 flex flex-wrap gap-1.5 mb-3">
            {PAINT_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative px-2.5 py-1 rounded-sm text-[11px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    active
                      ? 'text-light-on-primary'
                      : 'bg-light-surface-container text-light-on-surface-variant hover:bg-light-surface-container-high'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="paint-preview-category-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-sm bg-light-primary"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 min-h-0 lg:overflow-y-auto pr-1 grid grid-cols-2 gap-2.5 content-start">
            {filteredSwatches.map((swatch) => {
              const isSelected = pendingSwatch.hex === swatch.hex;
              const isApplied = appliedSwatch.hex === swatch.hex;
              const isPendingOnly = isSelected && !isApplied;
              return (
                <button
                  key={swatch.name}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleApplyColour(swatch)}
                  className={`group relative text-left rounded-md border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-1 ${
                    isSelected
                      ? 'border-light-primary/40 shadow-sm'
                      : 'border-light-outline-variant/60 hover:border-light-primary/60'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="paint-preview-pending-ring"
                      transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                      aria-hidden="true"
                      className={`pointer-events-none absolute -inset-[1px] z-10 rounded-md ${
                        isPendingOnly
                          ? 'border-2 border-dashed border-light-primary/80'
                          : 'border-2 border-light-primary ring-2 ring-light-primary/20'
                      }`}
                    />
                  )}
                  <div
                    className="h-16 relative overflow-hidden rounded-t-[5px]"
                    style={{ backgroundColor: swatch.hex }}
                  >
                    <AnimatePresence initial={false}>
                      {isApplied && (
                        <motion.span
                          key="applied-check"
                          layoutId="paint-preview-applied-badge"
                          initial={{ opacity: 0, scale: 0.75 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.75 }}
                          transition={{ duration: 0.18, ease: ARCHITECTURAL_EASE }}
                          title="Applied to wall"
                          className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-white/95 text-light-primary flex items-center justify-center shadow-sm"
                        >
                          <Check className="w-3 h-3" aria-hidden="true" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                    {isPendingOnly && (
                      <span className="absolute bottom-1 left-1.5 rounded-sm bg-black/55 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white">
                        Selected
                      </span>
                    )}
                  </div>
                  <div className="p-2 rounded-b-[5px] bg-light-surface-container-lowest">
                    <p className="text-xs font-semibold truncate">{swatch.name}</p>
                    <p className="text-[10px] font-mono text-light-on-surface-variant">
                      {swatch.hex}
                    </p>
                  </div>
                </button>
              );
            })}
            {filteredSwatches.length === 0 && (
              <div className="col-span-2 py-8 text-center text-xs text-light-on-surface-variant">
                No paint colours match &ldquo;{searchQuery}&rdquo;.
              </div>
            )}
          </div>
        </aside>

        {/* Center Canvas Area */}
        <section
          ref={previewFrameRef}
          className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-3 sm:p-4 flex flex-col gap-3"
        >
          {/* Canvas Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-light-outline-variant/50">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-light-secondary-container text-light-on-secondary-container text-[11px] font-semibold">
                <Sparkles className="w-3 h-3" />
                Live Preview
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-light-surface-container text-xs font-medium">
                <span
                  className="w-3 h-3 rounded-sm border border-black/10 transition-colors duration-300"
                  style={{ backgroundColor: appliedSwatch.hex }}
                />
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={appliedSwatch.hex}
                    initial={{ opacity: 0, y: 2 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -2 }}
                    transition={{ duration: 0.16, ease: ARCHITECTURAL_EASE }}
                    className="inline-flex items-center gap-1.5"
                  >
                    <span>{appliedSwatch.name}</span>
                    <span className="font-mono text-[10px] text-light-on-surface-variant">
                      {appliedSwatch.hex}
                    </span>
                  </motion.span>
                </AnimatePresence>
              </span>
            </div>

            <div className="flex items-center gap-1 bg-light-surface-container p-1 rounded-DEFAULT">
              {[
                { id: 'original', label: 'Original' },
                { id: 'painted', label: 'Painted' },
                { id: 'split', label: 'Split Compare' },
              ].map((mode) => {
                const isActive = viewMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setViewMode(mode.id)}
                    className={`relative px-2.5 py-1 rounded-sm text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                      isActive
                        ? 'text-light-primary'
                        : 'text-light-on-surface-variant hover:text-light-on-background'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="paint-preview-view-mode"
                        transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-sm bg-light-surface-container-lowest shadow-sm"
                      />
                    )}
                    <span className="relative z-10 whitespace-nowrap">{mode.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.1).toFixed(1))))}
                title="Zoom Out"
                className="p-1.5 rounded-sm hover:bg-light-surface-container cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-[11px] font-mono w-10 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.1).toFixed(1))))}
                title="Zoom In"
                className="p-1.5 rounded-sm hover:bg-light-surface-container cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                title="Reset Zoom"
                className="p-1.5 rounded-sm hover:bg-light-surface-container cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                title="Toggle Fullscreen"
                className="p-1.5 rounded-sm hover:bg-light-surface-container cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Room Image Container */}
          <div className="relative flex-1 min-h-[380px] sm:min-h-[460px] rounded-md overflow-hidden bg-light-surface-container-high flex items-center justify-center">
            <div
              ref={canvasBoxRef}
              className="relative w-full h-full select-none transition-transform duration-150"
              style={{ transform: `scale(${zoom})` }}
            >
              <img
                src={activeProject.image}
                alt={activeProject.name}
                className="w-full h-full object-cover min-h-[380px] sm:min-h-[460px] max-h-[620px]"
                draggable={false}
              />

              {/* Painted mode */}
              <AnimatePresence initial={false}>
                {viewMode === 'painted' && (
                  <motion.div
                    key="view-painted-layer"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.24, ease: ARCHITECTURAL_EASE }}
                    className="absolute inset-0 pointer-events-none"
                  >
                    {renderPaintLayers()}
                  </motion.div>
                )}

                {/* Split compare mode */}
                {viewMode === 'split' && (
                  <motion.div
                    key="view-split-layer"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22, ease: ARCHITECTURAL_EASE }}
                    className="absolute inset-0"
                  >
                    <div
                      className="absolute inset-0 overflow-hidden pointer-events-none"
                      style={{ clipPath: `inset(0 0 0 ${splitPosition}%)` }}
                    >
                      {renderPaintLayers()}
                    </div>

                    {/* Labels */}
                    <span className="absolute top-3 left-3 px-2 py-0.5 rounded-sm bg-black/60 text-white text-[11px] font-semibold pointer-events-none">
                      Before
                    </span>
                    <span className="absolute top-3 right-3 px-2 py-0.5 rounded-sm bg-light-primary/90 text-white text-[11px] font-semibold pointer-events-none transition-colors duration-300">
                      After · {appliedSwatch.name}
                    </span>

                    {/* Drag Divider */}
                    <div
                      role="slider"
                      aria-label="Before and after split comparison"
                      aria-valuemin={5}
                      aria-valuemax={95}
                      aria-valuenow={Math.round(splitPosition)}
                      tabIndex={0}
                      onMouseDown={() => setIsDraggingSplit(true)}
                      onTouchStart={() => setIsDraggingSplit(true)}
                      className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.4)] cursor-ew-resize z-10"
                      style={{ left: `${splitPosition}%` }}
                    >
                      <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-white text-light-on-background shadow-lg border border-light-outline-variant flex items-center justify-center transition-transform duration-150 hover:scale-105">
                        <MoveHorizontal className="w-4 h-4" />
                      </div>
                    </div>
                  </motion.div>
                )}

                {viewMode === 'original' && (
                  <motion.span
                    key="view-original-badge"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2, ease: ARCHITECTURAL_EASE }}
                    className="absolute top-3 left-3 px-2.5 py-1 rounded-sm bg-black/65 text-white text-[11px] font-semibold pointer-events-none"
                  >
                    Original Unpainted Room
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Split Scrub Slider (visible in split mode) */}
          <AnimatePresence initial={false}>
            {viewMode === 'split' && (
              <motion.div
                key="split-scrub-bar"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: ARCHITECTURAL_EASE }}
                className="flex items-center gap-3 px-1"
              >
                <span className="text-[11px] font-semibold text-light-on-surface-variant">
                  Original
                </span>
                <input
                  type="range"
                  min={5}
                  max={95}
                  value={splitPosition}
                  onChange={(e) => setSplitPosition(Number(e.target.value))}
                  className="flex-1 accent-[#98331D] cursor-pointer"
                />
                <span className="text-[11px] font-semibold text-light-primary tabular-nums">
                  Painted ({Math.round(100 - splitPosition)}%)
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom Canvas Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/50">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate(ROUTES.WALL_SELECTION)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant text-xs font-semibold hover:bg-light-surface-container cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Wall Selection
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant text-xs font-semibold hover:bg-light-surface-container cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Changes
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowDownloadModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download Image
              </button>
              <button
                type="button"
                onClick={handleSaveDesign}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-DEFAULT bg-light-primary text-light-on-primary hover:opacity-90 text-xs font-semibold cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save Design
              </button>
            </div>
          </div>
        </section>

        {/* Right Panel: Adjustment Controls */}
        <aside className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-4 flex flex-col gap-5 lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-6.25rem)] lg:overflow-y-auto">
          {/* Selected vs Applied */}
          <div>
            <h2 className="font-display text-lg font-semibold mb-3 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-light-primary" />
              Colour Controls
            </h2>

            <div className="grid grid-cols-2 gap-2.5 mb-3">
              <div
                className={`p-2 rounded-md border transition-colors duration-200 bg-light-surface-container-low ${
                  pendingSwatch.hex !== appliedSwatch.hex
                    ? 'border-dashed border-light-primary/70'
                    : 'border-light-outline-variant/60'
                }`}
              >
                <div
                  className="h-9 rounded-sm mb-1.5 border border-black/10 transition-colors duration-300"
                  style={{ backgroundColor: pendingSwatch.hex }}
                />
                <div className="flex items-center justify-between gap-1">
                  <p className="text-[10px] uppercase tracking-wider text-light-on-surface-variant font-semibold">
                    Selected
                  </p>
                  <AnimatePresence initial={false}>
                    {pendingSwatch.hex !== appliedSwatch.hex && (
                      <motion.span
                        key="pending-tag"
                        initial={{ opacity: 0, x: 4 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 4 }}
                        transition={{ duration: 0.16, ease: ARCHITECTURAL_EASE }}
                        className="text-[9px] font-medium text-light-primary"
                      >
                        Pending
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={pendingSwatch.name}
                    initial={{ opacity: 0, y: 2 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -2 }}
                    transition={{ duration: 0.14, ease: ARCHITECTURAL_EASE }}
                    className="text-xs font-semibold truncate"
                  >
                    {pendingSwatch.name}
                  </motion.p>
                </AnimatePresence>
              </div>
              <div className="p-2 rounded-md border border-light-primary/60 bg-light-surface-container-low transition-colors duration-200">
                <div
                  className="h-9 rounded-sm mb-1.5 border border-black/10 transition-colors duration-300"
                  style={{ backgroundColor: appliedSwatch.hex }}
                />
                <div className="flex items-center justify-between gap-1">
                  <p className="text-[10px] uppercase tracking-wider text-light-primary font-semibold">
                    Applied
                  </p>
                  <Check className="w-3 h-3 text-light-primary shrink-0" aria-hidden="true" />
                </div>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={appliedSwatch.name}
                    initial={{ opacity: 0, y: 2 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -2 }}
                    transition={{ duration: 0.14, ease: ARCHITECTURAL_EASE }}
                    className="text-xs font-semibold truncate"
                  >
                    {appliedSwatch.name}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleApplyColour()}
              className="w-full py-2 rounded-DEFAULT bg-light-primary text-light-on-primary text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Apply Colour to Wall
            </button>
          </div>

          <hr className="border-light-outline-variant/50" />

          {/* Sliders */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold">Paint Opacity</span>
                <span className="font-mono text-light-on-surface-variant">{opacity}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="w-full accent-[#98331D] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold">Wall Brightness</span>
                <span className="font-mono text-light-on-surface-variant">
                  {brightness > 0 ? `+${brightness}` : brightness}%
                </span>
              </div>
              <input
                type="range"
                min={-30}
                max={30}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full accent-[#98331D] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold">Colour Intensity</span>
                <span className="font-mono text-light-on-surface-variant">{intensity}%</span>
              </div>
              <input
                type="range"
                min={20}
                max={120}
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="w-full accent-[#98331D] cursor-pointer"
              />
            </div>
          </div>

          <hr className="border-light-outline-variant/50" />

          {/* Paint Finish */}
          <div>
            <p className="text-xs font-semibold mb-2">Paint Finish Sheen</p>
            <div className="space-y-2">
              {FINISH_OPTIONS.map((opt) => {
                const active = finish === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleFinishChange(opt.id)}
                    className={`w-full text-left p-2.5 rounded-md border flex items-center justify-between transition-colors cursor-pointer ${
                      active
                        ? 'border-light-primary bg-light-surface-variant/40'
                        : 'border-light-outline-variant/60 hover:bg-light-surface-container-low'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-semibold">{opt.label}</p>
                      <p className="text-[11px] text-light-on-surface-variant">{opt.desc}</p>
                    </div>
                    {active && (
                      <motion.span
                        layoutId="paint-preview-finish-check"
                        transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                        className="flex items-center justify-center shrink-0"
                      >
                        <Check className="w-4 h-4 text-light-primary" aria-hidden="true" />
                      </motion.span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="border-light-outline-variant/50" />

          {/* Wall Design Options */}
          <div>
            <p className="text-xs font-semibold mb-2">Wall Design Options</p>
            <div className="grid grid-cols-3 gap-1.5 mb-3">
              {[
                { id: 'solid', label: 'Solid', icon: PaintBucket },
                { id: 'dual', label: 'Dual Tone', icon: Layers },
                { id: 'pattern', label: 'Pattern', icon: Grid },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = designMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDesignMode(opt.id)}
                    className={`relative overflow-hidden py-2 px-1 rounded-md border flex flex-col items-center gap-1 text-[11px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                      active
                        ? 'border-light-primary text-light-on-primary'
                        : 'border-light-outline-variant/60 hover:bg-light-surface-container-low'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="paint-preview-design-mode"
                        transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                        aria-hidden="true"
                        className="absolute inset-0 bg-light-primary"
                      />
                    )}
                    <Icon className="relative z-10 w-3.5 h-3.5" aria-hidden="true" />
                    <span className="relative z-10 whitespace-nowrap">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {designMode === 'dual' && (
                <motion.div
                  key="design-panel-dual"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: ARCHITECTURAL_EASE }}
                  className="p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant/60 space-y-3"
                >
                  <div>
                    <p className="text-[11px] font-semibold mb-1.5">Secondary Accent Shade</p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {DUAL_TONE_SWATCHES.map((ds) => (
                        <button
                          key={ds.name}
                          type="button"
                          onClick={() => setDualSwatch(ds)}
                          title={ds.name}
                          className={`h-8 rounded-sm border-2 transition-[transform,border-color] duration-150 cursor-pointer ${
                            dualSwatch.hex === ds.hex
                              ? 'border-light-primary scale-105'
                              : 'border-white shadow-sm hover:scale-[1.03]'
                          }`}
                          style={{ backgroundColor: ds.hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {['horizontal', 'vertical'].map((dir) => (
                      <button
                        key={dir}
                        type="button"
                        onClick={() => setDualOrientation(dir)}
                        className={`py-1.5 rounded-sm text-[11px] font-semibold capitalize border transition-colors cursor-pointer ${
                          dualOrientation === dir
                            ? 'bg-light-primary text-light-on-primary border-light-primary'
                            : 'bg-light-surface-container-lowest border-light-outline-variant hover:bg-light-surface-container'
                        }`}
                      >
                        {dir} Split
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {designMode === 'pattern' && (
                <motion.div
                  key="design-panel-pattern"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: ARCHITECTURAL_EASE }}
                  className="p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant/60 space-y-3"
                >
                  <div className="grid grid-cols-2 gap-1.5">
                    {PATTERN_OPTIONS.map((pat) => (
                      <button
                        key={pat.id}
                        type="button"
                        onClick={() => setPatternType(pat.id)}
                        className={`p-2 rounded-sm text-left border transition-colors cursor-pointer ${
                          patternType === pat.id
                            ? 'bg-light-primary text-light-on-primary border-light-primary'
                            : 'bg-light-surface-container-lowest border-light-outline-variant hover:bg-light-surface-container'
                        }`}
                      >
                        <p className="text-[11px] font-semibold">{pat.label}</p>
                        <p
                          className={`text-[10px] ${
                            patternType === pat.id ? 'text-white/80' : 'text-light-on-surface-variant'
                          }`}
                        >
                          {pat.desc}
                        </p>
                      </button>
                    ))}
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="font-semibold">Pattern Scale</span>
                      <span className="font-mono text-light-on-surface-variant">{patternScale}%</span>
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={100}
                      value={patternScale}
                      onChange={(e) => setPatternScale(Number(e.target.value))}
                      className="w-full accent-[#98331D] cursor-pointer"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <hr className="border-light-outline-variant/50" />

          {/* Studio Shortcuts */}
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => navigate(ROUTES.STUDIO)}
              className="w-full py-2 rounded-DEFAULT border border-light-outline-variant text-xs font-semibold hover:bg-light-surface-container transition-colors cursor-pointer"
            >
              Open Full Visualizer Studio
            </button>
            <button
              type="button"
              onClick={() => navigate(ROUTES.MY_DESIGNS)}
              className="w-full py-2 rounded-DEFAULT text-xs font-semibold text-light-primary hover:bg-light-surface-variant/30 transition-colors cursor-pointer"
            >
              View Saved Designs
            </button>
          </div>
        </aside>
      </main>

      {/* Download Confirmation Modal */}
      <AnimatePresence>
        {showDownloadModal && (
          <motion.div
            key="download-modal-root"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.14 : 0.24, ease: ARCHITECTURAL_EASE }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            {/* Clickable backdrop layer (isolated sibling so clicking outside always closes) */}
            <motion.div
              role="presentation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.14 : 0.26, ease: ARCHITECTURAL_EASE }}
              onClick={() => setShowDownloadModal(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-[2px] cursor-pointer"
            />

            {/* Dialog panel (above backdrop; never closes on inside click) */}
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="download-modal-title"
              tabIndex={-1}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: prefersReducedMotion ? 0.14 : 0.3, ease: ARCHITECTURAL_EASE }}
              className="relative z-10 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant max-w-md w-full p-6 shadow-xl outline-none"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 id="download-modal-title" className="font-display text-xl font-semibold">
                    Download Preview
                  </h3>
                  <p className="text-xs text-light-on-surface-variant mt-0.5">
                    Export your rendered room preview with colour specs.
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close download modal"
                  onClick={() => setShowDownloadModal(false)}
                  className="p-1 rounded-sm hover:bg-light-surface-container transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant/60 mb-4">
                <div
                  className="w-12 h-12 rounded-md border border-black/10 shrink-0 transition-colors duration-300"
                  style={{ backgroundColor: appliedSwatch.hex }}
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{activeProject.name}</p>
                  <p className="text-xs text-light-on-surface-variant">
                    {appliedSwatch.name} ({appliedSwatch.hex}) · {finish}
                  </p>
                </div>
              </div>

              <div className="mb-5">
                <p className="text-xs font-semibold mb-2">File Format</p>
                <div className="grid grid-cols-3 gap-2">
                  {['PNG', 'JPG', 'PDF'].map((fmt) => {
                    const active = downloadFormat === fmt;
                    return (
                      <button
                        key={fmt}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setDownloadFormat(fmt)}
                        className={`relative py-2 rounded-DEFAULT text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                          active
                            ? 'border-light-primary text-light-on-primary'
                            : 'border-light-outline-variant hover:bg-light-surface-container-low'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="download-format-pill"
                            transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                            aria-hidden="true"
                            className="absolute inset-0 rounded-[inherit] bg-light-primary"
                          />
                        )}
                        <span className="relative z-10">{fmt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowDownloadModal(false)}
                  className="px-4 py-2 rounded-DEFAULT border border-light-outline-variant text-xs font-semibold hover:bg-light-surface-container transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDownloadConfirm}
                  className="px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Export {downloadFormat}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
