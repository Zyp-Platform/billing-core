/**
 * App.tsx - billing-core SPA main application
 *
 * This file provides both:
 * 1. Standalone routing for development (BrowserRouter)
 * 2. Shell integration via exported dashboard components
 */

import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@zyp/auth-store';

// Dashboard entry points
import { PublicHome, UserHome, AdminHome } from './dashboards';
import type { DashboardProps } from './dashboards/types';

// Legacy pages for backward compatibility
import { UserAccountPage } from './pages/UserAccountPage';

/**
 * DashboardWrapper - Bridges React Router to DashboardProps
 */
function DashboardWrapper({ Dashboard }: { Dashboard: React.ComponentType<DashboardProps> }) {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const handleNavigate = (path: string) => {
    navigate(path);
  };

  // Map auth store user to DashboardUser format
  const dashboardUser = user ? {
    id: user.id,
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    displayName: user.displayName || `${user.firstName || ''} ${user.lastName || ''}`.trim(),
    email: user.email,
    avatarUrl: user.avatarUrl,
    role: {
      name: user.role?.name || 'user',
      id: user.role?.id,
    },
  } : null;

  return (
    <Dashboard
      user={dashboardUser}
      onNavigate={handleNavigate}
      theme="light"
      communityId={undefined}
    />
  );
}

/**
 * App - Standalone SPA for development
 */
export default function App() {
  const { user } = useAuthStore();
  const userRole = user?.role?.name;

  return (
    <BrowserRouter>
      <Routes>
        {/* Core SPA Routes - New route structure */}
        <Route
          path="/core/billing-core/public"
          element={<DashboardWrapper Dashboard={PublicHome} />}
        />
        <Route
          path="/core/billing-core/user"
          element={<DashboardWrapper Dashboard={UserHome} />}
        />
        <Route
          path="/core/billing-core/user/*"
          element={<DashboardWrapper Dashboard={UserHome} />}
        />
        <Route
          path="/core/billing-core/admin"
          element={<DashboardWrapper Dashboard={AdminHome} />}
        />
        <Route
          path="/core/billing-core/admin/*"
          element={<DashboardWrapper Dashboard={AdminHome} />}
        />

        {/* Legacy Routes - Redirect to new structure */}
        <Route
          path="/"
          element={
            <Navigate
              to={userRole === 'admin' ? '/core/billing-core/admin' : '/core/billing-core/user'}
              replace
            />
          }
        />
        <Route path="/credit" element={<Navigate to="/core/billing-core/user" replace />} />
        <Route path="/account" element={<Navigate to="/core/billing-core/user" replace />} />
        <Route path="/admin/dashboard" element={<Navigate to="/core/billing-core/admin" replace />} />
        <Route path="/admin/user/:userId" element={<Navigate to="/core/billing-core/admin" replace />} />

        {/* Backward compatibility - legacy user account page */}
        <Route
          path="/legacy/account"
          element={
            <UserAccountPage
              userRole={userRole as 'admin' | 'user' | null}
              currentUser={user?.id || ''}
            />
          }
        />

        {/* Catch-all - redirect to appropriate dashboard */}
        <Route
          path="*"
          element={
            <Navigate
              to={user ? '/core/billing-core/user' : '/core/billing-core/public'}
              replace
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

// Named exports for Module Federation
export { PublicHome, UserHome, AdminHome };
