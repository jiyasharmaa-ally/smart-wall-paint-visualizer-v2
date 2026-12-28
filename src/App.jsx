import { AppProvider, useApp, ROUTES } from './context/AppContext.jsx';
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

function AppRouter() {
  const { route } = useApp();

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

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
