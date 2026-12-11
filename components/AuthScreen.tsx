'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { Calendar, Lock, ShieldAlert, Sparkles } from 'lucide-react';
import { auth, googleProvider, isFirebaseConfigured } from '@/lib/firebase';
import { SELECTABLE_THEMES, THEMES } from '@/lib/themes';
import { ThemeId } from '@/lib/types';
import { MascotIllustration, MascotThumbnail } from './MascotIllustration';

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

const THEME_STORAGE_KEY = 'wfo-planner-theme';
const THEME_EVENT = 'wfo-theme-change';

function subscribeTheme(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function getThemeSnapshot(): ThemeId {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'default' || raw === 'wfc' || raw === 'wfa' || raw === 'wfo' || raw === 'dark') {
      return raw;
    }
  } catch {
    // Ignore storage errors
  }
  return 'default';
}

function getThemeServerSnapshot(): ThemeId {
  return 'default';
}

export function AuthScreen() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const previewTheme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', previewTheme);
  }, [previewTheme]);

  const handlePreviewTheme = (nextTheme: ThemeId) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      window.dispatchEvent(new Event(THEME_EVENT));
    } catch {
      // Ignore storage errors
    }
  };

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

  const themeTitle = THEMES[previewTheme].title;

  return (
    <main className="app-backdrop">
      <section className="card auth-single-card" style={{ padding: '28px' }}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-2">
            <span className="auth-badge">
              <Sparkles className="w-3.5 h-3.5" />
              <span>CLOUD SYNC</span>
            </span>
            <div className="flex items-center gap-2.5">
              <span
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: 'var(--color-indigo-light)', color: 'var(--color-indigo)' }}
              >
                <Calendar className="w-5 h-5" />
              </span>
              <div>
                <h1
                  className="text-xl font-extrabold m-0"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {themeTitle}
                </h1>
                <p className="text-xs mt-0.5 mb-0" style={{ color: 'var(--text-muted)' }}>
                  Sign in with Google to continue
                </p>
              </div>
            </div>
          </div>

          {previewTheme !== 'default' && (
            <div className="shrink-0">
              <MascotIllustration theme={previewTheme} mood="happy" size={64} />
            </div>
          )}
        </div>

        {error && <div className="status-banner danger text-xs">{error}</div>}

        <button
          type="button"
          className="google-signin-btn"
          onClick={handleGoogleSignIn}
          disabled={loading}
        >
          <GoogleLogo />
          <span>{loading ? 'Signing in...' : 'Continue with Google'}</span>
        </button>

        <div className="pt-3 border-t" style={{ borderColor: 'var(--divider-color)' }}>
          <span className="field-label">THEME</span>
          <div className="theme-grid">
            {SELECTABLE_THEMES.map((id) => {
              const meta = THEMES[id];
              return (
                <button
                  key={id}
                  type="button"
                  className={`theme-chip ${previewTheme === id ? 'active' : ''}`}
                  onClick={() => handlePreviewTheme(id)}
                >
                  <MascotThumbnail theme={id} />
                  <span>{meta.chipLabel}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            className={`theme-default-btn ${previewTheme === 'default' ? 'active' : ''}`}
            onClick={() => handlePreviewTheme('default')}
          >
            Default Theme
          </button>
        </div>

        <div
          className="flex items-center justify-center gap-1.5 text-[11px]"
          style={{ color: 'var(--text-muted)' }}
        >
          <Lock className="w-3 h-3" />
          <span>Secured by Firebase Authentication &amp; Firestore</span>
        </div>
      </section>
    </main>
  );
}
