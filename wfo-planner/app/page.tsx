'use client';

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { CalendarPanel } from '@/components/CalendarPanel';
import { ConfirmModal } from '@/components/ConfirmModal';
import { OnboardingHelper } from '@/components/OnboardingHelper';
import { ResultsPanel } from '@/components/ResultsPanel';
import { SettingsPanel } from '@/components/SettingsPanel';
import {
  getEvaluationCycle,
  getPeriodForDate,
  shiftPeriod,
} from '@/lib/periods';
import {
  calculateCycleEvaluation,
  calculatePeriodMetrics,
  formatCopySummary,
  initializePeriodSchedule,
} from '@/lib/quota';
import {
  DayStatus,
  PeriodRange,
  PlannerData,
  ThemeId,
} from '@/lib/types';

const STORAGE_KEY = 'wfo-planner-data-v3';

function buildInitialData(): PlannerData {
  const initialPeriod = getPeriodForDate(new Date());
  return {
    settings: {
      theme: 'halloween',
      bonusAmount: 10000,
      activePeriodStart: initialPeriod.start.toISOString(),
      activePeriodEnd: initialPeriod.end.toISOString(),
    },
    schedules: {
      [initialPeriod.key]: initializePeriodSchedule(initialPeriod),
    },
  };
}

const subscribeNoop = () => () => {};

function loadOrBuildData(): PlannerData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PlannerData;
      if (parsed?.settings && parsed?.schedules) {
        return {
          settings: {
            theme: parsed.settings.theme ?? 'halloween',
            bonusAmount:
              typeof parsed.settings.bonusAmount === 'number'
                ? parsed.settings.bonusAmount
                : 10000,
            activePeriodStart: parsed.settings.activePeriodStart,
            activePeriodEnd: parsed.settings.activePeriodEnd,
          },
          schedules: parsed.schedules,
        };
      }
    }
  } catch {
    // Fallback to initial data
  }
  return buildInitialData();
}

export default function HomePage() {
  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
  const initialClientData = useMemo(
    () => (isClient ? loadOrBuildData() : null),
    [isClient]
  );
  const [userData, setUserData] = useState<PlannerData | null>(null);
  const data = userData ?? initialClientData;

  const setData = (updater: (prev: PlannerData) => PlannerData) => {
    setUserData((prev) => {
      const base = prev ?? initialClientData;
      if (!base) return prev;
      return updater(base);
    });
  };

  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const dashboardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!data) return;
    document.documentElement.setAttribute('data-theme', data.settings.theme);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }, [data]);

  const activePeriod: PeriodRange | null = useMemo(() => {
    if (!data) return null;
    const startDate = new Date(data.settings.activePeriodStart);
    if (Number.isNaN(startDate.getTime())) {
      return getPeriodForDate(new Date());
    }
    return getPeriodForDate(startDate);
  }, [data]);

  const activeSchedule = useMemo(() => {
    if (!data || !activePeriod) return {};
    return (
      data.schedules[activePeriod.key] ??
      initializePeriodSchedule(activePeriod)
    );
  }, [data, activePeriod]);

  const cycle = useMemo(
    () => (activePeriod ? getEvaluationCycle(activePeriod) : null),
    [activePeriod]
  );

  const metrics = useMemo(
    () =>
      data && activePeriod
        ? calculatePeriodMetrics(activePeriod, activeSchedule)
        : null,
    [data, activePeriod, activeSchedule]
  );

  const evaluation = useMemo(
    () =>
      data && cycle
        ? calculateCycleEvaluation(cycle, data.schedules, data.settings.bonusAmount)
        : null,
    [data, cycle]
  );

  if (!data || !activePeriod || !cycle || !metrics || !evaluation) {
    return <main className="app-backdrop" />;
  }

  const selectPeriod = (nextPeriod: PeriodRange) => {
    setData((prev) => {
      const hasSchedule = Boolean(prev.schedules[nextPeriod.key]);
      return {
        settings: {
          ...prev.settings,
          activePeriodStart: nextPeriod.start.toISOString(),
          activePeriodEnd: nextPeriod.end.toISOString(),
        },
        schedules: hasSchedule
          ? prev.schedules
          : {
              ...prev.schedules,
              [nextPeriod.key]: initializePeriodSchedule(nextPeriod),
            },
      };
    });
  };

  const handleToggleAtOffice = (dateKey: string) => {
    setData((prev) => {
      const current =
        prev.schedules[activePeriod.key] ??
        initializePeriodSchedule(activePeriod);
      const nextSchedule = { ...current };
      if (nextSchedule[dateKey] === 'At Office') {
        nextSchedule[dateKey] = 'No Show';
      } else {
        nextSchedule[dateKey] = 'At Office';
      }
      return {
        ...prev,
        schedules: {
          ...prev.schedules,
          [activePeriod.key]: nextSchedule,
        },
      };
    });
  };

  const handleSetDayStatus = (dateKey: string, status: DayStatus | null) => {
    setData((prev) => {
      const current =
        prev.schedules[activePeriod.key] ??
        initializePeriodSchedule(activePeriod);
      const nextSchedule = { ...current };
      if (status === null) {
        delete nextSchedule[dateKey];
      } else {
        nextSchedule[dateKey] = status;
      }
      return {
        ...prev,
        schedules: {
          ...prev.schedules,
          [activePeriod.key]: nextSchedule,
        },
      };
    });
  };

  const handleBonusAmountChange = (nextAmount: number) => {
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        bonusAmount: nextAmount,
      },
    }));
  };

  const handleConfirmReset = () => {
    setConfirmResetOpen(false);
    setData((prev) => ({
      ...prev,
      schedules: {
        ...prev.schedules,
        [activePeriod.key]: initializePeriodSchedule(activePeriod),
      },
    }));
  };

  const handleThemeChange = (nextTheme: ThemeId) => {
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: nextTheme,
      },
    }));
  };

  const handleCopySummary = async () => {
    const text = formatCopySummary(
      activePeriod,
      activeSchedule,
      metrics,
      cycle,
      evaluation,
      data.settings.bonusAmount
    );
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleExportPng = async () => {
    if (!dashboardRef.current || exporting) return;
    setExporting(true);
    try {
      const html2canvas = (await import('html2canvas-pro')).default;
      const canvas = await html2canvas(dashboardRef.current, {
        scale: 2,
        backgroundColor: null,
        useCORS: true,
      });
      const shortMonth = activePeriod.start.toLocaleString('en-US', { month: 'short' });
      const year = activePeriod.start.getFullYear();
      const link = document.createElement('a');
      link.download = `WFO_Plan_${shortMonth}_${year}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } finally {
      setExporting(false);
    }
  };

  return (
    <main className="app-backdrop">
      <div ref={dashboardRef} className="layout-container">
        <SettingsPanel
          bonusAmount={data.settings.bonusAmount}
          attendedCount={metrics.attendedDays}
          noShowCount={metrics.noShowDays}
          holidayCount={metrics.holidayDays}
          theme={data.settings.theme}
          copied={copied}
          exporting={exporting}
          onBonusAmountChange={handleBonusAmountChange}
          onThemeChange={handleThemeChange}
          onExportPng={handleExportPng}
          onCopySummary={handleCopySummary}
          onRequestReset={() => setConfirmResetOpen(true)}
        />

        <CalendarPanel
          theme={data.settings.theme}
          period={activePeriod}
          cycle={cycle}
          schedule={activeSchedule}
          mood={evaluation.mood}
          onPrevPeriod={() => selectPeriod(shiftPeriod(activePeriod, -1))}
          onNextPeriod={() => selectPeriod(shiftPeriod(activePeriod, 1))}
          onToggleAtOffice={handleToggleAtOffice}
          onSetDayStatus={handleSetDayStatus}
        />

        <ResultsPanel
          bonusAmount={data.settings.bonusAmount}
          activePeriod={activePeriod}
          metrics={metrics}
          cycle={cycle}
          evaluation={evaluation}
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
    </main>
  );
}
