import { randomUUID } from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { MoodLevel } from '../mood';
import {
  deleteCheckIn,
  insertCheckIn,
  listCheckIns,
  openDatabase,
  updateCheckIn,
} from '../storage/db';
import { countDays } from '../storage/rows';

export type AreaKey = 'partner' | 'home' | 'work' | 'friends' | 'health' | 'money';

export interface AreaRating {
  area: AreaKey;
  rating: 'good' | 'tough';
  tags: string[];
}

/** Matches the spec data model (docs/spec.md §5). Factors and weather come in a later step. */
export interface CheckIn {
  id: string;
  createdAt: string;
  mood: MoodLevel;
  areas: AreaRating[];
}

type Entry = Omit<CheckIn, 'id' | 'createdAt'>;

interface CheckInsValue {
  checkIns: CheckIn[];
  save: (entry: Entry) => Promise<CheckIn>;
  update: (id: string, entry: Entry) => Promise<void>;
  remove: (id: string) => Promise<void>;
  /** Distinct days with at least one check-in ("33 days of looking after yourself"). */
  daysCheckedIn: number;
  /** Whether the database file is encrypted (false in Expo Go, which has no SQLCipher). */
  encrypted: boolean;
}

type Status =
  | { state: 'loading' }
  | { state: 'error'; message: string }
  | { state: 'ready'; db: SQLiteDatabase; encrypted: boolean };

const CheckInsContext = createContext<CheckInsValue | null>(null);

/**
 * Check-ins, saved on the device in an encrypted SQLite database (spec §5). Screens read the
 * in-memory list; every change is written to the database first, then shown.
 */
export function CheckInsProvider({
  children,
  loading,
  failed,
}: {
  children: ReactNode;
  loading: ReactNode;
  failed: (message: string) => ReactNode;
}) {
  const [status, setStatus] = useState<Status>({ state: 'loading' });
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const { db, encrypted } = await openDatabase();
        const all = await listCheckIns(db);
        if (cancelled) return;
        setCheckIns(all);
        setStatus({ state: 'ready', db, encrypted });
      } catch (error) {
        if (!cancelled) setStatus({ state: 'error', message: String(error) });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<CheckInsValue | null>(() => {
    if (status.state !== 'ready') return null;
    const { db } = status;
    return {
      checkIns,
      encrypted: status.encrypted,
      daysCheckedIn: countDays(checkIns.map((c) => c.createdAt)),
      save: async (entry) => {
        const saved: CheckIn = { ...entry, id: randomUUID(), createdAt: new Date().toISOString() };
        await insertCheckIn(db, saved);
        setCheckIns((all) => [saved, ...all]);
        return saved;
      },
      update: async (id, entry) => {
        const current = checkIns.find((c) => c.id === id);
        if (!current) return;
        const next = { ...current, ...entry };
        await updateCheckIn(db, next);
        setCheckIns((all) => all.map((c) => (c.id === id ? next : c)));
      },
      remove: async (id) => {
        await deleteCheckIn(db, id);
        setCheckIns((all) => all.filter((c) => c.id !== id));
      },
    };
  }, [status, checkIns]);

  if (status.state === 'error') return failed(status.message);
  if (!value) return loading;
  return <CheckInsContext.Provider value={value}>{children}</CheckInsContext.Provider>;
}

export function useCheckIns(): CheckInsValue {
  const value = useContext(CheckInsContext);
  if (!value) throw new Error('useCheckIns must be used inside <CheckInsProvider>');
  return value;
}
