'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/Toast';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();
  const { showToast, ToastComponent } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      showToast('Please enter username', 'error');
      return;
    }
    if (pin.length !== 4) {
      showToast('PIN must be 4 digits', 'error');
      return;
    }
    setIsLoading(true);
    try {
      await login(username.trim(), pin);
      router.push('/sites');
    } catch (error: unknown) {
      const err = error as Error;
      showToast(err.message || 'Login failed', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePinInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 4);
    setPin(value);
  };

  return (
    <div className="page-content" style={{ paddingBottom: '2rem' }}>
      <div className="container" style={{ maxWidth: '400px', paddingTop: '3rem' }}>
        <div className="text-center mb-xl">
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>&#x1F3D7;</div>
          <h1 style={{ marginBottom: '0.5rem' }}>&#x0646;&#x0638;&#x0627;&#x0645; &#x0625;&#x062F;&#x0627;&#x0631;&#x0629; &#x0627;&#x0644;&#x0645;&#x0648;&#x0627;&#x0642;&#x0639;</h1>
          <p className="text-muted">&#x062A;&#x0633;&#x062C;&#x064A;&#x0644; &#x0627;&#x0644;&#x062F;&#x062E;&#x0648;&#x0644; &#x0644;&#x0644;&#x0645;&#x062A;&#x0627;&#x0628;&#x0639;&#x0629;</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="username">
              &#x0627;&#x0633;&#x0645; &#x0627;&#x0644;&#x0645;&#x0633;&#x062A;&#x062E;&#x062F;&#x0645;
            </label>
            <input
              id="username"
              type="text"
              className="form-input"
              placeholder="admin"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              autoCapitalize="none"
              disabled={isLoading}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="pin">
              &#x0631;&#x0645;&#x0632; PIN (4 &#x0623;&#x0631;&#x0642;&#x0627;&#x0645;)
            </label>
            <input
              id="pin"
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              className="form-input"
              placeholder="1234"
              value={pin}
              onChange={handlePinInput}
              maxLength={4}
              style={{ textAlign: 'center', letterSpacing: '1rem', fontSize: '2rem' }}
              disabled={isLoading}
            />
          </div>
          <button 
            type="submit" 
            className="btn btn-primary btn-lg"
            disabled={isLoading || !username || pin.length !== 4}
          >
            {isLoading ? '...' : '\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644'}
          </button>
        </form>
        <div className="text-center mt-xl">
          <p className="text-muted" style={{ fontSize: '0.875rem' }}>
            Test: admin / 1234
          </p>
        </div>
      </div>
      {ToastComponent}
    </div>
  );
}
