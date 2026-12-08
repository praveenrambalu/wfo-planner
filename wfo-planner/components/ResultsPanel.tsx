'use client';

import React from 'react';
import { formatCurrencyIDR } from '@/lib/quota';
import {
  CycleEvaluation,
  EvaluationCycleInfo,
  Grade,
  PeriodMetrics,
  PeriodRange,
} from '@/lib/types';

interface ResultsPanelProps {
  grade: Grade;
  activePeriod: PeriodRange;
  metrics: PeriodMetrics;
  cycle: EvaluationCycleInfo;
  evaluation: CycleEvaluation;
  onSelectPeriod: (period: PeriodRange) => void;
}

export function ResultsPanel({
  grade,
  activePeriod,
  metrics,
  cycle,
  evaluation,
  onSelectPeriod,
}: ResultsPanelProps) {
  let headline = 'Quota completed';
  let subtitle = 'You’re good for this period.';

  if (metrics.plannedDays === 0 && metrics.requiredQuota > 0) {
    headline = 'No office days planned yet';
    subtitle = 'Click working days on the calendar to start planning.';
  } else if (metrics.deficit > 0) {
    headline = `${metrics.plannedDays} / ${metrics.requiredQuota} Office Days Planned`;
    subtitle = `Only ${metrics.deficit} more to go`;
  } else if (metrics.extra > 0) {
    headline = `${metrics.extra} extra office ${metrics.extra === 1 ? 'day' : 'days'} planned`;
    subtitle = 'You can keep them or unselect some dates.';
  }

  const targetRuleText = grade === 'A-C' ? 'Fully WFO (0 WFH)' : 'Max 4 Days WFH';

  const evalBadgeLabel =
    evaluation.status === 'safe'
      ? 'Safe'
      : evaluation.status === 'caution'
        ? 'Caution'
        : 'Warning!';

  const evalCalloutText =
    evaluation.totalDeficit === 0
      ? `Perfect! No missed office days. Safe buffer remaining: ${evaluation.bufferRemaining} days.`
      : evaluation.status === 'safe'
        ? `Safe. ${evaluation.totalDeficit} missed office days. Safe buffer remaining: ${evaluation.bufferRemaining} days.`
        : evaluation.status === 'caution'
          ? `Caution! ${evaluation.totalDeficit} missed office days. Only ${evaluation.bufferRemaining} days buffer left.`
          : `Warning! ${evaluation.totalDeficit} missed office days exceeds safe limit (9 days).`;

  const evalPct = Math.min(
    100,
    Math.round((evaluation.totalDeficit / evaluation.maxSafeDeficit) * 100)
  );

  return (
    <aside className="card results-panel-container">
      <h2 className="panel-heading">Overview &amp; Results</h2>

      <div>
        <span className="field-label">MONTHLY QUOTA</span>

        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <div className="text-sm font-extrabold leading-snug">{headline}</div>
            <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              {subtitle}
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="text-xl font-extrabold leading-none">{metrics.completionPct}%</div>
            <div
              className="text-[10px] font-extrabold tracking-wider mt-1"
              style={{ color: 'var(--text-muted)' }}
            >
              COMPLETE
            </div>
          </div>
        </div>

        <div className="progress-bar-container">
          <div
            className={`progress-bar-fill ${metrics.completionPct === 100 ? 'complete' : ''}`}
            style={{ width: `${metrics.completionPct}%` }}
          />
        </div>

        <div className="summary-box">
          <div className="flex items-center justify-between text-xs">
            <span style={{ color: 'var(--text-muted)' }}>Working Days:</span>
            <span className="font-bold">{metrics.totalWorkingDays} days</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span style={{ color: 'var(--text-muted)' }}>Target Rule:</span>
            <span className="font-bold">{targetRuleText}</span>
          </div>

          {metrics.isMet ? (
            <div className="status-banner safe">
              <span>Quota met — meal allowance safe!</span>
            </div>
          ) : (
            <div className="status-banner danger">
              <span>
                Missing {metrics.deficit} WFO {metrics.deficit === 1 ? 'day' : 'days'}
              </span>
              <span className="text-[11px] font-semibold opacity-90">
                Allowance lost: {formatCurrencyIDR(metrics.allowanceLoss)}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="section-divider" />

      <div>
        <span className="field-label">3-MONTH EVALUATION</span>

        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-bold">{cycle.label}</span>
          <span
            className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full"
            style={{
              background:
                evaluation.status === 'safe'
                  ? 'var(--color-success-bg)'
                  : evaluation.status === 'caution'
                    ? 'var(--color-warning-bg)'
                    : 'var(--color-danger-bg)',
              color:
                evaluation.status === 'safe'
                  ? 'var(--color-success-text)'
                  : evaluation.status === 'caution'
                    ? 'var(--color-warning-text)'
                    : 'var(--color-danger-text)',
            }}
          >
            {evalBadgeLabel}
          </span>
        </div>

        <div className="flex items-end justify-between gap-2 mb-2">
          <div>
            <div className="text-xs font-extrabold">Missed Office Days</div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Safe allowance max {evaluation.maxSafeDeficit} days
            </div>
          </div>
          <div className="text-sm font-extrabold">
            {evaluation.totalDeficit}/{evaluation.maxSafeDeficit}d
          </div>
        </div>

        <div className="eval-progress-wrap mb-3">
          <div className="progress-bar-container">
            <div
              className="progress-bar-fill"
              style={{
                width: `${evalPct}%`,
                background:
                  evaluation.status === 'safe'
                    ? 'var(--color-success)'
                    : evaluation.status === 'caution'
                      ? 'var(--color-warning)'
                      : 'var(--color-danger)',
              }}
            />
          </div>
          <div
            className="eval-threshold-tick"
            title="Warning threshold (10 days)"
          />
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
                    background:
                      item.deficit > 0 ? 'var(--color-danger-bg)' : 'var(--color-success-bg)',
                    color:
                      item.deficit > 0
                        ? 'var(--color-danger-text)'
                        : 'var(--color-success-text)',
                  }}
                >
                  {item.deficit > 0 ? `+${item.deficit} missed` : '0 missed'}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
