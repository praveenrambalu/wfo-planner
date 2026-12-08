'use client';

import React, { useSyncExternalStore } from 'react';
import { HelpCircle, X } from 'lucide-react';

const HELPER_KEY = 'wfo-helper-minimized';
const HELPER_EVENT = 'wfo-helper-change';

const STEPS = [
  'Enter your overall bonus',
  'Right-click dates for Leave, Exception, Half Day, or Holiday',
  'Click dates to toggle At Office / No Show',
  'Check your compliance & bonus tier',
];

function subscribeHelper(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(HELPER_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(HELPER_EVENT, callback);
  };
}

function getHelperSnapshot(): boolean {
  try {
    return localStorage.getItem(HELPER_KEY) !== 'false';
  } catch {
    return true;
  }
}

function getHelperServerSnapshot(): boolean {
  return true;
}

export function OnboardingHelper() {
  const minimized = useSyncExternalStore(
    subscribeHelper,
    getHelperSnapshot,
    getHelperServerSnapshot
  );

  const toggle = (nextMinimized: boolean) => {
    try {
      localStorage.setItem(HELPER_KEY, String(nextMinimized));
      window.dispatchEvent(new Event(HELPER_EVENT));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="onboarding-helper">
      {minimized ? (
        <button
          type="button"
          className="onboarding-fab"
          onClick={() => toggle(false)}
          title="How to use"
          aria-label="How to use"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
      ) : (
        <div className="onboarding-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-extrabold uppercase tracking-wider">How to use</span>
            <button
              type="button"
              className="period-nav-btn"
              onClick={() => toggle(true)}
              aria-label="Minimize guide"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <ol className="m-0 pl-4 flex flex-col gap-1.5 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {STEPS.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
