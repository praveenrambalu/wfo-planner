'use client';

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { User, onAuthStateChanged, signOut } from 'firebase/auth';
import { AuthScreen } from '@/components/AuthScreen';
import { CalendarManagerBar } from '@/components/CalendarManagerBar';
import { CalendarPanel, CalendarViewMode } from '@/components/CalendarPanel';
import { ConfirmModal } from '@/components/ConfirmModal';
import { OnboardingHelper } from '@/components/OnboardingHelper';
import { ResultsPanel } from '@/components/ResultsPanel';
import { SettingsPanel } from '@/components/SettingsPanel';
import { ShareModal } from '@/components/ShareModal';
import {
  createCalendarDoc,
  deleteCalendarDoc,
  getUserAccessRole,
  renameCalendarDoc,
  subscribeCalendarById,
  subscribeUserCalendars,
  updateCalendarSettingsAndSchedules,
  updateCalendarSharing,
  upsertUserProfile,
} from '@/lib/calendarsDb';
import { auth, isFirebaseConfigured } from '@/lib/firebase';
import {
  getEvaluationCycle,
  getPeriodForDate,
  parseDateKey,
  shiftPeriod,
} from '@/lib/periods';
import {
  calculateCycleEvaluation,
  calculatePeriodMetrics,
  formatCopySummary,
  initializePeriodSchedule,
} from '@/lib/quota';
import {
  CalendarDocument,
  DayStatus,
  LinkAccess,
  PeriodRange,
  PlannerSettings,
  ShareRole,
  ThemeId,
} from '@/lib/types';

const THEME_STORAGE_KEY = 'wfo-planner-theme';
const THEME_EVENT = 'wfo-theme-change';

function normalizeTheme(rawTheme: unknown): ThemeId {
  if (
    rawTheme === 'default' ||
    rawTheme === 'wfc' ||
    rawTheme === 'wfa' ||
    rawTheme === 'wfo' ||
    rawTheme === 'dark'
  ) {
    return rawTheme;
  }
  return 'default';
}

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
    return normalizeTheme(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'default';
  }
}

function getThemeServerSnapshot(): ThemeId {
  return 'default';
}

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const [calendars, setCalendars] = useState<CalendarDocument[]>([]);
  const [linkCalendar, setLinkCalendar] = useState<CalendarDocument | null>(null);
  const [activeCalendarId, setActiveCalendarId] = useState<string>('');
  const [calendarsLoaded, setCalendarsLoaded] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  const [viewMode, setViewMode] = useState<CalendarViewMode>('monthly');
  const [viewOnlyLock, setViewOnlyLock] = useState(true);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [pendingDeleteCalendar, setPendingDeleteCalendar] = useState<CalendarDocument | null>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState<'monthly' | 'quarterly' | null>(null);
  const dashboardRef = useRef<HTMLDivElement | null>(null);
  const autoCreatedRef = useRef(false);

  // 1. Firebase Auth listener
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        upsertUserProfile(nextUser).catch(() => {});
      } else {
        setCalendars([]);
        setLinkCalendar(null);
        setActiveCalendarId('');
        setCalendarsLoaded(false);
        autoCreatedRef.current = false;
      }
    });
    return () => unsub();
  }, []);

  // 2. Subscribe to user's owned & shared calendars
  useEffect(() => {
    if (!user) return;
    const unsub = subscribeUserCalendars(
      user,
      (list) => {
        setCalendars(list);
        setCalendarsLoaded(true);
        setDbError(null);
      },
      (err) => {
        setCalendarsLoaded(true);
        setDbError(err.message || 'Failed to load calendars from Firestore.');
      }
    );
    return () => unsub();
  }, [user, retryTick]);

  // 3. Support ?calendar=<id> direct share links
  useEffect(() => {
    if (!user || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const sharedId = params.get('calendar');
    if (!sharedId) return;

    const unsub = subscribeCalendarById(sharedId, (cal) => {
      if (cal && getUserAccessRole(cal, user)) {
        setLinkCalendar(cal);
        setActiveCalendarId(cal.id);
      }
    });
    return () => unsub();
  }, [user]);

  // 4. Auto-create initial "WFO" calendar if user has none
  useEffect(() => {
    if (!user || !calendarsLoaded || dbError || autoCreatedRef.current) return;
    const owned = calendars.filter((c) => c.ownerId === user.uid);
    if (owned.length === 0 && !linkCalendar) {
      autoCreatedRef.current = true;
      createCalendarDoc(user, 'WFO')
        .then((newId) => setActiveCalendarId(newId))
        .catch((err: unknown) => {
          autoCreatedRef.current = false;
          setDbError(
            err instanceof Error
              ? err.message
              : 'Failed to create your initial calendar in Firestore.'
          );
        });
    }
  }, [user, calendarsLoaded, dbError, calendars, linkCalendar]);

  const allCalendars = useMemo(() => {
    const map = new Map<string, CalendarDocument>();
    for (const c of calendars) map.set(c.id, c);
    if (linkCalendar && !map.has(linkCalendar.id)) {
      map.set(linkCalendar.id, linkCalendar);
    }
    return Array.from(map.values());
  }, [calendars, linkCalendar]);

  const activeCalendar = useMemo(() => {
    if (allCalendars.length === 0) return null;
    return allCalendars.find((c) => c.id === activeCalendarId) ?? allCalendars[0];
  }, [allCalendars, activeCalendarId]);

  const activeRole = useMemo(() => {
    if (!activeCalendar || !user) return null;
    return getUserAccessRole(activeCalendar, user);
  }, [activeCalendar, user]);

  const isReadOnly = activeRole === 'viewer' || viewOnlyLock;

  const activeTheme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', activeTheme);
  }, [activeTheme]);

  const activePeriod: PeriodRange | null = useMemo(() => {
    if (!activeCalendar) return null;
    const startDate = new Date(activeCalendar.settings.activePeriodStart);
    if (Number.isNaN(startDate.getTime())) {
      return getPeriodForDate(new Date());
    }
    return getPeriodForDate(startDate);
  }, [activeCalendar]);

  const activeSchedule = useMemo(() => {
    if (!activeCalendar || !activePeriod) return {};
    return (
      activeCalendar.schedules?.[activePeriod.key] ??
      initializePeriodSchedule(activePeriod)
    );
  }, [activeCalendar, activePeriod]);

  const cycle = useMemo(
    () => (activePeriod ? getEvaluationCycle(activePeriod) : null),
    [activePeriod]
  );

  const quarterSchedules = useMemo(() => {
    if (!activeCalendar || !cycle) return {};
    const merged: Record<string, Record<string, DayStatus>> = {
      ...(activeCalendar.schedules ?? {}),
    };
    for (const m of cycle.months) {
      if (!merged[m.key]) {
        merged[m.key] = initializePeriodSchedule(m);
      }
    }
    return merged;
  }, [activeCalendar, cycle]);

  const metrics = useMemo(
    () =>
      activeCalendar && activePeriod
        ? calculatePeriodMetrics(activePeriod, activeSchedule)
        : null,
    [activeCalendar, activePeriod, activeSchedule]
  );

  const evaluation = useMemo(
    () =>
      activeCalendar && cycle
        ? calculateCycleEvaluation(
            cycle,
            quarterSchedules,
            activeCalendar.settings?.bonusAmount ?? 10000
          )
        : null,
    [activeCalendar, cycle, quarterSchedules]
  );

  if (!authReady) {
    return <main className="app-backdrop" />;
  }

  if (!isFirebaseConfigured || !user) {
    return <AuthScreen />;
  }

  if (!activeCalendar || !activePeriod || !cycle || !metrics || !evaluation) {
    return (
      <main className="app-backdrop">
        <div className="card p-6 max-w-md w-full flex flex-col gap-3">
          <div className="text-sm font-extrabold">
            {dbError ? 'Could not load calendars' : 'Loading your calendars...'}
          </div>
          {dbError && (
            <>
              <div className="status-banner danger text-xs">{dbError}</div>
              <p className="text-xs m-0" style={{ color: 'var(--text-muted)' }}>
                Make sure <strong>Cloud Firestore</strong> is created in your Firebase Console and{' '}
                <code>firestore.rules</code> are published.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="action-btn text-xs"
                  onClick={() => {
                    autoCreatedRef.current = false;
                    setCalendarsLoaded(false);
                    setDbError(null);
                    setRetryTick((t) => t + 1);
                  }}
                >
                  Retry
                </button>
                <button
                  type="button"
                  className="action-btn text-xs"
                  onClick={() => auth && signOut(auth)}
                >
                  Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    );
  }

  const persistCalendarUpdate = (
    nextSettings: PlannerSettings,
    nextSchedules: Record<string, Record<string, DayStatus>>
  ) => {
    updateCalendarSettingsAndSchedules(
      activeCalendar.id,
      nextSettings,
      nextSchedules
    ).catch(() => {});
  };

  const selectPeriod = (nextPeriod: PeriodRange) => {
    const currentSchedules = activeCalendar.schedules ?? {};
    const hasSchedule = Boolean(currentSchedules[nextPeriod.key]);
    const nextSettings: PlannerSettings = {
      ...activeCalendar.settings,
      activePeriodStart: nextPeriod.start.toISOString(),
      activePeriodEnd: nextPeriod.end.toISOString(),
    };
    const nextSchedules = hasSchedule
      ? currentSchedules
      : {
          ...currentSchedules,
          [nextPeriod.key]: initializePeriodSchedule(nextPeriod),
        };
    persistCalendarUpdate(nextSettings, nextSchedules);
  };

  const getScheduleForKey = (
    schedules: Record<string, Record<string, DayStatus>>,
    periodKey: string
  ) => {
    if (schedules[periodKey]) return schedules[periodKey];
    const [startStr] = periodKey.split('_');
    const targetPeriod = getPeriodForDate(parseDateKey(startStr));
    return initializePeriodSchedule(targetPeriod);
  };

  const handleToggleAtOffice = (periodKey: string, dateKey: string) => {
    if (isReadOnly) return;
    const currentSchedules = activeCalendar.schedules ?? {};
    const current = getScheduleForKey(currentSchedules, periodKey);
    const nextSchedule = { ...current };
    nextSchedule[dateKey] = nextSchedule[dateKey] === 'At Office' ? 'No Show' : 'At Office';
    persistCalendarUpdate(activeCalendar.settings, {
      ...currentSchedules,
      [periodKey]: nextSchedule,
    });
  };

  const handleSetDayStatus = (periodKey: string, dateKey: string, status: DayStatus | null) => {
    if (isReadOnly) return;
    const currentSchedules = activeCalendar.schedules ?? {};
    const current = getScheduleForKey(currentSchedules, periodKey);
    const nextSchedule = { ...current };
    if (status === null) {
      delete nextSchedule[dateKey];
    } else {
      nextSchedule[dateKey] = status;
    }
    persistCalendarUpdate(activeCalendar.settings, {
      ...currentSchedules,
      [periodKey]: nextSchedule,
    });
  };

  const handleBulkSetDayStatus = (
    targets: Array<{ periodKey: string; dateKey: string }>,
    status: DayStatus | null
  ) => {
    if (isReadOnly || targets.length === 0) return;
    const nextSchedules = { ...(activeCalendar.schedules ?? {}) };
    for (const { periodKey, dateKey } of targets) {
      const current = getScheduleForKey(nextSchedules, periodKey);
      const updated = { ...current };
      if (status === null) {
        delete updated[dateKey];
      } else {
        updated[dateKey] = status;
      }
      nextSchedules[periodKey] = updated;
    }
    persistCalendarUpdate(activeCalendar.settings, nextSchedules);
  };

  const handleBonusAmountChange = (nextAmount: number) => {
    if (isReadOnly) return;
    persistCalendarUpdate(
      { ...activeCalendar.settings, bonusAmount: nextAmount },
      activeCalendar.schedules ?? {}
    );
  };

  const handleThemeChange = (nextTheme: ThemeId) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      window.dispatchEvent(new Event(THEME_EVENT));
    } catch {
      // Ignore storage errors
    }
  };

  const handleConfirmReset = () => {
    setConfirmResetOpen(false);
    if (isReadOnly) return;
    persistCalendarUpdate(activeCalendar.settings, {
      ...(activeCalendar.schedules ?? {}),
      [activePeriod.key]: initializePeriodSchedule(activePeriod),
    });
  };

  const handleCreateCalendar = async (name: string) => {
    const newId = await createCalendarDoc(user, name);
    setActiveCalendarId(newId);
  };

  const handleRenameCalendar = async (id: string, name: string) => {
    await renameCalendarDoc(id, name);
  };

  const handleDeleteCalendar = async (id: string) => {
    const target = allCalendars.find((c) => c.id === id) ?? null;
    setPendingDeleteCalendar(target);
  };

  const handleConfirmDeleteCalendar = async () => {
    if (!pendingDeleteCalendar) return;
    const id = pendingDeleteCalendar.id;
    setPendingDeleteCalendar(null);
    await deleteCalendarDoc(id);
    if (activeCalendarId === id) {
      const remaining = allCalendars.filter((c) => c.id !== id);
      setActiveCalendarId(remaining[0]?.id ?? '');
    }
  };

  const handleSaveSharing = async (
    sharedWith: string[],
    sharedRoles: Record<string, ShareRole>,
    linkAccess: LinkAccess
  ) => {
    await updateCalendarSharing(activeCalendar.id, sharedWith, sharedRoles, linkAccess);
  };

  const handleCopySummary = async () => {
    const text = formatCopySummary(
      activePeriod,
      activeSchedule,
      metrics,
      cycle,
      evaluation,
      activeCalendar.settings?.bonusAmount ?? 0
    );
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleExportPng = async (mode: 'monthly' | 'quarterly') => {
    if (!dashboardRef.current || exporting !== null) return;
    setExporting(mode);
    const previousMode = viewMode;
    try {
      if (viewMode !== mode) {
        setViewMode(mode);
      }
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => setTimeout(resolve, 60))
        )
      );
      const html2canvas = (await import('html2canvas-pro')).default;
      const canvas = await html2canvas(dashboardRef.current, {
        scale: 2,
        backgroundColor: null,
        useCORS: true,
      });
      const shortMonth = activePeriod.start.toLocaleString('en-US', { month: 'short' });
      const year = activePeriod.start.getFullYear();
      const safeCalName = activeCalendar.name.replace(/\s+/g, '_');
      const link = document.createElement('a');
      link.download =
        mode === 'monthly'
          ? `${safeCalName}_Monthly_${shortMonth}_${year}.png`
          : `${safeCalName}_Quarterly_Q${cycle.quarterNumber}_${year}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } finally {
      if (previousMode !== mode) {
        setViewMode(previousMode);
      }
      setExporting(null);
    }
  };

  const ownedCount = allCalendars.filter((c) => c.ownerId === user.uid).length;

  return (
    <main className="app-backdrop">
      <CalendarManagerBar
        userEmail={user.email ?? ''}
        userName={user.displayName ?? ''}
        userPhotoUrl={user.photoURL ?? null}
        calendars={allCalendars}
        activeCalendarId={activeCalendar.id}
        activeRole={activeRole}
        ownedCount={ownedCount}
        viewOnlyLock={viewOnlyLock}
        onToggleViewOnly={() => setViewOnlyLock((prev) => !prev)}
        onSelectCalendar={(id) => setActiveCalendarId(id)}
        onCreateCalendar={handleCreateCalendar}
        onRenameCalendar={handleRenameCalendar}
        onDeleteCalendar={handleDeleteCalendar}
        onOpenShare={() => setShareModalOpen(true)}
        onSignOut={() => auth && signOut(auth)}
      />

      <div
        ref={dashboardRef}
        className={`layout-container ${viewMode === 'quarterly' ? 'quarterly-mode' : ''} ${exporting !== null ? 'exporting-snapshot' : ''} ${exporting === 'quarterly' ? 'exporting-quarterly' : ''}`}
      >
        <SettingsPanel
          bonusAmount={activeCalendar.settings?.bonusAmount ?? 10000}
          attendedCount={
            viewMode === 'monthly' ? metrics.attendedDays : evaluation.quarterAttended
          }
          noShowCount={
            viewMode === 'monthly' ? metrics.noShowDays : evaluation.quarterNoShow
          }
          holidayCount={metrics.holidayDays}
          theme={activeTheme}
          copied={copied}
          exporting={exporting}
          readOnly={isReadOnly}
          onBonusAmountChange={handleBonusAmountChange}
          onThemeChange={handleThemeChange}
          onExportPng={handleExportPng}
          onCopySummary={handleCopySummary}
          onRequestReset={() => setConfirmResetOpen(true)}
        />

        <CalendarPanel
          theme={activeTheme}
          viewMode={viewMode}
          period={activePeriod}
          cycle={cycle}
          allSchedules={quarterSchedules}
          evaluation={evaluation}
          readOnly={isReadOnly}
          onViewModeChange={setViewMode}
          onPrevPeriod={() => selectPeriod(shiftPeriod(activePeriod, -1))}
          onNextPeriod={() => selectPeriod(shiftPeriod(activePeriod, 1))}
          onPrevQuarter={() => selectPeriod(shiftPeriod(activePeriod, -3))}
          onNextQuarter={() => selectPeriod(shiftPeriod(activePeriod, 3))}
          onToggleAtOffice={handleToggleAtOffice}
          onSetDayStatus={handleSetDayStatus}
          onBulkSetDayStatus={handleBulkSetDayStatus}
        />

        <ResultsPanel
          bonusAmount={activeCalendar.settings?.bonusAmount ?? 10000}
          activePeriod={activePeriod}
          metrics={metrics}
          cycle={cycle}
          evaluation={evaluation}
          isQuarterlyExport={exporting === 'quarterly'}
          onSelectPeriod={selectPeriod}
        />
      </div>

      <OnboardingHelper />

      <ConfirmModal
        open={confirmResetOpen}
        title="Reset Schedule?"
        message="This will reset your current month schedule back to the default suggested WFO plan and holidays."
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={handleConfirmReset}
      />

      <ConfirmModal
        open={pendingDeleteCalendar !== null}
        title="Delete Calendar?"
        message={`This will permanently delete "${pendingDeleteCalendar?.name ?? ''}" and all its attendance data.`}
        confirmLabel="Delete"
        confirmTextRequired={pendingDeleteCalendar?.name}
        danger
        onCancel={() => setPendingDeleteCalendar(null)}
        onConfirm={handleConfirmDeleteCalendar}
      />

      <ShareModal
        open={shareModalOpen}
        calendar={activeCalendar}
        onClose={() => setShareModalOpen(false)}
        onSaveSharing={handleSaveSharing}
      />
    </main>
  );
}
