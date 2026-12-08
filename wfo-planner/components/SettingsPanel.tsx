'use client';

import React from 'react';
import { Calendar, Check, Coins, Copy, Download, Plane, RotateCcw } from 'lucide-react';
import { SELECTABLE_THEMES, THEMES } from '@/lib/themes';
import { ThemeId } from '@/lib/types';
import { MascotThumbnail } from './MascotIllustration';

interface SettingsPanelProps {
  bonusAmount: number;
  leaveCount: number;
  holidayCount: number;
  theme: ThemeId;
  copied: boolean;
  exporting: boolean;
  onBonusAmountChange: (nextAmount: number) => void;
  onThemeChange: (nextTheme: ThemeId) => void;
  onExportPng: () => void;
  onCopySummary: () => void;
  onRequestReset: () => void;
}

export function SettingsPanel({
  bonusAmount,
  leaveCount,
  holidayCount,
  theme,
  copied,
  exporting,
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

      <div className="mb-4">
        <span className="field-label">LEAVE DAYS</span>
        <div className="readout-box">
          <Plane className="w-4 h-4 shrink-0" style={{ color: 'var(--color-warning)' }} />
          <span>{leaveCount} selected</span>
        </div>
      </div>

      <div className="mb-4">
        <span className="field-label field-label-danger">HOLIDAYS</span>
        <div className="readout-box">
          <Calendar className="w-4 h-4 shrink-0" style={{ color: 'var(--color-danger)' }} />
          <span>{holidayCount} selected</span>
        </div>
      </div>

      <div className="quick-tip-card mb-4">
        <strong style={{ color: 'var(--text-main)' }}>Quick Tip:</strong> Click dates to plan WFO.
        Right-click (or long-press) to set Leave or Holiday.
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

      <div className="mt-auto pt-4 flex gap-2">
        <button
          type="button"
          className="action-btn flex-1"
          onClick={onExportPng}
          disabled={exporting}
          title="Export calendar as PNG"
        >
          <Download className="w-4 h-4" />
          <span>{exporting ? 'Exporting...' : 'Export'}</span>
        </button>

        <button
          type="button"
          className="action-btn"
          onClick={onCopySummary}
          title="Copy Summary"
          aria-label="Copy Summary"
        >
          {copied ? (
            <Check className="w-4 h-4" style={{ color: 'var(--color-success)' }} />
          ) : (
            <Copy className="w-4 h-4" />
          )}
        </button>

        <button
          type="button"
          className="action-btn"
          onClick={onRequestReset}
          title="Reset schedule"
          aria-label="Reset schedule"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}
