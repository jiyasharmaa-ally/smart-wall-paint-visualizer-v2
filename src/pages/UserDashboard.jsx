import { useState, useEffect } from 'react';
import {
  Plus,
  FolderOpen,
  Bookmark,
  Palette,
  History,
  ArrowRight,
  MoreVertical,
  ImagePlus,
  Upload,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp, ROUTES } from '../context/AppContext.jsx';
import { AppSidebar } from '../components/AppSidebar.jsx';
import { AppTopBar } from '../components/AppTopBar.jsx';
import { IMAGES, RECOMMENDED_PALETTES } from '../data/mockData.js';

export function UserDashboard() {
  const { navigate, recentProjects, setRecentProjects, designs, setActiveProject } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewState, setViewState] = useState('projects');
  const [openMenuId, setOpenMenuId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const closeMenus = () => setOpenMenuId(null);
    window.addEventListener('click', closeMenus);
    return () => window.removeEventListener('click', closeMenus);
  }, []);

  const filteredProjects = recentProjects.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.colour.toLowerCase().includes(q) ||
      p.hex.toLowerCase().includes(q)
    );
  });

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

        <main className="flex-1 p-gutter-md sm:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-xl">
          {/* Welcome Banner */}
          <section
            aria-label="Welcome"
            className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-[1fr_300px] items-stretch"
          >
            <div className="p-gutter-lg sm:p-gutter-xl flex flex-col justify-center gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                  Welcome Back!
                </h1>
                <p className="font-body text-body-lg text-light-on-surface-variant max-w-xl text-pretty">
                  Ready to give your walls a fresh new look? Start creating your next room
                  transformation.
                </p>
              </div>
              <div className="pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.STUDIO)}
                  className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg shadow-sm transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95"
                >
                  <Plus className="w-5 h-5" aria-hidden="true" />
                  <span>Create New Project</span>
                </button>
              </div>
            </div>
            <div className="hidden md:block relative min-h-[200px]">
              <img
                src={IMAGES.heroRoom}
                alt="Sunlit modern interior room"
                className="w-full h-full object-cover"
              />
            </div>
          </section>

          {/* Statistics Overview (4 KPI Cards) */}
          <section
            aria-label="Statistics overview"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"
          >
            <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md shadow-sm flex items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Total Projects
                </span>
                <span className="font-headline text-headline-lg-mobile text-light-on-surface tabular-nums">
                  {String(recentProjects.length + 9).padStart(2, '0')}
                </span>
              </div>
              <span className="w-11 h-11 rounded-full bg-light-surface-variant text-light-primary flex items-center justify-center shrink-0">
                <FolderOpen className="w-5 h-5" aria-hidden="true" />
              </span>
            </article>

            <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md shadow-sm flex items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Saved Designs
                </span>
                <span className="font-headline text-headline-lg-mobile text-light-on-surface tabular-nums">
                  {String(designs.length).padStart(2, '0')}
                </span>
              </div>
              <span className="w-11 h-11 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                <Bookmark className="w-5 h-5" aria-hidden="true" />
              </span>
            </article>

            <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md shadow-sm flex items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Favourite Colours
                </span>
                <span className="font-headline text-headline-lg-mobile text-light-on-surface tabular-nums">
                  15
                </span>
              </div>
              <span className="w-11 h-11 rounded-full bg-light-surface-container text-light-primary flex items-center justify-center shrink-0">
                <Palette className="w-5 h-5" aria-hidden="true" />
              </span>
            </article>

            <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md shadow-sm flex items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Recent Activity
                </span>
                <span className="font-headline text-headline-lg-mobile text-light-on-surface tabular-nums">
                  03
                </span>
              </div>
              <span className="w-11 h-11 rounded-full bg-light-surface-container text-light-secondary flex items-center justify-center shrink-0">
                <History className="w-5 h-5" aria-hidden="true" />
              </span>
            </article>
          </section>

          {/* Recent Projects Section */}
          <section id="recent-projects" className="flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md flex-wrap">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Your Recent Projects
                </h2>
                <div className="hidden sm:flex items-center gap-gutter-xs bg-light-surface-container p-gutter-xs rounded-full border border-light-outline-variant">
                  {[
                    { key: 'projects', label: 'Active' },
                    { key: 'loading', label: 'Loading' },
                    { key: 'empty-projects', label: 'No Projects' },
                    { key: 'empty-designs', label: 'No Saved' },
                  ].map((pill) => (
                    <button
                      key={pill.key}
                      type="button"
                      onClick={() => setViewState(pill.key)}
                      className={
                        viewState === pill.key
                          ? 'rounded-full px-gutter-sm py-gutter-xs font-label text-label-sm bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                          : 'rounded-full px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface'
                      }
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate(ROUTES.MY_DESIGNS)}
                className="font-label text-label-lg text-light-primary hover:underline flex items-center gap-gutter-xs"
              >
                <span>View All Projects</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {viewState === 'projects' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
                {filteredProjects.map((project) => (
                  <article
                    key={project.id}
                    className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-sm overflow-visible flex flex-col"
                  >
                    <div className="relative h-48 overflow-hidden rounded-t-lg">
                      <img
                        src={project.img}
                        alt={project.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-gutter-md flex-1 flex flex-col justify-between gap-gutter-md">
                      <div className="flex items-start justify-between gap-gutter-sm">
                        <div className="flex flex-col gap-gutter-xs min-w-0">
                          <h3 className="font-title text-title-lg text-light-on-surface truncate">
                            {project.name}
                          </h3>
                          <div className="flex items-center gap-gutter-sm">
                            <span
                              className="w-4 h-4 rounded-sm border border-light-outline-variant shrink-0"
                              style={{ backgroundColor: project.hex }}
                            />
                            <span className="font-body text-body-sm text-light-on-surface-variant">
                              {project.colour}
                            </span>
                            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                              {project.hex}
                            </span>
                          </div>
                        </div>

                        <div className="relative shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuId((prev) => (prev === project.id ? null : project.id));
                            }}
                            aria-label="Project options"
                            className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low"
                          >
                            <MoreVertical className="w-5 h-5" aria-hidden="true" />
                          </button>
                          {openMenuId === project.id && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="absolute right-0 mt-gutter-xs w-36 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-md p-gutter-xs flex flex-col z-20"
                            >
                              <button
                                type="button"
                                onClick={() => handleOpenProject(project)}
                                className="text-left rounded-sm px-gutter-sm py-gutter-xs font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low"
                              >
                                Open Studio
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDuplicate(project)}
                                className="text-left rounded-sm px-gutter-sm py-gutter-xs font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low"
                              >
                                Duplicate
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setDeleteTarget(project);
                                }}
                                className="text-left rounded-sm px-gutter-sm py-gutter-xs font-body text-body-sm text-light-error hover:bg-light-error-container"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant">
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          {project.modified}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenProject(project)}
                          className="rounded-full bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface hover:border-light-primary transition-colors duration-state-change"
                        >
                          Edit Project
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {viewState === 'loading' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md animate-pulse"
                  >
                    <div className="w-full h-44 rounded-md bg-light-surface-container-high" />
                    <div className="h-5 w-2/3 rounded-sm bg-light-surface-container-high" />
                    <div className="h-4 w-1/2 rounded-sm bg-light-surface-container" />
                  </div>
                ))}
              </div>
            )}

            {viewState === 'empty-projects' && (
              <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
                <span className="w-14 h-14 rounded-full bg-light-surface-container text-light-primary flex items-center justify-center">
                  <ImagePlus className="w-7 h-7" aria-hidden="true" />
                </span>
                <h3 className="font-headline text-headline-sm text-light-on-surface">
                  No projects created yet
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                  Upload a photograph of your room to start selecting walls and testing new paint
                  shades.
                </p>
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.UPLOAD)}
                  className="rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg"
                >
                  Create Your First Project
                </button>
              </div>
            )}

            {viewState === 'empty-designs' && (
              <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
                <span className="w-14 h-14 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
                  <Bookmark className="w-7 h-7" aria-hidden="true" />
                </span>
                <h3 className="font-headline text-headline-sm text-light-on-surface">
                  No saved designs yet
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                  Save your favourite room colour previews from the Visualizer Studio to compare
                  them here.
                </p>
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.STUDIO)}
                  className="rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg"
                >
                  Open Visualizer Studio
                </button>
              </div>
            )}
          </section>

          {/* Quick Actions */}
          <section aria-label="Quick actions" className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              <article className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-sm">
                  <span className="w-10 h-10 rounded-full bg-light-surface-variant text-light-primary flex items-center justify-center">
                    <Upload className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-title text-title-lg text-light-on-surface">
                    Start New Project
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Upload a room photo and start visualizing new colours.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.UPLOAD)}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:underline self-start"
                >
                  <span>Launch Upload</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </article>

              <article className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-sm">
                  <span className="w-10 h-10 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
                    <Palette className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-title text-title-lg text-light-on-surface">
                    Explore Colour Library
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Discover beautiful paint shades and combinations.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.PAINT_PREVIEW)}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:underline self-start"
                >
                  <span>Browse Colours</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </article>

              <article className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-sm">
                  <span className="w-10 h-10 rounded-full bg-light-surface-container text-light-on-surface flex items-center justify-center">
                    <Sparkles className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-title text-title-lg text-light-on-surface">
                    Browse Inspiration
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Find inspiration from modern interior designs.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.LANDING, 'inspiration')}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:underline self-start"
                >
                  <span>View Gallery</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </article>
            </div>
          </section>

          {/* Recommended Colour Palettes */}
          <section id="recommended-palettes" className="flex flex-col gap-gutter-md pb-gutter-lg">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Recommended Colour Palettes
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md items-stretch">
              {RECOMMENDED_PALETTES.map((palette) => (
                <article
                  key={palette.name}
                  onClick={() => navigate(ROUTES.PAINT_PREVIEW)}
                  className="cursor-pointer rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md shadow-sm flex flex-col gap-gutter-sm hover:border-light-primary transition-colors duration-state-change"
                >
                  <div className="flex h-16 rounded-md overflow-hidden border border-light-outline-variant">
                    {palette.colors.map((hex) => (
                      <span key={hex} className="flex-1" style={{ backgroundColor: hex }} />
                    ))}
                  </div>
                  <h3 className="font-title text-title-md text-light-on-surface">{palette.name}</h3>
                </article>
              ))}
            </div>
          </section>
        </main>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          className="fixed inset-0 z-50 bg-dark-surface/60 flex items-center justify-center p-gutter-md"
        >
          <div className="w-full max-w-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <span className="w-10 h-10 rounded-full bg-light-error-container text-light-on-error-container flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 id="delete-modal-title" className="font-headline text-headline-sm text-light-on-surface">
                Delete Project?
              </h3>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Are you sure you want to delete &ldquo;{deleteTarget.name}&rdquo;? This action cannot
              be undone.
            </p>
            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant px-gutter-lg py-gutter-sm font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-full bg-light-error text-light-on-error px-gutter-lg py-gutter-sm font-label text-label-md"
              >
                Delete Project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
