import {
  PaintRoller,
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

export function AppSidebar({
  activeKey,
  mobileOpen,
  onCloseMobile,
  onFavouritesClick,
  onHelpClick,
  onSettingsClick,
}) {
  const { navigate } = useApp();

  const navItems = [
    {
      key: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      action: () => navigate(ROUTES.DASHBOARD),
    },
    {
      key: 'upload',
      label: 'New Project',
      icon: SquarePlus,
      action: () => navigate(ROUTES.UPLOAD),
    },
    {
      key: 'my-designs',
      label: 'My Designs',
      icon: Bookmark,
      action: () => navigate(ROUTES.MY_DESIGNS),
    },
    {
      key: 'colours',
      label: 'Explore Colours',
      icon: Palette,
      action: () => navigate(ROUTES.PAINT_PREVIEW),
    },
    {
      key: 'favourites',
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
    {
      key: 'settings',
      label: 'Profile & Settings',
      icon: Settings,
      action: () => {
        if (onSettingsClick) {
          onSettingsClick();
        } else {
          navigate(ROUTES.ADMIN);
        }
      },
    },
    {
      key: 'admin',
      label: 'Admin Console',
      icon: ShieldCheck,
      action: () => navigate(ROUTES.ADMIN),
    },
    {
      key: 'help',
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

  const renderLinks = (closeOnClick = false) => (
    <nav className="flex flex-col gap-gutter-xs" aria-label="Dashboard navigation">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeKey === item.key;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              item.action();
              if (closeOnClick && onCloseMobile) onCloseMobile();
            }}
            aria-current={isActive ? 'page' : undefined}
            className={
              isActive
                ? 'flex items-center gap-gutter-md rounded-full bg-light-surface-variant text-light-on-surface-variant px-gutter-md py-gutter-sm font-label text-label-lg text-left'
                : 'flex items-center gap-gutter-md rounded-full text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface px-gutter-md py-gutter-sm font-label text-label-lg transition-colors duration-state-change text-left'
            }
          >
            <Icon
              className={`w-5 h-5 shrink-0 ${isActive ? 'text-light-primary' : ''}`}
              aria-hidden="true"
            />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        aria-label="Dashboard sidebar"
        className="hidden lg:flex lg:w-64 lg:shrink-0 min-h-screen flex-col justify-between bg-light-surface-container-lowest border-r border-light-outline-variant p-gutter-md"
      >
        <div className="flex flex-col gap-gutter-lg">
          <button
            type="button"
            onClick={() => navigate(ROUTES.LANDING)}
            className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <PaintRoller className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="flex flex-col">
              <span className="font-headline text-title-md text-light-on-surface leading-tight">
                Smart Wall
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant leading-tight">
                Paint Visualizer
              </span>
            </div>
          </button>

          {renderLinks(false)}
        </div>

        <div className="pt-gutter-md border-t border-light-outline-variant">
          <button
            type="button"
            onClick={() => navigate(ROUTES.LOGIN)}
            className="w-full flex items-center gap-gutter-md rounded-full text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container px-gutter-md py-gutter-sm font-label text-label-lg transition-colors duration-state-change"
          >
            <LogOut className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-dark-surface/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-64 max-w-[80vw] bg-light-surface-container-lowest min-h-screen p-gutter-md flex flex-col justify-between z-10 border-r border-light-outline-variant">
            <div className="flex flex-col gap-gutter-lg">
              <div className="flex items-center justify-between">
                <span className="font-headline text-title-md text-light-on-surface">
                  Smart Wall
                </span>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close navigation"
                  className="w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
              {renderLinks(true)}
            </div>
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                navigate(ROUTES.LOGIN);
              }}
              className="flex items-center gap-gutter-md rounded-full px-gutter-md py-gutter-sm font-label text-label-lg text-light-error hover:bg-light-error-container"
            >
              <LogOut className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
