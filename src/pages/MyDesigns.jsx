import { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  Heart,
  MoreVertical,
  Eye,
  Edit3,
  Copy,
  Download,
  Trash2,
  X,
  FolderOpen,
  Calendar,
  Sparkles,
  Check,
  PenLine,
} from 'lucide-react';
import { useApp, ROUTES } from '../context/AppContext.jsx';
import { AppSidebar } from '../components/AppSidebar.jsx';
import { AppTopBar } from '../components/AppTopBar.jsx';
import { ToastBanner } from '../components/ToastBanner.jsx';

const ROOM_FILTERS = ['All', 'Living Room', 'Bedroom', 'Kitchen', 'Dining Room', 'Other'];

export default function MyDesigns() {
  const { navigate, designs, setDesigns, setActiveProject } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [roomFilter, setRoomFilter] = useState('All');
  const [onlyFavourites, setOnlyFavourites] = useState(false);
  const [sortBy, setSortBy] = useState('updated'); // 'updated' | 'created' | 'name'
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [previewState, setPreviewState] = useState('gallery'); // 'gallery' | 'loading' | 'empty'

  const [openMenuId, setOpenMenuId] = useState(null);
  const [detailDesign, setDetailDesign] = useState(null);
  const [detailShowPainted, setDetailShowPainted] = useState(true);
  const [renameTarget, setRenameTarget] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    if (!toastMsg) return undefined;
    const t = setTimeout(() => setToastMsg(''), 3200);
    return () => clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    const closeMenu = () => setOpenMenuId(null);
    document.addEventListener('click', closeMenu);
    return () => document.removeEventListener('click', closeMenu);
  }, []);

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

  const toggleFav = (id) => {
    setDesigns((prev) => prev.map((d) => (d.id === id ? { ...d, fav: !d.fav } : d)));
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
    const copy = {
      ...design,
      id: Date.now(),
      name: `${design.name} (Copy)`,
      modified: 'Just now',
      sortDate: Date.now(),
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
    setDesigns((prev) =>
      prev.map((d) =>
        d.id === renameTarget.id ? { ...d, name: trimmed, modified: 'Just now', sortDate: Date.now() } : d
      )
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
  const favCount = designs.filter((d) => d.fav).length;

  return (
    <div className="min-h-screen bg-light-background text-light-on-background flex font-body">
      <AppSidebar
        activeKey={onlyFavourites ? 'favourites' : 'my-designs'}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onFavouritesClick={() => setOnlyFavourites((prev) => !prev)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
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

        <main className="flex-1 p-gutter-md sm:p-gutter-lg max-w-7xl w-full mx-auto space-y-6">
          {toastMsg && (
            <ToastBanner message={toastMsg} onDismiss={() => setToastMsg('')} />
          )}

          {/* Collection Header */}
          <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-headline-md text-light-on-surface">
                {onlyFavourites ? 'Favourite Designs' : 'My Saved Designs'}
              </h1>
              <p className="text-body-md text-light-on-surface-variant mt-1">
                Organize, compare, rename, and reopen your painted room concepts anytime.
              </p>

              <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-light-on-surface-variant">
                <span className="inline-flex items-center gap-1.5 font-semibold text-light-on-surface">
                  <FolderOpen className="w-4 h-4 text-light-primary" />
                  {designs.length} Total Projects
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-light-on-surface">
                  <Heart className="w-4 h-4 text-light-primary" />
                  {favCount} Favourites
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  Last Updated: Today
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Preview State Switcher */}
              <div className="inline-flex items-center bg-light-surface-container p-1 rounded-DEFAULT border border-light-outline-variant/60">
                {[
                  { id: 'gallery', label: 'Gallery' },
                  { id: 'loading', label: 'Loading' },
                  { id: 'empty', label: 'Empty' },
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setPreviewState(st.id)}
                    className={`px-2.5 py-1 rounded-sm text-xs font-semibold transition-colors cursor-pointer ${
                      previewState === st.id
                        ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => navigate(ROUTES.UPLOAD)}
                className="inline-flex items-center gap-2 rounded-DEFAULT bg-light-primary text-light-on-primary px-4 py-2.5 text-sm font-semibold hover:opacity-90 transition-opacity shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Create New Design
              </button>
            </div>
          </section>

          {/* Filter & View Controls */}
          <section className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {ROOM_FILTERS.map((room) => {
                const active = roomFilter === room;
                return (
                  <button
                    key={room}
                    type="button"
                    onClick={() => setRoomFilter(room)}
                    className={`px-3 py-1.5 rounded-sm text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    {room}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setOnlyFavourites((p) => !p)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-sm text-xs font-semibold border transition-colors cursor-pointer ${
                  onlyFavourites
                    ? 'bg-light-surface-variant text-light-primary border-light-primary'
                    : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${onlyFavourites ? 'fill-current' : ''}`} />
                Favourites
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative md:hidden flex-1">
                <Search className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort designs"
                className="px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-light-primary/25 cursor-pointer"
              >
                <option value="updated">Sort: Recently Updated</option>
                <option value="created">Sort: Date Created</option>
                <option value="name">Sort: Name (A–Z)</option>
              </select>

              <div className="inline-flex border border-light-outline-variant rounded-DEFAULT overflow-hidden bg-light-surface-container-lowest">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  title="Grid View"
                  className={`p-2 cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-light-surface-variant text-light-primary'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  title="List View"
                  className={`p-2 cursor-pointer ${
                    viewMode === 'list'
                      ? 'bg-light-surface-variant text-light-primary'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>

          {hasActiveFilters && (
            <div className="flex items-center justify-between text-xs bg-light-surface-container-low border border-light-outline-variant/60 rounded-DEFAULT px-3 py-2">
              <span className="text-light-on-surface-variant">
                Showing <strong className="text-light-on-surface">{filteredDesigns.length}</strong>{' '}
                of {designs.length} designs
                {roomFilter !== 'All' ? ` in ${roomFilter}` : ''}
                {onlyFavourites ? ' (Favourites)' : ''}
                {searchQuery.trim() ? ` matching "${searchQuery.trim()}"` : ''}
              </span>
              <button
                type="button"
                onClick={clearFilters}
                className="font-semibold text-light-primary hover:underline cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          )}

          {/* Gallery States */}
          {previewState === 'loading' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden animate-pulse"
                >
                  <div className="h-48 bg-light-surface-container-high" />
                  <div className="p-4 space-y-2.5">
                    <div className="h-4 w-2/3 rounded bg-light-surface-container-high" />
                    <div className="h-3 w-1/2 rounded bg-light-surface-container" />
                    <div className="h-3 w-1/3 rounded bg-light-surface-container" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {previewState === 'empty' && (
            <div className="rounded-lg bg-light-surface-container-lowest border border-dashed border-light-outline-variant py-16 px-6 text-center">
              <div className="w-14 h-14 rounded-full bg-light-surface-variant text-light-primary flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-7 h-7" />
              </div>
              <h2 className="font-display text-headline-sm text-light-on-surface">
                No saved designs yet
              </h2>
              <p className="text-body-md text-light-on-surface-variant max-w-md mx-auto mt-1.5 mb-6">
                Upload a room photo, select a wall, and save your favourite paint combinations here.
              </p>
              <button
                type="button"
                onClick={() => navigate(ROUTES.UPLOAD)}
                className="inline-flex items-center gap-2 rounded-DEFAULT bg-light-primary text-light-on-primary px-5 py-2.5 text-sm font-semibold hover:opacity-90 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Upload Your First Room
              </button>
            </div>
          )}

          {previewState === 'gallery' && filteredDesigns.length === 0 && (
            <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant py-14 px-6 text-center">
              <h2 className="font-display text-title-lg text-light-on-surface">
                No matching designs found
              </h2>
              <p className="text-body-md text-light-on-surface-variant mt-1 mb-5">
                Try adjusting your room filter or search query to see more projects.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="px-4 py-2 rounded-DEFAULT border border-light-outline-variant text-xs font-semibold hover:bg-light-surface-container cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}

          {previewState === 'gallery' && filteredDesigns.length > 0 && viewMode === 'grid' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredDesigns.map((design) => (
                <article
                  key={design.id}
                  className="group rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden hover:border-light-primary/60 transition-all flex flex-col"
                >
                  <div className="relative h-52 overflow-hidden bg-light-surface-container-high">
                    <img
                      src={design.img}
                      alt={design.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                      onClick={() => {
                        setDetailDesign(design);
                        setDetailShowPainted(true);
                      }}
                    />
                    <div
                      className="wall-mask-region absolute inset-0 pointer-events-none"
                      style={{
                        backgroundColor: design.hex,
                        opacity: 0.42,
                        mixBlendMode: 'multiply',
                      }}
                    />

                    <span className="absolute top-3 left-3 px-2 py-0.5 rounded-sm bg-black/60 text-white text-[11px] font-semibold">
                      Before / After
                    </span>

                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleFav(design.id)}
                        aria-label={design.fav ? 'Remove from favourites' : 'Add to favourites'}
                        className="w-8 h-8 rounded-full bg-white/95 flex items-center justify-center shadow-sm hover:scale-105 transition-transform cursor-pointer"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            design.fav ? 'text-light-primary fill-current' : 'text-light-on-surface-variant'
                          }`}
                        />
                      </button>

                      <div className="relative" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenMenuId((prev) => (prev === design.id ? null : design.id))
                          }
                          aria-label="Design actions"
                          className="w-8 h-8 rounded-full bg-white/95 flex items-center justify-center shadow-sm hover:bg-light-surface-container-low cursor-pointer"
                        >
                          <MoreVertical className="w-4 h-4 text-light-on-surface" />
                        </button>

                        {openMenuId === design.id && (
                          <div className="absolute right-0 mt-1.5 w-44 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-lg py-1 z-20 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                setDetailDesign(design);
                                setDetailShowPainted(true);
                              }}
                              className="w-full px-3 py-2 flex items-center gap-2 hover:bg-light-surface-container-low cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              View Design
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                handleOpenInStudio(design);
                              }}
                              className="w-full px-3 py-2 flex items-center gap-2 hover:bg-light-surface-container-low cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Edit Project
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                handleDuplicate(design);
                              }}
                              className="w-full px-3 py-2 flex items-center gap-2 hover:bg-light-surface-container-low cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              Duplicate
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                handleDownload(design);
                              }}
                              className="w-full px-3 py-2 flex items-center gap-2 hover:bg-light-surface-container-low cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Download
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                startRename(design);
                              }}
                              className="w-full px-3 py-2 flex items-center gap-2 hover:bg-light-surface-container-low cursor-pointer"
                            >
                              <PenLine className="w-3.5 h-3.5" />
                              Rename
                            </button>
                            <hr className="my-1 border-light-outline-variant/50" />
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                setDeleteTarget(design);
                              }}
                              className="w-full px-3 py-2 flex items-center gap-2 text-light-error hover:bg-light-error-container/40 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-title-lg truncate">{design.name}</h3>
                        <span className="text-[11px] font-medium text-light-on-surface-variant shrink-0">
                          {design.room}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <span
                          className="w-4 h-4 rounded-sm border border-black/15 shrink-0"
                          style={{ backgroundColor: design.hex }}
                        />
                        <span className="text-xs font-semibold">{design.colour}</span>
                        <span className="text-[11px] font-mono text-light-on-surface-variant">
                          {design.hex}
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-light-outline-variant/50 flex items-center justify-between text-[11px] text-light-on-surface-variant">
                      <span>Modified {design.modified}</span>
                      <button
                        type="button"
                        onClick={() => handleOpenInStudio(design)}
                        className="font-semibold text-light-primary hover:underline cursor-pointer"
                      >
                        Open Studio
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {previewState === 'gallery' && filteredDesigns.length > 0 && viewMode === 'list' && (
            <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b border-light-outline-variant bg-light-surface-container-low text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                    <th className="py-3 px-4 font-semibold">Project</th>
                    <th className="py-3 px-4 font-semibold">Room</th>
                    <th className="py-3 px-4 font-semibold">Colour</th>
                    <th className="py-3 px-4 font-semibold">Finish</th>
                    <th className="py-3 px-4 font-semibold">Modified</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/50 text-xs">
                  {filteredDesigns.map((design) => (
                    <tr key={design.id} className="hover:bg-light-surface-container-low/60">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={design.img}
                            alt={design.name}
                            className="w-14 h-10 rounded-sm object-cover border border-light-outline-variant shrink-0"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setDetailDesign(design);
                              setDetailShowPainted(true);
                            }}
                            className="font-semibold hover:text-light-primary text-left cursor-pointer"
                          >
                            {design.name}
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-light-on-surface-variant">{design.room}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-4 h-4 rounded-sm border border-black/15"
                            style={{ backgroundColor: design.hex }}
                          />
                          <span className="font-medium">{design.colour}</span>
                          <span className="font-mono text-[10px] text-light-on-surface-variant">
                            {design.hex}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">{design.finish}</td>
                      <td className="py-3 px-4 text-light-on-surface-variant">{design.modified}</td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => toggleFav(design.id)}
                            title="Toggle Favourite"
                            className="p-1.5 rounded-sm hover:bg-light-surface-container cursor-pointer"
                          >
                            <Heart
                              className={`w-4 h-4 ${
                                design.fav ? 'text-light-primary fill-current' : 'text-light-on-surface-variant'
                              }`}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenInStudio(design)}
                            title="Open in Studio"
                            className="p-1.5 rounded-sm hover:bg-light-surface-container cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => startRename(design)}
                            title="Rename"
                            className="p-1.5 rounded-sm hover:bg-light-surface-container cursor-pointer"
                          >
                            <PenLine className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(design)}
                            title="Delete"
                            className="p-1.5 rounded-sm text-light-error hover:bg-light-error-container/40 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      {/* Detail Preview Modal */}
      {detailDesign && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-light-outline-variant">
              <div>
                <h2 className="font-display text-xl font-semibold">{detailDesign.name}</h2>
                <p className="text-xs text-light-on-surface-variant">
                  {detailDesign.room} · Created {detailDesign.created}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailDesign(null)}
                className="p-1.5 rounded-sm hover:bg-light-surface-container cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative h-80 bg-light-surface-container-high overflow-hidden">
              <img
                src={detailDesign.img}
                alt={detailDesign.name}
                className="w-full h-full object-cover"
              />
              {detailShowPainted && (
                <div
                  className="wall-mask-region absolute inset-0 pointer-events-none"
                  style={{
                    backgroundColor: detailDesign.hex,
                    opacity: 0.52,
                    mixBlendMode: 'multiply',
                  }}
                />
              )}
              <div className="absolute top-3 left-3 inline-flex bg-white/95 rounded-sm p-0.5 shadow-sm border border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setDetailShowPainted(true)}
                  className={`px-3 py-1 rounded-sm text-xs font-semibold cursor-pointer ${
                    detailShowPainted ? 'bg-light-primary text-white' : 'text-light-on-surface'
                  }`}
                >
                  Painted
                </button>
                <button
                  type="button"
                  onClick={() => setDetailShowPainted(false)}
                  className={`px-3 py-1 rounded-sm text-xs font-semibold cursor-pointer ${
                    !detailShowPainted ? 'bg-light-primary text-white' : 'text-light-on-surface'
                  }`}
                >
                  Original
                </button>
              </div>
            </div>

            <div className="p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span
                  className="w-10 h-10 rounded-md border border-black/15"
                  style={{ backgroundColor: detailDesign.hex }}
                />
                <div>
                  <p className="text-sm font-semibold">{detailDesign.colour}</p>
                  <p className="text-xs font-mono text-light-on-surface-variant">
                    {detailDesign.hex} · {detailDesign.finish} Finish
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownload(detailDesign)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT border border-light-outline-variant text-xs font-semibold hover:bg-light-surface-container cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = detailDesign;
                    setDetailDesign(null);
                    handleOpenInStudio(target);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary text-xs font-semibold hover:opacity-90 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit Design
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rename Modal */}
      {renameTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={confirmRename}
            className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant max-w-sm w-full p-6 shadow-xl"
          >
            <h3 className="font-display text-lg font-semibold mb-1">Rename Project</h3>
            <p className="text-xs text-light-on-surface-variant mb-4">
              Choose a new title for this saved design.
            </p>
            <input
              type="text"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              autoFocus
              className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-light-primary/30 focus:border-light-primary mb-5"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="px-4 py-2 rounded-DEFAULT border border-light-outline-variant text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary text-xs font-semibold cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Save Name
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant max-w-sm w-full p-6 shadow-xl">
            <h3 className="font-display text-lg font-semibold mb-1">Delete Design?</h3>
            <p className="text-xs text-light-on-surface-variant mb-5">
              Are you sure you want to permanently remove{' '}
              <strong className="text-light-on-surface">&ldquo;{deleteTarget.name}&rdquo;</strong>?
              This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-DEFAULT border border-light-outline-variant text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 rounded-DEFAULT bg-light-error text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
              >
                Delete Design
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
