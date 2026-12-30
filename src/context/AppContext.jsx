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
  PROFILE_SETTINGS: 'profile-settings',
  ADMIN: 'admin',
};

const VALID_ROUTES = new Set(Object.values(ROUTES));

export const AUTH_TOKEN_STORAGE_KEY = 'smartwall_token';
export const AUTH_USER_STORAGE_KEY = 'smartwall_user';

function readRouteFromHash() {
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0].split('#')[0];
  if (VALID_ROUTES.has(raw)) return raw;
  return ROUTES.LANDING;
}

function isSafeAvatarUrl(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  );
}

/**
 * Keep only expected, non-sensitive user fields in state and browser storage.
 * Passwords, hashes, and arbitrary extra fields are intentionally excluded.
 */
function sanitizeUser(rawUser) {
  if (!rawUser || typeof rawUser !== 'object' || Array.isArray(rawUser)) {
    return null;
  }

  const sanitized = {};

  const rawId = rawUser.id ?? rawUser._id;
  if (typeof rawId === 'string' && rawId.trim()) {
    sanitized.id = rawId.trim();
  } else if (typeof rawId === 'number' && Number.isFinite(rawId)) {
    sanitized.id = rawId;
  }

  if (typeof rawUser.name === 'string' && rawUser.name.trim()) {
    sanitized.name = rawUser.name.trim();
  }

  if (typeof rawUser.email === 'string' && rawUser.email.trim()) {
    sanitized.email = rawUser.email.trim();
  }

  if (typeof rawUser.role === 'string' && rawUser.role.trim()) {
    sanitized.role = rawUser.role.trim();
  }

  if (isSafeAvatarUrl(rawUser.avatar)) {
    sanitized.avatar = rawUser.avatar.trim();
  }

  if (!sanitized.id && !sanitized.name && !sanitized.email) {
    return null;
  }

  return sanitized;
}

function clearStoredAuth() {
  try {
    localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    localStorage.removeItem(AUTH_USER_STORAGE_KEY);
  } catch {
    // ignore storage access issues
  }
}

/**
 * Restore saved JWT and user from localStorage on startup.
 * Note: Restoring stored values does NOT verify that the token is still valid
 * or accepted by the backend. Server-side session verification will be added
 * in a later task.
 */
function readStoredAuth() {
  try {
    const rawToken = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
    const rawUser = localStorage.getItem(AUTH_USER_STORAGE_KEY);

    if (!rawToken && !rawUser) {
      return { token: null, user: null };
    }

    const token = typeof rawToken === 'string' && rawToken.trim().length > 0
      ? rawToken.trim()
      : null;
    const parsedUser = rawUser ? JSON.parse(rawUser) : null;
    const user = sanitizeUser(parsedUser);

    // Require both a non-empty token and a user object with an email.
    if (!token || !user || !user.email) {
      clearStoredAuth();
      return { token: null, user: null };
    }

    return { token, user };
  } catch {
    clearStoredAuth();
    return { token: null, user: null };
  }
}

export function AppProvider({ children }) {
  const [route, setRoute] = useState(readRouteFromHash);
  const pendingAnchorRef = useRef(false);
  const [authState, setAuthState] = useState(readStoredAuth);
  const [isLoading, setIsLoading] = useState(false);

  const user = authState.user;
  const token = authState.token;
  const isAuthenticated = Boolean(token && user);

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
      if (authState.token && authState.user) {
        localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, authState.token);
        localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(authState.user));
      } else {
        clearStoredAuth();
      }
    } catch {
      // ignore storage quota or access issues
    }
  }, [authState.token, authState.user]);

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

  /**
   * Store an authenticated session (JWT + sanitized user) in state and localStorage.
   */
  const login = useCallback((nextToken, nextUser) => {
    const trimmedToken = typeof nextToken === 'string' ? nextToken.trim() : '';
    const sanitizedUser = sanitizeUser(nextUser);

    if (!trimmedToken) {
      throw new Error('A valid authentication token is required to sign in.');
    }
    if (!sanitizedUser || !sanitizedUser.email) {
      throw new Error('A valid user object with an email is required to sign in.');
    }

    try {
      localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, trimmedToken);
      localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(sanitizedUser));
    } catch {
      // ignore storage quota or access issues
    }

    setAuthState({ token: trimmedToken, user: sanitizedUser });
    setIsLoading(false);
    return sanitizedUser;
  }, []);

  /**
   * Clear authentication state and remove only auth localStorage entries.
   * Saved designs and unrelated application data are preserved.
   */
  const logout = useCallback(() => {
    clearStoredAuth();
    setAuthState({ token: null, user: null });
    setIsLoading(false);
  }, []);

  /**
   * Update the current user object safely. Accepts a partial object, full object,
   * null, or updater function `(prevUser) => nextUser`.
   */
  const updateUser = useCallback((updater) => {
    setAuthState((prev) => {
      if (updater === null) {
        return { token: null, user: null };
      }

      const rawNext =
        typeof updater === 'function'
          ? updater(prev.user)
          : { ...(prev.user || {}), ...updater };

      if (rawNext === null || rawNext === undefined) {
        return { token: null, user: null };
      }

      const sanitizedNext = sanitizeUser(rawNext);
      if (!sanitizedNext) {
        return prev;
      }

      return { token: prev.token, user: sanitizedNext };
    });
  }, []);

  // Backward-compatible alias for existing components still calling setUser().
  const setUser = updateUser;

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
    token,
    isAuthenticated,
    isLoading,
    login,
    logout,
    updateUser,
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
