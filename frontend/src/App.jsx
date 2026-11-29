import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ProtectedRoute from './routes/ProtectedRoute';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';

// Super Admin Pages
import SuperAdminDashboard from './pages/superadmin/SuperAdminDashboard';
import TenantManagement from './pages/superadmin/TenantManagement';

// Tenant Admin Pages
import TenantAdminDashboard from './pages/tenantadmin/TenantAdminDashboard';
import UserManagement from './pages/tenantadmin/UserManagement';
import UserProfile from './pages/tenantadmin/UserProfile';
function App() {
  const { isAuthenticated, role } = useSelector((state) => state.auth);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Route */}
        <Route path="/login" element={
          isAuthenticated
            ? <Navigate to={role === 'SUPER_ADMIN'
              ? '/superadmin'
              : '/tenantadmin'} replace />
            : <LoginPage />
        } />

        {/* Super Admin Routes */}
        <Route path="/superadmin" element={
          <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
            <SuperAdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/superadmin/tenants" element={
          <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
            <TenantManagement />
          </ProtectedRoute>
        } />

        {/* Tenant Admin Routes */}
        <Route path="/tenantadmin" element={
          <ProtectedRoute allowedRoles={['TENANT_ADMIN', 'TENANT_USER']}>
            <TenantAdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/tenantadmin/users" element={
          <ProtectedRoute allowedRoles={['TENANT_ADMIN', 'TENANT_USER']}>
            <UserManagement />
          </ProtectedRoute>
        } />
        import UserProfile from './pages/tenantadmin/UserProfile';


        <Route path="/tenantadmin/profile" element={
          <ProtectedRoute allowedRoles={['TENANT_USER']}>
            <UserProfile />
          </ProtectedRoute>
        } />
        {/* Default redirect */}
        <Route path="/" element={
          <Navigate to={
            isAuthenticated
              ? role === 'SUPER_ADMIN'
                ? '/superadmin'
                : '/tenantadmin'
              : '/login'
          } replace />
        } />

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;