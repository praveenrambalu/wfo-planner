'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Briefcase,
  Building2,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Circle,
  Coffee,
  Ghost,
  Palmtree,
  Plane,
  Sparkles,
  Umbrella,
} from 'lucide-react';
import { getHolidayName } from '@/lib/holidays';
import {
  formatContextDate,
  formatTooltipDate,
  getCalendarGridSlots,
} from '@/lib/periods';
import { THEMES } from '@/lib/themes';
import {
  DayStatus,
  EvaluationCycleInfo,
  MascotMood,
  PeriodRange,
  ThemeId,
} from '@/lib/types';
import { MascotIllustration } from './MascotIllustration';

interface CalendarPanelProps {
  theme: ThemeId;
  period: PeriodRange;
  cycle: EvaluationCycleInfo;
  schedule: Record<string, DayStatus>;
  mood: MascotMood;
  onPrevPeriod: () => void;
  onNextPeriod: () => void;
  onToggleWfo: (dateKey: string) => void;
  onSetDayStatus: (dateKey: string, status: DayStatus | null) => void;
}

const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

interface ContextMenuState {
  dateKey: string;
  date: Date;
  x: number;
  y: number;
}

function getPlannedIcon(theme: ThemeId, className = 'w-4 h-4') {
  if (theme === 'wfc') return <Coffee className={className} />;
  if (theme === 'wfa') return <Palmtree className={className} />;
  if (theme === 'halloween') return <Ghost className={className} />;
  return <Building2 className={className} />;
}

export function CalendarPanel({
  theme,
  period,
  cycle,
  schedule,
  mood,
  onPrevPeriod,
  onNextPeriod,
  onToggleWfo,
  onSetDayStatus,
}: CalendarPanelProps) {
  const themeMeta = THEMES[theme];
  const slots = getCalendarGridSlots(period);
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [showSpeech, setShowSpeech] = useState(false);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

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

  const openContextMenuAt = (dateKey: string, date: Date, clientX: number, clientY: number) => {
    const x = Math.min(clientX, window.innerWidth - 205);
    const y = Math.min(clientY, window.innerHeight - 190);
    setContextMenu({ dateKey, date, x, y });
  };

  const speechLines = themeMeta.speech[mood];
  const speechText = speechLines[0];

  return (
    <section className="card calendar-panel">
      <header className="calendar-header">
        <div>
          <h1 className="calendar-title">{themeMeta.title}</h1>
          <div className="calendar-subtitle">
            {cycle.label} • Month {cycle.monthIndex}/3
          </div>
        </div>

        <div className="period-nav">
          <button
            type="button"
            className="period-nav-btn"
            onClick={onPrevPeriod}
            aria-label="Previous period"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="period-label">
            <CalendarIcon className="w-3.5 h-3.5" style={{ color: 'var(--color-indigo)' }} />
            <span>{period.label}</span>
          </span>
          <button
            type="button"
            className="period-nav-btn"
            onClick={onNextPeriod}
            aria-label="Next period"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </header>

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

          let cellClass = 'available';
          let tooltipLabel = formatTooltipDate(date);
          let icon: React.ReactNode = <Circle className="w-3.5 h-3.5 opacity-30" />;

          if (slot.isWeekend) {
            cellClass = 'weekend';
            tooltipLabel = `${formatTooltipDate(date)} — Weekend`;
            icon = null;
          } else if (status === 'WFO') {
            cellClass = 'wfo';
            tooltipLabel = `${formatTooltipDate(date)} — Planned WFO`;
            icon = getPlannedIcon(theme, 'w-4 h-4');
          } else if (status === 'Leave') {
            cellClass = 'leave';
            tooltipLabel = `${formatTooltipDate(date)} — Leave`;
            icon = <Plane className="w-4 h-4" />;
          } else if (status === 'Holiday') {
            cellClass = 'holiday';
            tooltipLabel = `${formatTooltipDate(date)} — ${holidayName ?? 'Holiday'}`;
            icon = <Sparkles className="w-4 h-4" />;
          } else {
            tooltipLabel = `${formatTooltipDate(date)} — Available`;
          }

          return (
            <button
              key={dateKey}
              type="button"
              disabled={slot.isWeekend}
              className={`calendar-cell ${cellClass}`}
              onClick={() => {
                if (!slot.isWeekend) {
                  onToggleWfo(dateKey);
                }
              }}
              onContextMenu={(e) => {
                if (slot.isWeekend) return;
                e.preventDefault();
                openContextMenuAt(dateKey, date, e.clientX, e.clientY);
              }}
              onTouchStart={(e) => {
                if (slot.isWeekend) return;
                const touch = e.touches[0];
                longPressTimerRef.current = setTimeout(() => {
                  openContextMenuAt(dateKey, date, touch.clientX, touch.clientY);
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
              <span className="cell-date-num">{date.getDate()}</span>
              {icon && <span className="cell-icon-box">{icon}</span>}
              <span className="cell-tooltip">{tooltipLabel}</span>
            </button>
          );
        })}
      </div>

      <div className="legend-bar">
        <span className="legend-item">
          <span style={{ color: 'var(--color-indigo)' }}>{getPlannedIcon(theme, 'w-3.5 h-3.5')}</span>
          <span>{themeMeta.legend.planned}</span>
        </span>
        <span className="legend-item">
          <Circle className="w-3.5 h-3.5 opacity-45" />
          <span>{themeMeta.legend.available}</span>
        </span>
        <span className="legend-item">
          <Plane className="w-3.5 h-3.5" style={{ color: '#d97706' }} />
          <span>{themeMeta.legend.leave}</span>
        </span>
        <span className="legend-item">
          <Sparkles className="w-3.5 h-3.5" style={{ color: '#e11d48' }} />
          <span>{themeMeta.legend.holiday}</span>
        </span>
        <span className="legend-item">
          <Umbrella className="w-3.5 h-3.5 opacity-55" />
          <span>{themeMeta.legend.weekend}</span>
        </span>
      </div>

      {theme !== 'default' && (
        <div
          className="card-mascot-wrapper"
          onMouseEnter={() => setShowSpeech(true)}
          onMouseLeave={() => setShowSpeech(false)}
          onClick={() => setShowSpeech((prev) => !prev)}
        >
          {showSpeech && <div className="mascot-speech-bubble">{speechText}</div>}
          <MascotIllustration theme={theme} mood={mood} size={135} />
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
              onSetDayStatus(contextMenu.dateKey, 'WFO');
              setContextMenu(null);
            }}
          >
            <Briefcase className="w-4 h-4" style={{ color: 'var(--color-indigo)' }} />
            <span>Plan WFO</span>
          </button>
          <button
            type="button"
            className="context-menu-item"
            onClick={() => {
              onSetDayStatus(contextMenu.dateKey, 'Leave');
              setContextMenu(null);
            }}
          >
            <Plane className="w-4 h-4" style={{ color: '#d97706' }} />
            <span>Mark as Leave</span>
          </button>
          <button
            type="button"
            className="context-menu-item"
            onClick={() => {
              onSetDayStatus(contextMenu.dateKey, 'Holiday');
              setContextMenu(null);
            }}
          >
            <Sparkles className="w-4 h-4" style={{ color: '#e11d48' }} />
            <span>Mark as Holiday</span>
          </button>
          <button
            type="button"
            className="context-menu-item"
            onClick={() => {
              onSetDayStatus(contextMenu.dateKey, null);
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
