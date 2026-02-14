'use client';

import { AuthProvider } from '@/contexts/AuthContext';
import { ServiceWorkerRegister } from './ServiceWorker';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ServiceWorkerRegister />
      {children}
    </AuthProvider>
  );
}
