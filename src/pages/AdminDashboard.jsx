import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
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
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Ban,
  CheckCircle2,
  ImageOff,
  RotateCcw,
} from 'lucide-react';
import { useApp, ROUTES } from '../context/AppContext.jsx';
import { IMAGES, ADMIN_CHART_DATA, PAINT_CATEGORIES } from '../data/mockData.js';
import { ToastBanner } from '../components/ToastBanner.jsx';
import {
  ARCHITECTURAL_EASE,
  INTERACTION_EASE,
  MaskedLine,
  HairlineRule,
} from '../components/MotionPrimitives.jsx';

const ADMIN_NAV = [
  { key: 'overview', index: '01', label: 'Overview', icon: LayoutDashboard },
  { key: 'users', index: '02', label: 'Users', icon: Users },
  { key: 'colours', index: '03', label: 'Colours', icon: Palette },
  { key: 'patterns', index: '04', label: 'Patterns', icon: Grid },
  { key: 'projects', index: '05', label: 'Projects', icon: FolderKanban },
  { key: 'analytics', index: '06', label: 'Analytics', icon: BarChart3 },
  { key: 'settings', index: '07', label: 'Settings', icon: Settings },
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

const DEFAULT_COLOUR_FORM = {
  name: '',
  hex: '#B84A32',
  rgb: '184, 74, 50',
  brand: 'Atelier Paints',
  category: 'Earthy Tones',
  finishes: 'Matte, Satin',
};

const DEFAULT_PATTERN_FORM = {
  name: '',
  category: 'Textured',
  desc: '',
  status: 'Active',
};

const HEX_REGEX = /^#[0-9A-Fa-f]{6}$/;

function hexToRgbString(hex) {
  if (!HEX_REGEX.test(hex)) return null;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r}, ${g}, ${b}`;
}

function parseValidRgb(rgbStr) {
  const parts = String(rgbStr || '')
    .split(',')
    .map((p) => p.trim());
  if (parts.length !== 3 || parts.some((p) => !/^\d{1,3}$/.test(p))) return null;
  const nums = parts.map(Number);
  if (nums.some((n) => n < 0 || n > 255)) return null;
  return nums;
}

function rgbToHex(r, g, b) {
  return `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

function isLightHex(hex) {
  const rgb = hexToRgbString(hex);
  if (!rgb) return false;
  const [r, g, b] = rgb.split(',').map((n) => Number(n.trim()));
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.8;
}

function PatternMotifPlate({ category }) {
  const key = (category || '').toLowerCase();
  if (key === 'floral') {
    return (
      <svg
        viewBox="0 0 240 120"
        className="w-full h-full bg-[#EFEBE3]"
        aria-hidden="true"
      >
        <defs>
          <pattern id="motif-floral" width="48" height="48" patternUnits="userSpaceOnUse">
            <path
              d="M24 6C28 14 34 18 42 24C34 28 28 34 24 42C20 34 14 28 6 24C14 20 20 14 24 6Z"
              fill="none"
              stroke="#57423D"
              strokeOpacity="0.28"
              strokeWidth="1"
            />
            <circle cx="24" cy="24" r="2.2" fill="#98331D" fillOpacity="0.45" />
          </pattern>
        </defs>
        <rect width="240" height="120" fill="url(#motif-floral)" />
      </svg>
    );
  }
  if (key === 'geometric') {
    return (
      <svg
        viewBox="0 0 240 120"
        className="w-full h-full bg-[#ECE9E2]"
        aria-hidden="true"
      >
        <defs>
          <pattern id="motif-geo" width="32" height="32" patternUnits="userSpaceOnUse">
            <path
              d="M0 16 L16 0 L32 16 L16 32 Z"
              fill="none"
              stroke="#1C1C19"
              strokeOpacity="0.22"
              strokeWidth="0.9"
            />
            <line
              x1="16"
              y1="0"
              x2="16"
              y2="32"
              stroke="#98331D"
              strokeOpacity="0.28"
              strokeWidth="0.7"
            />
          </pattern>
        </defs>
        <rect width="240" height="120" fill="url(#motif-geo)" />
      </svg>
    );
  }
  if (key === 'abstract') {
    return (
      <svg
        viewBox="0 0 240 120"
        className="w-full h-full bg-[#EBE6DC]"
        aria-hidden="true"
      >
        <path
          d="M0 84 Q 55 34, 120 74 T 240 58"
          fill="none"
          stroke="#4E6358"
          strokeOpacity="0.5"
          strokeWidth="1.4"
        />
        <path
          d="M0 98 Q 62 52, 130 88 T 240 72"
          fill="none"
          stroke="#98331D"
          strokeOpacity="0.4"
          strokeWidth="1.2"
        />
        <path
          d="M0 64 Q 70 18, 138 56 T 240 40"
          fill="none"
          stroke="#1C1C19"
          strokeOpacity="0.22"
          strokeWidth="0.9"
        />
      </svg>
    );
  }
  // Textured / Limewash default
  return (
    <svg
      viewBox="0 0 240 120"
      className="w-full h-full bg-[#EFECE5]"
      aria-hidden="true"
    >
      <defs>
        <pattern id="motif-textured" width="40" height="16" patternUnits="userSpaceOnUse">
          <line x1="0" y1="4" x2="40" y2="4" stroke="#57423D" strokeOpacity="0.16" strokeWidth="1" />
          <line x1="0" y1="12" x2="40" y2="12" stroke="#98331D" strokeOpacity="0.12" strokeWidth="0.8" />
        </pattern>
      </defs>
      <rect width="240" height="120" fill="url(#motif-textured)" />
      <ellipse cx="76" cy="52" rx="68" ry="38" fill="#DEC0B9" fillOpacity="0.24" />
      <ellipse cx="172" cy="72" rx="58" ry="30" fill="#B5CCBF" fillOpacity="0.22" />
    </svg>
  );
}

function StatusLabel({ status }) {
  if (status === 'Active') {
    return (
      <span className="inline-flex items-center gap-1.5 font-body text-[12px] font-medium text-light-secondary">
        <CheckCircle2 strokeWidth={1.6} className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Active</span>
      </span>
    );
  }
  if (status === 'Pending') {
    return (
      <span className="inline-flex items-center gap-1.5 font-body text-[12px] font-medium text-[#8C5B12]">
        <Clock strokeWidth={1.6} className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Pending</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 font-body text-[12px] font-medium text-light-error">
      <Ban strokeWidth={1.6} className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

function ProjectImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-light-surface-container-high text-light-on-surface-variant px-4 text-center ${className}`}
      >
        <ImageOff strokeWidth={1.35} className="w-5 h-5 opacity-60" aria-hidden="true" />
        <span className="font-headline italic text-[13px]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export default function AdminDashboard() {
  const {
    navigate,
    logout,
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
  const prefersReducedMotion = useReducedMotion();

  const [section, setSection] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [chartRange, setChartRange] = useState('30d');
  const [userStatusFilter, setUserStatusFilter] = useState('All');
  const [colourCategoryFilter, setColourCategoryFilter] = useState('All');

  const [editingUser, setEditingUser] = useState(null);
  const [showAddColour, setShowAddColour] = useState(false);
  const [newColour, setNewColour] = useState(DEFAULT_COLOUR_FORM);
  const [colourErrors, setColourErrors] = useState({});

  const [showAddPattern, setShowAddPattern] = useState(false);
  const [newPattern, setNewPattern] = useState(DEFAULT_PATTERN_FORM);
  const [patternError, setPatternError] = useState('');

  const [deleteConfirm, setDeleteConfirm] = useState(null); // { type, id, name }
  const [settingsDraft, setSettingsDraft] = useState(systemSettings);
  const [settingsErrors, setSettingsErrors] = useState({});
  const [toastMsg, setToastMsg] = useState('');

  const profileRef = useRef(null);
  const notificationsRef = useRef(null);

  const anyModalOpen = Boolean(editingUser || showAddColour || showAddPattern || deleteConfirm);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.avatar]);

  useEffect(() => {
    setSettingsDraft(systemSettings);
  }, [systemSettings]);

  useEffect(() => {
    if (!toastMsg) return undefined;
    const t = setTimeout(() => setToastMsg(''), 3200);
    return () => clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(e.target)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('click', handleOutside);
    return () => document.removeEventListener('click', handleOutside);
  }, []);

  useEffect(() => {
    if (!anyModalOpen && !mobileMenuOpen && !profileOpen && !notificationsOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setProfileOpen(false);
        setNotificationsOpen(false);
        setMobileMenuOpen(false);
        setEditingUser(null);
        setShowAddColour(false);
        setShowAddPattern(false);
        setDeleteConfirm(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [anyModalOpen, mobileMenuOpen, profileOpen, notificationsOpen]);

  useEffect(() => {
    if (!anyModalOpen && !mobileMenuOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [anyModalOpen, mobileMenuOpen]);

  const currentSectionLabel = ADMIN_NAV.find((n) => n.key === section)?.label || 'Overview';
  const chartData = ADMIN_CHART_DATA[chartRange];
  const pendingCount = adminUsers.filter((u) => u.status === 'Pending').length;
  const draftPatternCount = adminPatterns.filter((p) => p.status !== 'Active').length;
  const initials = (user?.name || 'AD')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const q = globalSearch.trim().toLowerCase();

  const filteredUsers = useMemo(
    () =>
      adminUsers.filter((u) => {
        if (userStatusFilter !== 'All' && u.status !== userStatusFilter) return false;
        if (!q) return true;
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.role.toLowerCase().includes(q)
        );
      }),
    [adminUsers, userStatusFilter, q],
  );

  const filteredColours = useMemo(
    () =>
      adminColours.filter((c) => {
        if (colourCategoryFilter !== 'All' && c.category !== colourCategoryFilter) return false;
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.hex.toLowerCase().includes(q) ||
          c.brand.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q)
        );
      }),
    [adminColours, colourCategoryFilter, q],
  );

  const filteredPatterns = useMemo(
    () =>
      adminPatterns.filter((p) => {
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.desc.toLowerCase().includes(q)
        );
      }),
    [adminPatterns, q],
  );

  const filteredProjects = useMemo(
    () =>
      MONITORED_PROJECTS.filter((mp) => {
        if (!q) return true;
        return (
          mp.title.toLowerCase().includes(q) ||
          mp.owner.toLowerCase().includes(q) ||
          mp.colour.toLowerCase().includes(q)
        );
      }),
    [q],
  );

  const chartPoints = useMemo(() => {
    const raw = chartData.points.split(' ').map((pair, idx) => {
      const [x, y] = pair.split(',').map(Number);
      const val = Math.round((125 - y) * 1.45);
      return { x, y, val, idx };
    });
    const labelsByRange = {
      '7d': ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      '30d': ['D1', 'D5', 'D10', 'D15', 'D20', 'D25', 'D30'],
      '3m': ['W1', 'W3', 'W5', 'W7', 'W9', 'W11', 'Now'],
      '1y': ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov', 'Dec'],
    };
    const labels = labelsByRange[chartRange] || [];
    return raw.map((pt, i) => ({ ...pt, label: labels[i] || `P${i + 1}` }));
  }, [chartData.points, chartRange]);

  const areaPathD = useMemo(() => {
    if (!chartPoints.length) return '';
    const line = chartPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const last = chartPoints[chartPoints.length - 1];
    const first = chartPoints[0];
    return `${line} L ${last.x} 118 L ${first.x} 118 Z`;
  }, [chartPoints]);

  const linePathD = useMemo(
    () => chartPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' '),
    [chartPoints],
  );

  const isSettingsDirty =
    settingsDraft.platformName !== systemSettings.platformName ||
    Number(settingsDraft.maxUploadMb) !== Number(systemSettings.maxUploadMb) ||
    settingsDraft.defaultFinish !== systemSettings.defaultFinish ||
    settingsDraft.supportedFormats !== systemSettings.supportedFormats;

  const requestDelete = (type, id, name) => setDeleteConfirm({ type, id, name });

  const handleConfirmDelete = () => {
    if (!deleteConfirm) return;
    const { type, id, name } = deleteConfirm;
    if (type === 'user') {
      setAdminUsers((prev) => prev.filter((u) => u.id !== id));
      setToastMsg(`Removed user "${name}".`);
    } else if (type === 'colour') {
      setAdminColours((prev) => prev.filter((c) => c.id !== id));
      setToastMsg(`Deleted "${name}" from Paint Colour Library.`);
    } else if (type === 'pattern') {
      setAdminPatterns((prev) => prev.filter((p) => p.id !== id));
      setToastMsg(`Deleted pattern "${name}".`);
    }
    setDeleteConfirm(null);
  };

  const handleSaveUserEdit = (e) => {
    e.preventDefault();
    if (!editingUser) return;
    setAdminUsers((prev) => prev.map((u) => (u.id === editingUser.id ? editingUser : u)));
    setToastMsg(`Updated ${editingUser.name} (${editingUser.role}, ${editingUser.status}).`);
    setEditingUser(null);
  };

  const handleHexChange = (raw) => {
    const formatted = raw.startsWith('#') ? raw : `#${raw}`;
    const upper = formatted.slice(0, 7).toUpperCase();
    const derivedRgb = hexToRgbString(upper);
    setNewColour((prev) => ({
      ...prev,
      hex: upper,
      rgb: derivedRgb || prev.rgb,
    }));
    if (colourErrors.hex || (derivedRgb && colourErrors.rgb)) {
      setColourErrors((prev) => ({ ...prev, hex: '', ...(derivedRgb ? { rgb: '' } : {}) }));
    }
  };

  const handleRgbChange = (raw) => {
    const parsed = parseValidRgb(raw);
    setNewColour((prev) => ({
      ...prev,
      rgb: raw,
      hex: parsed ? rgbToHex(parsed[0], parsed[1], parsed[2]) : prev.hex,
    }));
    if (colourErrors.rgb || (parsed && colourErrors.hex)) {
      setColourErrors((prev) => ({ ...prev, rgb: '', ...(parsed ? { hex: '' } : {}) }));
    }
  };

  const handleOpenAddColour = () => {
    setColourErrors({});
    setNewColour(DEFAULT_COLOUR_FORM);
    setShowAddColour(true);
  };

  const handleAddColourSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!newColour.name.trim()) errs.name = 'Please enter a colour name.';
    if (!HEX_REGEX.test(newColour.hex.trim())) {
      errs.hex = 'Enter a 6-digit HEX code (e.g., #B84A32).';
    }
    const rgbNums = parseValidRgb(newColour.rgb);
    if (!rgbNums) {
      errs.rgb = 'Enter three values 0–255 separated by commas.';
    }
    if (!newColour.brand.trim()) errs.brand = 'Brand is required.';

    if (Object.keys(errs).length > 0) {
      setColourErrors(errs);
      return;
    }

    const item = {
      id: Date.now(),
      name: newColour.name.trim(),
      hex: newColour.hex.trim().toUpperCase(),
      rgb: rgbNums.join(', '),
      brand: newColour.brand.trim(),
      category: newColour.category,
      finishes: newColour.finishes.trim() || 'Matte',
      status: 'Active',
    };
    setAdminColours((prev) => [item, ...prev]);
    setNewColour(DEFAULT_COLOUR_FORM);
    setColourErrors({});
    setShowAddColour(false);
    setToastMsg(`Added "${item.name}" to Paint Colour Library.`);
  };

  const handleOpenAddPattern = () => {
    setPatternError('');
    setNewPattern(DEFAULT_PATTERN_FORM);
    setShowAddPattern(true);
  };

  const handleAddPatternSubmit = (e) => {
    e.preventDefault();
    if (!newPattern.name.trim()) {
      setPatternError('Please enter a pattern name.');
      return;
    }
    const item = {
      id: Date.now(),
      name: newPattern.name.trim(),
      category: newPattern.category,
      desc: newPattern.desc.trim() || 'Architectural surface finish motif.',
      status: newPattern.status || 'Active',
      icon: newPattern.category.toLowerCase(),
    };
    setAdminPatterns((prev) => [item, ...prev]);
    setNewPattern(DEFAULT_PATTERN_FORM);
    setPatternError('');
    setShowAddPattern(false);
    setToastMsg(`Added "${item.name}" pattern.`);
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    const errs = {};
    if (!settingsDraft.platformName.trim()) {
      errs.platformName = 'Platform name cannot be empty.';
    }
    const mb = Number(settingsDraft.maxUploadMb);
    if (!Number.isFinite(mb) || mb < 1 || mb > 50) {
      errs.maxUploadMb = 'Enter a whole or decimal limit between 1 and 50 MB.';
    }
    if (!settingsDraft.supportedFormats.trim()) {
      errs.supportedFormats = 'Specify at least one format (e.g., JPG, JPEG, PNG).';
    }
    if (Object.keys(errs).length > 0) {
      setSettingsErrors(errs);
      return;
    }
    setSettingsErrors({});
    setSystemSettings({
      ...settingsDraft,
      platformName: settingsDraft.platformName.trim(),
      maxUploadMb: mb,
      supportedFormats: settingsDraft.supportedFormats.trim(),
    });
    setToastMsg('System configuration saved.');
  };

  const renderSidebarLinks = (closeOnClick = false, scope = 'desktop') => (
    <nav className="flex flex-col border-t border-light-outline-variant/45" aria-label="Admin navigation">
      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        const active = section === item.key;
        return (
          <button
            key={item.key}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => {
              setSection(item.key);
              if (closeOnClick) setMobileMenuOpen(false);
            }}
            className={`group relative w-full min-h-[42px] flex items-center justify-between gap-3 py-2.5 px-1 text-left border-b border-light-outline-variant/40 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 focus-visible:ring-inset ${
              active
                ? 'text-light-on-surface'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span className="flex items-baseline gap-3 min-w-0">
              <span
                aria-hidden="true"
                className={`font-mono text-[10px] tracking-[0.12em] tabular-nums shrink-0 transition-colors duration-200 ${
                  active
                    ? 'text-light-primary font-medium'
                    : 'text-light-on-surface-variant/45 group-hover:text-light-primary/80'
                }`}
              >
                {item.index}
              </span>
              <span
                className={`truncate transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  active
                    ? 'font-headline italic font-normal text-[16px] leading-tight text-light-on-surface'
                    : 'font-body text-[13.5px] font-normal leading-tight group-hover:translate-x-[3px]'
                }`}
              >
                {item.label}
              </span>
            </span>

            <Icon
              strokeWidth={active ? 1.65 : 1.3}
              aria-hidden="true"
              className={`w-[15px] h-[15px] shrink-0 transition-all duration-200 ${
                active
                  ? 'text-light-primary opacity-100'
                  : 'text-light-on-surface-variant/45 opacity-70 group-hover:opacity-100 group-hover:text-light-on-surface'
              }`}
            />

            {!active && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-px left-0 right-0 h-px origin-left scale-x-0 bg-light-on-surface/35 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
              />
            )}

            {active && (
              <motion.span
                layoutId={`bureau-nav-rule-${scope}`}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.12 }
                    : { duration: 0.34, ease: ARCHITECTURAL_EASE }
                }
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-px left-0 right-0 h-[1.5px] bg-light-primary"
              />
            )}
          </button>
        );
      })}
    </nav>
  );

  const renderMobileSearch = (placeholder = 'Search users, colours, patterns...') => (
    <div className="relative sm:hidden w-full">
      <Search
        strokeWidth={1.4}
        className="w-3.5 h-3.5 text-light-on-surface-variant absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none"
        aria-hidden="true"
      />
      <input
        type="search"
        value={globalSearch}
        onChange={(e) => setGlobalSearch(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full border-b border-light-outline-variant/75 bg-transparent pl-5 pr-6 py-2 font-body text-[13px] text-light-on-surface placeholder:text-light-on-surface-variant/65 focus:outline-none focus:border-light-primary"
      />
      {globalSearch && (
        <button
          type="button"
          onClick={() => setGlobalSearch('')}
          aria-label="Clear search"
          className="absolute right-0 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-primary cursor-pointer"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex font-body">
      {/* Desktop Admin Navigation Index (Scroll-safe on short screens) */}
      <aside
        aria-label="Admin sidebar"
        className="hidden lg:flex lg:w-[252px] xl:w-[268px] lg:shrink-0 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:overflow-x-hidden flex-col justify-between bg-light-surface-container-low/75 border-r border-light-outline-variant/65"
      >
        <div className="flex flex-col">
          <div className="h-16 shrink-0 px-6 flex items-center border-b border-light-outline-variant/55">
            <button
              type="button"
              onClick={() => navigate(ROUTES.LANDING)}
              className="group flex items-center gap-3 text-left py-1 -ml-1 px-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
            >
              <span
                aria-hidden="true"
                className="w-2.5 h-2.5 bg-light-primary shrink-0 transition-transform duration-300 group-hover:scale-90"
              />
              <div className="min-w-0">
                <p className="font-headline text-[18px] font-medium tracking-[-0.015em] text-light-on-surface leading-none whitespace-nowrap">
                  Smart Wall
                </p>
                <p className="font-mono text-[9.5px] uppercase tracking-[0.15em] text-light-primary mt-1 leading-none">
                  Operations Bureau
                </p>
              </div>
            </button>
          </div>

          <div className="px-6 py-6">{renderSidebarLinks(false, 'desktop')}</div>
        </div>

        <div className="shrink-0 px-6 py-5 border-t border-light-outline-variant/50 flex flex-col gap-3">
          <div className="flex items-center gap-3 min-w-0 pb-1">
            {avatarFailed || !user?.avatar ? (
              <span className="w-8 h-8 rounded-[2px] bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-[12px] shrink-0">
                {initials}
              </span>
            ) : (
              <img
                src={user?.avatar}
                alt={user?.name || 'Admin avatar'}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-8 h-8 rounded-[2px] object-cover ring-1 ring-light-outline-variant/65 shrink-0"
              />
            )}
            <div className="min-w-0">
              <p className="font-body text-[12.5px] font-medium text-light-on-surface truncate">
                {user?.name || ''}
              </p>
              <p className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-light-on-surface-variant">
                Platform Admin
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate(ROUTES.DASHBOARD)}
            className="w-full min-h-[36px] flex items-center justify-between py-1.5 border-t border-light-outline-variant/40 font-body text-[12.5px] text-light-on-surface-variant hover:text-light-on-surface cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
          >
            <span>User App View</span>
            <ArrowUpRight strokeWidth={1.4} className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              logout();
              navigate(ROUTES.LOGIN);
            }}
            className="w-full min-h-[36px] flex items-center justify-between py-1.5 border-t border-light-outline-variant/40 font-body text-[12.5px] text-light-on-surface-variant hover:text-light-error cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
          >
            <span>Logout</span>
            <LogOut strokeWidth={1.4} className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </aside>

      {/* Mobile Drawer (full parity including User App View + scrollable middle) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              key="bureau-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: INTERACTION_EASE }}
              className="fixed inset-0 bg-dark-surface/45 backdrop-blur-[2px]"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              key="bureau-drawer-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="Admin navigation menu"
              initial={prefersReducedMotion ? { opacity: 0 } : { x: '-100%' }}
              animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { x: '-100%' }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.12 }
                  : { duration: 0.3, ease: ARCHITECTURAL_EASE }
              }
              className="relative z-10 w-[284px] max-w-[85vw] h-full bg-light-surface border-r border-light-outline-variant/75 flex flex-col justify-between shadow-[12px_0_40px_rgba(28,28,25,0.12)]"
            >
              <div className="flex flex-col min-h-0 flex-1">
                <div className="h-14 sm:h-16 shrink-0 px-6 flex items-center justify-between border-b border-light-outline-variant/55">
                  <button
                    type="button"
                    onClick={() => {
                      navigate(ROUTES.LANDING);
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-2.5 text-left cursor-pointer"
                  >
                    <span className="w-2.5 h-2.5 bg-light-primary shrink-0" aria-hidden="true" />
                    <span className="font-headline text-[18px] font-medium text-light-on-surface">
                      Operations Bureau
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="w-9 h-9 inline-flex items-center justify-center rounded-[2px] border border-light-outline-variant/70 text-light-on-surface hover:border-light-primary hover:text-light-primary cursor-pointer"
                  >
                    <X strokeWidth={1.4} className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-5">
                  {renderSidebarLinks(true, 'mobile')}
                </div>
              </div>

              <div className="shrink-0 px-6 py-4 border-t border-light-outline-variant/55 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate(ROUTES.DASHBOARD);
                  }}
                  className="w-full min-h-[40px] flex items-center justify-between py-2 font-body text-[13px] text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                >
                  <span>User App View</span>
                  <ArrowUpRight strokeWidth={1.4} className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                    navigate(ROUTES.LOGIN);
                  }}
                  className="w-full min-h-[40px] flex items-center justify-between py-2 border-t border-light-outline-variant/40 font-body text-[13px] text-light-on-surface-variant hover:text-light-error cursor-pointer"
                >
                  <span>Logout</span>
                  <LogOut strokeWidth={1.4} className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Refined Admin Header */}
        <header className="sticky top-0 z-20 h-14 sm:h-16 bg-light-surface/94 backdrop-blur-md border-b border-light-outline-variant/60 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin navigation"
              className="lg:hidden w-10 h-10 inline-flex items-center justify-center rounded-[2px] border border-light-outline-variant/70 text-light-on-surface hover:border-light-primary hover:text-light-primary shrink-0 cursor-pointer"
            >
              <Menu strokeWidth={1.4} className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-baseline gap-2 min-w-0 overflow-hidden">
              <span className="hidden sm:inline font-body text-[12px] tracking-[0.02em] text-light-on-surface-variant/75 whitespace-nowrap">
                Bureau
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-light-outline-variant text-[11px]">
                /
              </span>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={currentSectionLabel}
                  aria-current="page"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                  transition={{ duration: 0.2, ease: ARCHITECTURAL_EASE }}
                  className="font-headline text-[18px] sm:text-[20px] font-normal tracking-[-0.015em] text-light-on-surface leading-none truncate"
                >
                  {currentSectionLabel}
                </motion.span>
              </AnimatePresence>
            </nav>
          </div>

          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            {/* Drafting-table underline search (desktop/tablet; mobile uses inline field) */}
            <div className="relative hidden sm:flex items-center">
              <Search
                strokeWidth={1.4}
                className={`w-[14px] h-[14px] absolute left-0 pointer-events-none transition-colors duration-200 ${
                  searchFocused ? 'text-light-primary' : 'text-light-on-surface-variant/70'
                }`}
                aria-hidden="true"
              />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                placeholder="Search users, colours, patterns..."
                aria-label="Search users, colours, patterns, and projects"
                className="w-44 md:w-56 lg:w-64 border-b border-light-outline-variant/65 bg-transparent pl-6 pr-6 py-1.5 font-body text-[12.5px] text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={{ scaleX: searchFocused ? 1 : 0 }}
                transition={{ duration: 0.26, ease: ARCHITECTURAL_EASE }}
                className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] origin-left bg-light-primary"
              />
              {globalSearch && (
                <button
                  type="button"
                  onClick={() => setGlobalSearch('')}
                  aria-label="Clear search"
                  className="absolute right-0 w-5 h-5 flex items-center justify-center text-light-on-surface-variant hover:text-light-primary cursor-pointer"
                >
                  <X strokeWidth={1.5} className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Functional Notifications Snapshot Popover (no decorative dead red dot) */}
            <div className="relative" ref={notificationsRef}>
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((p) => !p);
                  setProfileOpen(false);
                }}
                aria-label="Bureau notices"
                aria-expanded={notificationsOpen}
                aria-haspopup="true"
                className={`relative w-9 h-9 inline-flex items-center justify-center rounded-[2px] cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 ${
                  notificationsOpen
                    ? 'text-light-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <Bell strokeWidth={1.4} className="w-[17px] h-[17px]" aria-hidden="true" />
              </button>

              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div
                    key="bureau-notices"
                    role="region"
                    aria-label="Bureau status notices"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                    transition={{ duration: 0.2, ease: ARCHITECTURAL_EASE }}
                    className="absolute right-0 mt-3 w-72 max-w-[calc(100vw-2rem)] rounded-[2px] bg-light-surface border border-light-outline-variant/85 shadow-[0_14px_34px_rgba(28,28,25,0.1)] z-30"
                  >
                    <div className="px-5 py-3.5 border-b border-light-outline-variant/45 flex items-center justify-between">
                      <span className="font-headline italic text-[16px] text-light-on-surface">
                        Bureau Notices
                      </span>
                      <button
                        type="button"
                        onClick={() => setNotificationsOpen(false)}
                        aria-label="Close notices"
                        className="text-light-on-surface-variant hover:text-light-primary cursor-pointer"
                      >
                        <X strokeWidth={1.4} className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="px-5 py-4 space-y-3 text-[12.5px]">
                      <div className="flex items-baseline justify-between gap-2 pb-2.5 border-b border-light-outline-variant/40">
                        <span className="text-light-on-surface-variant">Pending user approvals</span>
                        <span className="font-mono text-light-on-surface tabular-nums">
                          {pendingCount}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-2 pb-2.5 border-b border-light-outline-variant/40">
                        <span className="text-light-on-surface-variant">Draft surface patterns</span>
                        <span className="font-mono text-light-on-surface tabular-nums">
                          {draftPatternCount}
                        </span>
                      </div>
                      <p className="text-[11.5px] leading-relaxed text-light-on-surface-variant/85">
                        Admin records run in local session memory. Upload settings apply live to the
                        Upload Room page.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <span aria-hidden="true" className="hidden sm:block h-4 w-px bg-light-outline-variant/65" />

            {/* Profile Menu */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((p) => !p);
                  setNotificationsOpen(false);
                }}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                aria-label={`Account menu for ${user?.name || 'account'}`}
                className="flex items-center gap-2.5 py-1 pl-0.5 pr-1 rounded-[2px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45"
              >
                {avatarFailed || !user?.avatar ? (
                  <span className="w-8 h-8 rounded-[2px] bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-[12px] shrink-0">
                    {initials}
                  </span>
                ) : (
                  <img
                    src={user?.avatar}
                    alt={user?.name || 'Admin avatar'}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-8 h-8 rounded-[2px] object-cover ring-1 ring-light-outline-variant/65 shrink-0"
                  />
                )}
                <ChevronDown
                  strokeWidth={1.4}
                  className={`w-3.5 h-3.5 text-light-on-surface-variant transition-transform duration-200 ${
                    profileOpen ? 'rotate-180 text-light-primary' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    key="bureau-profile-menu"
                    role="menu"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                    transition={{ duration: 0.18, ease: ARCHITECTURAL_EASE }}
                    className="absolute right-0 mt-3 w-52 rounded-[2px] bg-light-surface border border-light-outline-variant/85 shadow-[0_14px_34px_rgba(28,28,25,0.1)] z-30"
                  >
                    <div className="px-4 py-3 border-b border-light-outline-variant/45">
                      <p className="font-headline text-[15px] text-light-on-surface truncate">
                        {user?.name || ''}
                      </p>
                      <p className="font-body text-[11.5px] text-light-on-surface-variant truncate">
                        {user?.email || ''}
                      </p>
                    </div>
                    <div className="px-4 py-1.5 flex flex-col">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileOpen(false);
                          navigate(ROUTES.DASHBOARD);
                        }}
                        className="w-full py-2.5 border-b border-light-outline-variant/35 flex items-center justify-between font-body text-[12.5px] text-light-on-surface hover:text-light-primary cursor-pointer"
                      >
                        <span>User App View</span>
                        <ArrowUpRight strokeWidth={1.4} className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileOpen(false);
                          logout();
                          navigate(ROUTES.LOGIN);
                        }}
                        className="w-full py-2.5 flex items-center justify-between font-body text-[12.5px] text-light-on-surface-variant hover:text-light-error cursor-pointer"
                      >
                        <span>Logout</span>
                        <LogOut strokeWidth={1.4} className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Main Operations Area */}
        <main className="flex-1 min-w-0 w-full">
          <div className="w-full max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-14 pt-8 sm:pt-11 pb-16 lg:pb-24 min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              {/* 1. OVERVIEW — COMMAND DESK */}
              {section === 'overview' && (
                <motion.section
                  key="sec-overview"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: prefersReducedMotion ? 0.14 : 0.34, ease: ARCHITECTURAL_EASE }}
                  className="flex flex-col gap-12 lg:gap-14 min-w-0"
                >
                  <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                    <div className="flex flex-col gap-2.5 max-w-2xl">
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                        Operations Bureau · Command Desk
                      </p>
                      <h1 className="font-display font-medium text-[clamp(2.1rem,3.9vw,3.15rem)] leading-[1.06] tracking-[-0.022em] text-light-on-surface">
                        <MaskedLine delay={0.04} duration={prefersReducedMotion ? 0.12 : 0.65}>
                          Studio <em className="italic font-normal text-light-primary">operations</em>.
                        </MaskedLine>
                      </h1>
                      <p className="font-body text-[15px] leading-[1.6] text-light-on-surface-variant max-w-[54ch]">
                        Monitor accounts, curate the pigment archive, review surface patterns, and
                        configure upload rules from one editorial ledger.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleOpenAddColour}
                      className="group/btn relative overflow-hidden self-start sm:self-end inline-flex items-center justify-center gap-2 rounded-[2px] bg-light-primary text-light-on-primary px-5 py-2.5 font-body text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/60"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 bg-light-primary-container origin-left scale-x-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:scale-x-100"
                      />
                      <Plus strokeWidth={1.8} className="relative z-10 w-4 h-4" aria-hidden="true" />
                      <span className="relative z-10">Add New Colour</span>
                    </button>
                  </header>

                  {renderMobileSearch('Search users, colours, patterns...')}

                  {/* Asymmetrical Editorial KPI Ledger */}
                  <div className="border-y border-light-outline-variant/65 py-6 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-y-6 md:gap-x-8 items-end">
                    <div className="md:col-span-4 flex flex-col gap-1.5 md:border-r md:border-light-outline-variant/55 md:pr-8">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-light-on-surface-variant/80">
                        Active Users
                      </span>
                      <div className="flex items-baseline gap-3">
                        <span className="font-display text-[44px] sm:text-[50px] leading-none font-normal tracking-[-0.025em] text-light-on-surface tabular-nums">
                          {adminUsers.length * 312}
                        </span>
                        <span className="font-mono text-[11px] text-light-secondary tabular-nums">
                          +12.4%
                        </span>
                      </div>
                      <span className="font-body text-[12px] text-light-on-surface-variant/80">
                        {adminUsers.length} sample accounts in local register
                      </span>
                    </div>

                    <dl className="md:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-6">
                      {[
                        {
                          label: 'Paint Colours',
                          value: adminColours.length + 142,
                          note: `${adminColours.length} editable · +8 added`,
                        },
                        {
                          label: 'Patterns & Textures',
                          value: adminPatterns.length + 34,
                          note: `${adminPatterns.length} editable · +4 active`,
                        },
                        {
                          label: 'Room Previews',
                          value: '8,429',
                          note: 'Sample figure · +18.2%',
                        },
                      ].map((kpi) => (
                        <div key={kpi.label} className="flex flex-col gap-1.5 min-w-0">
                          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-light-on-surface-variant/80 truncate">
                            {kpi.label}
                          </dt>
                          <dd className="font-display text-[32px] sm:text-[34px] leading-none font-normal text-light-on-surface tabular-nums">
                            {kpi.value}
                          </dd>
                          <dd className="font-body text-[11.5px] text-light-on-surface-variant/80">
                            {kpi.note}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  {/* Asymmetrical Charts Spread */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                    {/* Visualizer Sessions Line/Area Chart */}
                    <div className="lg:col-span-7 flex flex-col gap-5 min-w-0">
                      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-light-outline-variant/55 pb-3.5">
                        <div>
                          <h2 className="font-display text-[22px] font-medium text-light-on-surface leading-tight">
                            Visualizer Sessions
                          </h2>
                          <p className="font-mono text-[11px] text-light-on-surface-variant mt-1">
                            {chartData.label} · sample trend data
                          </p>
                        </div>

                        <div
                          role="group"
                          aria-label="Chart timeframe"
                          className="inline-flex items-center gap-4"
                        >
                          {['7d', '30d', '3m', '1y'].map((r) => {
                            const active = chartRange === r;
                            return (
                              <button
                                key={r}
                                type="button"
                                aria-pressed={active}
                                onClick={() => setChartRange(r)}
                                className={`relative py-1 font-mono text-[11px] uppercase tracking-[0.1em] cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px] ${
                                  active
                                    ? 'text-light-primary font-medium'
                                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                                }`}
                              >
                                <span>{r}</span>
                                {active && (
                                  <motion.span
                                    layoutId="bureau-range-rule"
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
                      </div>

                      <div className="w-full overflow-hidden">
                        <svg
                          viewBox="0 0 430 154"
                          className="w-full h-auto block"
                          role="img"
                          aria-label={`Visualizer sessions trend for ${chartRange}: ${chartData.label}`}
                        >
                          <defs>
                            <linearGradient id="bureau-session-fill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#98331D" stopOpacity="0.14" />
                              <stop offset="100%" stopColor="#98331D" stopOpacity="0" />
                            </linearGradient>
                          </defs>

                          {/* Horizontal guides + readable Y scale */}
                          {[
                            { y: 24, label: '150' },
                            { y: 66, label: '90' },
                            { y: 118, label: '0' },
                          ].map((g) => (
                            <g key={g.y}>
                              <line
                                x1="26"
                                y1={g.y}
                                x2="412"
                                y2={g.y}
                                stroke="#DEC0B9"
                                strokeOpacity={g.y === 118 ? '0.9' : '0.45'}
                                strokeDasharray={g.y === 118 ? undefined : '3 4'}
                              />
                              <text
                                x="20"
                                y={g.y + 3}
                                textAnchor="end"
                                fontSize="8.5"
                                fill="#57423D"
                                fontFamily="Red Hat Mono, monospace"
                              >
                                {g.label}
                              </text>
                            </g>
                          ))}

                          <motion.path
                            key={`area-${chartRange}`}
                            d={areaPathD}
                            fill="url(#bureau-session-fill)"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: prefersReducedMotion ? 0.12 : 0.45 }}
                          />

                          <motion.path
                            key={`line-${chartRange}`}
                            d={linePathD}
                            fill="none"
                            stroke="#98331D"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={prefersReducedMotion ? false : { pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.72, ease: ARCHITECTURAL_EASE }}
                          />

                          {chartPoints.map((pt) => (
                            <g key={`${chartRange}-${pt.idx}`}>
                              <circle
                                cx={pt.x}
                                cy={pt.y}
                                r="3.4"
                                fill="#FCF9F4"
                                stroke="#98331D"
                                strokeWidth="1.8"
                              />
                              <text
                                x={pt.x}
                                y={pt.y - 9}
                                textAnchor="middle"
                                fontSize="8"
                                fill="#1C1C19"
                                fontFamily="Red Hat Mono, monospace"
                              >
                                {pt.val}
                              </text>
                              <text
                                x={pt.x}
                                y="138"
                                textAnchor="middle"
                                fontSize="8.5"
                                fill="#57423D"
                                fontFamily="Red Hat Mono, monospace"
                              >
                                {pt.label}
                              </text>
                            </g>
                          ))}
                        </svg>
                      </div>
                    </div>

                    {/* Uploads vs Saved Grouped Bar Chart */}
                    <div className="lg:col-span-5 flex flex-col gap-5 min-w-0">
                      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-light-outline-variant/55 pb-3.5">
                        <div>
                          <h2 className="font-display text-[22px] font-medium text-light-on-surface leading-tight">
                            Uploads vs Saved
                          </h2>
                          <p className="font-mono text-[11px] text-light-on-surface-variant mt-1">
                            Period comparison ({chartRange})
                          </p>
                        </div>

                        <div className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.08em] text-light-on-surface-variant">
                          <span className="inline-flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 bg-light-primary inline-block" aria-hidden="true" />
                            Uploads
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 bg-light-secondary inline-block" aria-hidden="true" />
                            Saved
                          </span>
                        </div>
                      </div>

                      <div className="h-[196px] flex items-end justify-between gap-4 sm:gap-6 pt-6 border-b border-light-outline-variant/75 pb-2">
                        {chartData.bars.map((bar, idx) => (
                          <div
                            key={`${chartRange}-${bar.label}`}
                            className="flex-1 flex flex-col items-center gap-2 h-full justify-end min-w-0"
                          >
                            <div className="flex items-end gap-1.5 sm:gap-2 w-full justify-center h-full">
                              <div className="flex flex-col items-center justify-end h-full gap-1">
                                <span className="font-mono text-[9.5px] text-light-on-surface-variant tabular-nums">
                                  {bar.uploads}
                                </span>
                                <motion.div
                                  key={`up-${chartRange}-${bar.label}`}
                                  initial={prefersReducedMotion ? false : { scaleY: 0 }}
                                  animate={{ scaleY: 1 }}
                                  transition={{
                                    duration: 0.45,
                                    delay: idx * 0.05,
                                    ease: ARCHITECTURAL_EASE,
                                  }}
                                  className="w-5 sm:w-6 bg-light-primary origin-bottom"
                                  style={{ height: `${Math.max(8, bar.uploads * 0.85)}%` }}
                                  title={`Uploads: ${bar.uploads}`}
                                />
                              </div>
                              <div className="flex flex-col items-center justify-end h-full gap-1">
                                <span className="font-mono text-[9.5px] text-light-on-surface-variant tabular-nums">
                                  {bar.saved}
                                </span>
                                <motion.div
                                  key={`sv-${chartRange}-${bar.label}`}
                                  initial={prefersReducedMotion ? false : { scaleY: 0 }}
                                  animate={{ scaleY: 1 }}
                                  transition={{
                                    duration: 0.45,
                                    delay: idx * 0.05 + 0.06,
                                    ease: ARCHITECTURAL_EASE,
                                  }}
                                  className="w-5 sm:w-6 bg-light-secondary origin-bottom"
                                  style={{ height: `${Math.max(8, bar.saved * 0.85)}%` }}
                                  title={`Saved: ${bar.saved}`}
                                />
                              </div>
                            </div>
                            <span className="font-mono text-[10px] text-light-on-surface-variant pt-1">
                              {bar.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Recent User Activity Ledger */}
                  <div className="flex flex-col gap-4 min-w-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-light-outline-variant/65 pb-3">
                      <h2 className="font-display text-[22px] font-medium text-light-on-surface">
                        Recent User Activity
                      </h2>
                      <button
                        type="button"
                        onClick={() => setSection('users')}
                        className="group inline-flex items-center gap-1.5 font-body text-[12.5px] font-medium text-light-primary hover:text-light-on-surface cursor-pointer transition-colors"
                      >
                        <span>Manage All Users</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </button>
                    </div>

                    {filteredUsers.length === 0 ? (
                      <div className="py-10 text-center border-b border-light-outline-variant/45">
                        <p className="font-body text-[14px] text-light-on-surface-variant">
                          No users match “{globalSearch.trim()}”.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setGlobalSearch('');
                            setUserStatusFilter('All');
                          }}
                          className="mt-2 font-body text-[12.5px] font-medium text-light-primary border-b border-light-primary pb-0.5 cursor-pointer"
                        >
                          Clear search
                        </button>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[600px]">
                          <thead>
                            <tr className="border-b border-light-outline-variant/60 font-mono text-[10px] uppercase tracking-[0.13em] text-light-on-surface-variant/80">
                              <th className="py-3 pr-4 font-medium">User</th>
                              <th className="py-3 px-4 font-medium">Role</th>
                              <th className="py-3 px-4 font-medium">Projects</th>
                              <th className="py-3 px-4 font-medium">Status</th>
                              <th className="py-3 pl-4 font-medium text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-light-outline-variant/45 text-[13px]">
                            {filteredUsers.map((u) => (
                              <tr key={u.id} className="hover:bg-light-surface-container-low/50 transition-colors">
                                <td className="py-3.5 pr-4">
                                  <p className="font-medium text-light-on-surface">{u.name}</p>
                                  <p className="text-[12px] text-light-on-surface-variant">{u.email}</p>
                                </td>
                                <td className="py-3.5 px-4 text-light-on-surface-variant">{u.role}</td>
                                <td className="py-3.5 px-4 font-mono text-[12.5px] tabular-nums">
                                  {String(u.projects).padStart(2, '0')}
                                </td>
                                <td className="py-3.5 px-4">
                                  <StatusLabel status={u.status} />
                                </td>
                                <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setEditingUser({ ...u })}
                                      aria-label={`Manage ${u.name}`}
                                      className="w-8 h-8 inline-flex items-center justify-center rounded-[2px] border border-light-outline-variant/65 text-light-on-surface-variant hover:border-light-primary hover:text-light-primary cursor-pointer transition-colors"
                                    >
                                      <Edit3 strokeWidth={1.5} className="w-3.5 h-3.5" aria-hidden="true" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => requestDelete('user', u.id, u.name)}
                                      aria-label={`Remove ${u.name}`}
                                      className="w-8 h-8 inline-flex items-center justify-center rounded-[2px] border border-light-outline-variant/65 text-light-on-surface-variant hover:border-light-error hover:text-light-error cursor-pointer transition-colors"
                                    >
                                      <Trash2 strokeWidth={1.5} className="w-3.5 h-3.5" aria-hidden="true" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Material Library Previews */}
                  <HairlineRule />

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
                    <div className="lg:col-span-6 flex flex-col gap-5">
                      <div className="flex items-baseline justify-between border-b border-light-outline-variant/55 pb-2.5">
                        <h2 className="font-display text-[21px] font-medium text-light-on-surface">
                          Paint Colour Library
                        </h2>
                        <button
                          type="button"
                          onClick={() => setSection('colours')}
                          className="font-body text-[12.5px] font-medium text-light-primary hover:text-light-on-surface cursor-pointer"
                        >
                          View All
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-x-5 gap-y-6">
                        {adminColours.slice(0, 4).map((c) => (
                          <div key={c.id} className="flex flex-col gap-2 min-w-0">
                            <div
                              className={`h-20 w-full ${
                                isLightHex(c.hex)
                                  ? 'border border-light-outline-variant/80'
                                  : 'border border-black/8'
                              }`}
                              style={{ backgroundColor: c.hex }}
                            />
                            <div className="min-w-0">
                              <p className="font-headline text-[15px] text-light-on-surface truncate">
                                {c.name}
                              </p>
                              <p className="font-mono text-[10.5px] text-light-on-surface-variant tabular-nums">
                                {c.hex}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-6 flex flex-col gap-5">
                      <div className="flex items-baseline justify-between border-b border-light-outline-variant/55 pb-2.5">
                        <h2 className="font-display text-[21px] font-medium text-light-on-surface">
                          Pattern &amp; Wallpaper
                        </h2>
                        <button
                          type="button"
                          onClick={() => setSection('patterns')}
                          className="font-body text-[12.5px] font-medium text-light-primary hover:text-light-on-surface cursor-pointer"
                        >
                          Manage
                        </button>
                      </div>
                      <ol className="flex flex-col divide-y divide-light-outline-variant/45 border-b border-light-outline-variant/45">
                        {adminPatterns.slice(0, 4).map((p, idx) => (
                          <li key={p.id} className="py-3.5 flex items-baseline justify-between gap-4 min-w-0">
                            <div className="flex items-baseline gap-3.5 min-w-0">
                              <span className="font-mono text-[10.5px] text-light-primary tabular-nums shrink-0">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <div className="min-w-0">
                                <p className="font-headline text-[16px] text-light-on-surface truncate">
                                  {p.name}
                                </p>
                                <p className="font-body text-[12px] text-light-on-surface-variant">
                                  {p.category}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`font-mono text-[10.5px] uppercase tracking-[0.1em] shrink-0 ${
                                p.status === 'Active'
                                  ? 'text-light-secondary'
                                  : 'text-light-on-surface-variant'
                              }`}
                            >
                              {p.status}
                            </span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </motion.section>
              )}

              {/* 2. USERS — PEOPLE REGISTER */}
              {section === 'users' && (
                <motion.section
                  key="sec-users"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: prefersReducedMotion ? 0.14 : 0.32, ease: ARCHITECTURAL_EASE }}
                  className="flex flex-col gap-8 min-w-0"
                >
                  <header className="flex flex-col gap-2">
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                      Operations Bureau · 02
                    </p>
                    <h1 className="font-display font-medium text-[clamp(2rem,3.6vw,2.9rem)] leading-[1.08] tracking-[-0.02em] text-light-on-surface">
                      People <em className="italic font-normal text-light-primary">register</em>.
                    </h1>
                    <p className="font-body text-[15px] text-light-on-surface-variant max-w-xl">
                      Manage designer and homeowner accounts, roles, and access status.
                    </p>
                  </header>

                  {renderMobileSearch('Search users by name, email, or role...')}

                  <div className="flex flex-wrap items-center justify-between gap-4 border-y border-light-outline-variant/65 py-3">
                    <div className="flex flex-wrap items-center gap-5">
                      {['All', 'Active', 'Pending', 'Suspended'].map((st) => {
                        const active = userStatusFilter === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setUserStatusFilter(st)}
                            className={`relative py-1 font-body text-[13px] whitespace-nowrap cursor-pointer transition-colors ${
                              active
                                ? 'text-light-on-surface font-medium'
                                : 'text-light-on-surface-variant hover:text-light-on-surface'
                            }`}
                          >
                            <span>{st}</span>
                            {active && (
                              <motion.span
                                layoutId="users-status-rule"
                                transition={{ duration: 0.24, ease: ARCHITECTURAL_EASE }}
                                aria-hidden="true"
                                className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-light-primary"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                      {filteredUsers.length} of {adminUsers.length} accounts
                    </span>
                  </div>

                  {filteredUsers.length === 0 ? (
                    <div className="py-16 text-center border-b border-light-outline-variant/55 flex flex-col items-center gap-3">
                      <h2 className="font-display text-[22px] text-light-on-surface">
                        No matching users found
                      </h2>
                      <p className="font-body text-[14px] text-light-on-surface-variant max-w-sm">
                        Adjust your search query or status filter to view more accounts.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setGlobalSearch('');
                          setUserStatusFilter('All');
                        }}
                        className="mt-1 font-body text-[13px] font-medium text-light-primary border-b border-light-primary pb-0.5 cursor-pointer"
                      >
                        Reset Filters
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[680px]">
                        <thead>
                          <tr className="border-b border-light-outline-variant/65 font-mono text-[10px] uppercase tracking-[0.13em] text-light-on-surface-variant/80">
                            <th className="py-3 pr-4 font-medium">User</th>
                            <th className="py-3 px-4 font-medium">Joined</th>
                            <th className="py-3 px-4 font-medium">Role</th>
                            <th className="py-3 px-4 font-medium">Projects</th>
                            <th className="py-3 px-4 font-medium">Status</th>
                            <th className="py-3 pl-4 font-medium text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-light-outline-variant/45 text-[13px]">
                          {filteredUsers.map((u) => (
                            <tr key={u.id} className="hover:bg-light-surface-container-low/50 transition-colors">
                              <td className="py-4 pr-4">
                                <p className="font-medium text-light-on-surface">{u.name}</p>
                                <p className="text-[12px] text-light-on-surface-variant">{u.email}</p>
                              </td>
                              <td className="py-4 px-4 text-light-on-surface-variant whitespace-nowrap">
                                {u.date}
                              </td>
                              <td className="py-4 px-4 text-light-on-surface">{u.role}</td>
                              <td className="py-4 px-4 font-mono text-[12.5px] tabular-nums">
                                {String(u.projects).padStart(2, '0')}
                              </td>
                              <td className="py-4 px-4 whitespace-nowrap">
                                <StatusLabel status={u.status} />
                              </td>
                              <td className="py-4 pl-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setEditingUser({ ...u })}
                                    className="px-3 py-1.5 rounded-[2px] border border-light-outline-variant/75 font-body text-[12px] font-medium text-light-on-surface hover:border-light-primary hover:text-light-primary cursor-pointer transition-colors"
                                  >
                                    Manage
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => requestDelete('user', u.id, u.name)}
                                    aria-label={`Remove ${u.name}`}
                                    className="w-8 h-8 inline-flex items-center justify-center rounded-[2px] border border-light-outline-variant/75 text-light-on-surface-variant hover:border-light-error hover:text-light-error cursor-pointer transition-colors"
                                  >
                                    <Trash2 strokeWidth={1.5} className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </motion.section>
              )}

              {/* 3. COLOURS — PIGMENT ARCHIVE */}
              {section === 'colours' && (
                <motion.section
                  key="sec-colours"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: prefersReducedMotion ? 0.14 : 0.32, ease: ARCHITECTURAL_EASE }}
                  className="flex flex-col gap-8 min-w-0"
                >
                  <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                    <div className="flex flex-col gap-2">
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                        Operations Bureau · 03
                      </p>
                      <h1 className="font-display font-medium text-[clamp(2rem,3.6vw,2.9rem)] leading-[1.08] tracking-[-0.02em] text-light-on-surface">
                        Pigment <em className="italic font-normal text-light-primary">archive</em>.
                      </h1>
                      <p className="font-body text-[15px] text-light-on-surface-variant max-w-xl">
                        Curate architectural pigments, brands, and finishes catalogued for the bureau.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 shrink-0">
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor="colour-category-filter"
                          className="font-mono text-[10px] uppercase tracking-[0.12em] text-light-on-surface-variant"
                        >
                          Category
                        </label>
                        <select
                          id="colour-category-filter"
                          value={colourCategoryFilter}
                          onChange={(e) => setColourCategoryFilter(e.target.value)}
                          className="bg-transparent border-b border-light-outline-variant/80 py-1.5 pr-2 font-body text-[12.5px] font-medium text-light-on-surface focus:outline-none focus:border-light-primary cursor-pointer"
                        >
                          {PAINT_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={handleOpenAddColour}
                        className="group/btn relative overflow-hidden inline-flex items-center gap-2 rounded-[2px] bg-light-primary text-light-on-primary px-5 py-2.5 font-body text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 bg-light-primary-container origin-left scale-x-0 transition-transform duration-300 group-hover/btn:scale-x-100"
                        />
                        <Plus strokeWidth={1.8} className="relative z-10 w-4 h-4" aria-hidden="true" />
                        <span className="relative z-10">Add New Colour</span>
                      </button>
                    </div>
                  </header>

                  {renderMobileSearch('Search colours by name, HEX, or brand...')}

                  <HairlineRule />

                  {filteredColours.length === 0 ? (
                    <div className="py-16 text-center border-b border-light-outline-variant/55 flex flex-col items-center gap-3">
                      <h2 className="font-display text-[22px] text-light-on-surface">
                        No matching pigments found
                      </h2>
                      <p className="font-body text-[14px] text-light-on-surface-variant">
                        Try another category or clear your search term.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setGlobalSearch('');
                          setColourCategoryFilter('All');
                        }}
                        className="mt-1 font-body text-[13px] font-medium text-light-primary border-b border-light-primary pb-0.5 cursor-pointer"
                      >
                        Reset Filters
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-7 gap-y-10">
                      {filteredColours.map((c) => (
                        <article key={c.id} className="flex flex-col gap-3 min-w-0">
                          <div
                            className={`h-36 sm:h-40 w-full transition-transform duration-500 ${
                              isLightHex(c.hex)
                                ? 'border border-light-outline-variant/85'
                                : 'border border-black/8'
                            }`}
                            style={{ backgroundColor: c.hex }}
                            aria-hidden="true"
                          />
                          <div className="flex flex-col gap-1.5 pb-4 border-b border-light-outline-variant/55 min-w-0 flex-1 justify-between">
                            <div className="flex flex-col gap-1 min-w-0">
                              <div className="flex items-baseline justify-between gap-2 min-w-0">
                                <h2 className="font-headline text-[19px] text-light-on-surface truncate">
                                  {c.name}
                                </h2>
                                <span className="font-mono text-[10.5px] text-light-on-surface-variant tabular-nums shrink-0">
                                  {c.hex}
                                </span>
                              </div>
                              <p className="font-mono text-[10.5px] text-light-on-surface-variant/80 tabular-nums">
                                RGB({c.rgb})
                              </p>
                              <p className="font-body text-[12.5px] text-light-on-surface-variant mt-1">
                                {c.brand} · {c.category}
                              </p>
                              <p className="font-body text-[12px] text-light-on-surface-variant/80">
                                Finishes: {c.finishes}
                              </p>
                            </div>

                            <div className="pt-3 flex items-center justify-between">
                              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-light-secondary">
                                {c.status}
                              </span>
                              <button
                                type="button"
                                onClick={() => requestDelete('colour', c.id, c.name)}
                                className="inline-flex items-center gap-1.5 font-body text-[12px] font-medium text-light-on-surface-variant hover:text-light-error cursor-pointer transition-colors"
                              >
                                <Trash2 strokeWidth={1.4} className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Remove</span>
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </motion.section>
              )}

              {/* 4. PATTERNS — MATERIAL COLLECTION */}
              {section === 'patterns' && (
                <motion.section
                  key="sec-patterns"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: prefersReducedMotion ? 0.14 : 0.32, ease: ARCHITECTURAL_EASE }}
                  className="flex flex-col gap-8 min-w-0"
                >
                  <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                    <div className="flex flex-col gap-2">
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                        Operations Bureau · 04
                      </p>
                      <h1 className="font-display font-medium text-[clamp(2rem,3.6vw,2.9rem)] leading-[1.08] tracking-[-0.02em] text-light-on-surface">
                        Material <em className="italic font-normal text-light-primary">collection</em>.
                      </h1>
                      <p className="font-body text-[15px] text-light-on-surface-variant max-w-xl">
                        Configure surface motifs and limewash textures catalogued for studio previews.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleOpenAddPattern}
                      className="group/btn relative overflow-hidden self-start sm:self-end inline-flex items-center gap-2 rounded-[2px] bg-light-primary text-light-on-primary px-5 py-2.5 font-body text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 bg-light-primary-container origin-left scale-x-0 transition-transform duration-300 group-hover/btn:scale-x-100"
                      />
                      <Plus strokeWidth={1.8} className="relative z-10 w-4 h-4" aria-hidden="true" />
                      <span className="relative z-10">Add New Pattern</span>
                    </button>
                  </header>

                  {renderMobileSearch('Search patterns by name or category...')}

                  <HairlineRule />

                  {filteredPatterns.length === 0 ? (
                    <div className="py-16 text-center border-b border-light-outline-variant/55 flex flex-col items-center gap-3">
                      <h2 className="font-display text-[22px] text-light-on-surface">
                        No matching patterns found
                      </h2>
                      <button
                        type="button"
                        onClick={() => setGlobalSearch('')}
                        className="font-body text-[13px] font-medium text-light-primary border-b border-light-primary pb-0.5 cursor-pointer"
                      >
                        Clear search
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-x-7 gap-y-10">
                      {filteredPatterns.map((p, idx) => (
                        <article key={p.id} className="flex flex-col gap-3 min-w-0">
                          <div className="aspect-[2/1] w-full overflow-hidden border border-light-outline-variant/60">
                            <PatternMotifPlate category={p.category} />
                          </div>
                          <div className="flex flex-col gap-1.5 flex-1 justify-between pb-4 border-b border-light-outline-variant/55">
                            <div>
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-light-primary">
                                  {String(idx + 1).padStart(2, '0')} · {p.category}
                                </span>
                                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-light-on-surface-variant">
                                  {p.status}
                                </span>
                              </div>
                              <h2 className="font-headline text-[19px] text-light-on-surface mt-1">
                                {p.name}
                              </h2>
                              <p className="font-body text-[13px] leading-[1.55] text-light-on-surface-variant mt-1">
                                {p.desc}
                              </p>
                            </div>

                            <div className="pt-3 flex justify-end">
                              <button
                                type="button"
                                onClick={() => requestDelete('pattern', p.id, p.name)}
                                className="inline-flex items-center gap-1.5 font-body text-[12px] font-medium text-light-on-surface-variant hover:text-light-error cursor-pointer transition-colors"
                              >
                                <Trash2 strokeWidth={1.4} className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </motion.section>
              )}

              {/* 5. PROJECTS — PROJECT REGISTER */}
              {section === 'projects' && (
                <motion.section
                  key="sec-projects"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: prefersReducedMotion ? 0.14 : 0.32, ease: ARCHITECTURAL_EASE }}
                  className="flex flex-col gap-8 min-w-0"
                >
                  <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="flex flex-col gap-2">
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                        Operations Bureau · 05
                      </p>
                      <h1 className="font-display font-medium text-[clamp(2rem,3.6vw,2.9rem)] leading-[1.08] tracking-[-0.02em] text-light-on-surface">
                        Project <em className="italic font-normal text-light-primary">register</em>.
                      </h1>
                      <p className="font-body text-[15px] text-light-on-surface-variant max-w-xl">
                        Inspect recent sample interior renders across the platform.
                      </p>
                    </div>
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-light-on-surface-variant/75">
                      Read-only sample showcase
                    </span>
                  </header>

                  {renderMobileSearch('Search projects by title, owner, or colour...')}

                  <HairlineRule />

                  {filteredProjects.length === 0 ? (
                    <div className="py-16 text-center border-b border-light-outline-variant/55 flex flex-col items-center gap-3">
                      <h2 className="font-display text-[22px] text-light-on-surface">
                        No matching projects found
                      </h2>
                      <button
                        type="button"
                        onClick={() => setGlobalSearch('')}
                        className="font-body text-[13px] font-medium text-light-primary border-b border-light-primary pb-0.5 cursor-pointer"
                      >
                        Clear search
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                      {/* Lead Photographic Plate */}
                      {filteredProjects[0] && (
                        <article className="lg:col-span-7 flex flex-col gap-4 min-w-0">
                          <div className="aspect-[16/10] w-full overflow-hidden bg-light-surface-container-high">
                            <ProjectImage
                              src={filteredProjects[0].img}
                              alt={filteredProjects[0].title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 border-b border-light-outline-variant/55">
                            <div className="min-w-0">
                              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-light-primary">
                                Entry 01 · Updated {filteredProjects[0].updated}
                              </p>
                              <h2 className="font-display text-[26px] leading-tight text-light-on-surface mt-1">
                                {filteredProjects[0].title}
                              </h2>
                              <p className="font-body text-[13.5px] text-light-on-surface-variant mt-0.5">
                                Owner: {filteredProjects[0].owner}
                              </p>
                            </div>
                            <div className="flex items-center gap-2.5 shrink-0">
                              <span
                                className={`w-5 h-5 border ${
                                  isLightHex(filteredProjects[0].hex)
                                    ? 'border-light-outline-variant'
                                    : 'border-black/10'
                                }`}
                                style={{ backgroundColor: filteredProjects[0].hex }}
                                aria-hidden="true"
                              />
                              <span className="font-body text-[13px] font-medium text-light-on-surface">
                                {filteredProjects[0].colour}
                              </span>
                            </div>
                          </div>
                        </article>
                      )}

                      {/* Stacked Secondary Entries */}
                      {filteredProjects.length > 1 && (
                        <div className="lg:col-span-5 flex flex-col gap-9 min-w-0">
                          {filteredProjects.slice(1).map((mp, idx) => (
                            <article key={mp.id} className="flex flex-col gap-3 min-w-0">
                              <div className="aspect-[16/10] w-full overflow-hidden bg-light-surface-container-high">
                                <ProjectImage
                                  src={mp.img}
                                  alt={mp.title}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="flex flex-col gap-1.5 pb-4 border-b border-light-outline-variant/55">
                                <div className="flex items-baseline justify-between gap-2">
                                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-light-on-surface-variant">
                                    Entry {String(idx + 2).padStart(2, '0')}
                                  </span>
                                  <span className="font-mono text-[10.5px] text-light-on-surface-variant/80">
                                    {mp.updated}
                                  </span>
                                </div>
                                <h2 className="font-headline text-[19px] text-light-on-surface">
                                  {mp.title}
                                </h2>
                                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                                  <span className="font-body text-[12.5px] text-light-on-surface-variant">
                                    Owner: {mp.owner}
                                  </span>
                                  <span className="inline-flex items-center gap-2 font-body text-[12.5px] font-medium text-light-on-surface">
                                    <span
                                      className={`w-3.5 h-3.5 border ${
                                        isLightHex(mp.hex)
                                          ? 'border-light-outline-variant'
                                          : 'border-black/10'
                                      }`}
                                      style={{ backgroundColor: mp.hex }}
                                      aria-hidden="true"
                                    />
                                    {mp.colour}
                                  </span>
                                </div>
                              </div>
                            </article>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </motion.section>
              )}

              {/* 6. ANALYTICS — STUDIO INTELLIGENCE */}
              {section === 'analytics' && (
                <motion.section
                  key="sec-analytics"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: prefersReducedMotion ? 0.14 : 0.32, ease: ARCHITECTURAL_EASE }}
                  className="flex flex-col gap-10 min-w-0"
                >
                  <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="flex flex-col gap-2">
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                        Operations Bureau · 06
                      </p>
                      <h1 className="font-display font-medium text-[clamp(2rem,3.6vw,2.9rem)] leading-[1.08] tracking-[-0.02em] text-light-on-surface">
                        Studio <em className="italic font-normal text-light-primary">intelligence</em>.
                      </h1>
                      <p className="font-body text-[15px] text-light-on-surface-variant max-w-xl">
                        Colour popularity trends and room photograph export summaries.
                      </p>
                    </div>
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-light-on-surface-variant/75">
                      Illustrative static sample data
                    </span>
                  </header>

                  <HairlineRule />

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                    {/* Popular Colours Ranked Specimens */}
                    <div className="lg:col-span-7 flex flex-col gap-6">
                      <h2 className="font-display text-[22px] font-medium text-light-on-surface border-b border-light-outline-variant/55 pb-2.5">
                        Most Popular Colours
                      </h2>

                      <ol className="flex flex-col gap-6">
                        {POPULAR_COLOURS.map((col, idx) => (
                          <li key={col.name} className="flex flex-col gap-2">
                            <div className="flex items-baseline justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="font-mono text-[10.5px] text-light-on-surface-variant/70 tabular-nums w-5 shrink-0">
                                  {String(idx + 1).padStart(2, '0')}
                                </span>
                                <span
                                  className={`w-4 h-4 shrink-0 border ${
                                    isLightHex(col.hex)
                                      ? 'border-light-outline-variant'
                                      : 'border-black/10'
                                  }`}
                                  style={{ backgroundColor: col.hex }}
                                  aria-hidden="true"
                                />
                                <span className="font-headline text-[17px] text-light-on-surface truncate">
                                  {col.name}
                                </span>
                              </div>
                              <span className="font-mono text-[11.5px] text-light-on-surface-variant tabular-nums shrink-0">
                                {col.count} previews · {col.pct}%
                              </span>
                            </div>

                            <div className="w-full h-3 bg-light-surface-container border border-light-outline-variant/45 overflow-hidden">
                              <motion.div
                                initial={prefersReducedMotion ? false : { scaleX: 0 }}
                                animate={{ scaleX: col.pct / 100 }}
                                transition={{
                                  duration: 0.65,
                                  delay: idx * 0.06,
                                  ease: ARCHITECTURAL_EASE,
                                }}
                                className={`h-full w-full origin-left ${
                                  isLightHex(col.hex) ? 'border-r border-light-outline' : ''
                                }`}
                                style={{ backgroundColor: col.hex }}
                              />
                            </div>
                          </li>
                        ))}
                      </ol>
                    </div>

                    {/* Upload & Export Summary Ledger */}
                    <div className="lg:col-span-5 flex flex-col gap-6">
                      <h2 className="font-display text-[22px] font-medium text-light-on-surface border-b border-light-outline-variant/55 pb-2.5">
                        Upload &amp; Export Summary
                      </h2>

                      <dl className="flex flex-col divide-y divide-light-outline-variant/50 border-b border-light-outline-variant/55">
                        {[
                          { label: 'Total Uploads', value: '12,480', note: 'Sample cumulative figure' },
                          { label: 'PNG Exports', value: '6,820', note: 'Sample export count' },
                          { label: 'Avg Session Time', value: '6m 42s', note: 'Sample studio duration' },
                          { label: 'Completion Rate', value: '88.4%', note: 'Sample workflow ratio' },
                        ].map((st) => (
                          <div key={st.label} className="py-5 flex items-baseline justify-between gap-4">
                            <div>
                              <dt className="font-body text-[13.5px] font-medium text-light-on-surface">
                                {st.label}
                              </dt>
                              <dd className="font-body text-[12px] text-light-on-surface-variant/75 mt-0.5">
                                {st.note}
                              </dd>
                            </div>
                            <dd className="font-display text-[30px] leading-none text-light-on-surface tabular-nums shrink-0">
                              {st.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>
                </motion.section>
              )}

              {/* 7. SETTINGS — SYSTEM CONFIGURATION */}
              {section === 'settings' && (
                <motion.section
                  key="sec-settings"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: prefersReducedMotion ? 0.14 : 0.32, ease: ARCHITECTURAL_EASE }}
                  className="flex flex-col gap-8 max-w-3xl min-w-0"
                >
                  <header className="flex flex-col gap-2">
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                      Operations Bureau · 07
                    </p>
                    <h1 className="font-display font-medium text-[clamp(2rem,3.6vw,2.9rem)] leading-[1.08] tracking-[-0.02em] text-light-on-surface">
                      System <em className="italic font-normal text-light-primary">configuration</em>.
                    </h1>
                    <p className="font-body text-[15px] text-light-on-surface-variant max-w-xl">
                      Configure platform defaults for room uploads and paint rendering.
                    </p>
                  </header>

                  <HairlineRule />

                  <form onSubmit={handleSaveSettings} noValidate className="flex flex-col gap-7">
                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor="setting-platform-name"
                        className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface-variant"
                      >
                        Platform Name
                      </label>
                      <input
                        id="setting-platform-name"
                        type="text"
                        value={settingsDraft.platformName}
                        onChange={(e) => {
                          setSettingsDraft((p) => ({ ...p, platformName: e.target.value }));
                          if (settingsErrors.platformName) {
                            setSettingsErrors((p) => ({ ...p, platformName: '' }));
                          }
                        }}
                        className="w-full rounded-[2px] border border-light-outline-variant bg-light-surface-container-low/65 px-3.5 py-2.5 font-body text-[14.5px] text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
                      />
                      {settingsErrors.platformName && (
                        <p className="font-body text-[12px] text-light-error">
                          {settingsErrors.platformName}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="flex flex-col gap-2">
                        <label
                          htmlFor="setting-max-upload"
                          className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface-variant"
                        >
                          Max Upload Size (MB)
                        </label>
                        <input
                          id="setting-max-upload"
                          type="number"
                          min={1}
                          max={50}
                          value={settingsDraft.maxUploadMb}
                          onChange={(e) => {
                            setSettingsDraft((p) => ({
                              ...p,
                              maxUploadMb: e.target.value === '' ? '' : Number(e.target.value),
                            }));
                            if (settingsErrors.maxUploadMb) {
                              setSettingsErrors((p) => ({ ...p, maxUploadMb: '' }));
                            }
                          }}
                          className="w-full rounded-[2px] border border-light-outline-variant bg-light-surface-container-low/65 px-3.5 py-2.5 font-mono text-[14px] text-light-on-surface tabular-nums focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
                        />
                        <p className="font-body text-[11.5px] text-light-on-surface-variant/80">
                          Applied live to the Upload Room validator (1–50 MB).
                        </p>
                        {settingsErrors.maxUploadMb && (
                          <p className="font-body text-[12px] text-light-error">
                            {settingsErrors.maxUploadMb}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col gap-2">
                        <label
                          htmlFor="setting-default-finish"
                          className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface-variant"
                        >
                          Default Paint Finish
                        </label>
                        <select
                          id="setting-default-finish"
                          value={settingsDraft.defaultFinish}
                          onChange={(e) =>
                            setSettingsDraft((p) => ({ ...p, defaultFinish: e.target.value }))
                          }
                          className="w-full rounded-[2px] border border-light-outline-variant bg-light-surface-container-low/65 px-3.5 py-2.5 font-body text-[14.5px] text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 cursor-pointer"
                        >
                          <option value="Matte">Matte</option>
                          <option value="Satin">Satin</option>
                          <option value="Glossy">Glossy (Gloss in Studio)</option>
                        </select>
                        <p className="font-body text-[11.5px] text-light-on-surface-variant/80">
                          Preserves stored Glossy key; displayed as Gloss in Studio sheen slider.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor="setting-supported-formats"
                        className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface-variant"
                      >
                        Supported Formats
                      </label>
                      <input
                        id="setting-supported-formats"
                        type="text"
                        value={settingsDraft.supportedFormats}
                        onChange={(e) => {
                          setSettingsDraft((p) => ({ ...p, supportedFormats: e.target.value }));
                          if (settingsErrors.supportedFormats) {
                            setSettingsErrors((p) => ({ ...p, supportedFormats: '' }));
                          }
                        }}
                        className="w-full rounded-[2px] border border-light-outline-variant bg-light-surface-container-low/65 px-3.5 py-2.5 font-mono text-[13.5px] text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
                      />
                      <p className="font-body text-[11.5px] text-light-on-surface-variant/80">
                        Comma-separated list (e.g., JPG, JPEG, PNG). Applied live to Upload Room.
                      </p>
                      {settingsErrors.supportedFormats && (
                        <p className="font-body text-[12px] text-light-error">
                          {settingsErrors.supportedFormats}
                        </p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-light-outline-variant/55 flex flex-wrap items-center gap-4">
                      <button
                        type="submit"
                        className="group/save relative overflow-hidden inline-flex items-center gap-2 rounded-[2px] bg-light-primary text-light-on-primary px-6 py-2.5 font-body text-[13px] font-medium whitespace-nowrap cursor-pointer"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 bg-light-primary-container origin-left scale-x-0 transition-transform duration-300 group-hover/save:scale-x-100"
                        />
                        <Check strokeWidth={1.7} className="relative z-10 w-4 h-4" aria-hidden="true" />
                        <span className="relative z-10">Save Configuration</span>
                      </button>

                      {isSettingsDirty && (
                        <button
                          type="button"
                          onClick={() => {
                            setSettingsDraft(systemSettings);
                            setSettingsErrors({});
                          }}
                          className="inline-flex items-center gap-1.5 font-body text-[12.5px] font-medium text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                        >
                          <RotateCcw strokeWidth={1.5} className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Discard changes</span>
                        </button>
                      )}
                    </div>
                  </form>
                </motion.section>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Floating Non-Shifting Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            key="bureau-toast"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: 0.2, ease: ARCHITECTURAL_EASE }}
            className="fixed bottom-5 right-5 z-50 max-w-[calc(100vw-2.5rem)] shadow-[0_14px_34px_rgba(28,28,25,0.14)]"
          >
            <ToastBanner message={toastMsg} onDismiss={() => setToastMsg('')} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Manage User Modal */}
      <AnimatePresence>
        {editingUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              key="user-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-dark-surface/50 backdrop-blur-[2px]"
              onClick={() => setEditingUser(null)}
              aria-hidden="true"
            />
            <motion.form
              key="user-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="manage-user-title"
              onSubmit={handleSaveUserEdit}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.99 }}
              transition={{ duration: 0.24, ease: ARCHITECTURAL_EASE }}
              className="relative z-10 w-full max-w-sm max-h-[90dvh] overflow-y-auto rounded-[2px] bg-light-surface border border-light-outline-variant/85 shadow-[0_24px_60px_rgba(28,28,25,0.18)] p-6 flex flex-col gap-5"
            >
              <div>
                <h3 id="manage-user-title" className="font-display text-[22px] font-medium text-light-on-surface">
                  Manage User
                </h3>
                <p className="font-body text-[12.5px] text-light-on-surface-variant mt-1">
                  {editingUser.name} · {editingUser.email}
                </p>
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="edit-user-role"
                  className="font-mono text-[10px] uppercase tracking-[0.13em] text-light-on-surface-variant"
                >
                  Role
                </label>
                <select
                  id="edit-user-role"
                  value={editingUser.role}
                  onChange={(e) => setEditingUser((p) => ({ ...p, role: e.target.value }))}
                  className="w-full rounded-[2px] px-3 py-2 border border-light-outline-variant bg-light-surface-container-low text-[13.5px] text-light-on-surface focus:outline-none focus:border-light-primary"
                >
                  <option value="Designer">Designer</option>
                  <option value="Homeowner">Homeowner</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="edit-user-status"
                  className="font-mono text-[10px] uppercase tracking-[0.13em] text-light-on-surface-variant"
                >
                  Status
                </label>
                <select
                  id="edit-user-status"
                  value={editingUser.status}
                  onChange={(e) => setEditingUser((p) => ({ ...p, status: e.target.value }))}
                  className="w-full rounded-[2px] px-3 py-2 border border-light-outline-variant bg-light-surface-container-low text-[13.5px] text-light-on-surface focus:outline-none focus:border-light-primary"
                >
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 rounded-[2px] border border-light-outline-variant text-[12.5px] font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-[2px] bg-light-primary text-light-on-primary text-[12.5px] font-medium cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* Add Colour Modal (with live preview, colour picker, HEX & RGB validation) */}
      <AnimatePresence>
        {showAddColour && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              key="colour-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-dark-surface/50 backdrop-blur-[2px]"
              onClick={() => setShowAddColour(false)}
              aria-hidden="true"
            />
            <motion.form
              key="colour-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="add-colour-title"
              noValidate
              onSubmit={handleAddColourSubmit}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.99 }}
              transition={{ duration: 0.24, ease: ARCHITECTURAL_EASE }}
              className="relative z-10 w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-[2px] bg-light-surface border border-light-outline-variant/85 shadow-[0_24px_60px_rgba(28,28,25,0.18)] p-6 flex flex-col gap-5"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 id="add-colour-title" className="font-display text-[22px] font-medium text-light-on-surface">
                  Add New Colour
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAddColour(false)}
                  aria-label="Close add colour dialog"
                  className="text-light-on-surface-variant hover:text-light-primary cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Live Colour Specimen Preview + Native Picker */}
              <div className="flex items-stretch gap-3">
                <label
                  htmlFor="add-colour-picker"
                  className="relative flex-1 h-20 border border-light-outline-variant cursor-pointer block transition-colors"
                  style={{
                    backgroundColor: HEX_REGEX.test(newColour.hex) ? newColour.hex : '#B84A32',
                  }}
                  title="Pick a pigment colour"
                >
                  <input
                    id="add-colour-picker"
                    type="color"
                    value={HEX_REGEX.test(newColour.hex) ? newColour.hex : '#B84A32'}
                    onChange={(e) => handleHexChange(e.target.value)}
                    aria-label="Pick pigment colour"
                    className="opacity-0 w-full h-full cursor-pointer"
                  />
                </label>
                <div className="flex flex-col justify-center min-w-[100px] text-right">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-light-on-surface-variant">
                    Live Swatch
                  </span>
                  <span className="font-mono text-[13px] text-light-on-surface tabular-nums mt-0.5">
                    {HEX_REGEX.test(newColour.hex) ? newColour.hex : 'Invalid'}
                  </span>
                  <span className="font-body text-[11px] text-light-on-surface-variant/80">
                    Click swatch to pick
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 flex flex-col gap-1">
                  <label
                    htmlFor="add-colour-name"
                    className="font-mono text-[10px] uppercase tracking-[0.12em] text-light-on-surface-variant"
                  >
                    Colour Name
                  </label>
                  <input
                    id="add-colour-name"
                    type="text"
                    value={newColour.name}
                    onChange={(e) => {
                      setNewColour((p) => ({ ...p, name: e.target.value }));
                      if (colourErrors.name) setColourErrors((p) => ({ ...p, name: '' }));
                    }}
                    placeholder="e.g., Terracotta Sun"
                    className="w-full rounded-[2px] px-3 py-2 border border-light-outline-variant bg-light-surface-container-low text-[13.5px] focus:outline-none focus:border-light-primary"
                  />
                  {colourErrors.name && (
                    <p className="text-[11.5px] text-light-error">{colourErrors.name}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="add-colour-hex"
                    className="font-mono text-[10px] uppercase tracking-[0.12em] text-light-on-surface-variant"
                  >
                    HEX Code
                  </label>
                  <input
                    id="add-colour-hex"
                    type="text"
                    value={newColour.hex}
                    onChange={(e) => handleHexChange(e.target.value)}
                    className="w-full rounded-[2px] px-3 py-2 border border-light-outline-variant bg-light-surface-container-low text-[13px] font-mono focus:outline-none focus:border-light-primary"
                  />
                  {colourErrors.hex && (
                    <p className="text-[11.5px] text-light-error">{colourErrors.hex}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="add-colour-rgb"
                    className="font-mono text-[10px] uppercase tracking-[0.12em] text-light-on-surface-variant"
                  >
                    RGB
                  </label>
                  <input
                    id="add-colour-rgb"
                    type="text"
                    value={newColour.rgb}
                    onChange={(e) => handleRgbChange(e.target.value)}
                    placeholder="184, 74, 50"
                    className="w-full rounded-[2px] px-3 py-2 border border-light-outline-variant bg-light-surface-container-low text-[13px] font-mono focus:outline-none focus:border-light-primary"
                  />
                  {colourErrors.rgb && (
                    <p className="text-[11.5px] text-light-error">{colourErrors.rgb}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="add-colour-brand"
                    className="font-mono text-[10px] uppercase tracking-[0.12em] text-light-on-surface-variant"
                  >
                    Brand
                  </label>
                  <input
                    id="add-colour-brand"
                    type="text"
                    value={newColour.brand}
                    onChange={(e) => {
                      setNewColour((p) => ({ ...p, brand: e.target.value }));
                      if (colourErrors.brand) setColourErrors((p) => ({ ...p, brand: '' }));
                    }}
                    className="w-full rounded-[2px] px-3 py-2 border border-light-outline-variant bg-light-surface-container-low text-[13.5px] focus:outline-none focus:border-light-primary"
                  />
                  {colourErrors.brand && (
                    <p className="text-[11.5px] text-light-error">{colourErrors.brand}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="add-colour-category"
                    className="font-mono text-[10px] uppercase tracking-[0.12em] text-light-on-surface-variant"
                  >
                    Category
                  </label>
                  <select
                    id="add-colour-category"
                    value={newColour.category}
                    onChange={(e) => setNewColour((p) => ({ ...p, category: e.target.value }))}
                    className="w-full rounded-[2px] px-3 py-2 border border-light-outline-variant bg-light-surface-container-low text-[13.5px] focus:outline-none focus:border-light-primary"
                  >
                    {PAINT_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2 flex flex-col gap-1">
                  <label
                    htmlFor="add-colour-finishes"
                    className="font-mono text-[10px] uppercase tracking-[0.12em] text-light-on-surface-variant"
                  >
                    Finishes
                  </label>
                  <input
                    id="add-colour-finishes"
                    type="text"
                    value={newColour.finishes}
                    onChange={(e) => setNewColour((p) => ({ ...p, finishes: e.target.value }))}
                    className="w-full rounded-[2px] px-3 py-2 border border-light-outline-variant bg-light-surface-container-low text-[13.5px] focus:outline-none focus:border-light-primary"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddColour(false)}
                  className="px-4 py-2 rounded-[2px] border border-light-outline-variant text-[12.5px] font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-[2px] bg-light-primary text-light-on-primary text-[12.5px] font-medium cursor-pointer"
                >
                  Add Colour
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* Add Pattern Modal */}
      <AnimatePresence>
        {showAddPattern && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              key="pattern-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-dark-surface/50 backdrop-blur-[2px]"
              onClick={() => setShowAddPattern(false)}
              aria-hidden="true"
            />
            <motion.form
              key="pattern-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="add-pattern-title"
              noValidate
              onSubmit={handleAddPatternSubmit}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.99 }}
              transition={{ duration: 0.24, ease: ARCHITECTURAL_EASE }}
              className="relative z-10 w-full max-w-sm max-h-[90dvh] overflow-y-auto rounded-[2px] bg-light-surface border border-light-outline-variant/85 shadow-[0_24px_60px_rgba(28,28,25,0.18)] p-6 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 id="add-pattern-title" className="font-display text-[22px] font-medium text-light-on-surface">
                  Add New Pattern
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAddPattern(false)}
                  aria-label="Close add pattern dialog"
                  className="text-light-on-surface-variant hover:text-light-primary cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="add-pattern-name"
                  className="font-mono text-[10px] uppercase tracking-[0.12em] text-light-on-surface-variant"
                >
                  Pattern Name
                </label>
                <input
                  id="add-pattern-name"
                  type="text"
                  value={newPattern.name}
                  onChange={(e) => {
                    setNewPattern((p) => ({ ...p, name: e.target.value }));
                    if (patternError) setPatternError('');
                  }}
                  placeholder="e.g., Linen Plaster"
                  className="w-full rounded-[2px] px-3 py-2 border border-light-outline-variant bg-light-surface-container-low text-[13.5px] focus:outline-none focus:border-light-primary"
                />
                {patternError && <p className="text-[11.5px] text-light-error">{patternError}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="add-pattern-category"
                    className="font-mono text-[10px] uppercase tracking-[0.12em] text-light-on-surface-variant"
                  >
                    Category
                  </label>
                  <select
                    id="add-pattern-category"
                    value={newPattern.category}
                    onChange={(e) => setNewPattern((p) => ({ ...p, category: e.target.value }))}
                    className="w-full rounded-[2px] px-3 py-2 border border-light-outline-variant bg-light-surface-container-low text-[13px] focus:outline-none focus:border-light-primary"
                  >
                    <option value="Floral">Floral</option>
                    <option value="Geometric">Geometric</option>
                    <option value="Abstract">Abstract</option>
                    <option value="Textured">Textured</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="add-pattern-status"
                    className="font-mono text-[10px] uppercase tracking-[0.12em] text-light-on-surface-variant"
                  >
                    Status
                  </label>
                  <select
                    id="add-pattern-status"
                    value={newPattern.status}
                    onChange={(e) => setNewPattern((p) => ({ ...p, status: e.target.value }))}
                    className="w-full rounded-[2px] px-3 py-2 border border-light-outline-variant bg-light-surface-container-low text-[13px] focus:outline-none focus:border-light-primary"
                  >
                    <option value="Active">Active</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="add-pattern-desc"
                  className="font-mono text-[10px] uppercase tracking-[0.12em] text-light-on-surface-variant"
                >
                  Description
                </label>
                <textarea
                  id="add-pattern-desc"
                  rows={2}
                  value={newPattern.desc}
                  onChange={(e) => setNewPattern((p) => ({ ...p, desc: e.target.value }))}
                  placeholder="Brief texture description..."
                  className="w-full rounded-[2px] px-3 py-2 border border-light-outline-variant bg-light-surface-container-low text-[13.5px] focus:outline-none focus:border-light-primary"
                />
              </div>

              <div className="flex justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddPattern(false)}
                  className="px-4 py-2 rounded-[2px] border border-light-outline-variant text-[12.5px] font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-[2px] bg-light-primary text-light-on-primary text-[12.5px] font-medium cursor-pointer"
                >
                  Add Pattern
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* Destructive Delete Confirmation Modal (Users, Colours, Patterns) */}
      <AnimatePresence>
        {deleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              key="confirm-delete-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-dark-surface/50 backdrop-blur-[2px]"
              onClick={() => setDeleteConfirm(null)}
              aria-hidden="true"
            />
            <motion.div
              key="confirm-delete-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="confirm-delete-title"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.99 }}
              transition={{ duration: 0.22, ease: ARCHITECTURAL_EASE }}
              className="relative z-10 w-full max-w-sm rounded-[2px] bg-light-surface border border-light-outline-variant/85 shadow-[0_24px_60px_rgba(28,28,25,0.18)] p-6 flex flex-col gap-4"
            >
              <div>
                <h3 id="confirm-delete-title" className="font-display text-[22px] font-medium text-light-on-surface">
                  Confirm Removal
                </h3>
                <p className="font-body text-[13.5px] leading-relaxed text-light-on-surface-variant mt-1.5 break-words">
                  Remove{' '}
                  <strong className="font-medium text-light-on-surface">
                    &ldquo;{deleteConfirm.name}&rdquo;
                  </strong>{' '}
                  from the {deleteConfirm.type === 'user' ? 'user register' : deleteConfirm.type === 'colour' ? 'paint colour library' : 'pattern collection'}?
                </p>
              </div>
              <div className="flex justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2 rounded-[2px] border border-light-outline-variant text-[12.5px] font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 rounded-[2px] bg-light-error text-white text-[12.5px] font-medium hover:opacity-90 cursor-pointer"
                >
                  Remove
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
