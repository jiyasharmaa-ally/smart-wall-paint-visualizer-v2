import { useState, useEffect, useRef } from 'react';
import { Menu, Search, Bell, ChevronDown } from 'lucide-react';
import { useApp, ROUTES } from '../context/AppContext.jsx';

export function AppTopBar({
  breadcrumbs,
  onOpenMobileMenu,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search projects or shades...',
}) {
  const { user, navigate } = useApp();
  const [profileOpen, setProfileOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('click', handleOutside);
    return () => document.removeEventListener('click', handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-md sm:px-gutter-lg py-gutter-sm flex items-center justify-between gap-gutter-md">
      <div className="flex items-center gap-gutter-md min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Toggle sidebar navigation"
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant shrink-0"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>

        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-gutter-xs font-body text-body-sm text-light-on-surface-variant truncate"
        >
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <span key={`${crumb.label}-${idx}`} className="flex items-center gap-gutter-xs">
                {idx > 0 && <span aria-hidden="true">/</span>}
                {crumb.route && !isLast ? (
                  <button
                    type="button"
                    onClick={() => navigate(crumb.route)}
                    className="hover:text-light-on-surface transition-colors duration-state-change"
                  >
                    {crumb.label}
                  </button>
                ) : (
                  <span
                    className={
                      isLast
                        ? 'font-label text-label-md text-light-on-surface'
                        : 'hidden sm:inline'
                    }
                  >
                    {crumb.label}
                  </span>
                )}
              </span>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-gutter-sm sm:gap-gutter-md shrink-0">
        {onSearchChange && (
          <div className="relative hidden sm:flex items-center">
            <Search
              className="w-4 h-4 text-light-on-surface-variant absolute left-gutter-md pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="w-52 md:w-64 rounded-full border border-light-outline-variant bg-light-surface-container-low pl-10 pr-gutter-md py-gutter-xs font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
            />
          </div>
        )}

        <button
          type="button"
          aria-label="Notifications"
          className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-state-change"
        >
          <Bell className="w-5 h-5" aria-hidden="true" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-light-primary" />
        </button>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            aria-expanded={profileOpen}
            aria-haspopup="true"
            className="flex items-center gap-gutter-sm rounded-full p-gutter-xs pr-gutter-sm border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low transition-colors duration-state-change"
          >
            <img
              src={user.avatar}
              alt={user.name}
              className="w-8 h-8 rounded-full object-cover"
            />
            <span className="hidden md:inline font-label text-label-md text-light-on-surface">
              {user.name}
            </span>
            <ChevronDown
              className="w-4 h-4 text-light-on-surface-variant"
              aria-hidden="true"
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-gutter-xs w-48 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-md p-gutter-xs flex flex-col gap-gutter-xs z-30">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate(ROUTES.ADMIN);
                }}
                className="text-left rounded-md px-gutter-md py-gutter-xs font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low"
              >
                Admin Console
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate(ROUTES.MY_DESIGNS);
                }}
                className="text-left rounded-md px-gutter-md py-gutter-xs font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low"
              >
                My Designs
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate(ROUTES.LOGIN);
                }}
                className="text-left rounded-md px-gutter-md py-gutter-xs font-body text-body-sm text-light-error hover:bg-light-error-container"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
