'use client';

import React, { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { Calendar, LogIn, ShieldAlert } from 'lucide-react';
import { auth, googleProvider, isFirebaseConfigured } from '@/lib/firebase';

export function AuthScreen() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isFirebaseConfigured) {
    return (
      <main className="app-backdrop">
        <div className="card max-w-lg w-full" style={{ padding: '28px' }}>
          <div className="flex items-center gap-3 mb-3">
            <ShieldAlert className="w-6 h-6" style={{ color: 'var(--color-warning)' }} />
            <h1 className="text-lg font-extrabold m-0">Firebase Configuration Required</h1>
          </div>
          <p className="text-xs leading-relaxed mb-4" style={{ color: 'var(--text-muted)' }}>
            To store user-specific calendars, enable multi-calendar sync, and share calendars across
            users, add your Firebase project credentials to <code>.env.local</code>:
          </p>
          <pre
            className="text-[11px] p-3 rounded-xl overflow-x-auto mb-4"
            style={{
              background: 'var(--surface-sub)',
              border: '1px solid var(--surface-sub-border)',
            }}
          >
{`NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...`}
          </pre>
          <p className="text-xs m-0" style={{ color: 'var(--text-muted)' }}>
            See <code>.env.local.example</code> and <code>firestore.rules</code> in the project
            root, then restart <code>npm run dev</code>.
          </p>
        </div>
      </main>
    );
  }

  const handleGoogleSignIn = async () => {
    if (!auth || !googleProvider) return;
    setError(null);
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="app-backdrop">
      <div className="card max-w-sm w-full" style={{ padding: '28px' }}>
        <div className="flex items-center gap-3 mb-4">
          <span
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'var(--color-indigo-light)', color: 'var(--color-indigo)' }}
          >
            <Calendar className="w-5 h-5" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold m-0">WFO Planner</h1>
            <p className="text-xs m-0" style={{ color: 'var(--text-muted)' }}>
              Sign in to manage and share your calendars
            </p>
          </div>
        </div>

        {error && <div className="status-banner danger text-xs mb-3">{error}</div>}

        <button
          type="button"
          className="action-btn w-full"
          style={{
            background: 'var(--color-indigo)',
            borderColor: 'var(--color-indigo)',
            color: '#ffffff',
          }}
          onClick={handleGoogleSignIn}
          disabled={loading}
        >
          <LogIn className="w-4 h-4" />
          <span>{loading ? 'Signing in...' : 'Continue with Google'}</span>
        </button>
      </div>
    </main>
  );
}
