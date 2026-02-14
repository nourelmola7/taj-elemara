'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Header, BottomNav } from '@/components/Navigation';
import { Loading, LoadingInline } from '@/components/Loading';
import { useToast } from '@/components/Toast';
import { api, StockItem } from '@/lib/api';

export default function ToolsPage() {
  const { activeSite, isLoading: authLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const { showToast, ToastComponent } = useToast();
  const showToastRef = useRef(showToast);
  showToastRef.current = showToast;

  const [stock, setStock] = useState<StockItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (!activeSite) {
        router.push('/sites');
      } else {
        setIsLoading(true);
        api.getStock(activeSite.id)
          .then(data => setStock(data))
          .catch(err => showToastRef.current(err.message || 'Failed to load', 'error'))
          .finally(() => setIsLoading(false));
      }
    }
  }, [authLoading, isAuthenticated, activeSite, router]);

  const filteredStock = stock.filter(item => 
    item.tool.name.includes(searchTerm) || 
    item.tool.code.includes(searchTerm) ||
    item.tool.category.includes(searchTerm)
  );

  const groupedStock = filteredStock.reduce((acc, item) => {
    const cat = item.tool.category;
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {} as Record<string, StockItem[]>);

  if (authLoading || !activeSite) {
    return <Loading />;
  }

  return (
    <>
      <Header />
      <div className="page-content">
        <div className="container">
          <h2 className="mb-lg">{'\u0645\u062E\u0632\u0648\u0646 \u0627\u0644\u0645\u0639\u062F\u0627\u062A'} &#x1F527;</h2>
          <div className="search-container">
            <input
              type="text"
              className="search-input"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          {isLoading ? (
            <LoadingInline />
          ) : stock.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">&#x1F4E6;</div>
              <p className="empty-state-text">{'\u0644\u0627 \u062A\u0648\u062C\u062F \u0645\u0639\u062F\u0627\u062A'}</p>
            </div>
          ) : filteredStock.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">&#x1F50D;</div>
              <p className="empty-state-text">No results</p>
            </div>
          ) : (
            Object.entries(groupedStock).map(([category, items]) => (
              <div key={category} className="mb-lg">
                <h4 className="mb-sm" style={{ color: 'var(--primary)' }}>{category}</h4>
                {items.map(item => (
                  <div key={item.toolId} className="list-item">
                    <div className="list-item-content">
                      <div className="list-item-title">{item.tool.name}</div>
                      <div className="list-item-subtitle">Code: {item.tool.code}</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                        {item.quantity}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {'\u0642\u0637\u0639\u0629'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))
          )}
          {stock.length > 0 && (
            <div className="card mt-lg" style={{ textAlign: 'center' }}>
              <p className="text-muted" style={{ margin: 0 }}>
                Total: <strong>{stock.length}</strong> items | 
                <strong>{stock.reduce((sum, s) => sum + s.quantity, 0)}</strong> pieces
              </p>
            </div>
          )}
        </div>
      </div>
      <BottomNav />
      {ToastComponent}
    </>
  );
}
