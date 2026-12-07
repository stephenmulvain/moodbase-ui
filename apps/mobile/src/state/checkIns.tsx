import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import type { MoodLevel } from '../mood';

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

interface CheckInsValue {
  checkIns: CheckIn[];
  save: (entry: Omit<CheckIn, 'id' | 'createdAt'>) => CheckIn;
  update: (id: string, entry: Omit<CheckIn, 'id' | 'createdAt'>) => void;
  /** Distinct days with at least one check-in ("33 days of looking after yourself"). */
  daysCheckedIn: number;
}

const CheckInsContext = createContext<CheckInsValue | null>(null);

const dayKey = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getFullYear())}-${String(d.getMonth())}-${String(d.getDate())}`;
};

/**
 * Check-ins, kept in memory for now. Build step 3 swaps this for encrypted on-device storage
 * (expo-sqlite + SQLCipher) behind the same interface, so screens don't change.
 */
export function CheckInsProvider({ children }: { children: ReactNode }) {
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);

  const value = useMemo<CheckInsValue>(
    () => ({
      checkIns,
      save: (entry) => {
        const saved: CheckIn = {
          ...entry,
          id: `${String(Date.now())}-${Math.random().toString(36).slice(2, 8)}`,
          createdAt: new Date().toISOString(),
        };
        setCheckIns((all) => [saved, ...all]);
        return saved;
      },
      update: (id, entry) => {
        // createdAt never changes on edit (spec §6.2).
        setCheckIns((all) => all.map((c) => (c.id === id ? { ...c, ...entry } : c)));
      },
      daysCheckedIn: new Set(checkIns.map((c) => dayKey(c.createdAt))).size,
    }),
    [checkIns],
  );

  return <CheckInsContext.Provider value={value}>{children}</CheckInsContext.Provider>;
}

export function useCheckIns(): CheckInsValue {
  const value = useContext(CheckInsContext);
  if (!value) throw new Error('useCheckIns must be used inside <CheckInsProvider>');
  return value;
}
