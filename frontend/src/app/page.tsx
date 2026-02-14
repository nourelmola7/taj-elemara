'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Header, BottomNav } from '@/components/Navigation';
import { Loading } from '@/components/Loading';

export default function HomePage() {
  const { user, activeSite, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (!activeSite) {
        router.push('/sites');
      }
    }
  }, [isLoading, isAuthenticated, activeSite, router]);

  if (isLoading || !activeSite) {
    return <Loading />;
  }

  const menuItems = [
    {
      href: '/workforce',
      icon: '\u{1F477}',
      title: '\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u0639\u0645\u0627\u0644\u0629',
      description: '\u062A\u0633\u062C\u064A\u0644 \u0639\u062F\u062F \u0627\u0644\u0639\u0645\u0627\u0644 \u0648\u0627\u0644\u062D\u0631\u0641\u064A\u064A\u0646',
      status: activeSite.hasWorkforceToday ? '\u062A\u0645 \u0627\u0644\u062A\u0633\u062C\u064A\u0644 \u2705' : '\u0644\u0645 \u064A\u062A\u0645',
      statusClass: activeSite.hasWorkforceToday ? 'badge-success' : 'badge-warning'
    },
    {
      href: '/tools',
      icon: '\u{1F527}',
      title: '\u0627\u0644\u0645\u0639\u062F\u0627\u062A \u0648\u0627\u0644\u0639\u062F\u062F',
      description: '\u0639\u0631\u0636 \u0645\u062E\u0632\u0648\u0646 \u0627\u0644\u0645\u0639\u062F\u0627\u062A',
      status: null,
      statusClass: ''
    },
    {
      href: '/transfers',
      icon: '\u{1F504}',
      title: '\u062A\u062D\u0648\u064A\u0644 \u0627\u0644\u0639\u062F\u062F',
      description: '\u0625\u0631\u0633\u0627\u0644 \u0648\u0627\u0633\u062A\u0644\u0627\u0645 \u0627\u0644\u0645\u0639\u062F\u0627\u062A',
      status: null,
      statusClass: ''
    }
  ];

  return (
    <>
      <Header />
      <div className="page-content">
        <div className="container">
          <div className="card" style={{ 
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)',
            color: '#000',
            marginBottom: 'var(--spacing-xl)'
          }}>
            <h2 style={{ margin: 0, marginBottom: '0.5rem' }}>{'\u0645\u0631\u062D\u0628\u0627\u064B'} {user?.username} &#x1F44B;</h2>
            <p style={{ margin: 0, opacity: 0.8 }}>
              {new Date().toLocaleDateString('ar-SA', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
          <h3 className="mb-md">{'\u0627\u0644\u0625\u062C\u0631\u0627\u0621\u0627\u062A \u0627\u0644\u0633\u0631\u064A\u0639\u0629'}</h3>
          <div className="flex flex-col gap-md">
            {menuItems.map(item => (
              <Link key={item.href} href={item.href} style={{ textDecoration: 'none' }}>
                <div className="card card-interactive">
                  <div className="flex items-center gap-md">
                    <span style={{ fontSize: '2.5rem' }}>{item.icon}</span>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ margin: 0, marginBottom: '0.25rem' }}>{item.title}</h4>
                      <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        {item.description}
                      </p>
                    </div>
                    {item.status && (
                      <span className={'badge ' + item.statusClass}>{item.status}</span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
          {user?.role === 'ADMIN' && (
            <Link href="/dashboard" style={{ textDecoration: 'none' }}>
              <div className="card card-interactive mt-xl" style={{ borderColor: 'var(--secondary)' }}>
                <div className="flex items-center gap-md">
                  <span style={{ fontSize: '2.5rem' }}>&#x1F4CA;</span>
                  <div>
                    <h4 style={{ margin: 0 }}>{'\u0644\u0648\u062D\u0629 \u0627\u0644\u062A\u062D\u0643\u0645'}</h4>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                      {'\u0639\u0631\u0636 \u0627\u0644\u062A\u0642\u0627\u0631\u064A\u0631'}
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          )}
        </div>
      </div>
      <BottomNav />
    </>
  );
}
