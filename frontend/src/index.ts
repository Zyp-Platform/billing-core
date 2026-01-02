/**
 * billing-core-frontend exports
 *
 * Main exports for Module Federation integration with shells.
 * See @zyp/spa-contract for type definitions.
 */

// Dashboard entry points (Module Federation exports)
export { PublicHome, UserHome, AdminHome } from './dashboards';
export type { DashboardProps, DashboardUser, ThemeMode, CommunityTheme } from './dashboards/types';

// Legacy exports for backward compatibility
export { UserAccountPage } from './pages/UserAccountPage';
export { AdminDashboardPage } from './pages/AdminDashboardPage';

// Default export for standalone App
export { default } from './App';
