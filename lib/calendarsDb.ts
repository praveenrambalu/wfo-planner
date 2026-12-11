import { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';
import { getPeriodForDate } from './periods';
import { initializePeriodSchedule } from './quota';
import {
  CalendarDocument,
  DayStatus,
  LinkAccess,
  PlannerSettings,
  ShareRole,
} from './types';

export function encodeEmailKey(email: string): string {
  return email.trim().toLowerCase().replace(/\./g, ',');
}

export function decodeEmailKey(key: string): string {
  return key.replace(/,/g, '.');
}

export function buildDefaultCalendarPayload(
  user: User,
  name: string,
): Omit<CalendarDocument, 'id'> {
  const initialPeriod = getPeriodForDate(new Date());
  return {
    name: name.trim() || 'WFO',
    ownerId: user.uid,
    ownerEmail: (user.email ?? '').toLowerCase(),
    ownerName: user.displayName || user.email || 'User',
    sharedWith: [],
    sharedRoles: {},
    linkAccess: 'restricted',
    settings: {
      theme: 'default',
      bonusAmount: 10000,
      activePeriodStart: initialPeriod.start.toISOString(),
      activePeriodEnd: initialPeriod.end.toISOString(),
    },
    schedules: {
      [initialPeriod.key]: initializePeriodSchedule(initialPeriod),
    },
  };
}

export async function upsertUserProfile(user: User): Promise<void> {
  if (!db) return;
  const emailLower = (user.email ?? '').toLowerCase();
  await setDoc(
    doc(db, 'users', user.uid),
    {
      uid: user.uid,
      email: user.email ?? '',
      emailLower,
      displayName: user.displayName ?? emailLower.split('@')[0] ?? 'User',
      photoURL: user.photoURL ?? null,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export function subscribeUserCalendars(
  user: User,
  onUpdate: (calendars: CalendarDocument[]) => void,
  onError?: (err: Error) => void,
): () => void {
  if (!db) return () => {};

  const ownedMap = new Map<string, CalendarDocument>();
  const sharedMap = new Map<string, CalendarDocument>();

  const emit = () => {
    const merged = new Map<string, CalendarDocument>();
    ownedMap.forEach((docItem, id) => merged.set(id, docItem));
    sharedMap.forEach((docItem, id) => {
      if (!merged.has(id)) merged.set(id, docItem);
    });
    const list = Array.from(merged.values()).sort((a, b) => {
      const aOwned = a.ownerId === user.uid ? 0 : 1;
      const bOwned = b.ownerId === user.uid ? 0 : 1;
      if (aOwned !== bOwned) return aOwned - bOwned;
      return a.name.localeCompare(b.name);
    });
    onUpdate(list);
  };

  const ownedQuery = query(
    collection(db, 'calendars'),
    where('ownerId', '==', user.uid),
  );

  const unsubOwned = onSnapshot(
    ownedQuery,
    (snap) => {
      ownedMap.clear();
      snap.forEach((d) => {
        const data = d.data() as Omit<CalendarDocument, 'id'>;
        ownedMap.set(d.id, { id: d.id, ...data });
      });
      emit();
    },
    (err) => onError?.(err),
  );

  const emailLower = (user.email ?? '').toLowerCase();
  let unsubShared: () => void = () => {};

  if (emailLower) {
    const sharedQuery = query(
      collection(db, 'calendars'),
      where('sharedWith', 'array-contains', emailLower),
    );

    unsubShared = onSnapshot(
      sharedQuery,
      (snap) => {
        sharedMap.clear();
        snap.forEach((d) => {
          const data = d.data() as Omit<CalendarDocument, 'id'>;
          sharedMap.set(d.id, { id: d.id, ...data });
        });
        emit();
      },
      (err) => onError?.(err),
    );
  }

  return () => {
    unsubOwned();
    unsubShared();
  };
}

export function subscribeCalendarById(
  calendarId: string,
  onUpdate: (calendar: CalendarDocument | null) => void,
  onError?: (err: Error) => void,
): () => void {
  if (!db) return () => {};
  return onSnapshot(
    doc(db, 'calendars', calendarId),
    (snap) => {
      if (!snap.exists()) {
        onUpdate(null);
        return;
      }
      const data = snap.data() as Omit<CalendarDocument, 'id'>;
      onUpdate({ id: snap.id, ...data });
    },
    (err) => onError?.(err),
  );
}

export async function createCalendarDoc(
  user: User,
  name: string,
): Promise<string> {
  if (!db) throw new Error('Firestore is not initialized');
  const payload = buildDefaultCalendarPayload(user, name);
  const ref = await addDoc(collection(db, 'calendars'), {
    ...payload,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateCalendarSettingsAndSchedules(
  calendarId: string,
  settings: PlannerSettings,
  schedules: Record<string, Record<string, DayStatus>>,
): Promise<void> {
  if (!db) return;
  await updateDoc(doc(db, 'calendars', calendarId), {
    settings,
    schedules,
    updatedAt: serverTimestamp(),
  });
}

export async function renameCalendarDoc(
  calendarId: string,
  name: string,
): Promise<void> {
  if (!db) return;
  await updateDoc(doc(db, 'calendars', calendarId), {
    name: name.trim(),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteCalendarDoc(calendarId: string): Promise<void> {
  if (!db) return;
  await deleteDoc(doc(db, 'calendars', calendarId));
}

export async function updateCalendarSharing(
  calendarId: string,
  sharedWith: string[],
  sharedRoles: Record<string, ShareRole>,
  linkAccess: LinkAccess,
): Promise<void> {
  if (!db) return;
  await updateDoc(doc(db, 'calendars', calendarId), {
    sharedWith,
    sharedRoles,
    linkAccess,
    updatedAt: serverTimestamp(),
  });
}

export function getUserAccessRole(
  calendar: CalendarDocument,
  user: User,
): 'owner' | ShareRole | null {
  if (calendar.ownerId === user.uid) return 'owner';
  const emailLower = (user.email ?? '').toLowerCase();
  if (emailLower && calendar.sharedWith?.includes(emailLower)) {
    const key = encodeEmailKey(emailLower);
    return calendar.sharedRoles?.[key] ?? 'editor';
  }
  if (calendar.linkAccess === 'editor') return 'editor';
  if (calendar.linkAccess === 'viewer') return 'viewer';
  return null;
}
