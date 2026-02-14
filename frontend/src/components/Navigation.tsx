'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export function Header() {
  const { activeSite, clearSite } = useAuth();
  const router = useRouter();

  const handleChangeSite = () => {
    clearSite();
    router.push('/sites');
  };

  return (
    <header className="header">
      <div className="header-content">
        <div className="header-site">
          <span className="header-site-icon">&#x1F4CD;</span>
          <span className="header-site-name">{activeSite?.name || 'Select Site'}</span>
        </div>
        <button onClick={handleChangeSite} className="btn btn-secondary btn-sm" style={{ width: 'auto' }}>
          {'\u062A\u063A\u064A\u064A\u0631'}
        </button>
      </div>
    </header>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  
  const navItems = [
    { href: '/', icon: '\u{1F3E0}', label: '\u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629' },
    { href: '/workforce', icon: '\u{1F477}', label: '\u0627\u0644\u0639\u0645\u0627\u0644\u0629' },
    { href: '/tools', icon: '\u{1F527}', label: '\u0627\u0644\u0645\u0639\u062F\u0627\u062A' },
    { href: '/transfers', icon: '\u{1F504}', label: '\u0627\u0644\u062A\u062D\u0648\u064A\u0644\u0627\u062A' },
  ];

  return (
    <nav className="bottom-nav">
      {navItems.map(item => (
        <Link
          key={item.href}
          href={item.href}
          className={'bottom-nav-item' + (pathname === item.href ? ' active' : '')}
        >
          <span className="bottom-nav-icon">{item.icon}</span>
          <span className="bottom-nav-label">{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
