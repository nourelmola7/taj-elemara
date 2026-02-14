'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Loading, LoadingInline } from '@/components/Loading';
import { useToast } from '@/components/Toast';
import { api, DashboardKPIs, WorkforceReportEntry, SiteStockReport, Transfer } from '@/lib/api';

export default function DashboardPage() {
  const { user, isLoading: authLoading, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const { showToast, ToastComponent } = useToast();

  const [activeTab, setActiveTab] = useState<'overview' | 'workforce' | 'stock' | 'transfers'>('overview');
  const [kpis, setKpis] = useState<DashboardKPIs | null>(null);
  const [workforce, setWorkforce] = useState<WorkforceReportEntry[]>([]);
  const [stock, setStock] = useState<SiteStockReport[]>([]);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [kpisData, workforceData, stockData, transfersData] = await Promise.all([
        api.getKPIs(),
        api.getWorkforceReport(),
        api.getStockReport(),
        api.getTransferHistory()
      ]);
      setKpis(kpisData);
      setWorkforce(workforceData);
      setStock(stockData);
      setTransfers(transfersData);
    } catch (error: any) {
      showToast(error.message || 'Ã™ÂÃ˜Â´Ã™â€ž Ã˜ÂªÃ˜Â­Ã™â€¦Ã™Å Ã™â€ž Ã˜Â§Ã™â€žÃ˜Â¨Ã™Å Ã˜Â§Ã™â€ Ã˜Â§Ã˜Âª', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (user?.role !== 'ADMIN') {
        router.push('/sites');
      } else {
        fetchData();
      }
    }
  }, [authLoading, isAuthenticated, user, router, fetchData]);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  if (authLoading || user?.role !== 'ADMIN') {
    return <Loading />;
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Dashboard Header */}
      <header className="header">
        <div className="header-content">
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Ã°Å¸â€œÅ  Ã™â€žÃ™Ë†Ã˜Â­Ã˜Â© Ã˜Â§Ã™â€žÃ˜ÂªÃ˜Â­Ã™Æ’Ã™â€¦</h2>
          <div className="flex items-center gap-md">
            <Link href="/sites" className="btn btn-secondary btn-sm" style={{ width: 'auto' }}>
              Ã˜Â§Ã™â€žÃ™â€¦Ã™Ë†Ã˜Â§Ã™â€šÃ˜Â¹
            </Link>
            <button onClick={handleLogout} className="btn btn-secondary btn-sm" style={{ width: 'auto' }}>
              Ã˜Â®Ã˜Â±Ã™Ë†Ã˜Â¬
            </button>
          </div>
        </div>
      </header>

      <div className="container" style={{ maxWidth: '1200px', paddingTop: '1rem' }}>
        {/* Tabs */}
        <div className="tabs mb-lg">
          {[
            { key: 'overview', label: 'Ã™â€ Ã˜Â¸Ã˜Â±Ã˜Â© Ã˜Â¹Ã˜Â§Ã™â€¦Ã˜Â©' },
            { key: 'workforce', label: 'Ã˜Â§Ã™â€žÃ˜Â¹Ã™â€¦Ã˜Â§Ã™â€žÃ˜Â©' },
            { key: 'stock', label: 'Ã˜Â§Ã™â€žÃ™â€¦Ã˜Â®Ã˜Â²Ã™Ë†Ã™â€ ' },
            { key: 'transfers', label: 'Ã˜Â§Ã™â€žÃ˜ÂªÃ˜Â­Ã™Ë†Ã™Å Ã™â€žÃ˜Â§Ã˜Âª' }
          ].map(tab => (
            <button
              key={tab.key}
              className={'tab' + (activeTab === tab.key ? ' active' : '')}
              onClick={() => setActiveTab(tab.key as any)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <LoadingInline />
        ) : (
          <>
            {/* Overview Tab */}
            {activeTab === 'overview' && kpis && (
              <>
                <div className="grid grid-3 mb-xl">
                  <div className="kpi-card">
                    <div className="kpi-value">{kpis.activeSites}</div>
                    <div className="kpi-label">Ã™â€¦Ã™Ë†Ã˜Â§Ã™â€šÃ˜Â¹ Ã™â€ Ã˜Â´Ã˜Â·Ã˜Â©</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-value">{kpis.todayWorkers}</div>
                    <div className="kpi-label">Ã˜Â¹Ã™â€¦Ã˜Â§Ã™â€ž Ã˜Â§Ã™â€žÃ™Å Ã™Ë†Ã™â€¦</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-value">{kpis.todayCraftsmen}</div>
                    <div className="kpi-label">Ã˜Â­Ã˜Â±Ã™ÂÃ™Å Ã™Å Ã™â€  Ã˜Â§Ã™â€žÃ™Å Ã™Ë†Ã™â€¦</div>
                  </div>
                </div>

                <div className="grid grid-2 mb-xl">
                  <div className="kpi-card">
                    <div className="kpi-value" style={{ color: 'var(--success)' }}>
                      {kpis.sitesWithWorkforce}
                    </div>
                    <div className="kpi-label">Ã™â€¦Ã™Ë†Ã˜Â§Ã™â€šÃ˜Â¹ Ã˜Â³Ã˜Â¬Ã™â€žÃ˜Âª Ã˜Â§Ã™â€žÃ™Å Ã™Ë†Ã™â€¦ Ã¢Å“â€¦</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-value" style={{ color: 'var(--warning)' }}>
                      {kpis.sitesWithoutWorkforce}
                    </div>
                    <div className="kpi-label">Ã™â€¦Ã™Ë†Ã˜Â§Ã™â€šÃ˜Â¹ Ã™â€žÃ™â€¦ Ã˜ÂªÃ˜Â³Ã˜Â¬Ã™â€ž Ã¢ÂÂ³</div>
                  </div>
                </div>

                <div className="grid grid-2">
                  <div className="kpi-card">
                    <div className="kpi-value">{kpis.recentTransfers}</div>
                    <div className="kpi-label">Ã˜ÂªÃ˜Â­Ã™Ë†Ã™Å Ã™â€žÃ˜Â§Ã˜Âª Ã˜Â¢Ã˜Â®Ã˜Â± 7 Ã˜Â£Ã™Å Ã˜Â§Ã™â€¦</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-value" style={{ color: 'var(--danger)' }}>
                      {kpis.pendingTransfers}
                    </div>
                    <div className="kpi-label">Ã˜ÂªÃ˜Â­Ã™Ë†Ã™Å Ã™â€žÃ˜Â§Ã˜Âª Ã™â€¦Ã˜Â¹Ã™â€žÃ™â€šÃ˜Â©</div>
                  </div>
                </div>
              </>
            )}

            {/* Workforce Tab */}
            {activeTab === 'workforce' && (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Ã˜Â§Ã™â€žÃ˜ÂªÃ˜Â§Ã˜Â±Ã™Å Ã˜Â®</th>
                      <th>Ã˜Â§Ã™â€žÃ™â€¦Ã™Ë†Ã™â€šÃ˜Â¹</th>
                      <th>Ã˜Â¹Ã™â€¦Ã˜Â§Ã™â€ž</th>
                      <th>Ã˜Â­Ã˜Â±Ã™ÂÃ™Å Ã™Å Ã™â€ </th>
                      <th>Ã˜Â§Ã™â€žÃ˜Â¥Ã˜Â¬Ã™â€¦Ã˜Â§Ã™â€žÃ™Å </th>
                    </tr>
                  </thead>
                  <tbody>
                    {workforce.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: '2rem' }}>
                          Ã™â€žÃ˜Â§ Ã˜ÂªÃ™Ë†Ã˜Â¬Ã˜Â¯ Ã˜Â¨Ã™Å Ã˜Â§Ã™â€ Ã˜Â§Ã˜Âª
                        </td>
                      </tr>
                    ) : (
                      workforce.map(entry => (
                        <tr key={entry.id}>
                          <td>{new Date(entry.entryDate).toLocaleDateString('ar-SA')}</td>
                          <td>{entry.site.name}</td>
                          <td>{entry.workers}</td>
                          <td>{entry.craftsmen}</td>
                          <td><strong>{entry.workers + entry.craftsmen}</strong></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Stock Tab */}
            {activeTab === 'stock' && (
              stock.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">Ã°Å¸â€œÂ¦</div>
                  <p className="empty-state-text">Ã™â€žÃ˜Â§ Ã˜ÂªÃ™Ë†Ã˜Â¬Ã˜Â¯ Ã˜Â¨Ã™Å Ã˜Â§Ã™â€ Ã˜Â§Ã˜Âª Ã™â€¦Ã˜Â®Ã˜Â²Ã™Ë†Ã™â€ </p>
                </div>
              ) : (
                stock.map(siteStock => (
                  <div key={siteStock.site.id} className="card mb-lg">
                    <h3 className="mb-md" style={{ color: 'var(--primary)' }}>
                      Ã°Å¸â€œÂ {siteStock.site.name}
                    </h3>
                    <div className="table-container">
                      <table>
                        <thead>
                          <tr>
                            <th>Ã˜Â§Ã™â€žÃ™Æ’Ã™Ë†Ã˜Â¯</th>
                            <th>Ã˜Â§Ã™â€žÃ˜Â§Ã˜Â³Ã™â€¦</th>
                            <th>Ã˜Â§Ã™â€žÃ™ÂÃ˜Â¦Ã˜Â©</th>
                            <th>Ã˜Â§Ã™â€žÃ™Æ’Ã™â€¦Ã™Å Ã˜Â©</th>
                          </tr>
                        </thead>
                        <tbody>
                          {siteStock.items.map(item => (
                            <tr key={item.tool.id}>
                              <td>{item.tool.code}</td>
                              <td>{item.tool.name}</td>
                              <td>{item.tool.category}</td>
                              <td><strong>{item.quantity}</strong></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))
              )
            )}

            {/* Transfers Tab */}
            {activeTab === 'transfers' && (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Ã˜Â§Ã™â€žÃ˜ÂªÃ˜Â§Ã˜Â±Ã™Å Ã˜Â®</th>
                      <th>Ã™â€¦Ã™â€ </th>
                      <th>Ã˜Â¥Ã™â€žÃ™â€°</th>
                      <th>Ã˜Â§Ã™â€žÃ˜Â­Ã˜Â§Ã™â€žÃ˜Â©</th>
                      <th>Ã˜Â§Ã™â€žÃ™â€¦Ã˜Â¹Ã˜Â¯Ã˜Â§Ã˜Âª</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transfers.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: '2rem' }}>
                          Ã™â€žÃ˜Â§ Ã˜ÂªÃ™Ë†Ã˜Â¬Ã˜Â¯ Ã˜ÂªÃ˜Â­Ã™Ë†Ã™Å Ã™â€žÃ˜Â§Ã˜Âª
                        </td>
                      </tr>
                    ) : (
                      transfers.map(transfer => (
                        <tr key={transfer.id}>
                          <td>{new Date(transfer.createdAt).toLocaleDateString('ar-SA')}</td>
                          <td>{transfer.fromSite?.name}</td>
                          <td>{transfer.toSite?.name}</td>
                          <td>
                            <span className={'badge badge-' + (
                              transfer.status === 'RECEIVED' ? 'success' : 
                              transfer.status === 'PENDING' ? 'warning' : 'danger'
                            )}>
                              {transfer.status === 'RECEIVED' ? 'Ã˜ÂªÃ™â€¦ Ã˜Â§Ã™â€žÃ˜Â§Ã˜Â³Ã˜ÂªÃ™â€žÃ˜Â§Ã™â€¦' : 
                               transfer.status === 'PENDING' ? 'Ã™ÂÃ™Å  Ã˜Â§Ã™â€žÃ˜Â§Ã™â€ Ã˜ÂªÃ˜Â¸Ã˜Â§Ã˜Â±' : 'Ã™â€¦Ã™â€žÃ˜ÂºÃ™Å '}
                            </span>
                          </td>
                          <td>
                            {transfer.items.map(i => i.tool?.name || i.toolId).join(', ')}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
      {ToastComponent}
    </div>
  );
}
