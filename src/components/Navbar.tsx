'use client';

import { usePathname } from 'next/navigation';
import AppHeader from './app-style/AppHeader';

/** One header for the whole site (owner, 2026-12-30). The admin pages have none. */
export default function Navbar() {
  const pathname = usePathname();
  if (pathname?.startsWith('/admin')) return null;
  return <AppHeader />;
}
