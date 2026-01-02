import React from 'react';
import { useNavigation } from '@/lib/hooks/useNavigation';
import { AdminDashboard } from '../components/AdminDashboard';

export interface AdminDashboardPageProps {
  /**
   * Callback fired when page needs to navigate
   * Used in shell mode (no Router context)
   */
  onNavigate?: (path: string) => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ onNavigate }) => {
  const { navigate } = useNavigation(onNavigate);

  const handleUserSelect = (userId: string) => {
    if (navigate) navigate(`/core/billing-core/admin/user/${userId}`);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <AdminDashboard onUserSelect={handleUserSelect} />
      </div>
    </div>
  );
};
