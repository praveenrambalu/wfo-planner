'use client';

import React, { useEffect, useRef, useState } from 'react';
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
  userPhotoUrl: string | null;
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
  userPhotoUrl,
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
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  const activeCal = calendars.find((c) => c.id === activeCalendarId);
  const isOwner = activeRole === 'owner';

  const initials = (userName || userEmail || 'U')
    .trim()
    .charAt(0)
    .toUpperCase();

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
      {/* Row 1: Single-line calendars + "+" icon pinned on the right */}
      <div className="cal-top-row">
        <div className="cal-pills-scroll">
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
        </div>

        <div className="shrink-0 flex items-center gap-1">
          {creating ? (
            <form onSubmit={handleCreate} className="inline-flex items-center gap-1">
              <input
                type="text"
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. PR WFO"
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
              className="action-btn p-1.5"
              onClick={() => setCreating(true)}
              title="New Calendar"
              aria-label="New Calendar"
            >
              <Plus className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Row 2: Left = Avatar (+ Name on desktop) & Calendar Actions | Right = View Only */}
      <div className="cal-bottom-row">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {/* Avatar + Dropdown with Sign Out */}
          <div className="relative shrink-0" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 bg-transparent border-none p-0 cursor-pointer"
              title={`${userName || userEmail} — Click for account & Sign Out`}
              aria-label="User account menu"
            >
              {userPhotoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={userPhotoUrl}
                  alt={userName || userEmail}
                  className="w-7 h-7 rounded-full object-cover border"
                  style={{ borderColor: 'var(--color-indigo)' }}
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold text-white"
                  style={{ background: 'var(--color-indigo)' }}
                >
                  {initials}
                </span>
              )}
              <span
                className="hidden sm:inline text-xs font-bold truncate max-w-[160px]"
                style={{ color: 'var(--text-main)' }}
              >
                {userName || userEmail}
              </span>
            </button>

            {menuOpen && (
              <div
                className="context-menu"
                style={{ left: 0, top: 'calc(100% + 8px)', position: 'absolute', minWidth: '210px' }}
                role="menu"
              >
                <div className="px-2.5 py-2 border-b mb-1" style={{ borderColor: 'var(--divider-color)' }}>
                  <div className="text-xs font-extrabold truncate">{userName || 'Account'}</div>
                  <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                    {userEmail}
                  </div>
                </div>
                <button
                  type="button"
                  className="context-menu-item"
                  onClick={() => {
                    setMenuOpen(false);
                    onSignOut();
                  }}
                >
                  <LogOut className="w-4 h-4" style={{ color: 'var(--color-danger)' }} />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>

          {activeCal && isOwner && (
            <div className="inline-flex items-center gap-0.5 min-w-0">
              {renaming ? (
                <form onSubmit={handleRename} className="inline-flex items-center gap-1 min-w-0">
                  <input
                    type="text"
                    autoFocus
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    className="cal-inline-input"
                    maxLength={32}
                  />
                  <button type="submit" className="period-nav-btn shrink-0" disabled={busy} title="Save name">
                    <Check className="w-3.5 h-3.5" style={{ color: 'var(--color-success)' }} />
                  </button>
                  <button
                    type="button"
                    className="period-nav-btn shrink-0"
                    onClick={() => setRenaming(false)}
                    title="Cancel"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </form>
              ) : (
                <>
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

                  <button
                    type="button"
                    className="period-nav-btn"
                    onClick={onOpenShare}
                    title="Share calendar"
                  >
                    <Share2 className="w-3.5 h-3.5" />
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
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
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
              className="action-btn text-xs py-1 px-2.5"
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
      </div>
    </div>
  );
}
