'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Header, BottomNav } from '@/components/Navigation';
import { Loading, LoadingInline } from '@/components/Loading';
import { useToast } from '@/components/Toast';
import { api, Transfer, StockItem } from '@/lib/api';

export default function TransfersPage() {
  const { activeSite, sites, isLoading: authLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const { showToast, ToastComponent } = useToast();
  const showToastRef = useRef(showToast);
  showToastRef.current = showToast;

  const [activeTab, setActiveTab] = useState<'receive' | 'send'>('receive');
  const [incoming, setIncoming] = useState<Transfer[]>([]);
  const [stock, setStock] = useState<StockItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  const [targetSite, setTargetSite] = useState('');
  const [selectedItems, setSelectedItems] = useState<{toolId: string; quantity: number}[]>([]);
  const [isSending, setIsSending] = useState(false);

  const fetchData = async () => {
    if (!activeSite) return;
    setIsLoading(true);
    try {
      const [incomingData, stockData] = await Promise.all([
        api.getIncomingTransfers(activeSite.id),
        api.getStock(activeSite.id)
      ]);
      setIncoming(incomingData);
      setStock(stockData);
    } catch (err: unknown) {
      const error = err as Error;
      showToastRef.current(error.message || 'Failed to load', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (!activeSite) {
        router.push('/sites');
      } else {
        fetchData();
      }
    }
  }, [authLoading, isAuthenticated, activeSite, router]);

  const handleReceive = async (transferId: string) => {
    setIsProcessing(transferId);
    try {
      await api.receiveTransfer(transferId);
      showToast('\u062A\u0645 \u0627\u0644\u0627\u0633\u062A\u0644\u0627\u0645 \u2705', 'success');
      await fetchData();
    } catch (err: unknown) {
      const error = err as Error;
      showToast(error.message || 'Failed', 'error');
    } finally {
      setIsProcessing(null);
    }
  };

  const addItem = (toolId: string) => {
    if (selectedItems.find(i => i.toolId === toolId)) return;
    setSelectedItems([...selectedItems, { toolId, quantity: 1 }]);
  };

  const updateItemQty = (toolId: string, qty: number) => {
    setSelectedItems(selectedItems.map(i => 
      i.toolId === toolId ? { ...i, quantity: Math.max(1, qty) } : i
    ));
  };

  const removeItem = (toolId: string) => {
    setSelectedItems(selectedItems.filter(i => i.toolId !== toolId));
  };

  const handleSend = async () => {
    if (!activeSite || !targetSite || selectedItems.length === 0 || isSending) return;
    setIsSending(true);
    try {
      await api.createTransfer({
        fromSiteId: activeSite.id,
        toSiteId: targetSite,
        items: selectedItems
      });
      showToast('\u062A\u0645 \u0627\u0644\u0625\u0631\u0633\u0627\u0644 \u2705', 'success');
      setTargetSite('');
      setSelectedItems([]);
      await fetchData();
    } catch (err: unknown) {
      const error = err as Error;
      showToast(error.message || 'Failed', 'error');
    } finally {
      setIsSending(false);
    }
  };

  const otherSites = sites.filter(s => s.id !== activeSite?.id);

  if (authLoading || !activeSite) {
    return <Loading />;
  }

  return (
    <>
      <Header />
      <div className="page-content">
        <div className="container">
          <h2 className="mb-lg">{'\u062A\u062D\u0648\u064A\u0644 \u0627\u0644\u0645\u0639\u062F\u0627\u062A'} &#x1F504;</h2>
          <div className="tabs">
            <button 
              className={'tab' + (activeTab === 'receive' ? ' active' : '')}
              onClick={() => setActiveTab('receive')}
            >
              {'\u0627\u0633\u062A\u0644\u0627\u0645'} &#x1F4E5;
              {incoming.length > 0 && (
                <span style={{ background: 'var(--danger)', color: '#fff', borderRadius: '50%', padding: '2px 8px', fontSize: '0.75rem', marginRight: '0.5rem' }}>
                  {incoming.length}
                </span>
              )}
            </button>
            <button 
              className={'tab' + (activeTab === 'send' ? ' active' : '')}
              onClick={() => setActiveTab('send')}
            >
              {'\u0625\u0631\u0633\u0627\u0644'} &#x1F4E4;
            </button>
          </div>
          {isLoading ? (
            <LoadingInline />
          ) : activeTab === 'receive' ? (
            incoming.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">&#x1F4ED;</div>
                <p className="empty-state-text">{'\u0644\u0627 \u062A\u0648\u062C\u062F \u062A\u062D\u0648\u064A\u0644\u0627\u062A'}</p>
              </div>
            ) : (
              incoming.map(transfer => (
                <div key={transfer.id} className="card mb-md">
                  <div className="flex justify-between items-center mb-md">
                    <div>
                      <h4 style={{ margin: 0 }}>From: {transfer.fromSite?.name}</h4>
                      <p className="text-muted" style={{ margin: 0, fontSize: '0.875rem' }}>
                        {new Date(transfer.createdAt).toLocaleDateString('ar-SA')}
                      </p>
                    </div>
                    <span className="badge badge-warning">{'\u0641\u064A \u0627\u0644\u0627\u0646\u062A\u0638\u0627\u0631'}</span>
                  </div>
                  <div className="mb-md">
                    {transfer.items.map(item => (
                      <div key={item.id} className="list-item">
                        <span>{item.tool?.name}</span>
                        <strong>{item.quantity}</strong>
                      </div>
                    ))}
                  </div>
                  <button
                    className="btn btn-success"
                    onClick={() => handleReceive(transfer.id)}
                    disabled={isProcessing === transfer.id}
                  >
                    {isProcessing === transfer.id ? '...' : '\u0627\u0633\u062A\u0644\u0627\u0645 \u2705'}
                  </button>
                </div>
              ))
            )
          ) : (
            <>
              <div className="form-group">
                <label className="form-label">{'\u0627\u0644\u0645\u0648\u0642\u0639 \u0627\u0644\u0645\u0633\u062A\u0644\u0645'}</label>
                <select className="form-input" value={targetSite} onChange={(e) => setTargetSite(e.target.value)}>
                  <option value="">Select site...</option>
                  {otherSites.map(site => (
                    <option key={site.id} value={site.id}>{site.name}</option>
                  ))}
                </select>
              </div>
              <h4 className="mb-md">{'\u0627\u062E\u062A\u0631 \u0627\u0644\u0645\u0639\u062F\u0627\u062A'}</h4>
              {stock.length === 0 ? (
                <p className="text-muted">No equipment available</p>
              ) : (
                <div className="mb-lg">
                  {stock.map(item => {
                    const selected = selectedItems.find(i => i.toolId === item.toolId);
                    return (
                      <div key={item.toolId} className="list-item">
                        <div className="list-item-content">
                          <div className="list-item-title">{item.tool.name}</div>
                          <div className="list-item-subtitle">Available: {item.quantity}</div>
                        </div>
                        {selected ? (
                          <div className="flex items-center gap-sm">
                            <button className="counter-btn counter-btn-minus" style={{ width: '36px', height: '36px' }} onClick={() => updateItemQty(item.toolId, selected.quantity - 1)}>-</button>
                            <span style={{ minWidth: '30px', textAlign: 'center' }}>{selected.quantity}</span>
                            <button className="counter-btn counter-btn-plus" style={{ width: '36px', height: '36px' }} onClick={() => updateItemQty(item.toolId, Math.min(selected.quantity + 1, item.quantity))} disabled={selected.quantity >= item.quantity}>+</button>
                            <button onClick={() => removeItem(item.toolId)} style={{ background: 'transparent', border: 'none', color: 'var(--danger)', fontSize: '1.25rem', cursor: 'pointer' }}>&#x2715;</button>
                          </div>
                        ) : (
                          <button className="btn btn-secondary btn-sm" style={{ width: 'auto' }} onClick={() => addItem(item.toolId)}>+ Add</button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
              {selectedItems.length > 0 && (
                <div className="card" style={{ background: 'var(--bg-card)' }}>
                  <h4 className="mb-md">Summary</h4>
                  {selectedItems.map(item => {
                    const stockItem = stock.find(s => s.toolId === item.toolId);
                    return (
                      <div key={item.toolId} className="flex justify-between mb-sm">
                        <span>{stockItem?.tool.name}</span>
                        <strong>{item.quantity}</strong>
                      </div>
                    );
                  })}
                  <button className="btn btn-primary btn-lg mt-lg" onClick={handleSend} disabled={!targetSite || isSending}>
                    {isSending ? '...' : '\u0625\u0631\u0633\u0627\u0644 &#x1F4E4;'}
                  </button>
                </div>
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
