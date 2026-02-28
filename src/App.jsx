import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import CitizenDashboard from './pages/CitizenDashboard';
import ReportWaste from './pages/ReportWaste';
import WorkerDashboard from './pages/WorkerDashboard';
import ResolveReport from './pages/ResolveReport';
import Leaderboard from './pages/Leaderboard';
import AdminDashboard from './pages/AdminDashboard';
import PredictiveMap from './pages/PredictiveMap';

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex-center" style={{ minHeight: '100vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    // Redirect to the user's default dashboard
    const defaultRoutes = {
      citizen: '/citizen',
      worker: '/worker',
      admin: '/admin',
    };
    return <Navigate to={defaultRoutes[role] || '/login'} replace />;
  }

  return children;
}

function AppRoutes() {
  const { isAuthenticated, role } = useAuth();

  const getDefaultRoute = () => {
    if (!isAuthenticated) return '/login';
    const routes = { citizen: '/citizen', worker: '/worker', admin: '/admin' };
    return routes[role] || '/login';
  };

  return (
    <>
      {isAuthenticated && <Navbar />}
      <Routes>
        <Route path="/login" element={isAuthenticated ? <Navigate to={getDefaultRoute()} replace /> : <Login />} />

        {/* Citizen Routes */}
        <Route path="/citizen" element={<ProtectedRoute allowedRoles={['citizen']}><CitizenDashboard /></ProtectedRoute>} />
        <Route path="/citizen/report" element={<ProtectedRoute allowedRoles={['citizen']}><ReportWaste /></ProtectedRoute>} />

        {/* Worker Routes */}
        <Route path="/worker" element={<ProtectedRoute allowedRoles={['worker']}><WorkerDashboard /></ProtectedRoute>} />
        <Route path="/worker/resolve" element={<ProtectedRoute allowedRoles={['worker']}><ResolveReport /></ProtectedRoute>} />

        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />

        {/* Shared Routes */}
        <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />
        <Route path="/predictions" element={<ProtectedRoute><PredictiveMap /></ProtectedRoute>} />

        {/* Default */}
        <Route path="*" element={<Navigate to={getDefaultRoute()} replace />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
