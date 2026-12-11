'use client';

import React, { useState } from 'react';
import { Check, Copy, Link2, Trash2, UserPlus, X } from 'lucide-react';
import { encodeEmailKey } from '@/lib/calendarsDb';
import { CalendarDocument, LinkAccess, ShareRole } from '@/lib/types';

interface ShareModalProps {
  open: boolean;
  calendar: CalendarDocument | null;
  onClose: () => void;
  onSaveSharing: (
    sharedWith: string[],
    sharedRoles: Record<string, ShareRole>,
    linkAccess: LinkAccess
  ) => Promise<void>;
}

export function ShareModal({
  open,
  calendar,
  onClose,
  onSaveSharing,
}: ShareModalProps) {
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<ShareRole>('editor');
  const [copiedLink, setCopiedLink] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open || !calendar) return null;

  const sharedWith = calendar.sharedWith ?? [];
  const sharedRoles = calendar.sharedRoles ?? {};
  const linkAccess: LinkAccess = calendar.linkAccess ?? 'restricted';

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const emailLower = inviteEmail.trim().toLowerCase();
    if (!emailLower || !emailLower.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (emailLower === calendar.ownerEmail.toLowerCase()) {
      setError('You are already the owner of this calendar.');
      return;
    }
    const nextShared = sharedWith.includes(emailLower)
      ? sharedWith
      : [...sharedWith, emailLower];
    const nextRoles: Record<string, ShareRole> = {
      ...sharedRoles,
      [encodeEmailKey(emailLower)]: inviteRole,
    };
    setSaving(true);
    try {
      await onSaveSharing(nextShared, nextRoles, linkAccess);
      setInviteEmail('');
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (email: string, nextRole: ShareRole) => {
    setSaving(true);
    try {
      await onSaveSharing(
        sharedWith,
        { ...sharedRoles, [encodeEmailKey(email)]: nextRole },
        linkAccess
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (email: string) => {
    setSaving(true);
    try {
      const nextShared = sharedWith.filter((e) => e !== email);
      const nextRoles = { ...sharedRoles };
      delete nextRoles[encodeEmailKey(email)];
      await onSaveSharing(nextShared, nextRoles, linkAccess);
    } finally {
      setSaving(false);
    }
  };

  const handleLinkAccessChange = async (nextAccess: LinkAccess) => {
    setSaving(true);
    try {
      await onSaveSharing(sharedWith, sharedRoles, nextAccess);
    } finally {
      setSaving(false);
    }
  };

  const handleCopyLink = async () => {
    const url = `${window.location.origin}/?calendar=${calendar.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(4px)' }}
      role="dialog"
      aria-modal="true"
    >
      <div className="card max-w-md w-full max-h-[90vh] overflow-y-auto" style={{ padding: '20px' }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-extrabold m-0 truncate pr-2">
            Share &ldquo;{calendar.name}&rdquo;
          </h3>
          <button type="button" className="period-nav-btn shrink-0" onClick={onClose} aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleInvite} className="flex flex-col sm:flex-row gap-2 mb-3">
          <input
            type="email"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="teammate@company.com"
            className="readout-box flex-1 min-w-0 w-full outline-none text-xs"
          />
          <div className="flex gap-2 shrink-0">
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as ShareRole)}
              className="readout-box flex-1 sm:flex-none text-xs outline-none"
            >
              <option value="editor">Editor</option>
              <option value="viewer">Viewer</option>
            </select>
            <button
              type="submit"
              disabled={saving}
              className="action-btn text-xs shrink-0"
              style={{
                background: 'var(--color-indigo)',
                borderColor: 'var(--color-indigo)',
                color: '#ffffff',
              }}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </form>

        {error && <div className="status-banner danger text-xs mb-3">{error}</div>}

        <div className="mb-4">
          <span className="field-label">PEOPLE WITH ACCESS</span>
          <div className="flex flex-col gap-2 max-h-44 overflow-y-auto">
            <div className="readout-box justify-between text-xs">
              <span className="truncate">{calendar.ownerEmail}</span>
              <span className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                Owner
              </span>
            </div>

            {sharedWith.map((email) => {
              const role = sharedRoles[encodeEmailKey(email)] ?? 'editor';
              return (
                <div key={email} className="readout-box justify-between text-xs gap-2">
                  <span className="truncate flex-1">{email}</span>
                  <select
                    value={role}
                    disabled={saving}
                    onChange={(e) => handleRoleChange(email, e.target.value as ShareRole)}
                    className="bg-transparent border-none outline-none text-xs font-bold"
                    style={{ color: 'var(--text-main)' }}
                  >
                    <option value="editor">Editor</option>
                    <option value="viewer">Viewer</option>
                  </select>
                  <button
                    type="button"
                    className="period-nav-btn"
                    disabled={saving}
                    onClick={() => handleRemove(email)}
                    title="Remove access"
                  >
                    <Trash2 className="w-3.5 h-3.5" style={{ color: 'var(--color-danger)' }} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-3 border-t" style={{ borderColor: 'var(--divider-color)' }}>
          <span className="field-label">LINK SHARING</span>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <select
              value={linkAccess}
              disabled={saving}
              onChange={(e) => handleLinkAccessChange(e.target.value as LinkAccess)}
              className="readout-box flex-1 min-w-0 w-full text-xs outline-none"
            >
              <option value="restricted">Restricted (Invited emails only)</option>
              <option value="viewer">Anyone signed in with link can view</option>
              <option value="editor">Anyone signed in with link can edit</option>
            </select>
            <button
              type="button"
              className="action-btn text-xs shrink-0"
              onClick={handleCopyLink}
            >
              {copiedLink ? (
                <Check className="w-3.5 h-3.5" style={{ color: 'var(--color-success)' }} />
              ) : (
                <Link2 className="w-3.5 h-3.5" />
              )}
              <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
            </button>
          </div>
          {copiedLink && (
            <div className="text-[11px] mt-1.5 flex items-center gap-1" style={{ color: 'var(--color-success-text)' }}>
              <Copy className="w-3 h-3" />
              <span>Share link copied to clipboard!</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
