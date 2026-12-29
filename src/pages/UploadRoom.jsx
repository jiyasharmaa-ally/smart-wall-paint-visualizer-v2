import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Image as ImageIcon,
  Check,
  ArrowLeftRight,
  Trash2,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  AlertCircle,
  Shield,
  SlidersHorizontal,
  Upload,
} from 'lucide-react';
import { useApp, ROUTES } from '../context/AppContext.jsx';
import { AppSidebar } from '../components/AppSidebar.jsx';
import { AppTopBar } from '../components/AppTopBar.jsx';
import {
  ARCHITECTURAL_EASE,
  INTERACTION_EASE,
  AtelierReveal,
  MaskedLine,
  HairlineRule,
} from '../components/MotionPrimitives.jsx';
import { IMAGES } from '../data/mockData.js';

const STATE_OPTIONS = [
  { key: 'empty', label: 'Empty' },
  { key: 'uploading', label: 'Uploading' },
  { key: 'preview', label: 'Preview Ready' },
  { key: 'err-format', label: 'Invalid Format' },
  { key: 'err-size', label: 'Size Exceeded' },
  { key: 'err-fail', label: 'Upload Failed' },
];

const WORKFLOW_STEPS = [
  { num: '01', label: 'Upload Room', status: 'current' },
  { num: '02', label: 'Select Walls', status: 'upcoming' },
  { num: '03', label: 'Choose Colours', status: 'upcoming' },
];

const PHOTOGRAPHY_TIPS = [
  {
    num: '01',
    title: 'Natural light',
    desc: 'Capture your room in even daylight with curtains drawn open.',
  },
  {
    num: '02',
    title: 'Clear walls',
    desc: 'Keep the wall plane unobstructed so boundaries isolate cleanly.',
  },
  {
    num: '03',
    title: 'Steady frame',
    desc: 'Avoid blurry, steeply angled, or heavily shadowed shots.',
  },
  {
    num: '04',
    title: 'Full span',
    desc: 'Include ceiling trim and baseboards whenever possible.',
  },
];

const SAMPLE_ROOM = {
  name: 'Living Room Makeover',
  roomType: 'Living Room',
  image: IMAGES.livingWarm,
  filename: 'living_room_daylight.jpg',
  dimensions: '3840 × 2160 px',
  filesize: '4.2 MB',
};

const EXT_TO_MIME = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

function parseSupportedFormats(rawFormats) {
  const source = typeof rawFormats === 'string' && rawFormats.trim()
    ? rawFormats
    : 'JPG, JPEG, PNG';
  const tokens = source
    .split(/[,/\s]+/)
    .map((t) => t.trim().toLowerCase().replace(/^\./, ''))
    .filter(Boolean);
  const uniqueExts = Array.from(new Set(tokens.length ? tokens : ['jpg', 'jpeg', 'png']));
  const mimeSet = new Set();
  uniqueExts.forEach((ext) => {
    if (EXT_TO_MIME[ext]) {
      mimeSet.add(EXT_TO_MIME[ext]);
    } else {
      mimeSet.add(`image/${ext}`);
    }
  });
  if (uniqueExts.includes('jpg') || uniqueExts.includes('jpeg')) {
    mimeSet.add('image/jpg');
    mimeSet.add('image/jpeg');
  }
  const acceptList = [
    ...uniqueExts.map((ext) => `.${ext}`),
    ...Array.from(mimeSet).filter((m) => m !== 'image/jpg'),
  ];
  return {
    display: uniqueExts.map((e) => e.toUpperCase()).join(', '),
    extensions: new Set(uniqueExts),
    mimeTypes: mimeSet,
    accept: Array.from(new Set(acceptList)).join(','),
  };
}

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  if (bytes < 1024 * 1024) {
    const kb = Math.max(1, Math.round(bytes / 1024));
    return `${kb} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function deriveProjectName(filename) {
  const base = (filename || 'Untitled Room').replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
  return base || 'Untitled Room';
}

function ViewfinderCorners({ active = false, subtle = false }) {
  const colorClass = active
    ? 'border-light-primary'
    : subtle
      ? 'border-light-outline-variant/65'
      : 'border-light-on-surface/40';
  const offset = active ? 2 : 0;

  return (
    <>
      <motion.span
        aria-hidden="true"
        animate={{ x: -offset, y: -offset }}
        transition={{ duration: 0.25, ease: ARCHITECTURAL_EASE }}
        className={`pointer-events-none absolute top-4 left-4 w-4 h-4 border-t border-l transition-colors duration-200 ${colorClass}`}
      />
      <motion.span
        aria-hidden="true"
        animate={{ x: offset, y: -offset }}
        transition={{ duration: 0.25, ease: ARCHITECTURAL_EASE }}
        className={`pointer-events-none absolute top-4 right-4 w-4 h-4 border-t border-r transition-colors duration-200 ${colorClass}`}
      />
      <motion.span
        aria-hidden="true"
        animate={{ x: -offset, y: offset }}
        transition={{ duration: 0.25, ease: ARCHITECTURAL_EASE }}
        className={`pointer-events-none absolute bottom-4 left-4 w-4 h-4 border-b border-l transition-colors duration-200 ${colorClass}`}
      />
      <motion.span
        aria-hidden="true"
        animate={{ x: offset, y: offset }}
        transition={{ duration: 0.25, ease: ARCHITECTURAL_EASE }}
        className={`pointer-events-none absolute bottom-4 right-4 w-4 h-4 border-b border-r transition-colors duration-200 ${colorClass}`}
      />
    </>
  );
}

export function UploadRoom() {
  const { navigate, activeProject, setActiveProject, systemSettings } = useApp();
  const prefersReducedMotion = useReducedMotion();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mode, setMode] = useState('empty');
  const [dragActive, setDragActive] = useState(false);
  const [stateControlOpen, setStateControlOpen] = useState(false);
  const [uploadMeta, setUploadMeta] = useState({ filename: '', filesize: '', progress: null });
  const [errorFileName, setErrorFileName] = useState('');
  const [plateRevision, setPlateRevision] = useState(0);

  const fileInputRef = useRef(null);
  const readerRef = useRef(null);
  const readGenRef = useRef(0);
  const dragDepthRef = useRef(0);

  const maxUploadMb = useMemo(() => {
    const val = Number(systemSettings?.maxUploadMb);
    return Number.isFinite(val) && val > 0 ? val : 10;
  }, [systemSettings?.maxUploadMb]);

  const formatConfig = useMemo(
    () => parseSupportedFormats(systemSettings?.supportedFormats),
    [systemSettings?.supportedFormats],
  );

  const errorCopy = useMemo(
    () => ({
      'err-format': {
        tag: 'Error · Format',
        title: 'Invalid file format',
        desc: `Unsupported file type. Please choose a ${formatConfig.display} photograph.`,
      },
      'err-size': {
        tag: 'Error · Size limit',
        title: 'File size exceeded',
        desc: `This photograph exceeds the ${maxUploadMb} MB maximum limit. Please choose a smaller file.`,
      },
      'err-fail': {
        tag: 'Error · Transfer',
        title: 'Upload failed',
        desc: 'We could not read this photograph. Please confirm the file is valid and try again.',
      },
    }),
    [formatConfig.display, maxUploadMb],
  );

  useEffect(() => {
    const closeDropdown = () => setStateControlOpen(false);
    window.addEventListener('click', closeDropdown);
    return () => window.removeEventListener('click', closeDropdown);
  }, []);

  useEffect(() => {
    if (!stateControlOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setStateControlOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [stateControlOpen]);

  useEffect(() => {
    const resetDrag = () => {
      dragDepthRef.current = 0;
      setDragActive(false);
    };
    window.addEventListener('drop', resetDrag);
    window.addEventListener('dragend', resetDrag);
    return () => {
      window.removeEventListener('drop', resetDrag);
      window.removeEventListener('dragend', resetDrag);
      if (readerRef.current && readerRef.current.readyState === FileReader.LOADING) {
        readerRef.current.abort();
      }
    };
  }, []);

  const clearFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const abortActiveRead = () => {
    readGenRef.current += 1;
    if (readerRef.current) {
      try {
        if (readerRef.current.readyState === FileReader.LOADING) {
          readerRef.current.abort();
        }
      } catch {
        // ignore abort exceptions
      }
      readerRef.current = null;
    }
  };

  const openFilePicker = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFile = (file) => {
    clearFileInput();
    if (!file) return;

    const ext = file.name?.includes('.') ? file.name.split('.').pop().toLowerCase() : '';
    const mimeOk = file.type ? formatConfig.mimeTypes.has(file.type.toLowerCase()) : false;
    const extOk = ext ? formatConfig.extensions.has(ext) : false;

    if (!mimeOk && !extOk) {
      abortActiveRead();
      setErrorFileName(file.name || '');
      setMode('err-format');
      return;
    }

    if (file.size > maxUploadMb * 1024 * 1024) {
      abortActiveRead();
      setErrorFileName(file.name || '');
      setMode('err-size');
      return;
    }

    abortActiveRead();
    const generation = readGenRef.current;
    const sizeLabel = formatFileSize(file.size);
    setErrorFileName('');
    setUploadMeta({ filename: file.name, filesize: sizeLabel, progress: null });
    setMode('uploading');

    const reader = new FileReader();
    readerRef.current = reader;

    reader.onprogress = (ev) => {
      if (readGenRef.current !== generation) return;
      if (ev.lengthComputable && ev.total > 0) {
        const pct = Math.min(100, Math.round((ev.loaded / ev.total) * 100));
        setUploadMeta((prev) => ({ ...prev, progress: pct }));
      }
    };

    reader.onerror = () => {
      if (readGenRef.current !== generation) return;
      readerRef.current = null;
      setErrorFileName(file.name || '');
      setMode('err-fail');
    };

    reader.onabort = () => {
      if (readGenRef.current !== generation) return;
      readerRef.current = null;
    };

    reader.onload = (ev) => {
      if (readGenRef.current !== generation) return;
      const dataUrl = ev.target?.result;
      if (typeof dataUrl !== 'string') {
        readerRef.current = null;
        setErrorFileName(file.name || '');
        setMode('err-fail');
        return;
      }

      const probe = new Image();
      probe.onload = () => {
        if (readGenRef.current !== generation) return;
        readerRef.current = null;
        const measuredDims =
          probe.naturalWidth > 0 && probe.naturalHeight > 0
            ? `${probe.naturalWidth} × ${probe.naturalHeight} px`
            : 'Dimensions unavailable';
        setActiveProject((prev) => ({
          ...prev,
          image: dataUrl,
          filename: file.name,
          filesize: sizeLabel,
          dimensions: measuredDims,
          name: deriveProjectName(file.name),
        }));
        setPlateRevision((r) => r + 1);
        setMode('preview');
      };
      probe.onerror = () => {
        if (readGenRef.current !== generation) return;
        readerRef.current = null;
        setErrorFileName(file.name || '');
        setMode('err-fail');
      };
      probe.src = dataUrl;
    };

    reader.readAsDataURL(file);
  };

  const handleSampleRoom = () => {
    abortActiveRead();
    clearFileInput();
    setErrorFileName('');
    setActiveProject((prev) => ({
      ...prev,
      name: SAMPLE_ROOM.name,
      roomType: SAMPLE_ROOM.roomType,
      image: SAMPLE_ROOM.image,
      filename: SAMPLE_ROOM.filename,
      dimensions: SAMPLE_ROOM.dimensions,
      filesize: SAMPLE_ROOM.filesize,
    }));
    setPlateRevision((r) => r + 1);
    setMode('preview');
  };

  const handleRemoveImage = () => {
    abortActiveRead();
    clearFileInput();
    setErrorFileName('');
    setUploadMeta({ filename: '', filesize: '', progress: null });
    setMode('empty');
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current += 1;
    if (!dragActive) setDragActive(true);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
    if (!dragActive) setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = 0;
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  };

  const handleStageKeyDown = (e) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openFilePicker();
    }
  };

  const handleSelectPreviewState = (nextState) => {
    abortActiveRead();
    setStateControlOpen(false);
    if (nextState === 'uploading') {
      setUploadMeta({
        filename: activeProject?.filename || SAMPLE_ROOM.filename,
        filesize: activeProject?.filesize || SAMPLE_ROOM.filesize,
        progress: null,
      });
    }
    if (nextState.startsWith('err-')) {
      setErrorFileName('');
    }
    if (nextState === 'preview') {
      setPlateRevision((r) => r + 1);
    }
    setMode(nextState);
  };

  const activeError = errorCopy[mode] || errorCopy['err-format'];
  const isReady = mode === 'preview';
  const currentStateLabel = STATE_OPTIONS.find((opt) => opt.key === mode)?.label || 'Empty';
  const displayedUploadFile = uploadMeta.filename || activeProject?.filename || SAMPLE_ROOM.filename;
  const displayedUploadSize = uploadMeta.filesize || activeProject?.filesize || SAMPLE_ROOM.filesize;

  return (
    <div className="min-h-screen flex bg-light-surface">
      <AppSidebar
        activeKey="upload"
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <AppTopBar
          breadcrumbs={[
            { label: 'Dashboard', route: ROUTES.DASHBOARD },
            { label: 'New Project' },
            { label: 'Upload Room' },
          ]}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        {/* Shared hidden file input for keyboard-safe picker triggers */}
        <input
          ref={fileInputRef}
          type="file"
          accept={formatConfig.accept}
          aria-label="Choose room photograph"
          className="sr-only"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        <main className="flex-1 min-w-0 w-full flex flex-col">
          <div className="w-full max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16 pt-8 sm:pt-11 lg:pt-12 pb-12 lg:pb-16 flex flex-col gap-10 lg:gap-12 min-w-0">
            {/* 1. EDITORIAL HEADER + ARCHITECTURAL PROCESS RULE */}
            <header className="flex flex-col gap-8 lg:gap-10 min-w-0">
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
                    Room Intake Atelier · Step 01 of 03
                  </motion.p>

                  <h1 className="font-display font-medium text-[clamp(2.25rem,4.4vw,3.55rem)] leading-[1.06] tracking-[-0.024em] text-light-on-surface text-balance">
                    <MaskedLine delay={0.05} duration={prefersReducedMotion ? 0.12 : 0.72}>
                      Begin with
                    </MaskedLine>
                    <MaskedLine delay={0.14} duration={prefersReducedMotion ? 0.12 : 0.76}>
                      <em className="italic font-normal text-light-primary">your room</em>
                      <span className="text-light-on-surface">.</span>
                    </MaskedLine>
                  </h1>

                  <motion.p
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0.12 : 0.55,
                      delay: prefersReducedMotion ? 0 : 0.24,
                      ease: ARCHITECTURAL_EASE,
                    }}
                    className="font-body text-[15px] sm:text-[16px] leading-[1.6] text-light-on-surface-variant max-w-[56ch] text-pretty pt-1"
                  >
                    Place a daylight photograph of your space on the intake board to study finishes,
                    isolate wall planes, and test pigments with restraint.
                  </motion.p>
                </div>

                {/* Discreet State Preview Toggle matching workspace grammar */}
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.12 : 0.45,
                    delay: prefersReducedMotion ? 0 : 0.28,
                    ease: ARCHITECTURAL_EASE,
                  }}
                  className="relative self-start lg:self-end shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => setStateControlOpen((prev) => !prev)}
                    aria-expanded={stateControlOpen}
                    aria-haspopup="menu"
                    className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-light-on-surface-variant/80 hover:text-light-on-surface border-b border-light-outline-variant/60 hover:border-light-on-surface/50 py-1.5 cursor-pointer transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
                  >
                    <SlidersHorizontal strokeWidth={1.5} className="w-3 h-3" aria-hidden="true" />
                    <span>Preview: {currentStateLabel}</span>
                  </button>

                  <AnimatePresence>
                    {stateControlOpen && (
                      <motion.div
                        key="upload-state-menu"
                        role="menu"
                        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                        transition={{ duration: 0.18, ease: INTERACTION_EASE }}
                        className="absolute left-0 lg:left-auto lg:right-0 mt-2 w-48 rounded-[2px] bg-light-surface border border-light-outline-variant/85 shadow-[0_14px_32px_rgba(28,28,25,0.09)] px-4 py-1.5 z-30"
                      >
                        {STATE_OPTIONS.map((option) => {
                          const selected = mode === option.key;
                          return (
                            <button
                              key={option.key}
                              type="button"
                              role="menuitem"
                              onClick={() => handleSelectPreviewState(option.key)}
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
                </motion.div>
              </div>

              {/* Architectural Numbered Sequence Rail (NOT pill tabs) */}
              <nav aria-label="Project setup progress" className="min-w-0">
                <div className="relative">
                  <motion.div
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{
                      duration: prefersReducedMotion ? 0.12 : 0.78,
                      delay: prefersReducedMotion ? 0 : 0.22,
                      ease: ARCHITECTURAL_EASE,
                    }}
                    className="h-px w-full bg-light-outline-variant/70 origin-left"
                  />
                </div>

                <ol className="grid grid-cols-1 sm:grid-cols-3 gap-y-0 sm:gap-x-8 pt-0">
                  {WORKFLOW_STEPS.map((step, idx) => {
                    const isCurrent = step.status === 'current';
                    return (
                      <motion.li
                        key={step.num}
                        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: prefersReducedMotion ? 0.12 : 0.5,
                          delay: prefersReducedMotion ? 0 : 0.3 + idx * 0.07,
                          ease: ARCHITECTURAL_EASE,
                        }}
                        className="relative flex items-baseline justify-between sm:justify-start gap-3.5 py-3.5 sm:pt-4 sm:pb-0 border-b sm:border-b-0 border-light-outline-variant/45 min-w-0"
                      >
                        {isCurrent && (
                          <motion.span
                            aria-hidden="true"
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{
                              duration: prefersReducedMotion ? 0.12 : 0.65,
                              delay: prefersReducedMotion ? 0 : 0.38,
                              ease: ARCHITECTURAL_EASE,
                            }}
                            className="hidden sm:block absolute -top-px left-0 right-0 h-[2px] bg-light-primary origin-left"
                          />
                        )}
                        <span
                          className={`font-mono text-[11px] tracking-[0.14em] tabular-nums shrink-0 ${
                            isCurrent
                              ? 'text-light-primary font-medium'
                              : 'text-light-on-surface-variant/65'
                          }`}
                        >
                          {step.num}
                        </span>
                        <span
                          className={`font-body text-[13px] sm:text-[13.5px] whitespace-nowrap truncate ${
                            isCurrent
                              ? 'font-medium text-light-on-surface'
                              : 'font-normal text-light-on-surface-variant/75'
                          }`}
                        >
                          {step.label}
                        </span>
                        {isCurrent && (
                          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-light-primary sm:ml-auto shrink-0">
                            Current
                          </span>
                        )}
                        {!isCurrent && isReady && step.num === '02' && (
                          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-light-secondary sm:ml-auto shrink-0">
                            Next
                          </span>
                        )}
                      </motion.li>
                    );
                  })}
                </ol>
              </nav>
            </header>

            {/* 2. ASYMMETRICAL INTAKE WORKSPACE */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-16 items-start min-w-0">
              {/* DOMINANT LEFT STAGE (8 cols) */}
              <section
                aria-label="Room photograph upload"
                aria-live="polite"
                className="lg:col-span-8 min-w-0"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {/* STATE: EMPTY */}
                  {mode === 'empty' && (
                    <motion.div
                      key="stage-empty"
                      role="region"
                      tabIndex={0}
                      aria-label="Room photograph drop zone. Press Enter or Space to browse your device."
                      onKeyDown={handleStageKeyDown}
                      onDragEnter={handleDragEnter}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                      transition={{
                        duration: prefersReducedMotion ? 0.14 : 0.48,
                        ease: ARCHITECTURAL_EASE,
                      }}
                      className={`group relative overflow-hidden min-h-[380px] sm:min-h-[430px] lg:min-h-[470px] flex flex-col justify-between p-6 sm:p-10 lg:p-12 border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/50 ${
                        dragActive
                          ? 'bg-light-surface-variant/35 border-light-primary'
                          : 'bg-light-surface-container-low/80 border-light-outline-variant/75 hover:border-light-outline/75'
                      }`}
                    >
                      <ViewfinderCorners active={dragActive} />

                      {/* Subtle architectural drafting crosshairs */}
                      <motion.div
                        aria-hidden="true"
                        animate={{
                          opacity: dragActive ? 0.55 : 0.22,
                          scaleX: dragActive ? 1 : 0.94,
                        }}
                        transition={{ duration: 0.35, ease: ARCHITECTURAL_EASE }}
                        className="pointer-events-none absolute inset-x-12 top-1/2 -translate-y-1/2 h-px bg-light-outline-variant"
                      />
                      <motion.div
                        aria-hidden="true"
                        animate={{
                          opacity: dragActive ? 0.55 : 0.22,
                          scaleY: dragActive ? 1 : 0.94,
                        }}
                        transition={{ duration: 0.35, ease: ARCHITECTURAL_EASE }}
                        className="pointer-events-none absolute inset-y-12 left-1/2 -translate-x-1/2 w-px bg-light-outline-variant"
                      />

                      {/* Top plate label */}
                      <div className="relative z-10 flex items-center justify-between gap-4 min-w-0">
                        <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface-variant/80">
                          Plate 01 · Daylight Intake
                        </span>
                        <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-light-on-surface-variant/65 shrink-0">
                          {dragActive ? 'Drop to load' : '4:3 / 16:9 ideal'}
                        </span>
                      </div>

                      {/* Center editorial intake prompt */}
                      <div className="relative z-10 my-10 sm:my-12 flex flex-col items-center text-center gap-5 max-w-md mx-auto">
                        <motion.div
                          animate={
                            prefersReducedMotion
                              ? undefined
                              : { y: dragActive ? -4 : 0, scale: dragActive ? 1.05 : 1 }
                          }
                          transition={{ duration: 0.24, ease: ARCHITECTURAL_EASE }}
                          className={`w-12 h-12 flex items-center justify-center border transition-colors duration-200 ${
                            dragActive
                              ? 'border-light-primary bg-light-primary text-light-on-primary'
                              : 'border-light-outline-variant/85 bg-light-surface text-light-primary'
                          }`}
                        >
                          <Upload strokeWidth={1.4} className="w-5 h-5" aria-hidden="true" />
                        </motion.div>

                        <div className="flex flex-col gap-2">
                          <h2 className="font-display font-medium text-[clamp(1.5rem,2.4vw,1.95rem)] leading-[1.15] tracking-[-0.018em] text-light-on-surface text-balance">
                            {dragActive
                              ? 'Release to place photograph'
                              : 'Place your room photograph'}
                          </h2>
                          <p className="font-body text-[14px] sm:text-[14.5px] leading-[1.6] text-light-on-surface-variant text-balance">
                            Drag and drop an image anywhere on this frame, or browse your device.
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
                          <button
                            type="button"
                            onClick={openFilePicker}
                            className="group/btn relative overflow-hidden inline-flex items-center justify-center gap-2.5 rounded-[2px] bg-light-primary text-light-on-primary px-6 py-3 font-body text-[13px] font-medium tracking-[0.02em] whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface-container-low"
                          >
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 bg-light-primary-container origin-left scale-x-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:scale-x-100"
                            />
                            <ImageIcon
                              strokeWidth={1.6}
                              className="relative z-10 w-4 h-4"
                              aria-hidden="true"
                            />
                            <span className="relative z-10">Choose Image</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleSampleRoom}
                            className="inline-flex items-center gap-1.5 font-body text-[13px] font-medium text-light-on-surface hover:text-light-primary border-b border-light-outline-variant hover:border-light-primary pb-0.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px] lg:hidden"
                          >
                            <span>Try sample room</span>
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {/* Bottom specification line — unboxed metadata */}
                      <div className="relative z-10 pt-4 border-t border-light-outline-variant/50 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 font-mono text-[10.5px] text-light-on-surface-variant/85">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <span>{formatConfig.display}</span>
                          <span aria-hidden="true" className="text-light-outline-variant">
                            ·
                          </span>
                          <span>Up to {maxUploadMb} MB</span>
                        </div>
                        <span className="font-body text-[11.5px] text-light-on-surface-variant/75">
                          High-resolution recommended
                        </span>
                      </div>
                    </motion.div>
                  )}

                  {/* STATE: UPLOADING (Honest progress — no fabricated 68%) */}
                  {mode === 'uploading' && (
                    <motion.div
                      key="stage-uploading"
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                      transition={{
                        duration: prefersReducedMotion ? 0.14 : 0.36,
                        ease: ARCHITECTURAL_EASE,
                      }}
                      className="relative overflow-hidden min-h-[380px] sm:min-h-[430px] lg:min-h-[470px] flex flex-col justify-between p-6 sm:p-10 lg:p-12 border border-light-outline-variant/75 bg-light-surface-container-low/75"
                    >
                      <ViewfinderCorners subtle />

                      <div className="flex items-center justify-between gap-4">
                        <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-primary">
                          Reading Plate
                        </span>
                        <span className="font-mono text-[10.5px] text-light-on-surface-variant tabular-nums">
                          {uploadMeta.progress !== null
                            ? `${uploadMeta.progress}%`
                            : 'Preparing preview'}
                        </span>
                      </div>

                      <div className="my-12 flex flex-col items-center text-center gap-6 max-w-md mx-auto w-full min-w-0">
                        <div className="flex flex-col gap-2 min-w-0 max-w-full">
                          <h2 className="font-display font-medium text-[clamp(1.45rem,2.3vw,1.9rem)] leading-[1.15] tracking-[-0.016em] text-light-on-surface">
                            Preparing your room photograph
                          </h2>
                          <p
                            className="font-mono text-[11.5px] text-light-on-surface-variant truncate max-w-full"
                            title={displayedUploadFile}
                          >
                            {displayedUploadFile} · {displayedUploadSize}
                          </p>
                        </div>

                        <div
                          role="progressbar"
                          aria-label="Reading room photograph"
                          aria-valuemin={uploadMeta.progress !== null ? 0 : undefined}
                          aria-valuemax={uploadMeta.progress !== null ? 100 : undefined}
                          aria-valuenow={uploadMeta.progress !== null ? uploadMeta.progress : undefined}
                          className="relative w-full h-[2px] bg-light-outline-variant/60 overflow-hidden"
                        >
                          {uploadMeta.progress !== null ? (
                            <motion.div
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: uploadMeta.progress / 100 }}
                              transition={{ duration: 0.22, ease: INTERACTION_EASE }}
                              className="h-full w-full bg-light-primary origin-left"
                            />
                          ) : prefersReducedMotion ? (
                            <div className="h-full w-1/2 bg-light-primary/70 mx-auto" />
                          ) : (
                            <motion.div
                              initial={{ x: '-100%' }}
                              animate={{ x: '245%' }}
                              transition={{
                                duration: 1.45,
                                repeat: Infinity,
                                ease: [0.42, 0, 0.58, 1],
                              }}
                              className="h-full w-[42%] bg-light-primary"
                            />
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="font-body text-[13px] font-medium text-light-on-surface-variant hover:text-light-primary border-b border-light-outline-variant hover:border-light-primary pb-0.5 cursor-pointer transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
                        >
                          Cancel upload
                        </button>
                      </div>

                      <div className="pt-4 border-t border-light-outline-variant/45 flex items-center justify-between gap-4 font-body text-[12px] text-light-on-surface-variant/80">
                        <span>Measuring image dimensions locally in your browser</span>
                      </div>
                    </motion.div>
                  )}

                  {/* STATE: PREVIEW READY — Cinematic Architectural Unveiling */}
                  {mode === 'preview' && (
                    <motion.div
                      key={`stage-preview-${plateRevision}`}
                      onDragEnter={handleDragEnter}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                      transition={{
                        duration: prefersReducedMotion ? 0.14 : 0.42,
                        ease: ARCHITECTURAL_EASE,
                      }}
                      className="flex flex-col gap-5 min-w-0"
                    >
                      {/* Photograph Stage */}
                      <div
                        className={`relative overflow-hidden aspect-[16/10] w-full bg-light-surface-container-high border transition-colors duration-200 ${
                          dragActive
                            ? 'border-light-primary'
                            : 'border-light-outline-variant/65'
                        }`}
                      >
                        <motion.div
                          initial={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : {
                                  clipPath: 'inset(7% 0% 0% 0%)',
                                  scale: 1.05,
                                  opacity: 0.85,
                                }
                          }
                          animate={{
                            clipPath: 'inset(0% 0% 0% 0%)',
                            scale: 1,
                            opacity: 1,
                          }}
                          transition={{
                            duration: prefersReducedMotion ? 0.16 : 0.88,
                            ease: ARCHITECTURAL_EASE,
                          }}
                          className="w-full h-full will-change-transform"
                        >
                          <img
                            src={activeProject?.image || IMAGES.livingWarm}
                            alt={`Room photograph preview: ${activeProject?.filename || SAMPLE_ROOM.filename}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover block"
                          />
                        </motion.div>

                        {/* Drag-to-replace subtle architectural overlay */}
                        <AnimatePresence>
                          {dragActive && (
                            <motion.div
                              key="replace-drop-overlay"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.18, ease: INTERACTION_EASE }}
                              className="pointer-events-none absolute inset-0 bg-light-surface/80 flex flex-col items-center justify-center gap-2 z-10"
                            >
                              <ViewfinderCorners active />
                              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-light-primary">
                                Release to replace photograph
                              </span>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Unboxed Readiness Caption */}
                      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pt-1 pb-3.5 border-b border-light-outline-variant/60 min-w-0">
                        <div className="inline-flex items-center gap-2 text-light-secondary min-w-0">
                          <Check strokeWidth={1.8} className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span className="font-body text-[13px] font-medium text-light-on-surface">
                            Ready for wall selection
                          </span>
                        </div>
                        <span className="hidden sm:inline font-body text-[12px] text-light-on-surface-variant/80">
                          Drop another file onto the frame to replace
                        </span>
                      </div>

                      {/* Plate Dossier Metadata */}
                      <dl className="grid grid-cols-1 sm:grid-cols-12 gap-y-4 sm:gap-x-6 pb-5 border-b border-light-outline-variant/55 min-w-0">
                        <div className="sm:col-span-6 flex flex-col gap-1 min-w-0">
                          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-light-on-surface-variant/75">
                            Filename
                          </dt>
                          <dd
                            className="font-body text-[14px] font-medium text-light-on-surface truncate"
                            title={activeProject?.filename || SAMPLE_ROOM.filename}
                          >
                            {activeProject?.filename || SAMPLE_ROOM.filename}
                          </dd>
                        </div>

                        <div className="sm:col-span-4 flex flex-col gap-1 min-w-0">
                          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-light-on-surface-variant/75">
                            Dimensions
                          </dt>
                          <dd className="font-mono text-[13px] text-light-on-surface tabular-nums">
                            {activeProject?.dimensions || SAMPLE_ROOM.dimensions}
                          </dd>
                        </div>

                        <div className="sm:col-span-2 flex flex-col gap-1 min-w-0">
                          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-light-on-surface-variant/75">
                            Size
                          </dt>
                          <dd className="font-mono text-[13px] text-light-on-surface tabular-nums">
                            {activeProject?.filesize || SAMPLE_ROOM.filesize}
                          </dd>
                        </div>
                      </dl>

                      {/* Action Bar — ONE single prominent primary CTA */}
                      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4 pt-1">
                        <div className="flex flex-wrap items-center gap-5">
                          <button
                            type="button"
                            onClick={openFilePicker}
                            className="inline-flex items-center gap-2 font-body text-[13px] font-medium text-light-on-surface hover:text-light-primary border-b border-light-outline-variant hover:border-light-primary pb-0.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
                          >
                            <ArrowLeftRight
                              strokeWidth={1.5}
                              className="w-3.5 h-3.5"
                              aria-hidden="true"
                            />
                            <span>Replace Image</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleRemoveImage}
                            className="inline-flex items-center gap-2 font-body text-[13px] font-medium text-light-on-surface-variant hover:text-light-error pb-0.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
                          >
                            <Trash2
                              strokeWidth={1.5}
                              className="w-3.5 h-3.5"
                              aria-hidden="true"
                            />
                            <span>Remove Image</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => navigate(ROUTES.WALL_SELECTION)}
                          className="group/cta relative overflow-hidden inline-flex items-center justify-center gap-2.5 rounded-[2px] bg-light-primary text-light-on-primary px-6 py-3 font-body text-[13px] font-medium tracking-[0.02em] whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface"
                        >
                          <span
                            aria-hidden="true"
                            className="absolute inset-0 bg-light-primary-container origin-left scale-x-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cta:scale-x-100"
                          />
                          <span className="relative z-10">Continue to Wall Selection</span>
                          <ArrowRight
                            strokeWidth={1.7}
                            className="relative z-10 w-4 h-4 transition-transform duration-200 group-hover/cta:translate-x-1"
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* STATES: ERRORS (invalid format / size exceeded / upload failed) */}
                  {mode.startsWith('err-') && (
                    <motion.div
                      key={`stage-${mode}`}
                      onDragEnter={handleDragEnter}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                      transition={{
                        duration: prefersReducedMotion ? 0.14 : 0.38,
                        ease: ARCHITECTURAL_EASE,
                      }}
                      className={`relative overflow-hidden min-h-[360px] sm:min-h-[410px] flex flex-col justify-between p-6 sm:p-10 lg:p-12 border transition-colors duration-200 ${
                        dragActive
                          ? 'border-light-primary bg-light-surface-variant/35'
                          : 'border-light-error/40 bg-[#FBF3F1]'
                      }`}
                    >
                      <ViewfinderCorners active={dragActive} subtle={!dragActive} />

                      <div className="flex items-center justify-between gap-4">
                        <span className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-error">
                          <AlertCircle
                            strokeWidth={1.6}
                            className="w-3.5 h-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{activeError.tag}</span>
                        </span>
                        {errorFileName && (
                          <span
                            className="font-mono text-[10.5px] text-light-on-surface-variant truncate max-w-[180px] sm:max-w-[260px]"
                            title={errorFileName}
                          >
                            {errorFileName}
                          </span>
                        )}
                      </div>

                      <div className="my-10 flex flex-col items-center text-center gap-4 max-w-md mx-auto">
                        <h2 className="font-display font-medium text-[clamp(1.5rem,2.4vw,1.95rem)] leading-[1.15] tracking-[-0.018em] text-light-on-surface text-balance">
                          {activeError.title}
                        </h2>
                        <p className="font-body text-[14.5px] leading-[1.6] text-light-on-surface-variant text-balance">
                          {activeError.desc}
                        </p>

                        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                          <button
                            type="button"
                            onClick={openFilePicker}
                            className="group/retry relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-[2px] bg-light-primary text-light-on-primary px-6 py-3 font-body text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF3F1]"
                          >
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 bg-light-primary-container origin-left scale-x-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/retry:scale-x-100"
                            />
                            <span className="relative z-10">Try Another Image</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleRemoveImage}
                            className="inline-flex items-center font-body text-[13px] font-medium text-light-on-surface-variant hover:text-light-on-surface border-b border-light-outline-variant hover:border-light-on-surface pb-0.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
                          >
                            Return to board
                          </button>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-light-error/20 flex flex-wrap items-center justify-between gap-3 font-mono text-[10.5px] text-light-on-surface-variant/85">
                        <span>Accepted: {formatConfig.display}</span>
                        <span>Maximum size: {maxUploadMb} MB</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>

              {/* EDITORIAL SIDE RAIL (4 cols) */}
              <aside className="lg:col-span-4 flex flex-col gap-9 min-w-0">
                {/* Sample Room Folio Module */}
                <AtelierReveal
                  immediate
                  delay={0.28}
                  y={16}
                  className="flex flex-col gap-4 min-w-0"
                >
                  <div className="flex items-baseline justify-between gap-3 border-b border-light-outline-variant/65 pb-2.5">
                    <h2 className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface-variant">
                      Sample Room Study
                    </h2>
                    <span className="font-mono text-[10.5px] text-light-on-surface-variant/70 tabular-nums">
                      4.2 MB
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleSampleRoom}
                    className="group/sample text-left flex flex-col gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/50 rounded-[2px]"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-light-surface-container-high">
                      <img
                        src={IMAGES.livingWarm}
                        alt="Sample sunlit living room with neutral plaster walls"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/sample:scale-[1.04]"
                      />
                    </div>
                    <div className="flex items-start justify-between gap-4 min-w-0">
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="font-headline text-[17px] leading-[1.25] text-light-on-surface group-hover/sample:text-light-primary transition-colors duration-200">
                          Sunlit Living Room
                        </span>
                        <span className="font-mono text-[11px] text-light-on-surface-variant/80 tabular-nums">
                          3840 × 2160 px · Daylight study
                        </span>
                      </div>
                      <ArrowUpRight
                        strokeWidth={1.5}
                        className="w-4 h-4 mt-1 text-light-on-surface-variant group-hover/sample:text-light-primary transition-transform duration-200 group-hover/sample:translate-x-0.5 group-hover/sample:-translate-y-0.5 shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                  </button>

                  <p className="font-body text-[13px] leading-[1.6] text-light-on-surface-variant">
                    Exploring before taking a photo? Load this reference interior to test wall
                    isolation and finishes immediately.
                  </p>

                  <button
                    type="button"
                    onClick={handleSampleRoom}
                    className="self-start inline-flex items-center gap-1.5 font-body text-[13px] font-medium text-light-primary hover:text-light-on-surface border-b border-light-primary/60 hover:border-light-on-surface pb-0.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
                  >
                    <span>Try Sample Room</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </AtelierReveal>

                <HairlineRule delay={0.1} />

                {/* Photography Guidance Index */}
                <AtelierReveal
                  immediate
                  delay={0.36}
                  y={16}
                  className="flex flex-col gap-3 min-w-0"
                >
                  <h2 className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface-variant">
                    Tips for Best Results
                  </h2>

                  <ol className="flex flex-col divide-y divide-light-outline-variant/45 border-t border-light-outline-variant/55">
                    {PHOTOGRAPHY_TIPS.map((tip) => (
                      <li key={tip.num} className="py-3.5 flex items-baseline gap-4 min-w-0">
                        <span className="font-mono text-[10.5px] text-light-primary tabular-nums shrink-0">
                          {tip.num}
                        </span>
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="font-body text-[13.5px] font-medium text-light-on-surface">
                            {tip.title}
                          </span>
                          <p className="font-body text-[12.5px] leading-[1.55] text-light-on-surface-variant">
                            {tip.desc}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </AtelierReveal>

                {/* Quiet Privacy Footnote */}
                <AtelierReveal
                  immediate
                  delay={0.42}
                  y={14}
                  className="pt-4 border-t border-light-outline-variant/55 flex flex-col gap-2 min-w-0"
                >
                  <div className="flex items-center gap-2 text-light-secondary">
                    <Shield strokeWidth={1.5} className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <h2 className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface">
                      Privacy Notice
                    </h2>
                  </div>
                  <p className="font-body text-[12.5px] leading-[1.6] text-light-on-surface-variant">
                    Your room photographs are used for your personal design previews. Only upload
                    images that you own or have permission to use.
                  </p>
                </AtelierReveal>
              </aside>
            </div>
          </div>

          {/* 3. QUIET EDITORIAL FOOTER */}
          <footer className="mt-auto border-t border-light-outline-variant/60 bg-light-surface">
            <div className="w-full max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16 py-5 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => navigate(ROUTES.DASHBOARD)}
                className="group inline-flex items-center gap-2 font-body text-[13px] font-medium text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px] py-1"
              >
                <ArrowLeft
                  strokeWidth={1.6}
                  className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5"
                  aria-hidden="true"
                />
                <span>Back to Dashboard</span>
              </button>

              <p className="font-body text-[12.5px] text-light-on-surface-variant/80">
                {isReady
                  ? 'Photograph verified locally — ready for wall isolation.'
                  : 'Place or select a room photograph to continue to wall selection.'}
              </p>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
