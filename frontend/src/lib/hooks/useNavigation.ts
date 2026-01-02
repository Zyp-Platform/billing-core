/**
 * useNavigation Hook
 * Provides a navigate function for shell integration
 * When used in shell mode, uses the onNavigate callback
 * When used standalone, uses React Router
 */

import { useCallback } from 'react';
import { useNavigate as useRouterNavigate } from 'react-router-dom';

export function useNavigation(onNavigate?: (path: string) => void) {
  const routerNavigate = useRouterNavigate();

  const navigate = useCallback(
    (path: string) => {
      if (onNavigate) {
        // Shell mode - use provided callback
        onNavigate(path);
      } else {
        // Standalone mode - use React Router (NOT window.location)
        routerNavigate(path);
      }
    },
    [onNavigate, routerNavigate]
  );

  return { navigate };
}
