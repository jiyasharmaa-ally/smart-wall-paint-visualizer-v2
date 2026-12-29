import { MotionConfig, AnimatePresence, motion } from 'motion/react';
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

function AppRouter() {
  const { route, pendingAnchorRef } = useApp();
  const isCanvasRoute = CANVAS_ROUTES.has(route);

  const handleExitComplete = () => {
    if (!pendingAnchorRef.current) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    pendingAnchorRef.current = false;
  };

  return (
    <AnimatePresence mode="wait" initial={false} onExitComplete={handleExitComplete}>
      <motion.div
        key={route}
        initial={isCanvasRoute ? { opacity: 0 } : { opacity: 0, y: 6 }}
        animate={isCanvasRoute ? { opacity: 1 } : { opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: isCanvasRoute ? 0.2 : 0.24, ease: ARCHITECTURAL_EASE }}
      >
        {renderRoute(route)}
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
