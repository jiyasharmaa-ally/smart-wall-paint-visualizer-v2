import { useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  LayoutDashboard,
  SquarePlus,
  Bookmark,
  Palette,
  Heart,
  Settings,
  HelpCircle,
  LogOut,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useApp, ROUTES } from '../context/AppContext.jsx';
import { ARCHITECTURAL_EASE, INTERACTION_EASE } from './MotionPrimitives.jsx';

export function AppSidebar({
  activeKey,
  mobileOpen,
  onCloseMobile,
  onFavouritesClick,
  onHelpClick,
  onSettingsClick,
}) {
  const { navigate, user, logout } = useApp();
  const isAdmin = user?.role === 'admin';
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onCloseMobile) {
        onCloseMobile();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  const primaryItems = [
    {
      key: 'dashboard',
      index: '01',
      label: 'Dashboard',
      icon: LayoutDashboard,
      action: () => navigate(ROUTES.DASHBOARD),
    },
    {
      key: 'upload',
      index: '02',
      label: 'New Project',
      icon: SquarePlus,
      action: () => navigate(ROUTES.UPLOAD),
    },
    {
      key: 'my-designs',
      index: '03',
      label: 'My Designs',
      icon: Bookmark,
      action: () => navigate(ROUTES.MY_DESIGNS),
    },
    {
      key: 'colours',
      index: '04',
      label: 'Explore Colours',
      icon: Palette,
      action: () => navigate(ROUTES.PAINT_PREVIEW),
    },
    {
      key: 'favourites',
      index: '05',
      label: 'Favourites',
      icon: Heart,
      action: () => {
        if (onFavouritesClick) {
          onFavouritesClick();
        } else {
          navigate(ROUTES.MY_DESIGNS);
        }
      },
    },
  ];

  const secondaryItems = [
    {
      key: 'settings',
      index: '06',
      label: 'Profile & Settings',
      icon: Settings,
      action: () => {
        if (onSettingsClick) {
          onSettingsClick();
        } else if (isAdmin) {
          navigate(ROUTES.ADMIN);
        } else {
          navigate(ROUTES.DASHBOARD);
        }
      },
    },
    ...(isAdmin
      ? [
          {
            key: 'admin',
            index: '07',
            label: 'Admin Console',
            icon: ShieldCheck,
            action: () => navigate(ROUTES.ADMIN),
          },
        ]
      : []),
    {
      key: 'help',
      index: isAdmin ? '08' : '07',
      label: 'Help & Support',
      icon: HelpCircle,
      action: () => {
        if (onHelpClick) {
          onHelpClick();
        } else {
          navigate(ROUTES.LANDING, 'how-it-works');
        }
      },
    },
  ];

  const renderItem = (item, closeOnClick, scope, orderIdx) => {
    const Icon = item.icon;
    const isActive = activeKey === item.key;
    const isMobile = scope === 'mobile';

    const rowContent = (
      <button
        type="button"
        onClick={() => {
          item.action();
          if (closeOnClick && onCloseMobile) onCloseMobile();
        }}
        aria-current={isActive ? 'page' : undefined}
        className={`group relative w-full min-h-[42px] flex items-center justify-between gap-3 py-2 px-1 text-left border-b border-light-outline-variant/40 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 focus-visible:ring-inset ${
          isActive
            ? 'text-light-on-surface'
            : 'text-light-on-surface-variant hover:text-light-on-surface'
        }`}
      >
        <span className="flex items-baseline gap-3 min-w-0">
          <span
            aria-hidden="true"
            className={`font-mono text-[10px] tracking-[0.12em] tabular-nums shrink-0 transition-colors duration-200 ${
              isActive
                ? 'text-light-primary font-medium'
                : 'text-light-on-surface-variant/45 group-hover:text-light-primary/80'
            }`}
          >
            {item.index}
          </span>

          <span
            className={`truncate transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isActive
                ? 'font-headline italic font-normal text-[16px] leading-tight tracking-[-0.005em] text-light-on-surface'
                : 'font-body text-[13.5px] font-normal leading-tight tracking-[0.005em] group-hover:translate-x-[3px]'
            }`}
          >
            {item.label}
          </span>
        </span>

        <Icon
          strokeWidth={isActive ? 1.65 : 1.3}
          aria-hidden="true"
          className={`w-[15px] h-[15px] shrink-0 transition-all duration-200 ${
            isActive
              ? 'text-light-primary opacity-100'
              : 'text-light-on-surface-variant/45 opacity-70 group-hover:opacity-100 group-hover:text-light-on-surface'
          }`}
        />

        {/* Subtle ink rule that sweeps from left on hover */}
        {!isActive && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-px left-0 right-0 h-px origin-left scale-x-0 bg-light-on-surface/35 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
          />
        )}

        {/* Shared-layout terracotta ruling line for the active index entry */}
        {isActive && (
          <motion.span
            layoutId={`atelier-index-rule-${scope}`}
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

    if (isMobile && !prefersReducedMotion) {
      return (
        <motion.div
          key={item.key}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            duration: 0.3,
            delay: 0.06 + orderIdx * 0.028,
            ease: ARCHITECTURAL_EASE,
          }}
        >
          {rowContent}
        </motion.div>
      );
    }

    return <div key={item.key}>{rowContent}</div>;
  };

  const renderLinks = (closeOnClick = false, scope = 'desktop') => (
    <nav className="flex flex-col" aria-label="Dashboard navigation">
      <div className="flex flex-col border-t border-light-outline-variant/40">
        {primaryItems.map((item, idx) => renderItem(item, closeOnClick, scope, idx))}
      </div>

      <div className="mt-5">
        <div className="flex flex-col border-t border-light-outline-variant/40">
          {secondaryItems.map((item, idx) =>
            renderItem(item, closeOnClick, scope, primaryItems.length + idx)
          )}
        </div>
      </div>
    </nav>
  );

  return (
    <>
      {/* Desktop Editorial Navigation Index */}
      <aside
        aria-label="Dashboard sidebar"
        className="hidden lg:flex lg:w-[248px] xl:w-[264px] lg:shrink-0 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:overflow-x-hidden flex-col justify-between bg-light-surface-container-low/60 border-r border-light-outline-variant/60"
      >
        <div className="flex flex-col">
          {/* Brand Lockup — aligned precisely to 64px top bar hairline */}
          <div className="h-16 shrink-0 px-6 flex items-center border-b border-light-outline-variant/55">
            <button
              type="button"
              onClick={() => navigate(ROUTES.LANDING)}
              className="group flex items-center gap-3 text-left py-1 -ml-1 px-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
            >
              <span
                aria-hidden="true"
                className="w-2.5 h-2.5 bg-light-primary shrink-0 inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-90"
              />
              <span className="font-headline text-[19px] font-medium tracking-[-0.015em] text-light-on-surface leading-none whitespace-nowrap">
                Smart Wall
              </span>
            </button>
          </div>

          <div className="px-6 py-5">
            {renderLinks(false, 'desktop')}
          </div>
        </div>

        <div className="shrink-0 px-6 py-4 border-t border-light-outline-variant/45">
          <button
            type="button"
            onClick={() => {
              logout();
              navigate(ROUTES.LOGIN);
            }}
            className="group relative w-full min-h-[38px] flex items-center justify-between py-1.5 text-left text-light-on-surface-variant hover:text-light-primary cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
          >
            <span className="font-body text-[13px] font-normal tracking-[0.01em] whitespace-nowrap transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px]">
              Logout
            </span>
            <LogOut
              strokeWidth={1.35}
              className="w-[15px] h-[15px] shrink-0 opacity-70 transition-all duration-200 group-hover:opacity-100"
              aria-hidden="true"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 right-0 h-px origin-left scale-x-0 bg-light-primary/70 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
            />
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              key="sidebar-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.12 }
                  : { duration: 0.24, ease: INTERACTION_EASE }
              }
              className="fixed inset-0 bg-dark-surface/45 backdrop-blur-[2px]"
              onClick={onCloseMobile}
              aria-hidden="true"
            />

            <motion.div
              key="sidebar-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              initial={prefersReducedMotion ? { opacity: 0 } : { x: '-100%' }}
              animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { x: '-100%' }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.12 }
                  : { duration: 0.32, ease: ARCHITECTURAL_EASE }
              }
              className="relative z-10 w-[280px] max-w-[85vw] h-full bg-light-surface border-r border-light-outline-variant/75 flex flex-col justify-between shadow-[12px_0_40px_rgba(28,28,25,0.1)] will-change-transform"
            >
              <div className="flex flex-col min-h-0 flex-1">
                <div className="h-14 sm:h-16 shrink-0 px-6 flex items-center justify-between border-b border-light-outline-variant/55">
                  <button
                    type="button"
                    onClick={() => {
                      navigate(ROUTES.LANDING);
                      if (onCloseMobile) onCloseMobile();
                    }}
                    className="flex items-center gap-3 text-left py-1 -ml-1 px-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45 rounded-[2px]"
                  >
                    <span
                      aria-hidden="true"
                      className="w-2.5 h-2.5 bg-light-primary shrink-0 inline-block"
                    />
                    <span className="font-headline text-[19px] font-medium tracking-[-0.015em] text-light-on-surface leading-none whitespace-nowrap">
                      Smart Wall
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onCloseMobile}
                    aria-label="Close navigation"
                    className="w-10 h-10 flex items-center justify-center border border-light-outline-variant/65 text-light-on-surface hover:border-light-primary hover:text-light-primary cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45"
                  >
                    <X strokeWidth={1.35} className="w-[18px] h-[18px]" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-5">
                  {renderLinks(true, 'mobile')}
                </div>
              </div>

              <div className="shrink-0 px-6 py-4 border-t border-light-outline-variant/50">
                <button
                  type="button"
                  onClick={() => {
                    if (onCloseMobile) onCloseMobile();
                    logout();
                    navigate(ROUTES.LOGIN);
                  }}
                  className="w-full min-h-[44px] flex items-center justify-between py-2 text-light-on-surface-variant hover:text-light-primary cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/45"
                >
                  <span className="font-body text-[14px] font-normal whitespace-nowrap">
                    Logout
                  </span>
                  <LogOut strokeWidth={1.35} className="w-[16px] h-[16px] shrink-0" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}


