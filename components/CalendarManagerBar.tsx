'use client';

import React, { useState } from 'react';
import {
  Check,
  Edit3,
  Lock,
  LogOut,
  Plus,
  Share2,
  Trash2,
  Unlock,
  Users,
  X,
} from 'lucide-react';
import { CalendarDocument, ShareRole } from '@/lib/types';

interface CalendarManagerBarProps {
  userEmail: string;
  userName: string;
  calendars: CalendarDocument[];
  activeCalendarId: string;
  activeRole: 'owner' | ShareRole | null;
  ownedCount: number;
  viewOnlyLock: boolean;
  onToggleViewOnly: () => void;
  onSelectCalendar: (id: string) => void;
  onCreateCalendar: (name: string) => Promise<void>;
  onRenameCalendar: (id: string, name: string) => Promise<void>;
  onDeleteCalendar: (id: string) => Promise<void>;
  onOpenShare: () => void;
  onSignOut: () => void;
}

export function CalendarManagerBar({
  userEmail,
  userName,
  calendars,
  activeCalendarId,
  activeRole,
  ownedCount,
  viewOnlyLock,
  onToggleViewOnly,
  onSelectCalendar,
  onCreateCalendar,
  onRenameCalendar,
  onDeleteCalendar,
  onOpenShare,
  onSignOut,
}: CalendarManagerBarProps) {
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [renaming, setRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState('');
  const [busy, setBusy] = useState(false);

  const activeCal = calendars.find((c) => c.id === activeCalendarId);
  const isOwner = activeRole === 'owner';

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || busy) return;
    setBusy(true);
    try {
      await onCreateCalendar(newName.trim());
      setNewName('');
      setCreating(false);
    } finally {
      setBusy(false);
    }
  };

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCal || !renameValue.trim() || busy) return;
    setBusy(true);
    try {
      await onRenameCalendar(activeCal.id, renameValue.trim());
      setRenaming(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="calendar-manager-bar card">
      <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
        {calendars.map((cal) => {
          const isActive = cal.id === activeCalendarId;
          const isShared = cal.ownerEmail !== userEmail.toLowerCase();
          return (
            <button
              key={cal.id}
              type="button"
              onClick={() => {
                setRenaming(false);
                onSelectCalendar(cal.id);
              }}
              className={`cal-pill ${isActive ? 'active' : ''}`}
              title={isShared ? `Shared by ${cal.ownerName || cal.ownerEmail}` : cal.name}
            >
              <span>{cal.name}</span>
              {isShared && <Users className="w-3 h-3 opacity-75" />}
            </button>
          );
        })}

        {creating ? (
          <form onSubmit={handleCreate} className="inline-flex items-center gap-1.5">
            <input
              type="text"
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. PR WFO, US WFO"
              className="cal-inline-input"
              maxLength={32}
            />
            <button
              type="submit"
              className="period-nav-btn"
              disabled={busy}
              title="Create calendar"
            >
              <Check className="w-4 h-4" style={{ color: 'var(--color-success)' }} />
            </button>
            <button
              type="button"
              className="period-nav-btn"
              onClick={() => {
                setCreating(false);
                setNewName('');
              }}
              title="Cancel"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <button
            type="button"
            className="action-btn text-xs py-1.5 px-2.5"
            onClick={() => setCreating(true)}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Calendar</span>
          </button>
        )}

        {activeCal && isOwner && (
          <div className="inline-flex items-center gap-1 ml-1">
            {renaming ? (
              <form onSubmit={handleRename} className="inline-flex items-center gap-1">
                <input
                  type="text"
                  autoFocus
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  className="cal-inline-input"
                  maxLength={32}
                />
                <button type="submit" className="period-nav-btn" disabled={busy} title="Save name">
                  <Check className="w-3.5 h-3.5" style={{ color: 'var(--color-success)' }} />
                </button>
                <button
                  type="button"
                  className="period-nav-btn"
                  onClick={() => setRenaming(false)}
                  title="Cancel"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                className="period-nav-btn"
                onClick={() => {
                  setRenameValue(activeCal.name);
                  setRenaming(true);
                }}
                title="Rename calendar"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              className="action-btn text-xs py-1.5 px-2.5"
              onClick={onOpenShare}
              title="Share calendar"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>

            {ownedCount > 1 && (
              <button
                type="button"
                className="period-nav-btn"
                onClick={() => onDeleteCalendar(activeCal.id)}
                title="Delete calendar"
              >
                <Trash2 className="w-3.5 h-3.5" style={{ color: 'var(--color-danger)' }} />
              </button>
            )}
          </div>
        )}

        {activeRole === 'viewer' ? (
          <span
            className="text-[11px] font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1"
            style={{
              background: 'var(--color-warning-bg)',
              color: 'var(--color-warning-text)',
            }}
          >
            <Lock className="w-3 h-3" />
            <span>View Only</span>
          </span>
        ) : (
          <button
            type="button"
            className="action-btn text-xs py-1.5 px-2.5"
            style={
              viewOnlyLock
                ? {
                    background: 'var(--color-warning-bg)',
                    borderColor: 'var(--color-warning)',
                    color: 'var(--color-warning-text)',
                  }
                : undefined
            }
            onClick={onToggleViewOnly}
            title={
              viewOnlyLock
                ? 'View Only is active — click to unlock editing'
                : 'Lock calendar to View Only to prevent accidental changes'
            }
          >
            {viewOnlyLock ? (
              <>
                <Lock className="w-3.5 h-3.5" />
                <span>View Only</span>
              </>
            ) : (
              <>
                <Unlock className="w-3.5 h-3.5" />
                <span>Edit Mode</span>
              </>
            )}
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span className="text-xs font-semibold hidden sm:inline" style={{ color: 'var(--text-muted)' }}>
          {userName || userEmail}
        </span>
        <button
          type="button"
          className="action-btn text-xs py-1.5 px-2.5"
          onClick={onSignOut}
          title="Sign out"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
