import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Menu, Search, Bell, ChevronDown, X } from 'lucide-react';
import { useApp, ROUTES } from '../context/AppContext.jsx';
import { ARCHITECTURAL_EASE } from './MotionPrimitives.jsx';

export function AppTopBar({
  breadcrumbs,
  onOpenMobileMenu,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search projects or shades...',
}) {
  const { user, navigate, logout } = useApp();
  const prefersReducedMotion = useReducedMotion();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const menuRef = useRef(null);
  const notificationsRef = useRef(null);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.avatar]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(e.target)) {
        setNotificationsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setProfileOpen(false);
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('click', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const initials = (user?.name || 'SW')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const activeCrumb = breadcrumbs[breadcrumbs.length - 1];
  const ancestorCrumbs = breadcrumbs.slice(0, -1);

  const folioMotion = prefersReducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.12 },
      }
    : {
        initial: { opacity: 0, y: -5 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -3 },
        transition: { duration: 0.22, ease: ARCHITECTURAL_EASE },
      };

  return (
    <header className="sticky top-0 z-20 h-14 sm:h-16 bg-light-surface/94 backdrop-blur-md border-b border-light-outline-variant/60 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Toggle sidebar navigation"
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 border border-light-outline-variant/70 text-light-on-surface hover:border-light-primary hover:text-light-primary shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45"
        >
          <Menu strokeWidth={1.35} className="w-[18px] h-[18px]" aria-hidden="true" />
        </button>

        <nav
          aria-label="Breadcrumb"
          className="flex items-baseline gap-2 min-w-0 overflow-hidden"
        >
          {ancestorCrumbs.map((crumb, idx) => (
            <span
              key={`${crumb.label}-${idx}`}
              className="hidden sm:flex items-baseline gap-2 shrink-0"
            >
              {crumb.route ? (
                <button
                  type="button"
                  onClick={() => navigate(crumb.route)}
                  className="group relative font-body text-[12px] tracking-[0.02em] text-light-on-surface-variant/75 hover:text-light-on-surface transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
                >
                  {crumb.label}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none block h-px origin-left scale-x-0 bg-light-primary/75 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                  />
                </button>
              ) : (
                <span className="font-body text-[12px] tracking-[0.02em] text-light-on-surface-variant/75 whitespace-nowrap">
                  {crumb.label}
                </span>
              )}
              <span
                aria-hidden="true"
                className="text-light-outline-variant text-[11px] select-none"
              >
                /
              </span>
            </span>
          ))}

          {activeCrumb && (
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={activeCrumb.label}
                aria-current="page"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.12 }
                    : { duration: 0.22, ease: ARCHITECTURAL_EASE }
                }
                className="font-headline text-[18px] sm:text-[20px] font-normal tracking-[-0.015em] text-light-on-surface leading-none truncate"
              >
                {activeCrumb.label}
              </motion.span>
            </AnimatePresence>
          )}
        </nav>
      </div>

      <div className="flex items-center gap-3 sm:gap-5 shrink-0">
        {onSearchChange && (
          <div className="relative hidden sm:flex items-center">
            <Search
              strokeWidth={1.35}
              className={`w-[14px] h-[14px] absolute left-0 pointer-events-none transition-colors duration-200 ${
                searchFocused
                  ? 'text-light-primary'
                  : 'text-light-on-surface-variant/70'
              }`}
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="w-44 md:w-52 lg:w-56 xl:w-72 border-b border-light-outline-variant/65 bg-transparent pl-6 pr-6 py-1.5 font-body text-[12.5px] tracking-[0.005em] text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{ scaleX: searchFocused ? 1 : 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.12 }
                  : { duration: 0.28, ease: ARCHITECTURAL_EASE }
              }
              className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] origin-left bg-light-primary"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-0 w-5 h-5 flex items-center justify-center text-light-on-surface-variant hover:text-light-primary cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
              >
                <X strokeWidth={1.5} className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        <div className="relative" ref={notificationsRef}>
          <button
            type="button"
            onClick={() => {
              setNotificationsOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            aria-haspopup="true"
            className={`relative inline-flex items-center justify-center w-9 h-9 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px] ${
              notificationsOpen
                ? 'text-light-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <Bell strokeWidth={1.35} className="w-[17px] h-[17px]" aria-hidden="true" />
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{ scaleX: notificationsOpen ? 1 : 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.12 }
                  : { duration: 0.24, ease: ARCHITECTURAL_EASE }
              }
              className="pointer-events-none absolute bottom-0.5 left-2 right-2 h-[1.5px] origin-center bg-light-primary"
            />
          </button>

          <AnimatePresence>
            {notificationsOpen && (
              <motion.div
                key="notifications-popover"
                role="region"
                aria-label="Notifications panel"
                {...folioMotion}
                className="absolute right-0 mt-3 w-72 max-w-[calc(100vw-2rem)] rounded-[2px] bg-light-surface border border-light-outline-variant/80 shadow-[0_14px_34px_rgba(28,28,25,0.08)] overflow-hidden z-30"
              >
                <div className="px-5 py-3.5 border-b border-light-outline-variant/45 flex items-center justify-between">
                  <span className="font-headline italic text-[16px] font-normal text-light-on-surface">
                    Notifications
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotificationsOpen(false)}
                    aria-label="Close notifications"
                    className="w-6 h-6 flex items-center justify-center text-light-on-surface-variant hover:text-light-primary cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
                  >
                    <X strokeWidth={1.4} className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
                <div className="px-5 py-7">
                  <p className="font-headline text-[15px] text-light-on-surface">
                    All quiet in the studio.
                  </p>
                  <p className="font-body text-[12px] leading-relaxed text-light-on-surface-variant mt-1.5">
                    Project updates and saved palette notices will appear here.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <span
          aria-hidden="true"
          className="hidden sm:block h-4 w-px bg-light-outline-variant/65"
        />

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotificationsOpen(false);
            }}
            aria-expanded={profileOpen}
            aria-haspopup="menu"
            aria-label={`Account menu for ${user?.name || 'account'}`}
            className="group relative flex items-center gap-2.5 py-1 pl-0.5 pr-1 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
          >
            {avatarFailed || !user?.avatar ? (
              <span
                aria-hidden="true"
                className="w-8 h-8 rounded-[2px] bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-[12px] font-medium shrink-0"
              >
                {initials}
              </span>
            ) : (
              <img
                src={user?.avatar}
                alt={user?.name || 'User avatar'}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-8 h-8 rounded-[2px] object-cover ring-1 ring-light-outline-variant/65 shrink-0"
              />
            )}
            <span className="hidden md:inline font-body text-[12.5px] font-medium tracking-[0.01em] text-light-on-surface whitespace-nowrap">
              {user?.name || ''}
            </span>
            <ChevronDown
              strokeWidth={1.35}
              className={`w-3.5 h-3.5 text-light-on-surface-variant transition-transform duration-200 shrink-0 ${
                profileOpen ? 'rotate-180 text-light-primary' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                key="profile-menu"
                role="menu"
                {...folioMotion}
                className="absolute right-0 mt-3 w-56 rounded-[2px] bg-light-surface border border-light-outline-variant/80 shadow-[0_14px_34px_rgba(28,28,25,0.08)] overflow-hidden z-30"
              >
                <div className="px-5 py-3.5 border-b border-light-outline-variant/45">
                  <p className="font-headline text-[15px] font-normal text-light-on-surface truncate">
                    {user?.name || ''}
                  </p>
                  <p className="font-body text-[11.5px] text-light-on-surface-variant truncate mt-0.5">
                    {user?.email || ''}
                  </p>
                </div>

                <div className="px-5 py-1.5 flex flex-col">
                  {user?.role === 'admin' && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate(ROUTES.ADMIN);
                      }}
                      className="group w-full flex items-center justify-between py-2.5 border-b border-light-outline-variant/35 font-body text-[13px] text-light-on-surface hover:text-light-primary cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 focus-visible:ring-inset"
                    >
                      <span className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px]">
                        Admin Console
                      </span>
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 bg-light-primary opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                      />
                    </button>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate(ROUTES.MY_DESIGNS);
                    }}
                    className="group w-full flex items-center justify-between py-2.5 border-b border-light-outline-variant/35 font-body text-[13px] text-light-on-surface hover:text-light-primary cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 focus-visible:ring-inset"
                  >
                    <span className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px]">
                      My Designs
                    </span>
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 bg-light-primary opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    />
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                      navigate(ROUTES.LOGIN);
                    }}
                    className="group w-full flex items-center justify-between py-2.5 font-body text-[13px] text-light-on-surface-variant hover:text-light-error cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 focus-visible:ring-inset"
                  >
                    <span className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px]">
                      Logout
                    </span>
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 bg-light-error opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}


