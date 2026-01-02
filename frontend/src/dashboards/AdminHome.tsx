/**
 * AdminHome - Platform administration dashboard
 *
 * Core SPA entry point for billing-core.
 * Displayed when user is authenticated with admin/super_admin role.
 */

import { useNavigate } from 'react-router-dom';
import type { DashboardProps } from './types';
import { AdminDashboard } from '@/components/AdminDashboard';

export function AdminHome({ user, onNavigate, theme, communityId }: DashboardProps) {
  const navigate = useNavigate();

  const handleUserSelect = (userId: string) => {
    // Use onNavigate for shell integration, fallback to react-router
    if (onNavigate) {
      onNavigate(`/core/billing-core/admin/user/${userId}`);
    } else {
      navigate(`/core/billing-core/admin/user/${userId}`);
    }
  };

  if (!user || (user.role.name !== 'admin' && user.role.name !== 'super_admin')) {
    return (
      <div
        data-testid="dashboard-container"
        className={`min-h-screen flex items-center justify-center ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}
      >
        <div className="text-center">
          <div className="text-4xl mb-4">🔒</div>
          <h2 className={`text-xl font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Access Denied
          </h2>
          <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
            You need administrator privileges to access this page.
          </p>
          <button
            onClick={() => onNavigate('/core/billing-core/user')}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go to User Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="dashboard-container"
      data-community-id={communityId}
      className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-100'}`}
    >
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Admin Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Billing Administration
              </h1>
              <p className={`mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Manage user credits, transactions, and billing settings
              </p>
            </div>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              theme === 'dark' ? 'bg-purple-900 text-purple-200' : 'bg-purple-100 text-purple-800'
            }`}>
              {user.role.name.toUpperCase()}
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className={`grid grid-cols-1 md:grid-cols-4 gap-4 mb-8`}>
          <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-sm`}>
            <div className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Total Users
            </div>
            <div className={`text-2xl font-bold mt-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              --
            </div>
          </div>
          <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-sm`}>
            <div className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Active Subscriptions
            </div>
            <div className={`text-2xl font-bold mt-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              --
            </div>
          </div>
          <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-sm`}>
            <div className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Total Credits Issued
            </div>
            <div className={`text-2xl font-bold mt-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              --
            </div>
          </div>
          <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-sm`}>
            <div className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Revenue (MTD)
            </div>
            <div className={`text-2xl font-bold mt-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              --
            </div>
          </div>
        </div>

        {/* Admin Dashboard Component */}
        <AdminDashboard onUserSelect={handleUserSelect} />
      </div>
    </div>
  );
}

export default AdminHome;
