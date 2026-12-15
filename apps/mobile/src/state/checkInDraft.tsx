import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { NOTE_MAX, feelingsForMood, toggleFeeling } from '../checkIn/feelings';
import type { MoodLevel } from '../mood';
import { factorsFromToday, pickFactor, type FactorValues } from '../settings/factors';
import type { Factor } from '../settings/types';
import { useCheckIns, type AreaKey, type AreaRating } from './checkIns';

interface Draft {
  /** Set when editing a saved check-in. */
  editingId?: string;
  mood: MoodLevel;
  areas: Partial<Record<AreaKey, AreaRating>>;
  factors: FactorValues;
  feelings: string[];
  note: string;
  /** True when the factor answers were carried over from earlier today. */
  prefilled?: boolean;
}

interface DraftValue {
  draft: Draft;
  setMood: (mood: MoodLevel) => void;
  /** Picking the same rating again clears it ("Leave the rest"). */
  rate: (area: AreaKey, rating: 'good' | 'tough') => void;
  toggleTag: (area: AreaKey, tag: string) => void;
  /** Picking the same answer again clears it. */
  setFactor: (factor: Factor, value: string) => void;
  toggleFeeling: (feeling: string) => void;
  setNote: (note: string) => void;
  load: (draft: Draft) => void;
}

const DraftContext = createContext<DraftValue | null>(null);

/** The check-in being filled in, shared by the three check-in screens. */
export function CheckInDraftProvider({ children }: { children: ReactNode }) {
  const { checkIns } = useCheckIns();
  // A new check-in starts with today's earlier answers for sleep, meds and so on.
  const [draft, setDraft] = useState<Draft>(() => {
    const factors = factorsFromToday(checkIns);
    return {
      mood: 3,
      areas: {},
      factors,
      feelings: [],
      note: '',
      prefilled: Object.keys(factors).length > 0,
    };
  });

  const value = useMemo<DraftValue>(
    () => ({
      draft,
      // Feelings that don't belong to the new mood are dropped ("Despair" on a Happy day).
      setMood: (mood) =>
        setDraft((d) => ({ ...d, mood, feelings: feelingsForMood(mood, d.feelings) })),
      rate: (area, rating) =>
        setDraft((d) => {
          const areas = { ...d.areas };
          if (areas[area]?.rating === rating) delete areas[area];
          else areas[area] = { area, rating, tags: [] };
          return { ...d, areas };
        }),
      toggleTag: (area, tag) =>
        setDraft((d) => {
          const current = d.areas[area];
          if (!current) return d;
          const tags = current.tags.includes(tag)
            ? current.tags.filter((t) => t !== tag)
            : [...current.tags, tag];
          return { ...d, areas: { ...d.areas, [area]: { ...current, tags } } };
        }),
      setFactor: (factor, value) =>
        setDraft((d) => ({ ...d, factors: pickFactor(d.factors, factor, value) })),
      toggleFeeling: (feeling) =>
        setDraft((d) => ({ ...d, feelings: toggleFeeling(d.feelings, feeling) })),
      setNote: (note) => setDraft((d) => ({ ...d, note: note.slice(0, NOTE_MAX) })),
      load: (next) => setDraft(next),
    }),
    [draft],
  );

  return <DraftContext.Provider value={value}>{children}</DraftContext.Provider>;
}

export function useCheckInDraft(): DraftValue {
  const value = useContext(DraftContext);
  if (!value) throw new Error('useCheckInDraft must be used inside <CheckInDraftProvider>');
  return value;
}
