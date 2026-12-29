'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Smartphone } from 'lucide-react';
import { playStoreUrl } from '@/lib/app-links';
import { isAppStylePath } from '@/lib/app-style';
import AppHeader from './app-style/AppHeader';
import PhoneMenu from './PhoneMenu';

export default function Navbar() {
  const pathname = usePathname();

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  // The app-style pages have the app's blue header (owner, 2026-12-29).
  if (isAppStylePath(pathname)) {
    return <AppHeader />;
  }

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Process', href: '/how-it-works' },
    { name: 'Services', href: '/services' },
    { name: 'FAQ', href: '/faqs' },
  ];

  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      {/* 
        =========================================
        DESKTOP NAVBAR (MD AND UP)
        =========================================
      */}
      <div className="hidden md:flex justify-center pt-5">
        <nav 
          className="flex items-center px-6 gap-12"
          style={{
            borderRadius: '15px',
            background: '#FFF',
            boxShadow: '0 2px 10.2px 0 rgba(0, 0, 0, 0.29)'
          }}
        >
          {/* Left Section: Logo & Divider */}
          <div className="flex items-center h-full">
            <Link href="/" className="flex items-center">
              <Image 
                src="/logo/logo.svg" 
                alt="SettleLoans Logo" 
                width={60} 
                height={60} 
                className="object-contain p-2"
                priority
              />
            </Link>
            
            {/* Vertical Divider */}
            <div className="h-10 w-[1px] bg-[#E5E5E5] mx-6"></div>
            
            {/* Navigation Links */}
            <div className="flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="text-base font-medium transition-colors hover:text-[#1F5EFF]"
                  style={{ color: '#2E2E2E' }}
                >
                  {link.name}
                </Link>
              ))}
              {/* Android app on Google Play (owner, 2026-12-26) */}
              <a
                href={playStoreUrl('navbar')}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Get the SettleLoans Android app on Google Play (opens in a new tab)"
                className="flex items-center gap-1.5 text-base font-medium transition-colors hover:text-[#1F5EFF]"
                style={{ color: '#2E2E2E' }}
              >
                <Smartphone size={18} aria-hidden="true" />
                Get the App
              </a>
            </div>
          </div>

          {/* Right Section: Contact Us Button */}
          <div>
            <Link
              href="/contact"
              className="flex items-center justify-center px-6 py-2.5 text-base font-medium transition-transform hover:scale-105"
              style={{
                borderRadius: '10px',
                background: '#1F5EFF',
                color: '#FFFFFF'
              }}
            >
              Contact Us
            </Link>
          </div>
        </nav>
      </div>

      {/* 
        =========================================
        MOBILE NAVBAR (BELOW MD)
        =========================================
      */}
      <div className="md:hidden px-4 pt-4">
        <div 
          className="bg-white"
          style={{
            borderRadius: '15px',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)'
          }}
        >
          {/* Main Bar */}
          <div className="flex items-center justify-between px-4 h-16">
            <Link href="/" className="flex items-center">
              <Image 
                src="/logo/logo.svg" 
                alt="SettleLoans Logo" 
                width={45} 
                height={45} 
                className="object-contain"
                priority
              />
            </Link>

            <PhoneMenu className="pm-dark pm-until-md" />
          </div>
        </div>
      </div>
    </div>
  );
}
