import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Palette,
  Undo2,
  Redo2,
  Upload,
  Save,
  Brush,
  Pentagon,
  Eraser,
  Wand2,
  Trash2,
  Columns2,
  MoveHorizontal,
  Check,
  Sparkles,
  Image as ImageIcon,
  Layers,
  Droplets,
} from 'lucide-react';
import { useApp, ROUTES } from '../context/AppContext.jsx';
import { STUDIO_SWATCHES, ROOM_PRESETS } from '../data/mockData.js';
import { ToastBanner } from '../components/ToastBanner.jsx';
import { ARCHITECTURAL_EASE } from '../components/MotionPrimitives.jsx';

const SHEEN_LEVELS = ['Matte', 'Eggshell', 'Satin', 'Gloss'];

const PATTERNS = [
  {
    id: 'solid',
    name: 'Solid Coat',
    desc: 'Smooth uniform architectural pigment finish.',
  },
  {
    id: 'limewash',
    name: 'Mineral Limewash',
    desc: 'Soft tonal brush clouds for organic depth.',
  },
  {
    id: 'fluted',
    name: 'Vertical Fluting',
    desc: 'Subtle slatted shadow rhythm across the wall.',
  },
];

export default function VisualizerStudio() {
  const { navigate, user, activeProject, setActiveProject, saveCurrentDesign } = useApp();
  const prefersReducedMotion = useReducedMotion();
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.avatar]);

  const userInitials = (user?.name || 'SW')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const [roomImage, setRoomImage] = useState(activeProject.image || ROOM_PRESETS[0].img);
  const [roomTitle, setRoomTitle] = useState(activeProject.name || ROOM_PRESETS[0].title);

  const [tool, setTool] = useState('brush'); // 'brush' | 'poly' | 'erase'
  const [brushSize, setBrushSize] = useState(34);
  const [activeSwatch, setActiveSwatch] = useState({
    name: activeProject.selectedColour?.name || STUDIO_SWATCHES[0].name,
    hex: activeProject.selectedColour?.hex || STUDIO_SWATCHES[0].hex,
  });
  const [opacity, setOpacity] = useState(74);
  const [sheenIndex, setSheenIndex] = useState(0);
  const [pattern, setPattern] = useState('solid');
  const [inspectorTab, setInspectorTab] = useState('colours'); // 'colours' | 'patterns' | 'rooms'

  const [compareMode, setCompareMode] = useState(false);
  const [splitPos, setSplitPos] = useState(52);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);

  const [polyPoints, setPolyPoints] = useState([]);
  const [toast, setToast] = useState(null);
  const [transitionSnapshot, setTransitionSnapshot] = useState(null);

  const [historyDepth, setHistoryDepth] = useState(0);
  const [redoDepth, setRedoDepth] = useState(0);

  const displayCanvasRef = useRef(null);
  const maskCanvasRef = useRef(null);
  const containerRef = useRef(null);
  const fileInputRef = useRef(null);
  const imgObjRef = useRef(null);
  const isDrawingRef = useRef(false);
  const undoStackRef = useRef([]);
  const redoStackRef = useRef([]);
  const snapshotCounterRef = useRef(0);
  const snapshotTimerRef = useRef(null);

  const showToast = (message, tone = 'success') => setToast({ message, tone });

  const captureCanvasSnapshot = useCallback(() => {
    if (prefersReducedMotion) return;
    const canvas = displayCanvasRef.current;
    if (!canvas || !imgObjRef.current) return;
    try {
      const url = canvas.toDataURL('image/jpeg', 0.85);
      snapshotCounterRef.current += 1;
      setTransitionSnapshot({ url, key: snapshotCounterRef.current });
      if (snapshotTimerRef.current) clearTimeout(snapshotTimerRef.current);
      snapshotTimerRef.current = setTimeout(() => {
        setTransitionSnapshot(null);
      }, 320);
    } catch {
      // Gracefully skip dissolve if remote image taints canvas
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (snapshotTimerRef.current) clearTimeout(snapshotTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const seedDefaultMask = useCallback((w, h) => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return;
    const mctx = maskCanvas.getContext('2d');
    mctx.clearRect(0, 0, w, h);
    mctx.fillStyle = '#ffffff';
    mctx.beginPath();
    mctx.moveTo(w * 0.28, h * 0.06);
    mctx.lineTo(w * 0.76, h * 0.06);
    mctx.lineTo(w * 0.76, h * 0.58);
    mctx.lineTo(w * 0.28, h * 0.58);
    mctx.closePath();
    mctx.fill();
  }, []);

  const pushMaskSnapshot = useCallback(() => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return;
    const snap = maskCanvas.toDataURL();
    undoStackRef.current.push(snap);
    if (undoStackRef.current.length > 20) undoStackRef.current.shift();
    redoStackRef.current = [];
    setHistoryDepth(undoStackRef.current.length);
    setRedoDepth(0);
  }, []);

  const renderComposite = useCallback(() => {
    const canvas = displayCanvasRef.current;
    const maskCanvas = maskCanvasRef.current;
    const img = imgObjRef.current;
    if (!canvas || !maskCanvas || !img) return;

    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Draw base room image (object-cover)
    const imgRatio = img.width / img.height;
    const canvasRatio = w / h;
    let drawW = w;
    let drawH = h;
    let offsetX = 0;
    let offsetY = 0;
    if (imgRatio > canvasRatio) {
      drawW = h * imgRatio;
      offsetX = (w - drawW) / 2;
    } else {
      drawH = w / imgRatio;
      offsetY = (h - drawH) / 2;
    }
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

    // Build tinted overlay offscreen
    const tintCanvas = document.createElement('canvas');
    tintCanvas.width = w;
    tintCanvas.height = h;
    const tctx = tintCanvas.getContext('2d');
    tctx.drawImage(maskCanvas, 0, 0);
    tctx.globalCompositeOperation = 'source-in';
    tctx.fillStyle = activeSwatch.hex;
    tctx.fillRect(0, 0, w, h);

    // Optional surface texture inside mask
    if (pattern === 'limewash') {
      tctx.globalCompositeOperation = 'source-atop';
      for (let i = 0; i < 6; i += 1) {
        const gx = (i * 0.19 + 0.1) * w;
        const gy = ((i % 3) * 0.25 + 0.15) * h;
        const grad = tctx.createRadialGradient(gx, gy, 10, gx, gy, w * 0.28);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.16)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        tctx.fillStyle = grad;
        tctx.fillRect(0, 0, w, h);
      }
    } else if (pattern === 'fluted') {
      tctx.globalCompositeOperation = 'source-atop';
      for (let x = 0; x < w; x += 18) {
        tctx.fillStyle = 'rgba(0,0,0,0.12)';
        tctx.fillRect(x, 0, 5, h);
        tctx.fillStyle = 'rgba(255,255,255,0.12)';
        tctx.fillRect(x + 5, 0, 3, h);
      }
    }

    // Apply sheen glow
    const sheenFactor = sheenIndex * 0.08;
    if (sheenFactor > 0) {
      tctx.globalCompositeOperation = 'source-atop';
      const sg = tctx.createLinearGradient(0, 0, w, h);
      sg.addColorStop(0, `rgba(255,255,255,${sheenFactor + 0.06})`);
      sg.addColorStop(0.5, 'rgba(255,255,255,0)');
      sg.addColorStop(1, `rgba(255,255,255,${sheenFactor})`);
      tctx.fillStyle = sg;
      tctx.fillRect(0, 0, w, h);
    }

    // Composite painted wall region (clipped for before/after mode)
    ctx.save();
    if (compareMode) {
      const splitX = (splitPos / 100) * w;
      ctx.beginPath();
      ctx.rect(splitX, 0, w - splitX, h);
      ctx.clip();
    }
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = opacity / 100;
    ctx.drawImage(tintCanvas, 0, 0);
    ctx.restore();

    // Draw polygon preview overlay if placing vertices
    if (polyPoints.length > 0) {
      ctx.save();
      ctx.strokeStyle = '#98331D';
      ctx.fillStyle = 'rgba(152, 51, 29, 0.16)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(polyPoints[0].x, polyPoints[0].y);
      for (let i = 1; i < polyPoints.length; i += 1) {
        ctx.lineTo(polyPoints[i].x, polyPoints[i].y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      polyPoints.forEach((pt, idx) => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, idx === 0 ? 6 : 4.5, 0, Math.PI * 2);
        ctx.fillStyle = idx === 0 ? '#98331D' : '#ffffff';
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
    }
  }, [activeSwatch.hex, opacity, pattern, sheenIndex, compareMode, splitPos, polyPoints]);

  // Load room image and initialize canvases
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imgObjRef.current = img;
      const canvas = displayCanvasRef.current;
      if (!canvas) return;
      const w = 960;
      const h = 600;
      canvas.width = w;
      canvas.height = h;

      if (!maskCanvasRef.current) {
        maskCanvasRef.current = document.createElement('canvas');
      }
      maskCanvasRef.current.width = w;
      maskCanvasRef.current.height = h;
      seedDefaultMask(w, h);
      undoStackRef.current = [];
      redoStackRef.current = [];
      setHistoryDepth(0);
      setRedoDepth(0);
      renderComposite();
    };
    img.onerror = () => {
      // Fallback without crossOrigin if remote blocks CORS
      const fallback = new Image();
      fallback.onload = () => {
        imgObjRef.current = fallback;
        const canvas = displayCanvasRef.current;
        if (!canvas) return;
        const w = 960;
        const h = 600;
        canvas.width = w;
        canvas.height = h;
        if (!maskCanvasRef.current) {
          maskCanvasRef.current = document.createElement('canvas');
        }
        maskCanvasRef.current.width = w;
        maskCanvasRef.current.height = h;
        seedDefaultMask(w, h);
        renderComposite();
      };
      fallback.src = roomImage;
    };
    img.src = roomImage;
  }, [roomImage, seedDefaultMask]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    renderComposite();
  }, [renderComposite]);

  useEffect(() => {
    if (!isDraggingSplit) return undefined;
    const onMove = (e) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const pct = Math.max(5, Math.min(95, ((clientX - rect.left) / rect.width) * 100));
      setSplitPos(pct);
    };
    const onUp = () => setIsDraggingSplit(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove);
    window.addEventListener('touchend', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
  }, [isDraggingSplit]);

  const getCanvasCoords = (e) => {
    const canvas = displayCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const paintStroke = (x, y) => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return;
    const mctx = maskCanvas.getContext('2d');
    mctx.save();
    mctx.globalCompositeOperation = tool === 'erase' ? 'destination-out' : 'source-over';
    mctx.fillStyle = '#ffffff';
    mctx.beginPath();
    mctx.arc(x, y, brushSize, 0, Math.PI * 2);
    mctx.fill();
    mctx.restore();
    renderComposite();
  };

  const handlePointerDown = (e) => {
    const pt = getCanvasCoords(e);
    if (tool === 'poly') {
      setPolyPoints((prev) => [...prev, pt]);
      return;
    }
    pushMaskSnapshot();
    isDrawingRef.current = true;
    paintStroke(pt.x, pt.y);
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current || tool === 'poly') return;
    const pt = getCanvasCoords(e);
    paintStroke(pt.x, pt.y);
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
  };

  const handleFillPolygon = () => {
    if (polyPoints.length < 3 || !maskCanvasRef.current) return;
    pushMaskSnapshot();
    const mctx = maskCanvasRef.current.getContext('2d');
    mctx.save();
    mctx.fillStyle = '#ffffff';
    mctx.beginPath();
    mctx.moveTo(polyPoints[0].x, polyPoints[0].y);
    for (let i = 1; i < polyPoints.length; i += 1) {
      mctx.lineTo(polyPoints[i].x, polyPoints[i].y);
    }
    mctx.closePath();
    mctx.fill();
    mctx.restore();
    setPolyPoints([]);
    renderComposite();
    showToast('Polygon wall area filled.');
  };

  const handleAutoWall = () => {
    if (!maskCanvasRef.current) return;
    pushMaskSnapshot();
    seedDefaultMask(maskCanvasRef.current.width, maskCanvasRef.current.height);
    setPolyPoints([]);
    renderComposite();
    showToast('Auto-detected primary wall mask.', 'info');
  };

  const handleClearMask = () => {
    if (!maskCanvasRef.current) return;
    pushMaskSnapshot();
    const mctx = maskCanvasRef.current.getContext('2d');
    mctx.clearRect(0, 0, maskCanvasRef.current.width, maskCanvasRef.current.height);
    setPolyPoints([]);
    renderComposite();
    showToast('Cleared painted mask.', 'info');
  };

  const restoreFromDataUrl = (url) => {
    const img = new Image();
    img.onload = () => {
      if (!maskCanvasRef.current) return;
      const mctx = maskCanvasRef.current.getContext('2d');
      mctx.clearRect(0, 0, maskCanvasRef.current.width, maskCanvasRef.current.height);
      mctx.drawImage(img, 0, 0);
      renderComposite();
    };
    img.src = url;
  };

  const handleUndo = () => {
    if (undoStackRef.current.length === 0 || !maskCanvasRef.current) return;
    const current = maskCanvasRef.current.toDataURL();
    redoStackRef.current.push(current);
    const prev = undoStackRef.current.pop();
    setHistoryDepth(undoStackRef.current.length);
    setRedoDepth(redoStackRef.current.length);
    restoreFromDataUrl(prev);
  };

  const handleRedo = () => {
    if (redoStackRef.current.length === 0 || !maskCanvasRef.current) return;
    const current = maskCanvasRef.current.toDataURL();
    undoStackRef.current.push(current);
    const next = redoStackRef.current.pop();
    setHistoryDepth(undoStackRef.current.length);
    setRedoDepth(redoStackRef.current.length);
    restoreFromDataUrl(next);
  };

  const handleUploadFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRoomImage(reader.result);
        setRoomTitle(file.name.replace(/\.[^.]+$/, ''));
        setActiveProject((prev) => ({
          ...prev,
          image: reader.result,
          filename: file.name,
        }));
        showToast(`Loaded "${file.name}" into Visualizer Studio.`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDesign = () => {
    const saved = saveCurrentDesign({
      name: roomTitle,
      colour: activeSwatch.name,
      hex: activeSwatch.hex,
      finish: SHEEN_LEVELS[sheenIndex],
      img: roomImage,
    });
    showToast(`Saved "${saved.name}" to My Designs.`);
  };

  const handleSelectSwatch = (sw) => {
    if (activeSwatch.hex.toLowerCase() === sw.hex.toLowerCase()) return;
    captureCanvasSnapshot();
    setActiveSwatch({ name: sw.name, hex: sw.hex });
  };

  const handleSelectPattern = (patId) => {
    if (pattern === patId) return;
    captureCanvasSnapshot();
    setPattern(patId);
  };

  const handlePresetSelect = (preset) => {
    if (roomImage !== preset.img) {
      captureCanvasSnapshot();
    }
    setRoomImage(preset.img);
    setRoomTitle(preset.title);
    setActiveProject((prev) => ({
      ...prev,
      name: preset.title,
      image: preset.img,
    }));
    showToast(`Switched room to ${preset.title}.`, 'info');
  };

  return (
    <div className="min-h-screen bg-light-background text-light-on-background font-body flex flex-col">
      <AnimatePresence>
        {toast && (
          <motion.div
            key="studio-toast"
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

      {/* Top Studio Bar */}
      <header className="sticky top-0 z-30 h-16 bg-light-surface-container-lowest/95 backdrop-blur border-b border-light-outline-variant/60 px-4 lg:px-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={() => navigate(ROUTES.DASHBOARD)}
            className="flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <span className="w-8 h-8 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm">
              <Palette className="w-4 h-4" />
            </span>
            <span className="font-display text-lg font-semibold hidden sm:inline">
              Smart Wall
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-1 bg-light-surface-container p-1 rounded-DEFAULT">
            <button
              type="button"
              className="px-3 py-1.5 rounded-sm bg-light-surface-container-lowest text-light-primary text-xs font-semibold shadow-sm"
            >
              Studio
            </button>
            <button
              type="button"
              onClick={() => navigate(ROUTES.MY_DESIGNS)}
              className="px-3 py-1.5 rounded-sm text-xs font-semibold text-light-on-surface-variant hover:text-light-on-background cursor-pointer"
            >
              Saved Designs
            </button>
            <button
              type="button"
              onClick={() => navigate(ROUTES.PAINT_PREVIEW)}
              className="px-3 py-1.5 rounded-sm text-xs font-semibold text-light-on-surface-variant hover:text-light-on-background cursor-pointer"
            >
              Palettes
            </button>
            {user?.role === 'admin' && (
              <button
                type="button"
                onClick={() => navigate(ROUTES.ADMIN)}
                className="px-3 py-1.5 rounded-sm text-xs font-semibold text-light-on-surface-variant hover:text-light-on-background cursor-pointer"
              >
                Admin
              </button>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center border border-light-outline-variant rounded-DEFAULT overflow-hidden bg-light-surface-container-lowest">
            <button
              type="button"
              onClick={handleUndo}
              disabled={historyDepth === 0}
              title="Undo"
              className="p-2 hover:bg-light-surface-container disabled:opacity-35 cursor-pointer"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <div className="w-px h-5 bg-light-outline-variant/60" />
            <button
              type="button"
              onClick={handleRedo}
              disabled={redoDepth === 0}
              title="Redo"
              className="p-2 hover:bg-light-surface-container disabled:opacity-35 cursor-pointer"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setCompareMode((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT border text-xs font-semibold transition-colors cursor-pointer ${
              compareMode
                ? 'border-light-primary bg-light-surface-variant/50 text-light-primary'
                : 'border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Before / After</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/jpg"
            className="hidden"
            onChange={handleUploadFile}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container text-xs font-semibold cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Upload Room</span>
          </button>

          <button
            type="button"
            onClick={handleSaveDesign}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-DEFAULT bg-light-primary text-light-on-primary hover:opacity-90 text-xs font-semibold shadow-sm cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Save Design</span>
          </button>

          {avatarFailed || !user?.avatar ? (
            <button
              type="button"
              onClick={() => navigate(ROUTES.DASHBOARD)}
              aria-label={user?.name ? `Open dashboard for ${user.name}` : 'Open dashboard'}
              title={user?.name || 'Account'}
              className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary text-xs font-semibold hidden lg:flex items-center justify-center border border-light-outline-variant cursor-pointer shrink-0"
            >
              {userInitials}
            </button>
          ) : (
            <img
              src={user.avatar}
              alt={user?.name || 'User avatar'}
              onError={() => setAvatarFailed(true)}
              className="w-8 h-8 rounded-full object-cover border border-light-outline-variant hidden lg:block cursor-pointer"
              onClick={() => navigate(ROUTES.DASHBOARD)}
            />
          )}
        </div>
      </header>

      {/* Main 3-Column Studio */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto grid grid-cols-1 lg:grid-cols-[72px_minmax(0,1fr)_320px] gap-4 p-4">
        {/* Left Tool Rail */}
        <aside className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-2 flex lg:flex-col items-center justify-center lg:justify-start gap-2">
          {[
            { id: 'brush', label: 'Brush', icon: Brush },
            { id: 'poly', label: 'Poly', icon: Pentagon },
            { id: 'erase', label: 'Erase', icon: Eraser },
          ].map((item) => {
            const Icon = item.icon;
            const active = tool === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTool(item.id)}
                className={`relative w-14 h-14 rounded-md flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  active
                    ? 'text-light-on-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="studio-active-tool"
                    transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-md bg-light-primary shadow-sm"
                  />
                )}
                <Icon className="relative z-10 w-4 h-4" aria-hidden="true" />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}

          <div className="w-px h-8 lg:w-10 lg:h-px bg-light-outline-variant/60 my-1" />

          <button
            type="button"
            onClick={handleAutoWall}
            title="Auto-detect wall region"
            className="w-14 h-14 rounded-md flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-light-on-surface-variant hover:bg-light-surface-container transition-colors cursor-pointer"
          >
            <Wand2 className="w-4 h-4" />
            Auto
          </button>

          <button
            type="button"
            onClick={handleClearMask}
            title="Clear painted mask"
            className="w-14 h-14 rounded-md flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-light-error hover:bg-light-error-container/40 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Clear
          </button>
        </aside>

        {/* Center Canvas Workspace */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-3 sm:p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="font-display text-lg font-semibold leading-tight">{roomTitle}</h1>
              <p className="text-xs text-light-on-surface-variant">
                {tool === 'poly'
                  ? 'Click wall corners to outline a polygon, then press Fill Polygon.'
                  : tool === 'erase'
                  ? 'Drag on the canvas to erase painted mask regions.'
                  : 'Paint directly across walls to preview colours in real daylight.'}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-light-surface-container text-xs font-medium">
              <span
                className="w-3 h-3 rounded-sm border border-black/10 transition-colors duration-300"
                style={{ backgroundColor: activeSwatch.hex }}
              />
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={`${activeSwatch.hex}-${SHEEN_LEVELS[sheenIndex]}`}
                  initial={{ opacity: 0, y: 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -2 }}
                  transition={{ duration: 0.16, ease: ARCHITECTURAL_EASE }}
                  className="whitespace-nowrap"
                >
                  {activeSwatch.name} · {SHEEN_LEVELS[sheenIndex]}
                </motion.span>
              </AnimatePresence>
            </span>
          </div>

          {/* Interactive Canvas */}
          <div
            ref={containerRef}
            className="relative flex-1 min-h-[380px] sm:min-h-[480px] rounded-md overflow-hidden bg-light-surface-container-high flex items-center justify-center"
          >
            <canvas
              ref={displayCanvasRef}
              onMouseDown={handlePointerDown}
              onMouseMove={handlePointerMove}
              onMouseUp={handlePointerUp}
              onMouseLeave={handlePointerUp}
              onTouchStart={handlePointerDown}
              onTouchMove={handlePointerMove}
              onTouchEnd={handlePointerUp}
              className={`w-full h-full object-contain touch-none ${
                tool === 'poly' ? 'studio-canvas-cursor-poly' : 'studio-canvas-cursor-brush'
              }`}
            />

            {/* Brief dissolve overlay strictly for discrete swatch/pattern/room switches */}
            <AnimatePresence>
              {transitionSnapshot && (
                <motion.img
                  key={transitionSnapshot.key}
                  src={transitionSnapshot.url}
                  alt=""
                  aria-hidden="true"
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.26, ease: ARCHITECTURAL_EASE }}
                  className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none z-[1]"
                />
              )}
            </AnimatePresence>

            <AnimatePresence>
              {compareMode && (
                <motion.div
                  key="studio-compare-overlay"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: ARCHITECTURAL_EASE }}
                  className="absolute inset-0 pointer-events-none z-10"
                >
                  <span className="absolute top-3 left-3 px-2 py-0.5 rounded-sm bg-black/60 text-white text-[11px] font-semibold">
                    Original
                  </span>
                  <span className="absolute top-3 right-3 px-2 py-0.5 rounded-sm bg-light-primary/90 text-white text-[11px] font-semibold">
                    Painted
                  </span>
                  <div
                    role="slider"
                    aria-label="Before and after divider"
                    aria-valuemin={5}
                    aria-valuemax={95}
                    aria-valuenow={Math.round(splitPos)}
                    tabIndex={0}
                    onMouseDown={() => setIsDraggingSplit(true)}
                    onTouchStart={() => setIsDraggingSplit(true)}
                    className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.45)] cursor-ew-resize pointer-events-auto"
                    style={{ left: `${splitPos}%` }}
                  >
                    <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-white text-light-on-background border border-light-outline-variant shadow-lg flex items-center justify-center transition-transform duration-150 hover:scale-105">
                      <MoveHorizontal className="w-4 h-4" />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Floating Bottom Studio Pill */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 max-w-[95%] bg-light-surface-container-lowest/95 backdrop-blur border border-light-outline-variant rounded-md px-4 py-2 shadow-lg flex flex-wrap items-center gap-4">
              <AnimatePresence mode="wait" initial={false}>
                {tool !== 'poly' ? (
                  <motion.div
                    key="pill-brush-controls"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                    transition={{ duration: 0.16, ease: ARCHITECTURAL_EASE }}
                    className="flex items-center gap-2.5"
                  >
                    <span className="text-[11px] font-semibold whitespace-nowrap">Brush Size</span>
                    <input
                      type="range"
                      min={8}
                      max={80}
                      value={brushSize}
                      onChange={(e) => setBrushSize(Number(e.target.value))}
                      className="w-24 sm:w-32 accent-[#98331D] cursor-pointer"
                    />
                    <span className="text-[11px] font-mono w-8 tabular-nums text-light-on-surface-variant">
                      {brushSize}px
                    </span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="pill-poly-controls"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                    transition={{ duration: 0.16, ease: ARCHITECTURAL_EASE }}
                    className="flex items-center gap-2.5"
                  >
                    <span className="text-[11px] font-semibold tabular-nums">
                      {polyPoints.length} point{polyPoints.length === 1 ? '' : 's'} placed
                    </span>
                    <AnimatePresence initial={false}>
                      {polyPoints.length >= 3 && (
                        <motion.button
                          key="fill-poly-btn"
                          type="button"
                          initial={{ opacity: 0, scale: 0.94 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.94 }}
                          transition={{ duration: 0.16, ease: ARCHITECTURAL_EASE }}
                          onClick={handleFillPolygon}
                          className="px-3 py-1 rounded-sm bg-light-primary text-light-on-primary text-[11px] font-semibold cursor-pointer"
                        >
                          Fill Polygon
                        </motion.button>
                      )}
                      {polyPoints.length > 0 && (
                        <motion.button
                          key="cancel-poly-btn"
                          type="button"
                          initial={{ opacity: 0, scale: 0.94 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.94 }}
                          transition={{ duration: 0.16, ease: ARCHITECTURAL_EASE }}
                          onClick={() => setPolyPoints([])}
                          className="px-2.5 py-1 rounded-sm border border-light-outline-variant text-[11px] font-semibold hover:bg-light-surface-container transition-colors cursor-pointer"
                        >
                          Cancel
                        </motion.button>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}
              </AnimatePresence>

              <span className="hidden sm:inline text-[11px] text-light-on-surface-variant">
                Tip: Toggle Before / After to inspect edges.
              </span>
            </div>
          </div>
        </section>

        {/* Right Inspector */}
        <aside className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg flex flex-col overflow-hidden">
          {/* Inspector Tabs */}
          <div
            role="tablist"
            aria-label="Studio inspector tabs"
            className="grid grid-cols-3 border-b border-light-outline-variant/60 bg-light-surface-container-low"
          >
            {[
              { id: 'colours', label: 'Colours', icon: Palette },
              { id: 'patterns', label: 'Patterns', icon: Layers },
              { id: 'rooms', label: 'Rooms', icon: ImageIcon },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = inspectorTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setInspectorTab(tab.id)}
                  className={`relative py-3 px-2 flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary ${
                    active
                      ? 'text-light-primary bg-light-surface-container-lowest'
                      : 'text-light-on-surface-variant hover:text-light-on-background'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                  {active && (
                    <motion.span
                      layoutId="studio-inspector-tab-indicator"
                      transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-light-primary"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex-1 p-4">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={inspectorTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22, ease: ARCHITECTURAL_EASE }}
                className="space-y-5"
              >
                {inspectorTab === 'colours' && (
              <>
                {/* Active Shade Card */}
                <div className="p-3 rounded-md border border-light-outline-variant/60 bg-light-surface-container-low flex items-center gap-3">
                  <label
                    className="w-12 h-12 rounded-md border border-black/15 shrink-0 cursor-pointer relative overflow-hidden transition-colors duration-300"
                    style={{ backgroundColor: activeSwatch.hex }}
                    title="Pick custom colour"
                  >
                    <input
                      type="color"
                      value={activeSwatch.hex}
                      onChange={(e) =>
                        setActiveSwatch({ name: 'Custom Shade', hex: e.target.value.toUpperCase() })
                      }
                      className="opacity-0 w-full h-full cursor-pointer"
                    />
                  </label>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] uppercase tracking-wider font-semibold text-light-on-surface-variant">
                      Active Pigment
                    </p>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={`${activeSwatch.name}-${activeSwatch.hex}`}
                        initial={{ opacity: 0, y: 3 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -3 }}
                        transition={{ duration: 0.16, ease: ARCHITECTURAL_EASE }}
                      >
                        <p className="text-sm font-semibold truncate">{activeSwatch.name}</p>
                        <p className="text-xs font-mono text-light-on-surface-variant">
                          {activeSwatch.hex}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>

                {/* 4x2 Swatch Grid */}
                <div>
                  <p className="text-xs font-semibold mb-2">Studio Palette</p>
                  <div className="grid grid-cols-4 gap-2">
                    {STUDIO_SWATCHES.map((sw) => {
                      const active = activeSwatch.hex.toLowerCase() === sw.hex.toLowerCase();
                      return (
                        <button
                          key={sw.name}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleSelectSwatch(sw)}
                          className="group flex flex-col items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-1 rounded-md"
                        >
                          <span
                            className={`relative w-full aspect-square rounded-md border-2 flex items-center justify-center transition-[transform,border-color,box-shadow] duration-200 ${
                              active
                                ? 'border-light-primary scale-[1.04] shadow-sm'
                                : 'border-white shadow-sm group-hover:scale-[1.03]'
                            }`}
                            style={{ backgroundColor: sw.hex }}
                          >
                            {active && (
                              <motion.span
                                layoutId="studio-swatch-check"
                                transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                                className="flex items-center justify-center"
                              >
                                <Check className="w-4 h-4 text-white drop-shadow" aria-hidden="true" />
                              </motion.span>
                            )}
                          </span>
                          <span
                            className={`text-[10px] font-medium truncate w-full text-center transition-colors ${
                              active ? 'text-light-primary font-semibold' : 'text-light-on-background'
                            }`}
                          >
                            {sw.short}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Opacity */}
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-semibold">Paint Opacity</span>
                    <span className="font-mono text-light-on-surface-variant">{opacity}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={opacity}
                    onChange={(e) => setOpacity(Number(e.target.value))}
                    className="w-full accent-[#98331D] cursor-pointer"
                  />
                </div>

                {/* Finish Sheen */}
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-semibold">Finish Sheen</span>
                    <span className="font-semibold text-light-primary">
                      {SHEEN_LEVELS[sheenIndex]}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={3}
                    step={1}
                    value={sheenIndex}
                    onChange={(e) => setSheenIndex(Number(e.target.value))}
                    className="w-full accent-[#98331D] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-light-on-surface-variant mt-1">
                    {SHEEN_LEVELS.map((label) => (
                      <span key={label}>{label}</span>
                    ))}
                  </div>
                </div>
              </>
            )}

            {inspectorTab === 'patterns' && (
              <div className="space-y-3">
                <p className="text-xs text-light-on-surface-variant">
                  Layer realistic surface textures onto your masked wall.
                </p>
                {PATTERNS.map((pat) => {
                  const active = pattern === pat.id;
                  return (
                    <button
                      key={pat.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectPattern(pat.id)}
                      className={`relative w-full text-left p-3 rounded-md border flex items-start gap-3 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                        active
                          ? 'border-light-primary/30 bg-light-surface-variant/40'
                          : 'border-light-outline-variant/60 hover:bg-light-surface-container-low'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="studio-pattern-ring"
                          transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-[1px] rounded-md border-2 border-light-primary"
                        />
                      )}
                      <span className="w-9 h-9 rounded-sm bg-light-surface-container flex items-center justify-center shrink-0">
                        <Sparkles
                          className={`w-4 h-4 transition-colors ${
                            active ? 'text-light-primary' : 'text-light-on-surface-variant'
                          }`}
                        />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">{pat.name}</p>
                        <p className="text-xs text-light-on-surface-variant">{pat.desc}</p>
                      </div>
                      {active && (
                        <Check className="w-4 h-4 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {inspectorTab === 'rooms' && (
              <div className="space-y-3">
                <p className="text-xs text-light-on-surface-variant">
                  Switch between curated sample interiors to test your shade.
                </p>
                {ROOM_PRESETS.map((preset) => {
                  const active = roomImage === preset.img;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handlePresetSelect(preset)}
                      className={`group relative w-full text-left rounded-md border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                        active
                          ? 'border-light-primary/30 shadow-sm'
                          : 'border-light-outline-variant/60 hover:border-light-primary/60'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="studio-room-ring"
                          transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-[1px] z-10 rounded-md border-2 border-light-primary ring-2 ring-light-primary/20"
                        />
                      )}
                      <div className="overflow-hidden rounded-t-[5px]">
                        <img
                          src={preset.img}
                          alt={preset.title}
                          className="w-full h-24 object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="p-2.5 rounded-b-[5px] bg-light-surface-container-lowest flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{preset.title}</p>
                          <p className="text-[11px] text-light-on-surface-variant truncate">
                            {preset.subtitle}
                          </p>
                        </div>
                        {active && (
                          <Check className="w-3.5 h-3.5 text-light-primary shrink-0" aria-hidden="true" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer Estimate */}
          <div className="border-t border-light-outline-variant/60 bg-light-surface-container-low px-4 py-3 flex items-center gap-2.5 text-xs">
            <Droplets className="w-4 h-4 text-light-primary shrink-0" />
            <span className="text-light-on-surface-variant">
              Estimated Paint:{' '}
              <strong className="text-light-on-background">2.4 Litres</strong> · 1 Coat
            </span>
          </div>
        </aside>
      </main>
    </div>
  );
}
