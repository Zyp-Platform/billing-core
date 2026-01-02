/**
 * NavShell Component (Stub)
 *
 * This is a no-op wrapper for shell integration.
 * In production, this would provide navigation context and styling.
 * For now, it just renders children.
 */

import { ReactNode } from 'react';

export interface NavShellProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  manifest?: any;
  appId?: string;
  children?: ReactNode;
}

export function NavShell({ children }: NavShellProps) {
  return <>{children}</>;
}
