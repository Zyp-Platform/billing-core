import { ReactNode } from 'react';

/**
 * Session state type
 */
export interface SessionState {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    user?: any;
    isAuthenticated?: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    [key: string]: any;
}

interface AppProps {
    currentPath?: string;
    session?: SessionState | null;
    onNavigate?: (path: string) => void;
    children?: ReactNode;
}
/**
 * UserCreditApp - Composable app for mounting in shell
 *
 * When used in shell (no BrowserRouter):
 * - currentPath: the current URL path from shell router
 * - session: session context from shell (not used, auth via useAuthStore)
 * - onNavigate: callback for safe navigation
 *
 * When used standalone with BrowserRouter:
 * - Use StandaloneApp wrapper below (has BrowserRouter)
 */
export declare function UserCreditApp({ currentPath, onNavigate }: AppProps): import("react/jsx-runtime").JSX.Element;
/**
 * StandaloneApp - Used only when running user-credit standalone (dev mode)
 * Wraps UserCreditApp with BrowserRouter for local development
 */
export declare function StandaloneApp(): import("react/jsx-runtime").JSX.Element;
export default UserCreditApp;
//# sourceMappingURL=App.d.ts.map