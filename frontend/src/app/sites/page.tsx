'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Loading } from '@/components/Loading';
import { SiteWithStatus } from '@/lib/api';

export default function SitesPage() {
  const { user, sites, isLoading, isAuthenticated, selectSite, logout, refreshSites } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshSites();
    }
  }, [isAuthenticated, refreshSites]);

  const handleSiteSelect = async (site: SiteWithStatus) => {
    await selectSite(site);
    router.push('/');
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="page-content" style={{ paddingBottom: '2rem' }}>
      <div className="container">
        <div className="flex justify-between items-center mb-xl">
          <h1>{'\u0627\u062E\u062A\u0627\u0631 \u0627\u0644\u0645\u0648\u0642\u0639'}</h1>
          <button onClick={handleLogout} className="btn btn-secondary btn-sm" style={{ width: 'auto' }}>
            {'\u062E\u0631\u0648\u062C'}
          </button>
        </div>
        <p className="text-muted mb-lg">
          {'\u0645\u0631\u062D\u0628\u0627\u064B'} {user?.username}
        </p>
        {sites.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">&#x1F3D7;</div>
            <p className="empty-state-text">{'\u0644\u0627 \u062A\u0648\u062C\u062F \u0645\u0648\u0627\u0642\u0639'}</p>
          </div>
        ) : (
          <div className="flex flex-col gap-md">
            {sites.map(site => (
              <button
                key={site.id}
                className="card card-interactive"
                onClick={() => handleSiteSelect(site)}
                style={{ textAlign: 'right', cursor: 'pointer' }}
              >
                <div className="card-header">
                  <h3 className="card-title" style={{ margin: 0 }}>
                    &#x1F4CD; {site.name}
                  </h3>
                  {site.hasWorkforceToday ? (
                    <span className="badge badge-success">{'\u062A\u0645 \u0627\u0644\u062A\u0633\u062C\u064A\u0644'} &#x2705;</span>
                  ) : (
                    <span className="badge badge-warning">{'\u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u062A\u0633\u062C\u064A\u0644'} &#x23F3;</span>
                  )}
                </div>
                {site.address && (
                  <p className="card-subtitle" style={{ margin: 0 }}>{site.address}</p>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
