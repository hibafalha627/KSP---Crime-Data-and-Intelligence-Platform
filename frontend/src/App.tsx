import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import NetworkGraphPage from './pages/NetworkGraphPage';
import HotspotMapPage from './pages/HotspotMapPage';
import AiAssistantPage from './pages/AiAssistantPage';
import CaseSearchPage from './pages/CaseSearchPage';
import CaseDetailPage from './pages/CaseDetailPage';
import { useAuthStore } from './store/authStore';

function App() {
  const token = useAuthStore((state) => state.token);

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/dashboard" element={token ? <DashboardPage /> : <Navigate to="/login" replace />} />
      <Route path="/analytics" element={token ? <AnalyticsDashboard /> : <Navigate to="/login" replace />} />
      <Route path="/network" element={token ? <NetworkGraphPage /> : <Navigate to="/login" replace />} />
      <Route path="/map" element={token ? <HotspotMapPage /> : <Navigate to="/login" replace />} />
      <Route path="/assistant" element={token ? <AiAssistantPage /> : <Navigate to="/login" replace />} />
      <Route path="/search" element={token ? <CaseSearchPage /> : <Navigate to="/login" replace />} />
      <Route path="/cases/:id" element={token ? <CaseDetailPage /> : <Navigate to="/login" replace />} />
      <Route path="/*" element={<Navigate to={token ? '/dashboard' : '/login'} replace />} />
    </Routes>
  );
}

export default App;
