import { useState, useEffect, useRef } from 'react';
import {
  PaintRoller,
  LayoutDashboard,
  Users,
  Palette,
  Grid,
  FolderKanban,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Search,
  Bell,
  ChevronDown,
  Plus,
  Trash2,
  Edit3,
  TrendingUp,
  Layers,
  Upload,
  Check,
  Sparkles,
  Image as ImageIcon,
} from 'lucide-react';
import { useApp, ROUTES } from '../context/AppContext.jsx';
import { IMAGES, ADMIN_CHART_DATA, PAINT_CATEGORIES } from '../data/mockData.js';
import { ToastBanner } from '../components/ToastBanner.jsx';

const ADMIN_NAV = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'users', label: 'User Management', icon: Users },
  { key: 'colours', label: 'Paint Colour Library', icon: Palette },
  { key: 'patterns', label: 'Pattern & Wallpaper', icon: Grid },
  { key: 'projects', label: 'Saved Projects', icon: FolderKanban },
  { key: 'analytics', label: 'Analytics & Reports', icon: BarChart3 },
  { key: 'settings', label: 'System Settings', icon: Settings },
];

const MONITORED_PROJECTS = [
  {
    id: 'm1',
    title: 'Penthouse Sage Living Room',
    owner: 'Elena Vance',
    colour: 'Sage Mist',
    hex: '#A3B09A',
    img: IMAGES.sageLiving,
    updated: '2 hours ago',
  },
  {
    id: 'm2',
    title: 'Nordic Walnut Dining Space',
    owner: 'Marcus Thorne',
    colour: 'Warm Alabaster',
    hex: '#E5DDD0',
    img: IMAGES.diningNordic,
    updated: 'Yesterday',
  },
  {
    id: 'm3',
    title: 'Executive Slate Study',
    owner: 'Clara Lin',
    colour: 'Nordic Slate',
    hex: '#4A5D6E',
    img: IMAGES.slateStudy,
    updated: '3 days ago',
  },
];

const POPULAR_COLOURS = [
  { name: 'Sage Mist', hex: '#A3B09A', pct: 86, count: '1,420' },
  { name: 'Terracotta Clay', hex: '#B87558', pct: 74, count: '1,180' },
  { name: 'Warm Ivory', hex: '#F5F0E6', pct: 68, count: '985' },
  { name: 'Nordic Slate', hex: '#4A5D6E', pct: 52, count: '740' },
  { name: 'Ocean Breeze', hex: '#8FAFC1', pct: 44, count: '612' },
];

export default function AdminDashboard() {
  const {
    navigate,
    user,
    adminUsers,
    setAdminUsers,
    adminColours,
    setAdminColours,
    adminPatterns,
    setAdminPatterns,
    systemSettings,
    setSystemSettings,
  } = useApp();

  const [section, setSection] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [chartRange, setChartRange] = useState('30d');
  const [userStatusFilter, setUserStatusFilter] = useState('All');
  const [colourCategoryFilter, setColourCategoryFilter] = useState('All');

  const [editingUser, setEditingUser] = useState(null);
  const [showAddColour, setShowAddColour] = useState(false);
  const [newColour, setNewColour] = useState({
    name: '',
    hex: '#B84A32',
    rgb: '184, 74, 50',
    brand: 'Atelier Paints',
    category: 'Earthy Tones',
    finishes: 'Matte, Satin',
  });

  const [showAddPattern, setShowAddPattern] = useState(false);
  const [newPattern, setNewPattern] = useState({
    name: '',
    category: 'Textured',
    desc: '',
    status: 'Active',
  });

  const [settingsDraft, setSettingsDraft] = useState(systemSettings);
  const [toastMsg, setToastMsg] = useState('');
  const profileRef = useRef(null);

  useEffect(() => {
    if (!toastMsg) return undefined;
    const t = setTimeout(() => setToastMsg(''), 3000);
    return () => clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    const close = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);

  const currentSectionLabel = ADMIN_NAV.find((n) => n.key === section)?.label || 'Overview';
  const chartData = ADMIN_CHART_DATA[chartRange];

  const q = globalSearch.trim().toLowerCase();
  const filteredUsers = adminUsers.filter((u) => {
    if (userStatusFilter !== 'All' && u.status !== userStatusFilter) return false;
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  });

  const filteredColours = adminColours.filter((c) => {
    if (colourCategoryFilter !== 'All' && c.category !== colourCategoryFilter) return false;
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.hex.toLowerCase().includes(q) ||
      c.brand.toLowerCase().includes(q)
    );
  });

  const handleDeleteUser = (id, name) => {
    setAdminUsers((prev) => prev.filter((u) => u.id !== id));
    setToastMsg(`Removed user "${name}".`);
  };

  const handleSaveUserEdit = (e) => {
    e.preventDefault();
    if (!editingUser) return;
    setAdminUsers((prev) => prev.map((u) => (u.id === editingUser.id ? editingUser : u)));
    setToastMsg(`Updated ${editingUser.name} (${editingUser.role}, ${editingUser.status}).`);
    setEditingUser(null);
  };

  const handleAddColourSubmit = (e) => {
    e.preventDefault();
    if (!newColour.name.trim()) return;
    const item = {
      id: Date.now(),
      ...newColour,
      name: newColour.name.trim(),
      hex: newColour.hex.toUpperCase(),
      status: 'Active',
    };
    setAdminColours((prev) => [item, ...prev]);
    setNewColour({
      name: '',
      hex: '#B84A32',
      rgb: '184, 74, 50',
      brand: 'Atelier Paints',
      category: 'Earthy Tones',
      finishes: 'Matte, Satin',
    });
    setShowAddColour(false);
    setToastMsg(`Added "${item.name}" to Paint Colour Library.`);
  };

  const handleDeleteColour = (id, name) => {
    setAdminColours((prev) => prev.filter((c) => c.id !== id));
    setToastMsg(`Deleted "${name}" from Paint Colour Library.`);
  };

  const handleAddPatternSubmit = (e) => {
    e.preventDefault();
    if (!newPattern.name.trim()) return;
    const item = {
      id: Date.now(),
      ...newPattern,
      name: newPattern.name.trim(),
      icon: newPattern.category.toLowerCase(),
    };
    setAdminPatterns((prev) => [item, ...prev]);
    setNewPattern({ name: '', category: 'Textured', desc: '', status: 'Active' });
    setShowAddPattern(false);
    setToastMsg(`Added "${item.name}" pattern.`);
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setSystemSettings(settingsDraft);
    setToastMsg('System configuration saved.');
  };

  const renderSidebarLinks = (closeOnClick = false) => (
    <nav className="flex flex-col gap-1" aria-label="Admin navigation">
      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        const active = section === item.key;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              setSection(item.key);
              if (closeOnClick) setMobileMenuOpen(false);
            }}
            className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors text-left cursor-pointer ${
              active
                ? 'bg-light-surface-variant text-light-primary'
                : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-light-background text-light-on-background flex font-body">
      {/* Desktop Admin Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 min-h-screen flex-col justify-between bg-light-surface-container-lowest border-r border-light-outline-variant p-4 sticky top-0 h-screen">
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => navigate(ROUTES.LANDING)}
            className="flex items-center gap-2.5 px-2 text-left cursor-pointer"
          >
            <span className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <PaintRoller className="w-5 h-5" />
            </span>
            <div>
              <p className="font-headline text-title-md leading-tight">Smart Wall</p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-light-primary">
                Admin Console
              </p>
            </div>
          </button>

          {renderSidebarLinks(false)}
        </div>

        <div className="space-y-3 pt-4 border-t border-light-outline-variant">
          <div className="flex items-center gap-2.5 px-2">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-9 h-9 rounded-full object-cover border border-light-outline-variant"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate">{user.name}</p>
              <p className="text-[11px] text-light-on-surface-variant">Platform Admin</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate(ROUTES.DASHBOARD)}
            className="w-full flex items-center gap-2.5 rounded-full px-4 py-2 text-xs font-semibold text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
          >
            <Layers className="w-4 h-4" />
            User App View
          </button>
          <button
            type="button"
            onClick={() => navigate(ROUTES.LOGIN)}
            className="w-full flex items-center gap-2.5 rounded-full px-4 py-2 text-xs font-semibold text-light-error hover:bg-light-error-container/50 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-64 max-w-[82vw] bg-light-surface-container-lowest min-h-screen p-4 flex flex-col justify-between z-10 border-r border-light-outline-variant">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="font-headline text-title-md">Admin Console</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderSidebarLinks(true)}
            </div>
            <button
              type="button"
              onClick={() => navigate(ROUTES.LOGIN)}
              className="flex items-center gap-2.5 px-4 py-2 rounded-full text-sm font-semibold text-light-error hover:bg-light-error-container"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-low flex items-center justify-center"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-xs text-light-on-surface-variant truncate">
              Admin <span className="mx-1">/</span>
              <span className="font-semibold text-light-on-surface">{currentSectionLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <Search className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search users, colours..."
                className="w-56 md:w-64 pl-9 pr-3 py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low text-xs focus:outline-none focus:ring-2 focus:ring-light-primary/25"
              />
            </div>

            <button
              type="button"
              aria-label="Notifications"
              className="relative w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-low flex items-center justify-center"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-light-primary" />
            </button>

            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((p) => !p)}
                className="flex items-center gap-2 rounded-full p-1 pr-2.5 border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-7 h-7 rounded-full object-cover"
                />
                <ChevronDown className="w-4 h-4 text-light-on-surface-variant" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-44 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-lg p-1 z-30 text-xs">
                  <button
                    type="button"
                    onClick={() => navigate(ROUTES.DASHBOARD)}
                    className="w-full text-left px-3 py-2 rounded-sm hover:bg-light-surface-container-low cursor-pointer"
                  >
                    User App View
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(ROUTES.LOGIN)}
                    className="w-full text-left px-3 py-2 rounded-sm text-light-error hover:bg-light-error-container/50 cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
          {toastMsg && (
            <ToastBanner message={toastMsg} onDismiss={() => setToastMsg('')} />
          )}

          {/* OVERVIEW SECTION */}
          {section === 'overview' && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-headline-md">Welcome back, Admin</h1>
                  <p className="text-body-md text-light-on-surface-variant mt-0.5">
                    Monitor user activity, paint library inventory, and visualizer performance.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddColour(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary text-xs font-semibold hover:opacity-90 shadow-sm cursor-pointer self-start"
                >
                  <Plus className="w-4 h-4" />
                  Add New Colour
                </button>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  { label: 'Active Users', value: adminUsers.length * 312, trend: '+12.4%', icon: Users },
                  { label: 'Paint Colours', value: adminColours.length + 142, trend: '+8 added', icon: Palette },
                  { label: 'Patterns & Textures', value: adminPatterns.length + 34, trend: '+4 active', icon: Grid },
                  { label: 'Room Previews', value: '8,429', trend: '+18.2%', icon: TrendingUp },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div
                      key={kpi.label}
                      className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold text-light-on-surface-variant">
                          {kpi.label}
                        </span>
                        <span className="w-8 h-8 rounded-md bg-light-surface-variant/60 text-light-primary flex items-center justify-center">
                          <Icon className="w-4 h-4" />
                        </span>
                      </div>
                      <p className="font-display text-2xl font-semibold">{kpi.value}</p>
                      <p className="text-xs font-semibold text-success mt-1">{kpi.trend}</p>
                    </div>
                  );
                })}
              </div>

              {/* Platform Activity Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Line Chart */}
                <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div>
                      <h2 className="font-display text-title-lg">Visualizer Sessions</h2>
                      <p className="text-xs text-light-on-surface-variant">{chartData.label}</p>
                    </div>
                    <div className="flex items-center gap-1 bg-light-surface-container p-1 rounded-sm">
                      {['7d', '30d', '3m', '1y'].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setChartRange(r)}
                          className={`px-2 py-0.5 rounded-sm text-[11px] font-semibold uppercase cursor-pointer ${
                            chartRange === r
                              ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                              : 'text-light-on-surface-variant'
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>
                  <svg viewBox="0 0 420 140" className="w-full h-40">
                    <line x1="20" y1="30" x2="400" y2="30" stroke="#E5E2DD" strokeDasharray="4 4" />
                    <line x1="20" y1="70" x2="400" y2="70" stroke="#E5E2DD" strokeDasharray="4 4" />
                    <line x1="20" y1="110" x2="400" y2="110" stroke="#E5E2DD" />
                    <polyline
                      fill="none"
                      stroke="#98331D"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={chartData.points}
                    />
                    {chartData.points.split(' ').map((pair) => {
                      const [x, y] = pair.split(',');
                      return (
                        <circle
                          key={pair}
                          cx={x}
                          cy={y}
                          r="4"
                          fill="#FCF9F4"
                          stroke="#98331D"
                          strokeWidth="2.5"
                        />
                      );
                    })}
                  </svg>
                </div>

                {/* Grouped Bar Chart */}
                <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="font-display text-title-lg">Uploads vs Saved Designs</h2>
                      <p className="text-xs text-light-on-surface-variant">
                        Comparison for selected period ({chartRange})
                      </p>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] font-semibold">
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-xs bg-light-primary" />
                        Uploads
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-xs bg-light-secondary" />
                        Saved
                      </span>
                    </div>
                  </div>
                  <div className="h-40 flex items-end justify-around gap-4 pt-4 border-b border-light-outline-variant/60">
                    {chartData.bars.map((bar) => (
                      <div key={bar.label} className="flex flex-col items-center gap-2 flex-1 h-full justify-end">
                        <div className="flex items-end gap-1.5 w-full justify-center h-full">
                          <div
                            className="w-5 sm:w-7 rounded-t-sm bg-light-primary transition-all duration-300"
                            style={{ height: `${bar.uploads}%` }}
                            title={`Uploads: ${bar.uploads}`}
                          />
                          <div
                            className="w-5 sm:w-7 rounded-t-sm bg-light-secondary transition-all duration-300"
                            style={{ height: `${bar.saved}%` }}
                            title={`Saved: ${bar.saved}`}
                          />
                        </div>
                        <span className="text-[11px] font-medium text-light-on-surface-variant pb-1">
                          {bar.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent User Activity Preview */}
              <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
                <div className="p-5 border-b border-light-outline-variant flex items-center justify-between gap-2">
                  <h2 className="font-display text-title-lg">Recent User Activity</h2>
                  <button
                    type="button"
                    onClick={() => setSection('users')}
                    className="text-xs font-semibold text-light-primary hover:underline cursor-pointer"
                  >
                    Manage All Users
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[600px]">
                    <thead>
                      <tr className="bg-light-surface-container-low text-[11px] uppercase tracking-wider text-light-on-surface-variant border-b border-light-outline-variant">
                        <th className="py-3 px-4 font-semibold">User</th>
                        <th className="py-3 px-4 font-semibold">Role</th>
                        <th className="py-3 px-4 font-semibold">Projects</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant/50 text-xs">
                      {filteredUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-light-surface-container-low/50">
                          <td className="py-3 px-4">
                            <p className="font-semibold">{u.name}</p>
                            <p className="text-[11px] text-light-on-surface-variant">{u.email}</p>
                          </td>
                          <td className="py-3 px-4">{u.role}</td>
                          <td className="py-3 px-4 font-mono">{u.projects}</td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-sm text-[11px] font-semibold ${
                                u.status === 'Active'
                                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                                  : 'bg-light-surface-variant text-light-primary'
                              }`}
                            >
                              {u.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right space-x-1">
                            <button
                              type="button"
                              onClick={() => setEditingUser({ ...u })}
                              className="p-1.5 rounded-sm hover:bg-light-surface-container cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u.id, u.name)}
                              className="p-1.5 rounded-sm text-light-error hover:bg-light-error-container/50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Previews of Colour & Pattern Libraries */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-title-lg">Paint Colour Library</h2>
                    <button
                      type="button"
                      onClick={() => setSection('colours')}
                      className="text-xs font-semibold text-light-primary hover:underline cursor-pointer"
                    >
                      View All
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {adminColours.slice(0, 4).map((c) => (
                      <div
                        key={c.id}
                        className="rounded-md border border-light-outline-variant/60 overflow-hidden"
                      >
                        <div className="h-12" style={{ backgroundColor: c.hex }} />
                        <div className="p-2.5">
                          <p className="text-xs font-semibold truncate">{c.name}</p>
                          <p className="text-[10px] font-mono text-light-on-surface-variant">
                            {c.hex}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-title-lg">Pattern &amp; Wallpaper Library</h2>
                    <button
                      type="button"
                      onClick={() => setSection('patterns')}
                      className="text-xs font-semibold text-light-primary hover:underline cursor-pointer"
                    >
                      Manage
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {adminPatterns.slice(0, 4).map((p) => (
                      <div
                        key={p.id}
                        className="p-3 rounded-md border border-light-outline-variant/60 bg-light-surface-container-low flex items-center justify-between"
                      >
                        <div>
                          <p className="text-xs font-semibold">{p.name}</p>
                          <p className="text-[11px] text-light-on-surface-variant">{p.category}</p>
                        </div>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant">
                          {p.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* USERS SECTION */}
          {section === 'users' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-headline-md">User Management</h1>
                  <p className="text-body-md text-light-on-surface-variant">
                    Manage designer and homeowner accounts, roles, and access status.
                  </p>
                </div>
                <select
                  value={userStatusFilter}
                  onChange={(e) => setUserStatusFilter(e.target.value)}
                  className="px-3 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-xs font-semibold cursor-pointer"
                >
                  <option value="All">Status: All</option>
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>

              <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[680px]">
                  <thead>
                    <tr className="bg-light-surface-container-low text-[11px] uppercase tracking-wider text-light-on-surface-variant border-b border-light-outline-variant">
                      <th className="py-3 px-4 font-semibold">User</th>
                      <th className="py-3 px-4 font-semibold">Joined</th>
                      <th className="py-3 px-4 font-semibold">Role</th>
                      <th className="py-3 px-4 font-semibold">Projects</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant/50 text-xs">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-light-surface-container-low/50">
                        <td className="py-3 px-4">
                          <p className="font-semibold">{u.name}</p>
                          <p className="text-[11px] text-light-on-surface-variant">{u.email}</p>
                        </td>
                        <td className="py-3 px-4 text-light-on-surface-variant">{u.date}</td>
                        <td className="py-3 px-4">{u.role}</td>
                        <td className="py-3 px-4 font-mono">{u.projects}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-sm text-[11px] font-semibold ${
                              u.status === 'Active'
                                ? 'bg-light-secondary-container text-light-on-secondary-container'
                                : 'bg-light-surface-variant text-light-primary'
                            }`}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-1">
                          <button
                            type="button"
                            onClick={() => setEditingUser({ ...u })}
                            className="px-2.5 py-1 rounded-sm border border-light-outline-variant text-[11px] font-semibold hover:bg-light-surface-container cursor-pointer"
                          >
                            Manage
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u.id, u.name)}
                            className="p-1.5 rounded-sm text-light-error hover:bg-light-error-container/50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* COLOURS SECTION */}
          {section === 'colours' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-headline-md">Paint Colour Library</h1>
                  <p className="text-body-md text-light-on-surface-variant">
                    Curate architectural pigments and finishes shown inside the studio.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={colourCategoryFilter}
                    onChange={(e) => setColourCategoryFilter(e.target.value)}
                    className="px-3 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-xs font-semibold cursor-pointer"
                  >
                    {PAINT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setShowAddColour(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add New Colour
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredColours.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col"
                  >
                    <div className="h-24" style={{ backgroundColor: c.hex }} />
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <p className="font-semibold text-sm">{c.name}</p>
                        <p className="text-xs font-mono text-light-on-surface-variant">
                          {c.hex} · RGB({c.rgb})
                        </p>
                        <p className="text-xs text-light-on-surface-variant mt-1">
                          {c.brand} · {c.category}
                        </p>
                        <p className="text-[11px] text-light-on-surface-variant mt-0.5">
                          Finishes: {c.finishes}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteColour(c.id, c.name)}
                        className="inline-flex items-center justify-center gap-1.5 py-1.5 rounded-sm border border-light-outline-variant text-xs font-semibold text-light-error hover:bg-light-error-container/40 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PATTERNS SECTION */}
          {section === 'patterns' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-headline-md">Pattern &amp; Wallpaper Library</h1>
                  <p className="text-body-md text-light-on-surface-variant">
                    Configure surface motifs and limewash textures available in Paint Preview.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddPattern(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add New Pattern
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {adminPatterns.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-md bg-light-surface-variant text-light-primary flex items-center justify-center mb-3">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <h3 className="font-display text-title-lg">{p.name}</h3>
                      <p className="text-xs font-semibold text-light-primary mt-0.5">
                        {p.category}
                      </p>
                      <p className="text-xs text-light-on-surface-variant mt-2">{p.desc}</p>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant/50">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-light-surface-container">
                        {p.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAdminPatterns((prev) => prev.filter((item) => item.id !== p.id));
                          setToastMsg(`Deleted pattern "${p.name}".`);
                        }}
                        className="text-xs text-light-error hover:underline cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SAVED PROJECTS MONITOR */}
          {section === 'projects' && (
            <div className="space-y-4">
              <div>
                <h1 className="font-display text-headline-md">Saved Projects Monitor</h1>
                <p className="text-body-md text-light-on-surface-variant">
                  Inspect recent interior renders uploaded across the platform.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {MONITORED_PROJECTS.map((mp) => (
                  <div
                    key={mp.id}
                    className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden"
                  >
                    <img src={mp.img} alt={mp.title} className="w-full h-48 object-cover" />
                    <div className="p-4 space-y-2">
                      <h3 className="font-display text-title-lg">{mp.title}</h3>
                      <p className="text-xs text-light-on-surface-variant">Owner: {mp.owner}</p>
                      <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant/50">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                          <span
                            className="w-3.5 h-3.5 rounded-sm border border-black/15"
                            style={{ backgroundColor: mp.hex }}
                          />
                          {mp.colour}
                        </span>
                        <span className="text-[11px] text-light-on-surface-variant">
                          {mp.updated}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ANALYTICS SECTION */}
          {section === 'analytics' && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display text-headline-md">Analytics &amp; Reports</h1>
                <p className="text-body-md text-light-on-surface-variant">
                  Colour popularity trends and room photo export volume.
                </p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5 space-y-4">
                  <h2 className="font-display text-title-lg">Most Popular Colours</h2>
                  {POPULAR_COLOURS.map((col) => (
                    <div key={col.name} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-2 font-semibold">
                          <span
                            className="w-3.5 h-3.5 rounded-sm border border-black/15"
                            style={{ backgroundColor: col.hex }}
                          />
                          {col.name}
                        </span>
                        <span className="font-mono text-light-on-surface-variant">
                          {col.count} previews ({col.pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-light-surface-container overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${col.pct}%`, backgroundColor: col.hex }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5 space-y-4">
                  <h2 className="font-display text-title-lg">Upload &amp; Export Summary</h2>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: 'Total Uploads', value: '12,480', icon: Upload },
                      { label: 'PNG Exports', value: '6,820', icon: ImageIcon },
                      { label: 'Avg Session Time', value: '6m 42s', icon: BarChart3 },
                      { label: 'Completion Rate', value: '88.4%', icon: TrendingUp },
                    ].map((st) => {
                      const Icon = st.icon;
                      return (
                        <div
                          key={st.label}
                          className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant/60"
                        >
                          <Icon className="w-4 h-4 text-light-primary mb-2" />
                          <p className="font-display text-xl font-semibold">{st.value}</p>
                          <p className="text-xs text-light-on-surface-variant">{st.label}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SETTINGS SECTION */}
          {section === 'settings' && (
            <form
              onSubmit={handleSaveSettings}
              className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-6 max-w-2xl space-y-5"
            >
              <div>
                <h1 className="font-display text-headline-md">System Settings</h1>
                <p className="text-body-md text-light-on-surface-variant mt-0.5">
                  Configure platform defaults for uploads and paint rendering.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Platform Name</label>
                  <input
                    type="text"
                    value={settingsDraft.platformName}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, platformName: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Max Upload Size (MB)</label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={settingsDraft.maxUploadMb}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, maxUploadMb: Number(e.target.value) }))
                      }
                      className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Default Paint Finish</label>
                    <select
                      value={settingsDraft.defaultFinish}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, defaultFinish: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low text-sm"
                    >
                      <option value="Matte">Matte</option>
                      <option value="Satin">Satin</option>
                      <option value="Glossy">Glossy</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Supported Formats</label>
                  <input
                    type="text"
                    value={settingsDraft.supportedFormats}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, supportedFormats: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary text-xs font-semibold hover:opacity-90 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                Save Configuration
              </button>
            </form>
          )}
        </main>
      </div>

      {/* Manage User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveUserEdit}
            className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant max-w-sm w-full p-6 shadow-xl space-y-4"
          >
            <h3 className="font-display text-lg font-semibold">Manage User</h3>
            <p className="text-xs text-light-on-surface-variant">
              {editingUser.name} ({editingUser.email})
            </p>
            <div>
              <label className="block text-xs font-semibold mb-1">Role</label>
              <select
                value={editingUser.role}
                onChange={(e) => setEditingUser((p) => ({ ...p, role: e.target.value }))}
                className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low text-sm"
              >
                <option value="Designer">Designer</option>
                <option value="Homeowner">Homeowner</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Status</label>
              <select
                value={editingUser.status}
                onChange={(e) => setEditingUser((p) => ({ ...p, status: e.target.value }))}
                className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low text-sm"
              >
                <option value="Active">Active</option>
                <option value="Pending">Pending</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 rounded-DEFAULT border border-light-outline-variant text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary text-xs font-semibold cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Colour Modal */}
      {showAddColour && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleAddColourSubmit}
            className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant max-w-md w-full p-6 shadow-xl space-y-4"
          >
            <h3 className="font-display text-lg font-semibold">Add New Colour</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-semibold mb-1">Colour Name</label>
                <input
                  type="text"
                  required
                  value={newColour.name}
                  onChange={(e) => setNewColour((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g., Terracotta Sun"
                  className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">HEX Code</label>
                <input
                  type="text"
                  value={newColour.hex}
                  onChange={(e) => setNewColour((p) => ({ ...p, hex: e.target.value }))}
                  className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">RGB</label>
                <input
                  type="text"
                  value={newColour.rgb}
                  onChange={(e) => setNewColour((p) => ({ ...p, rgb: e.target.value }))}
                  className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Brand</label>
                <input
                  type="text"
                  value={newColour.brand}
                  onChange={(e) => setNewColour((p) => ({ ...p, brand: e.target.value }))}
                  className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Category</label>
                <select
                  value={newColour.category}
                  onChange={(e) => setNewColour((p) => ({ ...p, category: e.target.value }))}
                  className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low text-sm"
                >
                  {PAINT_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold mb-1">Finishes</label>
                <input
                  type="text"
                  value={newColour.finishes}
                  onChange={(e) => setNewColour((p) => ({ ...p, finishes: e.target.value }))}
                  className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddColour(false)}
                className="px-4 py-2 rounded-DEFAULT border border-light-outline-variant text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary text-xs font-semibold cursor-pointer"
              >
                Add Colour
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Pattern Modal */}
      {showAddPattern && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleAddPatternSubmit}
            className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant max-w-sm w-full p-6 shadow-xl space-y-4"
          >
            <h3 className="font-display text-lg font-semibold">Add New Pattern</h3>
            <div>
              <label className="block text-xs font-semibold mb-1">Pattern Name</label>
              <input
                type="text"
                required
                value={newPattern.name}
                onChange={(e) => setNewPattern((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g., Linen Plaster"
                className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Category</label>
              <select
                value={newPattern.category}
                onChange={(e) => setNewPattern((p) => ({ ...p, category: e.target.value }))}
                className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low text-sm"
              >
                <option value="Floral">Floral</option>
                <option value="Geometric">Geometric</option>
                <option value="Abstract">Abstract</option>
                <option value="Textured">Textured</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Description</label>
              <textarea
                rows={2}
                value={newPattern.desc}
                onChange={(e) => setNewPattern((p) => ({ ...p, desc: e.target.value }))}
                placeholder="Brief texture description..."
                className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddPattern(false)}
                className="px-4 py-2 rounded-DEFAULT border border-light-outline-variant text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary text-xs font-semibold cursor-pointer"
              >
                Add Pattern
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
