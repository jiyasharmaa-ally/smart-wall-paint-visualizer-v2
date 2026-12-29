import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  PaintRoller,
  ArrowLeft,
  Undo2,
  Redo2,
  Save,
  SlidersHorizontal,
  ArrowRight,
  CheckCircle2,
  Brush,
  Pentagon,
  Eraser,
  Trash2,
  ZoomIn,
  ZoomOut,
  Maximize,
  AlertTriangle,
  Info,
  CloudCheck,
} from 'lucide-react';
import { useApp, ROUTES } from '../context/AppContext.jsx';
import { ARCHITECTURAL_EASE } from '../components/MotionPrimitives.jsx';

const TOOL_NAMES = {
  brush: 'Brush Selection',
  polygon: 'Polygon Selection',
  eraser: 'Eraser',
};

export function WallSelection() {
  const { navigate, activeProject } = useApp();
  const prefersReducedMotion = useReducedMotion();
  const canvasRef = useRef(null);
  const maskCanvasRef = useRef(null);
  const viewportRef = useRef(null);
  const historyRef = useRef([]);
  const historyIndexRef = useRef(-1);
  const isDrawingRef = useRef(false);
  const bannerTimerRef = useRef(null);

  const [tool, setTool] = useState('brush');
  const [brushSize, setBrushSize] = useState(28);
  const [opacity, setOpacity] = useState(45);
  const [softness, setSoftness] = useState(2);
  const [zoom, setZoom] = useState(1);
  const [visible, setVisible] = useState(true);
  const [hasSelection, setHasSelection] = useState(true);
  const [polyPoints, setPolyPoints] = useState([]);
  const [propertiesOpen, setPropertiesOpen] = useState(false);
  const [bannerMsg, setBannerMsg] = useState('');

  const showBanner = useCallback((msg) => {
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    setBannerMsg(msg);
    bannerTimerRef.current = setTimeout(() => {
      setBannerMsg((cur) => (cur === msg ? '' : cur));
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    };
  }, []);

  const renderCanvas = useCallback(
    (overrideVisible = visible, overrideOpacity = opacity, overridePoints = polyPoints, overrideHasSel = hasSelection, overrideTool = tool) => {
      const canvas = canvasRef.current;
      const maskCanvas = maskCanvasRef.current;
      if (!canvas || !maskCanvas) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      void overrideVisible;

      ctx.save();
      ctx.globalAlpha = overrideOpacity / 100;
      ctx.drawImage(maskCanvas, 0, 0);
      ctx.globalCompositeOperation = 'source-in';
      ctx.fillStyle = '#B84A32';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();

      if (overrideHasSel) {
        ctx.save();
        ctx.strokeStyle = '#98331D';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(w * 0.36, h * 0.05, w * 0.52, h * 0.49);
        ctx.restore();
      }

      if (overrideTool === 'polygon' && overridePoints.length > 0) {
        ctx.save();
        ctx.strokeStyle = '#98331D';
        ctx.lineWidth = 2;
        ctx.beginPath();
        overridePoints.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.stroke();
        overridePoints.forEach((pt) => {
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
        ctx.restore();
      }
    },
    [visible, opacity, polyPoints, hasSelection, tool]
  );

  const pushHistory = useCallback(() => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return;
    const maskCtx = maskCanvas.getContext('2d');
    const snap = maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
    historyRef.current = historyRef.current.slice(0, historyIndexRef.current + 1);
    historyRef.current.push(snap);
    if (historyRef.current.length > 20) historyRef.current.shift();
    historyIndexRef.current = historyRef.current.length - 1;
  }, []);

  const seedMainWall = useCallback(() => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return;
    const maskCtx = maskCanvas.getContext('2d');
    const w = maskCanvas.width;
    const h = maskCanvas.height;
    maskCtx.clearRect(0, 0, w, h);
    maskCtx.fillStyle = '#FFFFFF';
    maskCtx.beginPath();
    maskCtx.moveTo(w * 0.36, h * 0.05);
    maskCtx.lineTo(w * 0.88, h * 0.05);
    maskCtx.lineTo(w * 0.88, h * 0.54);
    maskCtx.lineTo(w * 0.36, h * 0.54);
    maskCtx.closePath();
    maskCtx.fill();
    setHasSelection(true);
    pushHistory();
    renderCanvas(visible, opacity, [], true, tool);
  }, [pushHistory, renderCanvas, visible, opacity, tool]);

  useEffect(() => {
    maskCanvasRef.current = document.createElement('canvas');
    const syncSize = () => {
      const viewport = viewportRef.current;
      const canvas = canvasRef.current;
      const maskCanvas = maskCanvasRef.current;
      if (!viewport || !canvas || !maskCanvas) return;
      const w = viewport.clientWidth || 960;
      const h = viewport.clientHeight || 540;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        maskCanvas.width = w;
        maskCanvas.height = h;
        seedMainWall();
      }
    };
    syncSize();
    window.addEventListener('resize', syncSize);
    return () => window.removeEventListener('resize', syncSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    renderCanvas();
  }, [visible, opacity, polyPoints, hasSelection, tool, renderCanvas]);

  const getPt = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const paintAt = (pt) => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return;
    const maskCtx = maskCanvas.getContext('2d');
    maskCtx.save();
    maskCtx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    maskCtx.fillStyle = '#FFFFFF';
    maskCtx.beginPath();
    maskCtx.arc(pt.x, pt.y, brushSize / 2, 0, Math.PI * 2);
    maskCtx.fill();
    maskCtx.restore();
    setHasSelection(true);
    renderCanvas(visible, opacity, polyPoints, true, tool);
  };

  const handleMouseDown = (e) => {
    const pt = getPt(e);
    if (tool === 'polygon') {
      const next = [...polyPoints, pt];
      setPolyPoints(next);
      return;
    }
    isDrawingRef.current = true;
    paintAt(pt);
  };

  useEffect(() => {
    const handleMove = (e) => {
      if (isDrawingRef.current) paintAt(getPt(e));
    };
    const handleUp = () => {
      if (isDrawingRef.current) {
        isDrawingRef.current = false;
        pushHistory();
      }
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  });

  const handleCompletePolygon = () => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas || polyPoints.length < 3) return;
    const maskCtx = maskCanvas.getContext('2d');
    maskCtx.save();
    maskCtx.fillStyle = '#FFFFFF';
    maskCtx.beginPath();
    polyPoints.forEach((pt, i) => (i === 0 ? maskCtx.moveTo(pt.x, pt.y) : maskCtx.lineTo(pt.x, pt.y)));
    maskCtx.closePath();
    maskCtx.fill();
    maskCtx.restore();
    setPolyPoints([]);
    setHasSelection(true);
    pushHistory();
    renderCanvas(visible, opacity, [], true, tool);
    showBanner('Polygon wall selection added');
  };

  const handleClear = () => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return;
    maskCanvas.getContext('2d').clearRect(0, 0, maskCanvas.width, maskCanvas.height);
    setPolyPoints([]);
    setHasSelection(false);
    pushHistory();
    showBanner('Selection cleared');
  };

  const handleUndo = () => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas || historyIndexRef.current <= 0) return;
    historyIndexRef.current -= 1;
    maskCanvas.getContext('2d').putImageData(historyRef.current[historyIndexRef.current], 0, 0);
    renderCanvas();
    showBanner('Undid last edit');
  };

  const handleRedo = () => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas || historyIndexRef.current >= historyRef.current.length - 1) return;
    historyIndexRef.current += 1;
    maskCanvas.getContext('2d').putImageData(historyRef.current[historyIndexRef.current], 0, 0);
    renderCanvas();
    showBanner('Redid edit');
  };

  const adjustZoom = (next) => {
    setZoom(Math.max(0.75, Math.min(2, next)));
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      {/* Compact Top Editing Toolbar */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-md lg:px-gutter-lg py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate(ROUTES.DASHBOARD)}
            className="flex items-center gap-gutter-sm rounded-full pr-gutter-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <PaintRoller className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-headline text-title-md text-light-on-surface hidden sm:inline">
              Smart Wall
            </span>
          </button>
          <div className="h-5 w-px bg-light-outline-variant hidden sm:block" />
          <h1 className="font-title text-title-md text-light-on-surface">{activeProject.name}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-xs sm:gap-gutter-sm">
          <button
            type="button"
            onClick={() => navigate(ROUTES.UPLOAD)}
            className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-md hover:bg-light-surface-container"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span className="hidden md:inline">Back to Upload</span>
          </button>

          <button
            type="button"
            onClick={handleUndo}
            aria-label="Undo"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container"
          >
            <Undo2 className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            aria-label="Redo"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container"
          >
            <Redo2 className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              seedMainWall();
              showBanner('Selection reset to main wall');
            }}
            className="hidden sm:inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-md transition-colors duration-150 hover:bg-light-surface-container active:scale-[0.98]"
          >
            Reset Selection
          </button>

          <button
            type="button"
            onClick={() => showBanner('Progress saved')}
            className="hidden md:inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-md hover:bg-light-surface-container"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>Save Progress</span>
          </button>

          <button
            type="button"
            onClick={() => setPropertiesOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-md"
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            <span>Properties</span>
          </button>

          <button
            type="button"
            onClick={() => navigate(ROUTES.PAINT_PREVIEW)}
            className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-light-primary text-light-on-primary px-gutter-md sm:px-gutter-lg py-gutter-xs font-label text-label-md shadow-sm transition-colors duration-state-change hover:bg-light-primary-container"
          >
            <span>Continue to Paint Preview</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Progress Strip */}
      <div className="bg-light-surface-container-low border-b border-light-outline-variant px-gutter-md lg:px-gutter-lg py-gutter-xs flex flex-wrap items-center justify-between gap-gutter-sm">
        <ol aria-label="Workflow steps" className="flex flex-wrap items-center gap-gutter-md font-label text-label-sm">
          <li className="flex items-center gap-gutter-xs text-light-secondary">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Upload Room — Completed</span>
          </li>
          <li aria-hidden="true" className="text-light-on-surface-variant">/</li>
          <li className="flex items-center gap-gutter-xs text-light-primary">
            <span className="w-2 h-2 rounded-full bg-light-primary" />
            <span>Select Walls — Active</span>
          </li>
          <li aria-hidden="true" className="text-light-on-surface-variant">/</li>
          <li className="flex items-center gap-gutter-xs text-light-on-surface-variant">
            <span>Choose Colours — Upcoming</span>
          </li>
        </ol>

        <AnimatePresence mode="wait">
          {bannerMsg && (
            <motion.div
              key={bannerMsg}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: ARCHITECTURAL_EASE }}
              className="rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-md py-gutter-xs font-label text-label-sm"
            >
              {bannerMsg}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main 3-Column Editing Workspace */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[68px_1fr_320px] bg-light-surface-container">
        {/* Left Editing Toolbar */}
        <aside
          aria-label="Wall editing tools"
          className="bg-light-surface-container-lowest border-b lg:border-b-0 lg:border-r border-light-outline-variant p-gutter-xs flex lg:flex-col items-center justify-start gap-gutter-xs overflow-x-auto"
        >
          {[
            { id: 'brush', label: 'Brush Selection', icon: Brush },
            { id: 'polygon', label: 'Polygon Selection', icon: Pentagon },
            { id: 'eraser', label: 'Eraser', icon: Eraser },
          ].map((item) => {
            const Icon = item.icon;
            const active = tool === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                title={item.label}
                onClick={() => setTool(item.id)}
                className={`relative w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  active
                    ? 'text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="wall-active-tool-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-light-primary shadow-sm"
                  />
                )}
                <Icon className="relative z-10 w-5 h-5" aria-hidden="true" />
              </button>
            );
          })}

          <div className="w-px h-6 lg:w-8 lg:h-px bg-light-outline-variant my-gutter-xs shrink-0" />

          <button
            type="button"
            onClick={handleUndo}
            title="Undo"
            aria-label="Undo"
            className="w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant flex items-center justify-center shrink-0 transition-[background-color,color,transform] duration-150 hover:bg-light-surface-container active:scale-95"
          >
            <Undo2 className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            title="Redo"
            aria-label="Redo"
            className="w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant flex items-center justify-center shrink-0 transition-[background-color,color,transform] duration-150 hover:bg-light-surface-container active:scale-95"
          >
            <Redo2 className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleClear}
            title="Clear Selection"
            aria-label="Clear Selection"
            className="w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant flex items-center justify-center shrink-0 transition-[background-color,color,transform] duration-150 hover:bg-light-error-container hover:text-light-on-error-container active:scale-95"
          >
            <Trash2 className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="w-px h-6 lg:w-8 lg:h-px bg-light-outline-variant my-gutter-xs shrink-0" />

          <button
            type="button"
            onClick={() => adjustZoom(zoom + 0.15)}
            title="Zoom In"
            aria-label="Zoom In"
            className="w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant flex items-center justify-center shrink-0 transition-[background-color,color,transform] duration-150 hover:bg-light-surface-container active:scale-95"
          >
            <ZoomIn className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => adjustZoom(zoom - 0.15)}
            title="Zoom Out"
            aria-label="Zoom Out"
            className="w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant flex items-center justify-center shrink-0 transition-[background-color,color,transform] duration-150 hover:bg-light-surface-container active:scale-95"
          >
            <ZoomOut className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => adjustZoom(1)}
            title="Fit to Screen"
            aria-label="Fit to Screen"
            className="w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant flex items-center justify-center shrink-0 transition-[background-color,color,transform] duration-150 hover:bg-light-surface-container active:scale-95"
          >
            <Maximize className="w-5 h-5" aria-hidden="true" />
          </button>
        </aside>

        {/* Central Image Canvas */}
        <section
          aria-label="Wall selection canvas"
          className="p-gutter-md lg:p-gutter-lg flex flex-col items-center justify-center gap-gutter-md overflow-hidden relative"
        >
          <div
            ref={viewportRef}
            className="relative w-full max-w-4xl aspect-video rounded-lg overflow-hidden bg-light-surface-container-highest border border-light-outline-variant shadow-md select-none"
          >
            <div
              className="relative w-full h-full origin-center transition-transform duration-state-change"
              style={{ transform: `scale(${zoom})` }}
            >
              <img
                src={activeProject.image}
                alt="Modern living room photograph with main wall selected"
                className="w-full h-full object-cover block pointer-events-none"
              />
              <canvas
                ref={canvasRef}
                onMouseDown={handleMouseDown}
                className={`absolute inset-0 w-full h-full cursor-crosshair transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  visible ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </div>

            <div className="absolute top-gutter-sm left-gutter-sm z-10 flex items-center gap-gutter-xs pointer-events-none">
              <span
                className={`rounded-full bg-light-surface-container-lowest/95 text-light-on-surface border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-sm shadow-sm transition-opacity duration-200 ${
                  hasSelection ? 'opacity-100' : 'opacity-65'
                }`}
              >
                Main Wall Selected · Furniture &amp; Trim Excluded
              </span>
            </div>

            <AnimatePresence>
              {polyPoints.length >= 3 && (
                <motion.button
                  key="complete-polygon-btn"
                  type="button"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  transition={{ duration: 0.2, ease: ARCHITECTURAL_EASE }}
                  onClick={handleCompletePolygon}
                  className="absolute bottom-gutter-md right-gutter-md z-20 rounded-full bg-light-primary text-light-on-primary px-gutter-md py-gutter-xs font-label text-label-sm shadow-md transition-colors hover:bg-light-primary-container"
                >
                  Complete Polygon
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {!hasSelection && (
              <motion.div
                key="empty-selection-warning"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                transition={{ duration: 0.2, ease: ARCHITECTURAL_EASE }}
                className="w-full max-w-4xl rounded-md bg-light-error-container text-light-on-error-container px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-sm">
                  <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="font-body text-body-sm">
                    No wall area is currently selected. Use Brush or Polygon to mark a wall, or click
                    Reset Selection.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    seedMainWall();
                    showBanner('Selection reset to main wall');
                  }}
                  className="rounded-full bg-light-surface-container-lowest text-light-on-surface px-gutter-md py-gutter-xs font-label text-label-sm shrink-0 transition-colors hover:bg-light-surface-container"
                >
                  Restore Wall
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Right Properties Panel */}
        <aside
          aria-label="Selection Properties"
          className={`${
            propertiesOpen ? 'flex' : 'hidden lg:flex'
          } flex-col justify-between gap-gutter-lg bg-light-surface-container-lowest border-t lg:border-t-0 lg:border-l border-light-outline-variant p-gutter-lg`}
        >
          <div className="flex flex-col gap-gutter-lg">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Selection Properties
            </h2>

            <div className="flex flex-col gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Active Tool
                </span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={tool}
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                    transition={{ duration: 0.15, ease: ARCHITECTURAL_EASE }}
                    className="font-label text-label-md text-light-primary"
                  >
                    {TOOL_NAMES[tool]}
                  </motion.span>
                </AnimatePresence>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface">Brush Size</span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {brushSize}px
                  </span>
                </div>
                <input
                  type="range"
                  min="8"
                  max="64"
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="w-full h-2 rounded-full bg-light-surface-container-highest accent-light-primary cursor-pointer transition-shadow duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/35 focus-visible:ring-offset-1"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface">
                    Selection Opacity
                  </span>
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
                  className="w-full h-2 rounded-full bg-light-surface-container-highest accent-light-primary cursor-pointer transition-shadow duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/35 focus-visible:ring-offset-1"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface">
                    Edge Softness
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {softness}px
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={softness}
                  onChange={(e) => setSoftness(Number(e.target.value))}
                  className="w-full h-2 rounded-full bg-light-surface-container-highest accent-light-secondary cursor-pointer transition-shadow duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary/35 focus-visible:ring-offset-1"
                />
              </label>
            </div>

            <div className="flex flex-col gap-gutter-sm pb-gutter-md border-b border-light-outline-variant">
              <h3 className="font-title text-title-md text-light-on-surface">
                Selection Information
              </h3>
              <div className="flex items-center justify-between">
                <span className="font-body text-body-sm text-light-on-surface-variant">Status</span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={hasSelection ? 'ready' : 'empty'}
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 2 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -2 }}
                    transition={{ duration: 0.15, ease: ARCHITECTURAL_EASE }}
                    className={`font-label text-label-sm transition-colors ${
                      hasSelection ? 'text-light-secondary' : 'text-light-error'
                    }`}
                  >
                    {hasSelection ? 'Ready' : 'Empty'}
                  </motion.span>
                </AnimatePresence>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Selected Walls
                </span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={hasSelection ? '1' : '0'}
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 2 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -2 }}
                    transition={{ duration: 0.15, ease: ARCHITECTURAL_EASE }}
                    className="font-mono text-mono-sm text-light-on-surface tabular-nums"
                  >
                    {hasSelection ? '1' : '0'}
                  </motion.span>
                </AnimatePresence>
              </div>
              <label className="flex items-center justify-between pt-gutter-xs cursor-pointer">
                <span className="font-body text-body-sm text-light-on-surface">
                  Show Selection Overlay
                </span>
                <input
                  type="checkbox"
                  checked={visible}
                  onChange={(e) => setVisible(e.target.checked)}
                  className="w-4 h-4 rounded-sm border-light-outline-variant text-light-primary accent-light-primary cursor-pointer transition-colors duration-150 focus:ring-light-primary"
                />
              </label>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <div className="grid grid-cols-2 gap-gutter-sm">
                <button
                  type="button"
                  onClick={handleClear}
                  className="rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-md hover:bg-light-error-container hover:text-light-on-error-container"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => showBanner('Wall selection applied')}
                  className="rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-sm py-gutter-xs font-label text-label-md hover:bg-light-surface-container flex items-center justify-center"
                >
                  <span className="truncate">Apply Selection</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => navigate(ROUTES.PAINT_PREVIEW)}
                className="w-full inline-flex items-center justify-center gap-gutter-xs rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg shadow-sm hover:bg-light-primary-container"
              >
                Continue to Paint Preview
              </button>
            </div>
          </div>

          <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex items-start gap-gutter-sm">
            <Info className="w-4 h-4 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Carefully select only the wall surfaces you want to repaint. You can refine your
              selection using the brush or polygon tool.
            </p>
          </div>
        </aside>
      </main>

      {/* Bottom Info Bar */}
      <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant px-gutter-md lg:px-gutter-lg py-gutter-xs flex flex-wrap items-center justify-between gap-gutter-md font-mono text-mono-sm text-light-on-surface-variant">
        <div className="flex flex-wrap items-center gap-gutter-md">
          <span>{activeProject.dimensions}</span>
          <span aria-hidden="true">·</span>
          <span>Zoom: {Math.round(zoom * 100)}%</span>
          <span aria-hidden="true">·</span>
          <span>Tool: {TOOL_NAMES[tool]}</span>
        </div>
        <div className="flex items-center gap-gutter-xs text-light-secondary">
          <CloudCheck className="w-4 h-4" aria-hidden="true" />
          <span>Autosaved just now</span>
        </div>
      </footer>
    </div>
  );
}
