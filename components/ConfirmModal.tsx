'use client';

import React, { useState } from 'react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  confirmTextRequired?: string;
  danger?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'OK',
  confirmTextRequired,
  danger = false,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  const [typedText, setTypedText] = useState('');

  if (!open) return null;

  const isMatched =
    !confirmTextRequired || typedText.trim() === confirmTextRequired.trim();

  const handleClose = () => {
    setTypedText('');
    onCancel();
  };

  const handleConfirm = () => {
    if (!isMatched) return;
    setTypedText('');
    onConfirm();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(4px)' }}
      role="dialog"
      aria-modal="true"
    >
      <div className="card max-w-sm w-full" style={{ padding: '22px' }}>
        <h3 className="text-base font-extrabold m-0">{title}</h3>
        <p className="text-xs leading-relaxed mt-2 mb-4" style={{ color: 'var(--text-muted)' }}>
          {message}
        </p>

        {confirmTextRequired && (
          <div className="mb-4">
            <label htmlFor="confirm-delete-input" className="field-label">
              TYPE &ldquo;{confirmTextRequired}&rdquo; TO CONFIRM
            </label>
            <input
              id="confirm-delete-input"
              type="text"
              autoFocus
              value={typedText}
              onChange={(e) => setTypedText(e.target.value)}
              placeholder={confirmTextRequired}
              className="readout-box w-full outline-none text-xs"
            />
          </div>
        )}

        <div className="flex justify-end gap-2">
          <button type="button" className="action-btn" onClick={handleClose}>
            Cancel
          </button>
          <button
            type="button"
            className="action-btn"
            disabled={!isMatched}
            style={{
              background: danger ? 'var(--color-danger)' : 'var(--color-indigo)',
              borderColor: danger ? 'var(--color-danger)' : 'var(--color-indigo)',
              color: '#ffffff',
              opacity: isMatched ? 1 : 0.45,
              cursor: isMatched ? 'pointer' : 'not-allowed',
            }}
            onClick={handleConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
