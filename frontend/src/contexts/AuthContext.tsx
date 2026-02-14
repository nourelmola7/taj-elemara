'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, User, SiteWithStatus } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  activeSite: SiteWithStatus | null;
  sites: SiteWithStatus[];
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (username: string, pin: string) => Promise<void>;
  logout: () => Promise<void>;
  selectSite: (site: SiteWithStatus) => Promise<void>;
  clearSite: () => void;
  refreshSites: () => Promise<SiteWithStatus[]>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [activeSite, setActiveSite] = useState<SiteWithStatus | null>(null);
  const [sites, setSites] = useState<SiteWithStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSites = useCallback(async () => {
    try {
      const siteList = await api.getSites();
      setSites(siteList);
      return siteList;
    } catch (error) {
      console.error('Failed to fetch sites:', error);
      return [];
    }
  }, []);

  // Check auth status on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { user: userData, activeSiteId } = await api.getMe();
        setUser(userData);
        
        const siteList = await refreshSites();
        
        // Note: We intentionally don't restore activeSite from session
        // User must select site every time app opens (per requirements)
        // But we keep track of it for the current session
        if (activeSiteId) {
          const site = siteList.find(s => s.id === activeSiteId);
          if (site) setActiveSite(site);
        }
      } catch {
        // Not authenticated
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [refreshSites]);

  const login = async (username: string, pin: string) => {
    const { user: userData } = await api.login(username, pin);
    setUser(userData);
    await refreshSites();
    // Clear active site - user must select
    setActiveSite(null);
  };

  const logout = async () => {
    try {
      await api.logout();
    } finally {
      setUser(null);
      setActiveSite(null);
      setSites([]);
    }
  };

  const selectSite = async (site: SiteWithStatus) => {
    await api.setSite(site.id);
    setActiveSite(site);
  };

  const clearSite = () => {
    setActiveSite(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        activeSite,
        sites,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        selectSite,
        clearSite,
        refreshSites,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
