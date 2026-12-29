import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import {
  IMAGES,
  INITIAL_PROJECTS,
  DASHBOARD_RECENT_PROJECTS,
  INITIAL_ADMIN_USERS,
  INITIAL_ADMIN_COLOURS,
  INITIAL_ADMIN_PATTERNS,
} from '../data/mockData.js';

const AppContext = createContext(null);

export const ROUTES = {
  LANDING: 'landing',
  LOGIN: 'login',
  SIGNUP: 'signup',
  DASHBOARD: 'dashboard',
  UPLOAD: 'upload',
  WALL_SELECTION: 'wall-selection',
  PAINT_PREVIEW: 'paint-preview',
  STUDIO: 'studio',
  MY_DESIGNS: 'my-designs',
  ADMIN: 'admin',
};

const VALID_ROUTES = new Set(Object.values(ROUTES));

function readRouteFromHash() {
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0].split('#')[0];
  if (VALID_ROUTES.has(raw)) return raw;
  return ROUTES.LANDING;
}

export function AppProvider({ children }) {
  const [route, setRoute] = useState(readRouteFromHash);
  const pendingAnchorRef = useRef(false);
  const [user, setUser] = useState({
    name: 'Elena Vance',
    email: 'elena@atelierstudio.com',
    role: 'Designer',
    avatar: IMAGES.avatarDesigner,
  });

  // Shared active project workflow state (Upload -> Wall Selection -> Paint Preview)
  const [activeProject, setActiveProject] = useState({
    name: 'Living Room Makeover',
    roomType: 'Living Room',
    image: IMAGES.livingWarm,
    filename: 'living_room_daylight.jpg',
    dimensions: '3840 × 2160 px',
    filesize: '4.2 MB',
    selectedColour: { name: 'Sage Mist', hex: '#A3B09A' },
    finish: 'Matte',
  });

  // Persistent design collections (in-memory + localStorage cache)
  const [designs, setDesigns] = useState(() => {
    try {
      const saved = localStorage.getItem('smartwall_designs');
      if (!saved) return INITIAL_PROJECTS;
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return INITIAL_PROJECTS;
      const fallbackById = new Map(INITIAL_PROJECTS.map((p) => [p.id, p.img]));
      return parsed.map((item) => {
        if (typeof item?.img === 'string' && item.img.includes('googleusercontent.com')) {
          return {
            ...item,
            img: fallbackById.get(item.id) || IMAGES.livingWarm,
          };
        }
        return item;
      });
    } catch {
      return INITIAL_PROJECTS;
    }
  });

  const [recentProjects, setRecentProjects] = useState(DASHBOARD_RECENT_PROJECTS);
  const [adminUsers, setAdminUsers] = useState(INITIAL_ADMIN_USERS);
  const [adminColours, setAdminColours] = useState(INITIAL_ADMIN_COLOURS);
  const [adminPatterns, setAdminPatterns] = useState(INITIAL_ADMIN_PATTERNS);
  const [systemSettings, setSystemSettings] = useState({
    platformName: 'Smart Wall Paint Visualizer',
    maxUploadMb: 10,
    supportedFormats: 'JPG, JPEG, PNG',
    defaultFinish: 'Matte',
  });

  useEffect(() => {
    try {
      localStorage.setItem('smartwall_designs', JSON.stringify(designs));
    } catch {
      // ignore storage quota issues
    }
  }, [designs]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(readRouteFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextRoute, anchorId = null) => {
    const isSameRoute = nextRoute === route;
    pendingAnchorRef.current = Boolean(anchorId);
    setRoute(nextRoute);
    const nextHash = `#/${nextRoute}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    if (anchorId) {
      const delay = isSameRoute ? 40 : 300;
      requestAnimationFrame(() => {
        setTimeout(() => {
          const el = document.getElementById(anchorId);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, delay);
      });
    } else if (isSameRoute) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [route]);

  const saveCurrentDesign = useCallback((overrides = {}) => {
    const name = overrides.name || activeProject.name || 'Untitled Room';
    const colour = overrides.colour || activeProject.selectedColour.name;
    const hex = overrides.hex || activeProject.selectedColour.hex;
    const finish = overrides.finish || activeProject.finish || 'Matte';
    const img = overrides.img || activeProject.image;
    const room = overrides.room || activeProject.roomType || 'Living Room';

    const todayLabel = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });

    const newDesign = {
      id: Date.now(),
      name,
      room,
      colour,
      hex,
      finish,
      created: todayLabel,
      modified: 'Just now',
      sortDate: Date.now(),
      fav: false,
      img,
    };

    setDesigns((prev) => [newDesign, ...prev]);
    return newDesign;
  }, [activeProject]);

  const value = {
    route,
    navigate,
    pendingAnchorRef,
    user,
    setUser,
    activeProject,
    setActiveProject,
    designs,
    setDesigns,
    recentProjects,
    setRecentProjects,
    saveCurrentDesign,
    adminUsers,
    setAdminUsers,
    adminColours,
    setAdminColours,
    adminPatterns,
    setAdminPatterns,
    systemSettings,
    setSystemSettings,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
