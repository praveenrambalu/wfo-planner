'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Building2,
  Calendar as CalendarIcon,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Coffee,
  Moon,
  Palmtree,
  Plane,
  ShieldCheck,
  Sparkles,
  Star,
  Umbrella,
  X,
  XCircle,
} from 'lucide-react';
import { getHolidayName } from '@/lib/holidays';
import {
  formatContextDate,
  formatTooltipDate,
  getCalendarGridSlots,
  toDateKey,
} from '@/lib/periods';
import { THEMES } from '@/lib/themes';
import {
  CycleEvaluation,
  DayStatus,
  EvaluationCycleInfo,
  PeriodRange,
  ThemeId,
} from '@/lib/types';
import { MascotIllustration } from './MascotIllustration';

export type CalendarViewMode = 'monthly' | 'quarterly';

interface CalendarPanelProps {
  theme: ThemeId;
  viewMode: CalendarViewMode;
  period: PeriodRange;
  cycle: EvaluationCycleInfo;
  allSchedules: Record<string, Record<string, DayStatus>>;
  evaluation: CycleEvaluation;
  readOnly?: boolean;
  onViewModeChange: (mode: CalendarViewMode) => void;
  onPrevPeriod: () => void;
  onNextPeriod: () => void;
  onPrevQuarter: () => void;
  onNextQuarter: () => void;
  onToggleAtOffice: (periodKey: string, dateKey: string) => void;
  onSetDayStatus: (periodKey: string, dateKey: string, status: DayStatus | null) => void;
  onBulkSetDayStatus: (
    targets: Array<{ periodKey: string; dateKey: string }>,
    status: DayStatus | null
  ) => void;
}

const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

interface ContextMenuState {
  periodKey: string;
  dateKey: string;
  date: Date;
  x: number;
  y: number;
}

function getAtOfficeIcon(theme: ThemeId, className = 'w-4 h-4') {
  if (theme === 'wfc') return <Coffee className={className} />;
  if (theme === 'wfa') return <Palmtree className={className} />;
  if (theme === 'dark') return <Moon className={className} />;
  return <Building2 className={className} />;
}

export function CalendarPanel({
  theme,
  viewMode,
  period,
  cycle,
  allSchedules,
  evaluation,
  readOnly = false,
  onViewModeChange,
  onPrevPeriod,
  onNextPeriod,
  onPrevQuarter,
  onNextQuarter,
  onToggleAtOffice,
  onSetDayStatus,
  onBulkSetDayStatus,
}: CalendarPanelProps) {
  const themeMeta = THEMES[theme];
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [showSpeech, setShowSpeech] = useState(false);
  const [speechIdx, setSpeechIdx] = useState(0);
  const [multiSelectMode, setMultiSelectMode] = useState(false);
  const [selectedDates, setSelectedDates] = useState<Record<string, { periodKey: string; dateKey: string }>>({});
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const selectedList = Object.values(selectedDates);
  const selectedCount = selectedList.length;

  const toggleDateSelection = (periodKey: string, dateKey: string) => {
    const compositeKey = `${periodKey}::${dateKey}`;
    setSelectedDates((prev) => {
      const next = { ...prev };
      if (next[compositeKey]) {
        delete next[compositeKey];
      } else {
        next[compositeKey] = { periodKey, dateKey };
      }
      return next;
    });
  };

  const applyBulkStatus = (status: DayStatus | null) => {
    if (selectedCount === 0) return;
    onBulkSetDayStatus(selectedList, status);
    setSelectedDates({});
  };

  const pickRandomSpeech = () => {
    const count = themeMeta.speech[evaluation.mood].length;
    if (count <= 1) {
      setSpeechIdx(0);
      return;
    }
    setSpeechIdx(Math.floor(Math.random() * count));
  };

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setContextMenu(null);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setContextMenu(null);
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  const openContextMenuAt = (
    periodKey: string,
    dateKey: string,
    date: Date,
    clientX: number,
    clientY: number
  ) => {
    const x = Math.min(clientX, window.innerWidth - 205);
    const y = Math.min(clientY, window.innerHeight - 280);
    setContextMenu({ periodKey, dateKey, date, x, y });
  };

  const renderMonthGrid = (targetPeriod: PeriodRange, compact = false) => {
    const slots = getCalendarGridSlots(targetPeriod);
    const schedule = allSchedules[targetPeriod.key] ?? {};
    const todayKey = toDateKey(new Date());

    return (
      <>
        <div className="calendar-weekdays">
          {WEEKDAYS.map((day) => (
            <div key={day} className="calendar-weekday">
              {day}
            </div>
          ))}
        </div>

        <div className="calendar-grid">
          {slots.map((slot) => {
            if (!slot.date) {
              return <div key={slot.key} className="calendar-cell-empty" />;
            }

            const date = slot.date;
            const dateKey = slot.key;
            const status = schedule[dateKey];
            const holidayName = getHolidayName(dateKey);
            const iconSize = compact ? 'w-3 h-3' : 'w-4 h-4';

            let cellClass = 'available';
            let tooltipLabel = `${formatTooltipDate(date)} — Unassigned`;
            let icon: React.ReactNode = <Circle className={`${iconSize} opacity-30`} />;

            if (slot.isWeekend) {
              cellClass = 'weekend';
              tooltipLabel = `${formatTooltipDate(date)} — Weekend`;
              icon = null;
            } else if (status === 'At Office') {
              cellClass = 'at-office';
              tooltipLabel = `${formatTooltipDate(date)} — At Office`;
              icon = getAtOfficeIcon(theme, iconSize);
            } else if (status === 'Exception') {
              cellClass = 'exception';
              tooltipLabel = `${formatTooltipDate(date)} — Exception`;
              icon = <ShieldCheck className={iconSize} />;
            } else if (status === 'Leave') {
              cellClass = 'leave';
              tooltipLabel = `${formatTooltipDate(date)} — Leave`;
              icon = <Plane className={iconSize} />;
            } else if (status === 'Half Day Leave') {
              cellClass = 'half-day';
              tooltipLabel = `${formatTooltipDate(date)} — Half Day Leave`;
              icon = <Clock className={iconSize} />;
            } else if (status === 'No Show') {
              cellClass = 'no-show';
              tooltipLabel = `${formatTooltipDate(date)} — No Show`;
              icon = <XCircle className={iconSize} />;
            } else if (status === 'Holiday') {
              cellClass = 'holiday';
              tooltipLabel = `${formatTooltipDate(date)} — ${holidayName ?? 'Holiday'}`;
              icon = <Sparkles className={iconSize} />;
            }

            const isToday = dateKey === todayKey;
            const isSelected =
              !readOnly &&
              multiSelectMode &&
              Boolean(selectedDates[`${targetPeriod.key}::${dateKey}`]);

            return (
              <button
                key={dateKey}
                type="button"
                disabled={slot.isWeekend}
                className={`calendar-cell ${cellClass} ${isToday ? 'today-cell' : ''} ${isSelected ? 'selected-multi' : ''}`}
                onClick={() => {
                  if (slot.isWeekend || readOnly) return;
                  if (multiSelectMode) {
                    toggleDateSelection(targetPeriod.key, dateKey);
                  } else {
                    onToggleAtOffice(targetPeriod.key, dateKey);
                  }
                }}
                onContextMenu={(e) => {
                  if (slot.isWeekend || readOnly) return;
                  e.preventDefault();
                  openContextMenuAt(targetPeriod.key, dateKey, date, e.clientX, e.clientY);
                }}
                onTouchStart={(e) => {
                  if (slot.isWeekend || readOnly) return;
                  const touch = e.touches[0];
                  longPressTimerRef.current = setTimeout(() => {
                    openContextMenuAt(
                      targetPeriod.key,
                      dateKey,
                      date,
                      touch.clientX,
                      touch.clientY
                    );
                  }, 400);
                }}
                onTouchEnd={() => {
                  if (longPressTimerRef.current) {
                    clearTimeout(longPressTimerRef.current);
                    longPressTimerRef.current = null;
                  }
                }}
                onTouchMove={() => {
                  if (longPressTimerRef.current) {
                    clearTimeout(longPressTimerRef.current);
                    longPressTimerRef.current = null;
                  }
                }}
              >
                <span className="cell-date-num flex items-center gap-1">
                  <span>{date.getDate()}</span>
                  {isToday && (
                    <Star
                      className="today-star-icon"
                      fill="#f59e0b"
                      stroke="#b45309"
                      strokeWidth={2}
                      aria-label="Today"
                    />
                  )}
                </span>
                {icon && <span className="cell-icon-box">{icon}</span>}
                <span className="cell-tooltip">
                  {isToday ? `${tooltipLabel} • Today` : tooltipLabel}
                </span>
              </button>
            );
          })}
        </div>
      </>
    );
  };

  const speechLines = themeMeta.speech[evaluation.mood];
  const speechText = speechLines[speechIdx % speechLines.length];

  return (
    <section className="card calendar-panel">
      <header className="calendar-header">
        <div>
          <h1 className="calendar-title">{themeMeta.title}</h1>
          <div className="calendar-subtitle">
            {cycle.label} • Month {cycle.monthIndex}/3
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="view-tabs" role="tablist" aria-label="Planner view mode">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'monthly'}
              className={`view-tab-btn ${viewMode === 'monthly' ? 'active' : ''}`}
              onClick={() => onViewModeChange('monthly')}
            >
              Monthly
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'quarterly'}
              className={`view-tab-btn ${viewMode === 'quarterly' ? 'active' : ''}`}
              onClick={() => onViewModeChange('quarterly')}
            >
              Quarterly
            </button>
          </div>

          {!readOnly && (
            <button
              type="button"
              className="action-btn text-xs py-1.5 px-2.5 multi-select-toggle"
              style={
                multiSelectMode
                  ? {
                      background: 'var(--color-indigo)',
                      borderColor: 'var(--color-indigo)',
                      color: '#ffffff',
                    }
                  : undefined
              }
              onClick={() => {
                setMultiSelectMode((prev) => !prev);
                setSelectedDates({});
              }}
              title="Select multiple dates to change status at once"
            >
              <CheckSquare className="w-3.5 h-3.5" />
              <span>{multiSelectMode ? 'Done' : 'Multi-Select'}</span>
            </button>
          )}

          <div className="period-nav">
            <button
              type="button"
              className="period-nav-btn"
              onClick={viewMode === 'monthly' ? onPrevPeriod : onPrevQuarter}
              aria-label={viewMode === 'monthly' ? 'Previous month' : 'Previous quarter'}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="period-label">
              <CalendarIcon className="w-3.5 h-3.5" style={{ color: 'var(--color-indigo)' }} />
              <span>{viewMode === 'monthly' ? period.label : cycle.label}</span>
            </span>
            <button
              type="button"
              className="period-nav-btn"
              onClick={viewMode === 'monthly' ? onNextPeriod : onNextQuarter}
              aria-label={viewMode === 'monthly' ? 'Next month' : 'Next quarter'}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {!readOnly && multiSelectMode && (
        <div className="bulk-action-bar">
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold">
              {selectedCount} {selectedCount === 1 ? 'date' : 'dates'} selected
            </span>
            {selectedCount > 0 && (
              <button
                type="button"
                className="text-[11px] font-bold underline bg-transparent border-none cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
                onClick={() => setSelectedDates({})}
              >
                Clear selection
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={selectedCount === 0}
              className="action-btn text-[11px] py-1 px-2"
              onClick={() => applyBulkStatus('At Office')}
            >
              <span className="w-2 h-2 rounded-full" style={{ background: '#16a34a' }} />
              <span>At Office</span>
            </button>
            <button
              type="button"
              disabled={selectedCount === 0}
              className="action-btn text-[11px] py-1 px-2"
              onClick={() => applyBulkStatus('Exception')}
            >
              <span className="w-2 h-2 rounded-full" style={{ background: '#ea580c' }} />
              <span>Exception</span>
            </button>
            <button
              type="button"
              disabled={selectedCount === 0}
              className="action-btn text-[11px] py-1 px-2"
              onClick={() => applyBulkStatus('Leave')}
            >
              <span className="w-2 h-2 rounded-full" style={{ background: '#2563eb' }} />
              <span>Leave</span>
            </button>
            <button
              type="button"
              disabled={selectedCount === 0}
              className="action-btn text-[11px] py-1 px-2"
              onClick={() => applyBulkStatus('Half Day Leave')}
            >
              <span className="w-2 h-2 rounded-full" style={{ background: '#db2777' }} />
              <span>Half Day</span>
            </button>
            <button
              type="button"
              disabled={selectedCount === 0}
              className="action-btn text-[11px] py-1 px-2"
              onClick={() => applyBulkStatus('No Show')}
            >
              <span className="w-2 h-2 rounded-full" style={{ background: '#dc2626' }} />
              <span>No Show</span>
            </button>
            <button
              type="button"
              disabled={selectedCount === 0}
              className="action-btn text-[11px] py-1 px-2"
              onClick={() => applyBulkStatus('Holiday')}
            >
              <span className="w-2 h-2 rounded-full" style={{ background: '#7c3aed' }} />
              <span>Holiday</span>
            </button>
            <button
              type="button"
              disabled={selectedCount === 0}
              className="action-btn text-[11px] py-1 px-2"
              onClick={() => applyBulkStatus(null)}
            >
              <X className="w-3 h-3 opacity-70" />
              <span>Clear</span>
            </button>
          </div>
        </div>
      )}

      {viewMode === 'monthly' ? (
        (() => {
          const activeMonthMetrics = evaluation.months.find(
            (m) => m.period.key === period.key
          )?.metrics;
          return (
            <>
              {activeMonthMetrics && (
                <div className="flex items-center justify-between gap-2 mb-3 px-1">
                  <div>
                    <span className="text-xs font-extrabold">{period.label}</span>
                    <span className="text-[11px] ml-2" style={{ color: 'var(--text-muted)' }}>
                      ({activeMonthMetrics.attendedDays}/{activeMonthMetrics.workingDays} days)
                    </span>
                  </div>
                  <span
                    className="text-xs font-extrabold px-2.5 py-0.5 rounded-full"
                    style={{
                      background: activeMonthMetrics.isCompliant
                        ? 'var(--color-success-bg)'
                        : 'var(--color-danger-bg)',
                      color: activeMonthMetrics.isCompliant
                        ? 'var(--color-success-text)'
                        : 'var(--color-danger-text)',
                    }}
                  >
                    {activeMonthMetrics.wfoPct}%
                  </span>
                </div>
              )}
              {renderMonthGrid(period, false)}
            </>
          );
        })()
      ) : (
        <div className="quarterly-grid">
          {evaluation.months.map((item) => (
            <div key={item.period.key} className="quarterly-month-card">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div>
                  <span className="text-xs font-extrabold">{item.period.label}</span>
                  <span className="text-[11px] ml-2" style={{ color: 'var(--text-muted)' }}>
                    ({item.metrics.attendedDays}/{item.metrics.workingDays} days)
                  </span>
                </div>
                <span
                  className="text-[11px] font-extrabold px-2 py-0.5 rounded-full"
                  style={{
                    background: item.metrics.isCompliant
                      ? 'var(--color-success-bg)'
                      : 'var(--color-danger-bg)',
                    color: item.metrics.isCompliant
                      ? 'var(--color-success-text)'
                      : 'var(--color-danger-text)',
                  }}
                >
                  {item.metrics.wfoPct}%
                </span>
              </div>
              {renderMonthGrid(item.period, true)}
            </div>
          ))}
        </div>
      )}

      <div className="legend-bar">
        <span className="legend-item">
          <span style={{ color: '#16a34a' }}>{getAtOfficeIcon(theme, 'w-3.5 h-3.5')}</span>
          <span>At Office</span>
        </span>
        <span className="legend-item">
          <ShieldCheck className="w-3.5 h-3.5" style={{ color: '#ea580c' }} />
          <span>Exception</span>
        </span>
        <span className="legend-item">
          <Plane className="w-3.5 h-3.5" style={{ color: '#2563eb' }} />
          <span>Leave</span>
        </span>
        <span className="legend-item">
          <Clock className="w-3.5 h-3.5" style={{ color: '#db2777' }} />
          <span>Half Day</span>
        </span>
        <span className="legend-item">
          <XCircle className="w-3.5 h-3.5" style={{ color: '#dc2626' }} />
          <span>No Show</span>
        </span>
        <span className="legend-item">
          <Sparkles className="w-3.5 h-3.5" style={{ color: '#7c3aed' }} />
          <span>Holiday</span>
        </span>
        <span className="legend-item">
          <Umbrella className="w-3.5 h-3.5 opacity-55" />
          <span>Weekend</span>
        </span>
      </div>

      {theme !== 'default' && (
        <div
          className="card-mascot-wrapper"
          onMouseEnter={() => {
            pickRandomSpeech();
            setShowSpeech(true);
          }}
          onMouseLeave={() => setShowSpeech(false)}
          onClick={() => {
            pickRandomSpeech();
            setShowSpeech((prev) => !prev);
          }}
        >
          {showSpeech && <div className="mascot-speech-bubble">{speechText}</div>}
          <MascotIllustration theme={theme} mood={evaluation.mood} size={135} />
        </div>
      )}

      {contextMenu && (
        <div
          ref={menuRef}
          className="context-menu"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          role="menu"
        >
          <div className="context-menu-header">{formatContextDate(contextMenu.date)}</div>
          <button
            type="button"
            className="context-menu-item"
            onClick={() => {
              onSetDayStatus(contextMenu.periodKey, contextMenu.dateKey, 'At Office');
              setContextMenu(null);
            }}
          >
            <Building2 className="w-4 h-4" style={{ color: '#16a34a' }} />
            <span>At Office</span>
          </button>
          <button
            type="button"
            className="context-menu-item"
            onClick={() => {
              onSetDayStatus(contextMenu.periodKey, contextMenu.dateKey, 'Exception');
              setContextMenu(null);
            }}
          >
            <ShieldCheck className="w-4 h-4" style={{ color: '#ea580c' }} />
            <span>Exception</span>
          </button>
          <button
            type="button"
            className="context-menu-item"
            onClick={() => {
              onSetDayStatus(contextMenu.periodKey, contextMenu.dateKey, 'Leave');
              setContextMenu(null);
            }}
          >
            <Plane className="w-4 h-4" style={{ color: '#2563eb' }} />
            <span>Leave</span>
          </button>
          <button
            type="button"
            className="context-menu-item"
            onClick={() => {
              onSetDayStatus(contextMenu.periodKey, contextMenu.dateKey, 'Half Day Leave');
              setContextMenu(null);
            }}
          >
            <Clock className="w-4 h-4" style={{ color: '#db2777' }} />
            <span>Half Day Leave</span>
          </button>
          <button
            type="button"
            className="context-menu-item"
            onClick={() => {
              onSetDayStatus(contextMenu.periodKey, contextMenu.dateKey, 'No Show');
              setContextMenu(null);
            }}
          >
            <XCircle className="w-4 h-4" style={{ color: '#dc2626' }} />
            <span>No Show</span>
          </button>
          <button
            type="button"
            className="context-menu-item"
            onClick={() => {
              onSetDayStatus(contextMenu.periodKey, contextMenu.dateKey, 'Holiday');
              setContextMenu(null);
            }}
          >
            <Sparkles className="w-4 h-4" style={{ color: '#7c3aed' }} />
            <span>Holiday</span>
          </button>
          <button
            type="button"
            className="context-menu-item"
            onClick={() => {
              onSetDayStatus(contextMenu.periodKey, contextMenu.dateKey, null);
              setContextMenu(null);
            }}
          >
            <Circle className="w-4 h-4 opacity-50" />
            <span>Clear date</span>
          </button>
        </div>
      )}
    </section>
  );
}
