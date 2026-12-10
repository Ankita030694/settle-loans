'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Tiny client boundary so server components (e.g. Footer) can stay server-rendered
 * and still be hidden on /admin routes.
 */
export default function HideOnAdmin({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith('/admin')) return null;
  return <>{children}</>;
}
