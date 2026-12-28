import { useState } from 'react';
import {
  CloudUpload,
  Image as ImageIcon,
  Hourglass,
  CheckCircle2,
  ArrowLeftRight,
  Trash2,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Sun,
  Wallpaper,
  Focus,
  Maximize2,
  Shield,
} from 'lucide-react';
import { useApp, ROUTES } from '../context/AppContext.jsx';
import { AppSidebar } from '../components/AppSidebar.jsx';
import { AppTopBar } from '../components/AppTopBar.jsx';
import { IMAGES } from '../data/mockData.js';

const STATE_OPTIONS = [
  { key: 'empty', label: 'Empty' },
  { key: 'uploading', label: 'Uploading' },
  { key: 'preview', label: 'Preview Ready' },
  { key: 'err-format', label: 'Invalid Format' },
  { key: 'err-size', label: 'Size Exceeded' },
  { key: 'err-fail', label: 'Upload Failed' },
];

const ERROR_COPY = {
  'err-format': {
    title: 'Invalid File Format',
    desc: 'Unsupported file type. Please upload a JPG, JPEG, or PNG photograph.',
  },
  'err-size': {
    title: 'File Size Exceeded',
    desc: 'This photograph exceeds the 10 MB maximum limit. Please choose a smaller file.',
  },
  'err-fail': {
    title: 'Upload Failed',
    desc: 'We could not upload your photograph due to a network interruption. Please try again.',
  },
};

export function UploadRoom() {
  const { navigate, activeProject, setActiveProject } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mode, setMode] = useState('empty');
  const [dragActive, setDragActive] = useState(false);

  const handleFile = (file) => {
    if (!file) return;
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      setMode('err-format');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setMode('err-size');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      setActiveProject((prev) => ({
        ...prev,
        image: dataUrl,
        filename: file.name,
        filesize: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        name: file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '),
      }));
      setMode('preview');
    };
    reader.readAsDataURL(file);
  };

  const handleSampleRoom = () => {
    setActiveProject((prev) => ({
      ...prev,
      image: IMAGES.livingWarm,
      filename: 'living_room_daylight.jpg',
      dimensions: '3840 × 2160 px',
      filesize: '4.2 MB',
    }));
    setMode('preview');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const errorInfo = ERROR_COPY[mode] || ERROR_COPY['err-format'];
  const isReady = mode === 'preview';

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

        <main className="flex-1 p-gutter-md sm:p-gutter-lg max-w-5xl w-full mx-auto flex flex-col gap-gutter-xl">
          {/* Intro + 3-step Progress */}
          <section className="flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                Let&apos;s Start With Your Room.
              </h1>
              <p className="font-body text-body-lg text-light-on-surface-variant max-w-2xl text-pretty">
                Upload a photograph of your space and discover how different colours can transform
                it.
              </p>
            </div>

            <ol aria-label="Project setup progress" className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
              <li className="flex items-center gap-gutter-sm rounded-full bg-light-surface-container-lowest border-2 border-light-primary px-gutter-md py-gutter-sm shadow-sm">
                <span className="w-6 h-6 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-mono text-mono-sm shrink-0">
                  1
                </span>
                <span className="font-label text-label-md text-light-on-surface">Upload Room</span>
              </li>
              <li className="flex items-center gap-gutter-sm rounded-full bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm">
                <span className="w-6 h-6 rounded-full bg-light-surface-container-highest text-light-on-surface-variant flex items-center justify-center font-mono text-mono-sm shrink-0">
                  2
                </span>
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Select Walls
                </span>
              </li>
              <li className="flex items-center gap-gutter-sm rounded-full bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm">
                <span className="w-6 h-6 rounded-full bg-light-surface-container-highest text-light-on-surface-variant flex items-center justify-center font-mono text-mono-sm shrink-0">
                  3
                </span>
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Choose Colours
                </span>
              </li>
            </ol>
          </section>

          {/* State Preview Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Upload State Preview:
            </span>
            <div className="flex flex-wrap items-center gap-gutter-xs bg-light-surface-container p-gutter-xs rounded-full border border-light-outline-variant">
              {STATE_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setMode(opt.key)}
                  className={
                    mode === opt.key
                      ? 'rounded-full px-gutter-sm py-gutter-xs font-label text-label-sm bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                      : 'rounded-full px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface'
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Main Upload Stage */}
          <section aria-label="Room photograph upload">
            {mode === 'empty' && (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                className={`rounded-xl border-2 border-dashed p-gutter-xl text-center flex flex-col items-center justify-center gap-gutter-md min-h-[340px] transition-colors duration-state-change ${
                  dragActive
                    ? 'border-light-primary bg-light-surface-variant/30'
                    : 'border-light-outline-variant bg-light-surface-container-low'
                }`}
              >
                <span className="w-16 h-16 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary flex items-center justify-center shadow-sm">
                  <CloudUpload className="w-8 h-8" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-gutter-xs max-w-md">
                  <h2 className="font-headline text-headline-sm text-light-on-surface">
                    Upload Your Room Photo
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Drag and drop your image here, or browse your device.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-gutter-sm pt-gutter-xs">
                  <label className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg shadow-sm cursor-pointer transition-colors duration-state-change hover:bg-light-primary-container focus-within:ring-2 focus-within:ring-light-primary">
                    <ImageIcon className="w-4 h-4" aria-hidden="true" />
                    <span>Choose Image</span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                      className="sr-only"
                      onChange={(e) => handleFile(e.target.files?.[0])}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleSampleRoom}
                    className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant px-gutter-lg py-gutter-sm font-label text-label-md hover:bg-light-surface-container transition-colors duration-state-change"
                  >
                    Try Sample Room
                  </button>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-gutter-md pt-gutter-sm font-body text-body-sm text-light-on-surface-variant">
                  <span>Supported formats: JPG, JPEG, PNG</span>
                  <span aria-hidden="true">·</span>
                  <span>Maximum file size: 10 MB</span>
                  <span aria-hidden="true">·</span>
                  <span>Recommended: High-resolution photographs</span>
                </div>
              </div>
            )}

            {mode === 'uploading' && (
              <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl shadow-sm flex flex-col items-center justify-center gap-gutter-md min-h-[340px]">
                <span className="w-14 h-14 rounded-full bg-light-surface-variant text-light-primary flex items-center justify-center">
                  <Hourglass className="w-7 h-7 animate-pulse" aria-hidden="true" />
                </span>
                <div className="flex flex-col items-center gap-gutter-xs">
                  <h2 className="font-headline text-headline-sm text-light-on-surface">
                    Uploading Room Photograph...
                  </h2>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    {activeProject.filename} · {activeProject.filesize}
                  </span>
                </div>
                <div className="w-full max-w-md flex flex-col gap-gutter-xs">
                  <div className="w-full h-2.5 rounded-full bg-light-surface-container-highest overflow-hidden">
                    <div className="h-full w-2/3 rounded-full bg-light-primary" />
                  </div>
                  <div className="flex items-center justify-between font-mono text-mono-sm text-light-on-surface-variant">
                    <span>68%</span>
                    <button
                      type="button"
                      onClick={() => setMode('empty')}
                      className="font-label text-label-sm text-light-primary hover:underline"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {mode === 'preview' && (
              <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
                <div className="relative rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container-highest aspect-video">
                  <img
                    src={activeProject.image}
                    alt="Uploaded living room photograph ready for wall selection"
                    className="w-full h-full object-cover block"
                  />
                  <div className="absolute top-gutter-md left-gutter-md inline-flex items-center gap-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-md py-gutter-xs shadow-sm">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span className="font-label text-label-sm">Image Ready for Wall Selection</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-title text-title-md text-light-on-surface">
                      {activeProject.filename}
                    </span>
                    <div className="flex flex-wrap items-center gap-gutter-md font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      <span>{activeProject.dimensions}</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeProject.filesize}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <label className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant px-gutter-md py-gutter-sm font-label text-label-md cursor-pointer hover:bg-light-surface-container">
                      <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
                      <span>Replace Image</span>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                        className="sr-only"
                        onChange={(e) => handleFile(e.target.files?.[0])}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setMode('empty')}
                      className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-light-surface-container-low text-light-error border border-light-outline-variant px-gutter-md py-gutter-sm font-label text-label-md hover:bg-light-error-container"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      <span>Remove Image</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(ROUTES.WALL_SELECTION)}
                      className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg shadow-sm hover:bg-light-primary-container"
                    >
                      <span>Continue to Select Walls</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {mode.startsWith('err-') && (
              <div className="rounded-xl border border-light-error bg-light-error-container/40 p-gutter-xl text-center flex flex-col items-center justify-center gap-gutter-md min-h-[280px]">
                <span className="w-14 h-14 rounded-full bg-light-error-container text-light-on-error-container flex items-center justify-center">
                  <AlertCircle className="w-7 h-7" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-gutter-xs max-w-md">
                  <h2 className="font-headline text-headline-sm text-light-on-error-container">
                    {errorInfo.title}
                  </h2>
                  <p className="font-body text-body-md text-light-on-error-container">
                    {errorInfo.desc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMode('empty')}
                  className="rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg"
                >
                  Try Another Image
                </button>
              </div>
            )}
          </section>

          {/* Photography Tips & Privacy */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch">
            <div className="lg:col-span-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Tips for the Best Results
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div className="flex items-start gap-gutter-sm">
                  <Sun className="w-5 h-5 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Capture your room in good natural lighting.
                  </p>
                </div>
                <div className="flex items-start gap-gutter-sm">
                  <Wallpaper
                    className="w-5 h-5 text-light-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Make sure the walls are clearly visible.
                  </p>
                </div>
                <div className="flex items-start gap-gutter-sm">
                  <Focus
                    className="w-5 h-5 text-light-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Avoid blurry or heavily obstructed photographs.
                  </p>
                </div>
                <div className="flex items-start gap-gutter-sm">
                  <Maximize2
                    className="w-5 h-5 text-light-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Capture the entire wall area whenever possible.
                  </p>
                </div>
              </div>
            </div>

            <aside
              aria-label="Privacy notice"
              className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-lg flex flex-col justify-center gap-gutter-sm"
            >
              <div className="flex items-center gap-gutter-sm">
                <Shield className="w-5 h-5 text-light-secondary" aria-hidden="true" />
                <h2 className="font-title text-title-md text-light-on-surface">Privacy Notice</h2>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant text-balance">
                Your room photographs are used for your personal design previews. Only upload images
                that you own or have permission to use.
              </p>
            </aside>
          </section>

          {/* Bottom Navigation */}
          <footer className="pt-gutter-md border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
            <button
              type="button"
              onClick={() => navigate(ROUTES.DASHBOARD)}
              className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Dashboard</span>
            </button>

            <button
              type="button"
              disabled={!isReady}
              onClick={() => navigate(ROUTES.WALL_SELECTION)}
              className={`inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg transition-colors duration-state-change ${
                isReady ? 'hover:bg-light-primary-container' : 'opacity-50 pointer-events-none'
              }`}
            >
              <span>Continue to Wall Selection</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </footer>
        </main>
      </div>
    </div>
  );
}
