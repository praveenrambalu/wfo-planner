'use client';

import React from 'react';
import { Calendar, Check, Copy, Download, Plane, RotateCcw } from 'lucide-react';
import { SELECTABLE_THEMES, THEMES } from '@/lib/themes';
import { Grade, ThemeId } from '@/lib/types';
import { MascotThumbnail } from './MascotIllustration';

interface SettingsPanelProps {
  grade: Grade;
  leaveCount: number;
  holidayCount: number;
  theme: ThemeId;
  copied: boolean;
  exporting: boolean;
  onRequestGradeChange: (nextGrade: Grade) => void;
  onThemeChange: (nextTheme: ThemeId) => void;
  onExportPng: () => void;
  onCopySummary: () => void;
  onRequestReset: () => void;
}

export function SettingsPanel({
  grade,
  leaveCount,
  holidayCount,
  theme,
  copied,
  exporting,
  onRequestGradeChange,
  onThemeChange,
  onExportPng,
  onCopySummary,
  onRequestReset,
}: SettingsPanelProps) {
  return (
    <aside className="card settings-panel">
      <h2 className="panel-heading">Setup &amp; Settings</h2>

      <div className="mb-4">
        <span className="field-label">GRADE</span>
        <div className="segmented-control" role="group" aria-label="Grade selection">
          <button
            type="button"
            className={`segmented-btn ${grade === 'A-C' ? 'active' : ''}`}
            onClick={() => grade !== 'A-C' && onRequestGradeChange('A-C')}
          >
            A-C
          </button>
          <button
            type="button"
            className={`segmented-btn ${grade === 'D-E' ? 'active' : ''}`}
            onClick={() => grade !== 'D-E' && onRequestGradeChange('D-E')}
          >
            D-E
          </button>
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
