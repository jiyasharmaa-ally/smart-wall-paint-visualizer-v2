import { useEffect } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, Loader2, LogOut, RefreshCw, ServerCrash, WifiOff } from 'lucide-react';
import { AppProvider, useApp, ROUTES } from './context/AppContext.jsx';
import { ARCHITECTURAL_EASE } from './components/MotionPrimitives.jsx';
import { LandingPage } from './pages/LandingPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { SignUpPage } from './pages/SignUpPage.jsx';
import { UserDashboard } from './pages/UserDashboard.jsx';
import { UploadRoom } from './pages/UploadRoom.jsx';
import { WallSelection } from './pages/WallSelection.jsx';
import PaintPreview from './pages/PaintPreview.jsx';
import VisualizerStudio from './pages/VisualizerStudio.jsx';
import MyDesigns from './pages/MyDesigns.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import { ProfileSettings } from './pages/ProfileSettings.jsx';

const AUTHENTICATED_ROUTES = new Set([
  ROUTES.DASHBOARD,
  ROUTES.UPLOAD,
  ROUTES.WALL_SELECTION,
  ROUTES.PAINT_PREVIEW,
  ROUTES.STUDIO,
  ROUTES.MY_DESIGNS,
  ROUTES.PROFILE_SETTINGS,
]);

const ADMIN_ROUTES = new Set([ROUTES.ADMIN]);

const PROTECTED_ROUTES = new Set([...AUTHENTICATED_ROUTES, ...ADMIN_ROUTES]);

function renderRoute(route) {
  switch (route) {
    case ROUTES.LOGIN:
      return <LoginPage />;
    case ROUTES.SIGNUP:
      return <SignUpPage />;
    case ROUTES.DASHBOARD:
      return <UserDashboard />;
    case ROUTES.UPLOAD:
      return <UploadRoom />;
    case ROUTES.WALL_SELECTION:
      return <WallSelection />;
    case ROUTES.PAINT_PREVIEW:
      return <PaintPreview />;
    case ROUTES.STUDIO:
      return <VisualizerStudio />;
    case ROUTES.MY_DESIGNS:
      return <MyDesigns />;
    case ROUTES.PROFILE_SETTINGS:
      return <ProfileSettings />;
    case ROUTES.ADMIN:
      return <AdminDashboard />;
    case ROUTES.LANDING:
    default:
      return <LandingPage />;
  }
}

const CANVAS_ROUTES = new Set([
  ROUTES.WALL_SELECTION,
  ROUTES.PAINT_PREVIEW,
  ROUTES.STUDIO,
]);

function getVerificationErrorCopy(error) {
  switch (error?.kind) {
    case 'network':
      return {
        eyebrow: 'Connection Interrupted',
        headingStart: 'Unable to verify',
        headingAccent: 'your session.',
        Icon: WifiOff,
      };
    case 'server':
      return {
        eyebrow: 'Server Unavailable',
        headingStart: 'Authentication is',
        headingAccent: 'temporarily down.',
        Icon: ServerCrash,
      };
    case 'invalid_response':
      return {
        eyebrow: 'Unexpected Response',
        headingStart: 'Could not confirm',
        headingAccent: 'your session.',
        Icon: AlertTriangle,
      };
    default:
      return {
        eyebrow: 'Verification Paused',
        headingStart: 'Unable to verify',
        headingAccent: 'your session.',
        Icon: AlertTriangle,
      };
  }
}

function SessionVerificationError({ error, isRetrying, onRetry, onSignOut, onReturnHome }) {
  const { eyebrow, headingStart, headingAccent, Icon } = getVerificationErrorCopy(error);
  const statusCode = typeof error?.status === 'number' && error.status > 0 ? error.status : null;

  return (
    <main className="min-h-screen bg-light-surface text-light-on-surface flex items-center justify-center px-5 py-12 sm:px-8">
      <div
        role="alert"
        aria-live="assertive"
        className="w-full max-w-[540px] bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-[2px] p-7 sm:p-10 flex flex-col gap-7"
      >
        <div className="flex items-start justify-between gap-4 pb-6 border-b border-light-outline-variant/45">
          <div className="flex flex-col gap-3 min-w-0">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-light-on-surface-variant">
              {eyebrow}
              {statusCode ? ` · HTTP ${statusCode}` : ''}
            </p>
            <h1 className="font-display font-medium text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.1] tracking-[-0.02em] text-light-on-surface">
              {headingStart}{' '}
              <em className="italic font-normal text-light-primary">{headingAccent}</em>
            </h1>
          </div>

          <div
            aria-hidden="true"
            className="w-11 h-11 rounded-[2px] border border-light-outline-variant/65 bg-light-surface-container-low flex items-center justify-center text-light-primary shrink-0"
          >
            <Icon strokeWidth={1.5} className="w-5 h-5" />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <p className="rounded-[2px] border border-light-error/25 bg-light-error-container/45 text-light-on-error-container px-4 py-3 font-body text-[13.5px] leading-[1.55]">
            {error?.message ||
              'Unable to reach the authentication server right now. Please try again.'}
          </p>

          <p className="font-body font-light text-[14px] leading-[1.6] text-light-on-surface-variant">
            Your saved session has been kept on this device. Protected pages remain locked until
            your account can be verified with the server.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onRetry}
            disabled={isRetrying}
            className="inline-flex items-center justify-center gap-2 rounded-[2px] bg-light-primary text-light-on-primary px-5 py-2.5 font-label text-[12px] font-semibold uppercase tracking-[0.12em] hover:bg-light-primary-container transition-colors cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
          >
            {isRetrying ? (
              <>
                <Loader2 strokeWidth={1.8} className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                <span>Retrying…</span>
              </>
            ) : (
              <>
                <RefreshCw strokeWidth={1.6} className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Retry Connection</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center justify-center gap-2 rounded-[2px] border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2.5 font-label text-[12px] font-semibold uppercase tracking-[0.12em] text-light-on-surface-variant hover:border-light-error hover:text-light-error transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <LogOut strokeWidth={1.6} className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>

        <div className="pt-4 border-t border-light-outline-variant/40 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onReturnHome}
            className="font-label text-[11.5px] font-semibold uppercase tracking-[0.12em] text-light-on-surface-variant hover:text-light-on-surface transition-colors cursor-pointer rounded-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            Return to Home
          </button>
          <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface-variant/80">
            Smart Wall Studio
          </span>
        </div>
      </div>
    </main>
  );
}

function AppRouter() {
  const {
    route,
    pendingAnchorRef,
    isAuthenticated,
    isLoading,
    sessionError,
    retrySessionVerification,
    logout,
    user,
    navigate,
  } = useApp();
  const isCanvasRoute = CANVAS_ROUTES.has(route);
  const requiresAuth = PROTECTED_ROUTES.has(route);
  const requiresAdmin = ADMIN_ROUTES.has(route);
  const isAdmin = user?.role === 'admin';

  const hasVerificationError = Boolean(sessionError);
  const shouldBlockForVerificationError = requiresAuth && hasVerificationError;
  const shouldBlockForLoading = requiresAuth && isLoading && !hasVerificationError;
  const shouldRedirectToLogin =
    !isLoading && !hasVerificationError && requiresAuth && !isAuthenticated;
  const shouldRedirectToDashboard =
    !isLoading && !hasVerificationError && requiresAdmin && isAuthenticated && !isAdmin;

  useEffect(() => {
    if (shouldRedirectToLogin) {
      navigate(ROUTES.LOGIN);
    } else if (shouldRedirectToDashboard) {
      navigate(ROUTES.DASHBOARD);
    }
  }, [shouldRedirectToLogin, shouldRedirectToDashboard, navigate]);

  const handleExitComplete = () => {
    if (!pendingAnchorRef.current) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    pendingAnchorRef.current = false;
  };

  const handleVerificationSignOut = () => {
    logout();
    navigate(ROUTES.LOGIN);
  };

  let routeContent;
  if (shouldBlockForVerificationError) {
    routeContent = (
      <SessionVerificationError
        error={sessionError}
        isRetrying={isLoading}
        onRetry={retrySessionVerification}
        onSignOut={handleVerificationSignOut}
        onReturnHome={() => navigate(ROUTES.LANDING)}
      />
    );
  } else if (shouldBlockForLoading) {
    routeContent = (
      <div
        role="status"
        aria-live="polite"
        className="min-h-screen bg-light-background text-light-on-surface-variant flex items-center justify-center font-body text-[14px]"
      >
        Loading workspace…
      </div>
    );
  } else if (shouldRedirectToLogin || shouldRedirectToDashboard) {
    routeContent = null;
  } else {
    routeContent = renderRoute(route);
  }

  return (
    <AnimatePresence mode="wait" initial={false} onExitComplete={handleExitComplete}>
      <motion.div
        key={route}
        initial={isCanvasRoute ? { opacity: 0 } : { opacity: 0, y: 6 }}
        animate={isCanvasRoute ? { opacity: 1 } : { opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: isCanvasRoute ? 0.2 : 0.24, ease: ARCHITECTURAL_EASE }}
      >
        {routeContent}
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <AppRouter />
      </AppProvider>
    </MotionConfig>
  );
}
