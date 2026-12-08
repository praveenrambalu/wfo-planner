'use client';

import React from 'react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(4px)' }}
      role="dialog"
      aria-modal="true"
    >
      <div className="card max-w-sm w-full" style={{ padding: '22px' }}>
        <h3 className="text-base font-extrabold m-0">{title}</h3>
        <p className="text-xs leading-relaxed mt-2 mb-5" style={{ color: 'var(--text-muted)' }}>
          {message}
        </p>
        <div className="flex justify-end gap-2">
          <button type="button" className="action-btn" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="action-btn"
            style={{
              background: 'var(--color-indigo)',
              borderColor: 'var(--color-indigo)',
              color: '#ffffff',
            }}
            onClick={onConfirm}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
