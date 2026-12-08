'use client';

import React from 'react';
import { BONUS_TIERS, formatBonusNumber } from '@/lib/quota';
import {
  CycleEvaluation,
  EvaluationCycleInfo,
  PeriodMetrics,
  PeriodRange,
} from '@/lib/types';

interface ResultsPanelProps {
  bonusAmount: number;
  activePeriod: PeriodRange;
  metrics: PeriodMetrics;
  cycle: EvaluationCycleInfo;
  evaluation: CycleEvaluation;
  isQuarterlyExport?: boolean;
  onSelectPeriod: (period: PeriodRange) => void;
}

export function ResultsPanel({
  bonusAmount,
  activePeriod,
  metrics,
  cycle,
  evaluation,
  isQuarterlyExport = false,
  onSelectPeriod,
}: ResultsPanelProps) {
  let headline = 'Full attendance';
  let subtitle = 'All working days counted as attended (allowance gain).';

  if (metrics.attendedDays === 0 && metrics.workingDays > 0) {
    headline = 'No attendance recorded';
    subtitle = 'Click working days on the calendar to mark attendance.';
  } else if (metrics.attendedDays < metrics.workingDays) {
    headline = `${metrics.attendedDays} / ${metrics.workingDays} Office Days Attended`;
    subtitle = metrics.isCompliant
      ? 'Meets minimum 60% attendance compliance'
      : 'Below 60% minimum attendance threshold';
  }

  const evalBadgeLabel = evaluation.isCompliant ? 'Compliant' : 'Non-Compliant';

  const evalCalloutText = evaluation.isCompliant
    ? `Quota met — allowance safe! (${evaluation.bonusPct}% bonus tier)`
    : 'Non-Compliant — reach at least 60% attendance across the quarter.';

  return (
    <aside className="card results-panel-container">
      <h2 className="panel-heading">Overview &amp; Results</h2>

      <div
        className="results-sections"
        style={
          isQuarterlyExport
            ? {
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: '18px',
                alignItems: 'start',
              }
            : undefined
        }
      >
        {/* Part 1: Monthly Attendance */}
        <div className="results-part">
          <span className="field-label">MONTHLY ATTENDANCE</span>

          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <div className="text-sm font-extrabold leading-snug">{headline}</div>
              <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                {subtitle}
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-xl font-extrabold leading-none">{metrics.wfoPct}%</div>
              <div
                className="text-[10px] font-extrabold tracking-wider mt-1"
                style={{ color: 'var(--text-muted)' }}
              >
                ATTENDED
              </div>
            </div>
          </div>

          <div className="progress-bar-container">
            <div
              className={`progress-bar-fill ${metrics.isCompliant ? 'complete' : ''}`}
              style={{ width: `${metrics.wfoPct}%` }}
            />
          </div>

          <div className="summary-box">
            <div className="flex items-center justify-between text-xs">
              <span style={{ color: 'var(--text-muted)' }}>Working Days:</span>
              <span className="font-bold">{metrics.workingDays} days</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span style={{ color: 'var(--text-muted)' }}>Attended (Gain):</span>
              <span className="font-bold">{metrics.attendedDays} days</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span style={{ color: 'var(--text-muted)' }}>No Show (Loss):</span>
              <span className="font-bold">{metrics.noShowDays} days</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span style={{ color: 'var(--text-muted)' }}>Compliance:</span>
              <span
                className="font-bold"
                style={{
                  color: metrics.isCompliant
                    ? 'var(--color-success-text)'
                    : 'var(--color-danger-text)',
                }}
              >
                {metrics.isCompliant ? 'Compliant' : 'Non-Compliant'}
              </span>
            </div>

            {metrics.isCompliant ? (
              <div className="status-banner safe">
                <span>Quota met — allowance safe!</span>
              </div>
            ) : (
              <div className="status-banner danger">
                <span>Non-Compliant — attendance miss (below 60%)</span>
              </div>
            )}
          </div>
        </div>

        {!isQuarterlyExport && <div className="section-divider" />}

        {/* Part 2: Quarterly Evaluation & Anticipated Bonus */}
        <div className="results-part">
          <span className="field-label">QUARTERLY EVALUATION</span>

          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-bold">{cycle.label}</span>
            <span
              className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full"
              style={{
                background: evaluation.isCompliant
                  ? 'var(--color-success-bg)'
                  : 'var(--color-danger-bg)',
                color: evaluation.isCompliant
                  ? 'var(--color-success-text)'
                  : 'var(--color-danger-text)',
              }}
            >
              {evalBadgeLabel}
            </span>
          </div>

          <div className="flex items-end justify-between gap-2 mb-2">
            <div>
              <div className="text-xs font-extrabold">Quarterly Attendance</div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {evaluation.quarterAttended} / {evaluation.quarterWorkingDays} working days
              </div>
            </div>
            <div className="text-lg font-extrabold leading-none">{evaluation.quarterPct}%</div>
          </div>

          <div className="progress-bar-container mb-3">
            <div
              className="progress-bar-fill"
              style={{
                width: `${evaluation.quarterPct}%`,
                background:
                  evaluation.status === 'safe'
                    ? 'var(--color-success)'
                    : evaluation.status === 'caution'
                      ? 'var(--color-warning)'
                      : 'var(--color-danger)',
              }}
            />
          </div>

          <div className="summary-box">
            <div className="flex items-center justify-between text-xs">
              <span style={{ color: 'var(--text-muted)' }}>Target Bonus:</span>
              <span className="font-bold">{formatBonusNumber(bonusAmount)}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span style={{ color: 'var(--text-muted)' }}>Anticipated Bonus:</span>
              <span className="text-sm font-extrabold" style={{ color: 'var(--color-indigo)' }}>
                {formatBonusNumber(evaluation.anticipatedBonus)} ({evaluation.bonusPct}%)
              </span>
            </div>
          </div>
        </div>

        {/* Part 3: Bonus Tiers & Month Stepper */}
        <div className="results-part">
          <span className="field-label">BONUS TIERS &amp; MONTHS</span>

          <div className="summary-box mb-3" style={{ marginTop: 0 }}>
            <div className="flex flex-col gap-1">
              {BONUS_TIERS.map((tier) => {
                const isActiveTier = evaluation.bonusPct === tier.bonusPct;
                return (
                  <div
                    key={tier.minPct}
                    className="flex items-center justify-between text-[11px] px-2 py-1 rounded-md"
                    style={{
                      background: isActiveTier ? 'var(--color-indigo-light)' : 'transparent',
                      fontWeight: isActiveTier ? 700 : 500,
                      color: isActiveTier ? 'var(--text-main)' : 'var(--text-muted)',
                    }}
                  >
                    <span>{tier.minPct}% and above</span>
                    <span>{tier.bonusPct}% bonus</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className={`status-banner ${evaluation.status}`}>{evalCalloutText}</div>

          <div className="eval-stepper">
            {evaluation.months.map((item) => {
              const isActive = item.period.key === activePeriod.key;
              return (
                <button
                  key={item.period.key}
                  type="button"
                  className={`eval-step-btn ${isActive ? 'active' : ''}`}
                  onClick={() => onSelectPeriod(item.period)}
                >
                  <div
                    className="text-[10px] font-extrabold tracking-wider"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    MONTH {item.monthNumber}
                  </div>
                  <div className="text-xs font-bold mt-0.5">{item.period.shortRange}</div>
                  <div
                    className="text-[10px] font-bold mt-1 px-1.5 py-0.5 rounded-full inline-block"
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
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
