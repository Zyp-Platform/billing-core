/**
 * Dashboard entry points for billing-core SPA
 *
 * These are the Module Federation exports for shell integration.
 * Core SPA uses: PublicHome, UserHome, AdminHome
 */

// Entry points
export { PublicHome } from './PublicHome';
export { UserHome } from './UserHome';
export { AdminHome } from './AdminHome';

// Types
export type { DashboardProps, DashboardUser, ThemeMode, CommunityTheme } from './types';

// Default export for Module Federation
export { UserHome as default } from './UserHome';
