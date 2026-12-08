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
  autoPlanSchedule,
  calculateCycleEvaluation,
  calculatePeriodMetrics,
  formatCopySummary,
  initializePeriodSchedule,
} from '@/lib/quota';
import {
  DayStatus,
  Grade,
  PeriodRange,
  PlannerData,
  ThemeId,
} from '@/lib/types';

const STORAGE_KEY = 'wfo-planner-data';

function buildInitialData(): PlannerData {
  const initialPeriod = getPeriodForDate(new Date());
  const grade: Grade = 'D-E';
  return {
    settings: {
      grade,
      theme: 'halloween',
      activePeriodStart: initialPeriod.start.toISOString(),
      activePeriodEnd: initialPeriod.end.toISOString(),
    },
    schedules: {
      [initialPeriod.key]: initializePeriodSchedule(initialPeriod, grade),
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
        return parsed;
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

  const [pendingGrade, setPendingGrade] = useState<Grade | null>(null);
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
      initializePeriodSchedule(activePeriod, data.settings.grade)
    );
  }, [data, activePeriod]);

  const cycle = useMemo(
    () => (activePeriod ? getEvaluationCycle(activePeriod) : null),
    [activePeriod]
  );

  const metrics = useMemo(
    () =>
      data && activePeriod
        ? calculatePeriodMetrics(activePeriod, activeSchedule, data.settings.grade)
        : null,
    [data, activePeriod, activeSchedule]
  );

  const evaluation = useMemo(
    () =>
      data && cycle
        ? calculateCycleEvaluation(cycle, data.schedules, data.settings.grade)
        : null,
    [data, cycle]
  );

  if (!data || !activePeriod || !cycle || !metrics || !evaluation) {
    return <main className="app-backdrop" />;
  }

  const selectPeriod = (nextPeriod: PeriodRange) => {
    setData((prev) => {
      if (!prev) return prev;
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
              [nextPeriod.key]: initializePeriodSchedule(nextPeriod, prev.settings.grade),
            },
      };
    });
  };

  const handleToggleWfo = (dateKey: string) => {
    setData((prev) => {
      if (!prev) return prev;
      const current =
        prev.schedules[activePeriod.key] ??
        initializePeriodSchedule(activePeriod, prev.settings.grade);
      const nextSchedule = { ...current };
      if (nextSchedule[dateKey] === 'WFO') {
        delete nextSchedule[dateKey];
      } else {
        nextSchedule[dateKey] = 'WFO';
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
      if (!prev) return prev;
      const current =
        prev.schedules[activePeriod.key] ??
        initializePeriodSchedule(activePeriod, prev.settings.grade);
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

  const handleConfirmGradeChange = () => {
    if (!pendingGrade) return;
    const nextGrade = pendingGrade;
    setPendingGrade(null);

    setData((prev) => {
      if (!prev) return prev;
      const updatedSchedules: Record<string, Record<string, DayStatus>> = {};
      for (const [key, sched] of Object.entries(prev.schedules)) {
        const [startStr] = key.split('_');
        const period = getPeriodForDate(new Date(`${startStr}T00:00:00`));
        updatedSchedules[key] = autoPlanSchedule(period, nextGrade, sched, false);
      }
      if (!updatedSchedules[activePeriod.key]) {
        updatedSchedules[activePeriod.key] = initializePeriodSchedule(activePeriod, nextGrade);
      }

      return {
        settings: {
          ...prev.settings,
          grade: nextGrade,
        },
        schedules: updatedSchedules,
      };
    });
  };

  const handleConfirmReset = () => {
    setConfirmResetOpen(false);
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        schedules: {
          ...prev.schedules,
          [activePeriod.key]: initializePeriodSchedule(activePeriod, prev.settings.grade),
        },
      };
    });
  };

  const handleThemeChange = (nextTheme: ThemeId) => {
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        settings: {
          ...prev.settings,
          theme: nextTheme,
        },
      };
    });
  };

  const handleCopySummary = async () => {
    const text = formatCopySummary(
      activePeriod,
      activeSchedule,
      data.settings.grade,
      metrics,
      cycle,
      evaluation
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
          grade={data.settings.grade}
          leaveCount={metrics.leaveDays}
          holidayCount={metrics.holidayDays}
          theme={data.settings.theme}
          copied={copied}
          exporting={exporting}
          onRequestGradeChange={(next) => setPendingGrade(next)}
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
          onToggleWfo={handleToggleWfo}
          onSetDayStatus={handleSetDayStatus}
        />

        <ResultsPanel
          grade={data.settings.grade}
          activePeriod={activePeriod}
          metrics={metrics}
          cycle={cycle}
          evaluation={evaluation}
          onSelectPeriod={selectPeriod}
        />
      </div>

      <OnboardingHelper />

      <ConfirmModal
        open={pendingGrade !== null}
        title="Change Grade & Reset Plan?"
        message={`Changing your grade to ${pendingGrade ?? ''} requires recalculating your WFO quota. This will regenerate suggested WFO dates and clear your custom WFO selections.`}
        onCancel={() => setPendingGrade(null)}
        onConfirm={handleConfirmGradeChange}
      />

      <ConfirmModal
        open={confirmResetOpen}
        title="Reset Schedule?"
        message="This will reset your current period schedule back to the default suggested WFO plan and holidays."
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={handleConfirmReset}
      />
    </main>
  );
}
