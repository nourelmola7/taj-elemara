'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Header, BottomNav } from '@/components/Navigation';
import { Loading, LoadingInline } from '@/components/Loading';
import { Counter } from '@/components/Counter';
import { useToast } from '@/components/Toast';
import { api, WorkforceEntry } from '@/lib/api';

export default function WorkforcePage() {
  const { activeSite, isLoading: authLoading, isAuthenticated, refreshSites } = useAuth();
  const router = useRouter();
  const { showToast, ToastComponent } = useToast();
  const showToastRef = useRef(showToast);
  showToastRef.current = showToast;

  const [entry, setEntry] = useState<WorkforceEntry | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [workers, setWorkers] = useState(0);
  const [craftsmen, setCraftsmen] = useState(0);

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (!activeSite) {
        router.push('/sites');
      } else {
        setIsLoading(true);
        api.getWorkforceToday(activeSite.id)
          .then(data => {
            setEntry(data);
            if (data) {
              setWorkers(data.workers);
              setCraftsmen(data.craftsmen);
            }
          })
          .catch(err => showToastRef.current(err.message || 'Failed to load', 'error'))
          .finally(() => setIsLoading(false));
      }
    }
  }, [authLoading, isAuthenticated, activeSite, router]);

  const handleSave = async () => {
    if (!activeSite || isSaving) return;
    setIsSaving(true);
    try {
      if (entry && isEditing) {
        await api.updateWorkforce(entry.id, { workers, craftsmen, tradesJson: {} });
      } else {
        await api.saveWorkforce({
          siteId: activeSite.id,
          workers,
          craftsmen,
          tradesJson: {}
        });
      }
      showToast('\u062A\u0645 \u0627\u0644\u062D\u0641\u0638 \u2705', 'success');
      const data = await api.getWorkforceToday(activeSite.id);
      setEntry(data);
      await refreshSites();
      setIsEditing(false);
    } catch (err: unknown) {
      const error = err as Error;
      showToast(error.message || 'Failed to save', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (authLoading || !activeSite) {
    return <Loading />;
  }

  if (entry && !isEditing) {
    return (
      <>
        <Header />
        <div className="page-content">
          <div className="container">
            <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
              <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>&#x2705;</div>
              <h2>{'\u062A\u0645 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u0639\u0645\u0627\u0644\u0629 \u0627\u0644\u064A\u0648\u0645'}</h2>
              <div className="grid grid-2 mt-lg mb-lg">
                <div className="kpi-card">
                  <div className="kpi-value">{entry.workers}</div>
                  <div className="kpi-label">{'\u0639\u0645\u0627\u0644'}</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-value">{entry.craftsmen}</div>
                  <div className="kpi-label">{'\u062D\u0631\u0641\u064A\u064A\u0646'}</div>
                </div>
              </div>
              <div className="flex gap-md mt-lg">
                <button className="btn btn-primary" onClick={() => setIsEditing(true)}>
                  {'\u062A\u0639\u062F\u064A\u0644'} &#x270F;
                </button>
                <button className="btn btn-secondary" onClick={() => router.push('/')}>
                  {'\u0631\u062C\u0648\u0639'}
                </button>
              </div>
            </div>
          </div>
        </div>
        <BottomNav />
        {ToastComponent}
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="page-content">
        <div className="container">
          <h2 className="mb-lg">
            {isEditing ? '\u062A\u0639\u062F\u064A\u0644 \u0627\u0644\u0639\u0645\u0627\u0644\u0629' : '\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u0639\u0645\u0627\u0644\u0629 \u0627\u0644\u064A\u0648\u0645\u064A\u0629'}
          </h2>
          {isLoading ? (
            <LoadingInline />
          ) : (
            <>
              <div className="card mb-lg">
                <Counter label={'\u0639\u062F\u062F \u0627\u0644\u0639\u0645\u0627\u0644'} value={workers} onChange={setWorkers} />
                <Counter label={'\u0639\u062F\u062F \u0627\u0644\u062D\u0631\u0641\u064A\u064A\u0646'} value={craftsmen} onChange={setCraftsmen} />
              </div>
              <button className="btn btn-success btn-lg" onClick={handleSave} disabled={isSaving}>
                {isSaving ? '...' : '\u062D\u0641\u0638 \u2705'}
              </button>
              {isEditing && (
                <button
                  className="btn btn-secondary mt-md"
                  onClick={() => {
                    setIsEditing(false);
                    setWorkers(entry?.workers || 0);
                    setCraftsmen(entry?.craftsmen || 0);
                  }}
                >
                  {'\u0625\u0644\u063A\u0627\u0621'}
                </button>
              )}
            </>
          )}
        </div>
      </div>
      <BottomNav />
      {ToastComponent}
    </>
  );
}
