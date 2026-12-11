'use client';

import React from 'react';
import {
  Building2,
  Calendar,
  Check,
  Coins,
  Copy,
  Download,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { SELECTABLE_THEMES, THEMES } from '@/lib/themes';
import { ThemeId } from '@/lib/types';
import { MascotThumbnail } from './MascotIllustration';

interface SettingsPanelProps {
  bonusAmount: number;
  attendedCount: number;
  noShowCount: number;
  holidayCount: number;
  theme: ThemeId;
  copied: boolean;
  exporting: 'monthly' | 'quarterly' | null;
  readOnly?: boolean;
  onBonusAmountChange: (nextAmount: number) => void;
  onThemeChange: (nextTheme: ThemeId) => void;
  onExportPng: (mode: 'monthly' | 'quarterly') => void;
  onCopySummary: () => void;
  onRequestReset: () => void;
}

export function SettingsPanel({
  bonusAmount,
  attendedCount,
  noShowCount,
  holidayCount,
  theme,
  copied,
  exporting,
  readOnly = false,
  onBonusAmountChange,
  onThemeChange,
  onExportPng,
  onCopySummary,
  onRequestReset,
}: SettingsPanelProps) {
  return (
    <aside className="card settings-panel">
      <h2 className="panel-heading">Setup &amp; Settings</h2>

      <div className="mb-4">
        <label htmlFor="bonus-amount-input" className="field-label">
          OVERALL BONUS
        </label>
        <div className="readout-box">
          <Coins className="w-4 h-4 shrink-0" style={{ color: 'var(--color-indigo)' }} />
          <input
            id="bonus-amount-input"
            type="number"
            min={0}
            step="any"
            disabled={readOnly}
            value={bonusAmount === 0 ? '' : bonusAmount}
            placeholder="Enter bonus amount"
            onChange={(e) => {
              const val = Number(e.target.value);
              onBonusAmountChange(Number.isFinite(val) && val >= 0 ? val : 0);
            }}
            className="w-full bg-transparent border-none outline-none font-bold text-sm"
            style={{ color: 'var(--text-main)' }}
          />
        </div>
      </div>

      <div className="mb-3">
        <span className="field-label">OFFICE DAYS ATTENDED</span>
        <div className="readout-box">
          <Building2 className="w-4 h-4 shrink-0" style={{ color: 'var(--color-success)' }} />
          <span>{attendedCount} days (Gain)</span>
        </div>
      </div>

      <div className="mb-3">
        <span className="field-label field-label-danger">NO SHOW</span>
        <div className="readout-box">
          <XCircle className="w-4 h-4 shrink-0" style={{ color: 'var(--color-danger)' }} />
          <span>{noShowCount} days (Loss)</span>
        </div>
      </div>

      <div className="mb-4">
        <span className="field-label">HOLIDAYS</span>
        <div className="readout-box">
          <Calendar className="w-4 h-4 shrink-0" style={{ color: '#e11d48' }} />
          <span>{holidayCount} days</span>
        </div>
      </div>

      <div className="quick-tip-card mb-4">
        <strong style={{ color: 'var(--text-main)' }}>Quick Tip:</strong> Click dates to toggle
        At Office / No Show. Right-click (or long-press) to set Exception, Leave, Half Day Leave,
        or Holiday.
      </div>

      <div className="mb-4">
        <span className="field-label">THEME</span>
        <div className="theme-grid">
          {SELECTABLE_THEMES.map((id) => {
            const meta = THEMES[id];
            return (
              <button
                key={id}
                type="button"
                className={`theme-chip ${theme === id ? 'active' : ''}`}
                onClick={() => onThemeChange(id)}
              >
                <MascotThumbnail theme={id} />
                <span>{meta.chipLabel}</span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          className={`theme-default-btn ${theme === 'default' ? 'active' : ''}`}
          onClick={() => onThemeChange('default')}
        >
          Default Theme
        </button>
      </div>

      <div className="mt-auto pt-4 flex flex-col gap-2">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            className="action-btn text-xs"
            onClick={() => onExportPng('monthly')}
            disabled={exporting !== null}
            title="Export Monthly calendar, percentage & allowance as PNG"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>{exporting === 'monthly' ? 'Exporting...' : 'Monthly'}</span>
          </button>

          <button
            type="button"
            className="action-btn text-xs"
            onClick={() => onExportPng('quarterly')}
            disabled={exporting !== null}
            title="Export Quarterly calendar, percentage & allowance as PNG"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>{exporting === 'quarterly' ? 'Exporting...' : 'Quarterly'}</span>
          </button>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            className="action-btn flex-1"
            onClick={onCopySummary}
            title="Copy Summary"
            aria-label="Copy Summary"
          >
            {copied ? (
              <Check className="w-4 h-4" style={{ color: 'var(--color-success)' }} />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            <span>{copied ? 'Copied' : 'Copy Summary'}</span>
          </button>

          <button
            type="button"
            className="action-btn"
            disabled={readOnly}
            onClick={onRequestReset}
            title="Reset schedule"
            aria-label="Reset schedule"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
