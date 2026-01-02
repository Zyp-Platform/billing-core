/**
 * Hook to adapt authStore to NavShell's AuthState format
 */

import { useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@zyp/auth-store';

/**
 * NavShell auth state (simplified for shell integration)
 */
export interface NavAuthState {
  user: {
    id: string;
    email: string;
    displayName: string;
    firstName: string;
    lastName: string;
    avatarUrl: string | undefined;
    role: { name: string } | undefined;
  } | null;
  isAuthenticated: boolean;
  hydrated: boolean;
  accessToken: string | null;
  onLogout: () => void;
}

/**
 * Convert authStore to NavShell's AuthState format
 */
export function useNavAuth(): NavAuthState {
  const authStore = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = useCallback(() => {
    authStore.logout();
    // Use React Router instead of window.location
    navigate('/core/user-core/public/auth/login');
  }, [authStore, navigate]);

  return useMemo(
    () => ({
      user: authStore.user
        ? {
            id: authStore.user.id,
            email: authStore.user.email || authStore.user.phoneNumber || authStore.user.id,
            displayName: authStore.user.displayName,
            firstName: authStore.user.firstName,
            lastName: authStore.user.lastName,
            avatarUrl: authStore.user.avatarUrl,
            role: authStore.user.role || { name: 'user' },
          }
        : null,
      isAuthenticated: authStore.isAuthenticated,
      hydrated: authStore.hydrated,
      accessToken: authStore.accessToken,
      onLogout: handleLogout,
    }),
    [authStore, handleLogout]
  );
}
