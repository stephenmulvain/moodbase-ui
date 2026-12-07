import type { AreaKey, AreaRating, CheckIn } from '../state/checkIns';

/** One row of the `check_ins` table. `areas` is stored as JSON. */
export interface CheckInRow {
  id: string;
  created_at: string;
  updated_at: string;
  mood: number;
  areas: string;
}

const areaKeys: readonly AreaKey[] = ['partner', 'home', 'work', 'friends', 'health', 'money'];

const isArea = (value: unknown): value is AreaRating => {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.area === 'string' &&
    (areaKeys as readonly string[]).includes(v.area) &&
    (v.rating === 'good' || v.rating === 'tough') &&
    Array.isArray(v.tags) &&
    v.tags.every((t) => typeof t === 'string')
  );
};

/**
 * Turns a stored row back into a check-in. Returns null for a row that can't be trusted
 * (e.g. a bad mood value), so one damaged row never breaks the whole Diary.
 */
export function rowToCheckIn(row: CheckInRow): CheckIn | null {
  if (!Number.isInteger(row.mood) || row.mood < 1 || row.mood > 5) return null;
  let areas: unknown;
  try {
    areas = JSON.parse(row.areas);
  } catch {
    areas = [];
  }
  return {
    id: row.id,
    createdAt: row.created_at,
    mood: row.mood as CheckIn['mood'],
    areas: Array.isArray(areas) ? areas.filter(isArea) : [],
  };
}

export function checkInToRow(checkIn: CheckIn, updatedAt: string): CheckInRow {
  return {
    id: checkIn.id,
    created_at: checkIn.createdAt,
    updated_at: updatedAt,
    mood: checkIn.mood,
    areas: JSON.stringify(checkIn.areas),
  };
}

/** Distinct local calendar days with at least one check-in. */
export function countDays(isoDates: readonly string[]): number {
  return new Set(
    isoDates.map((iso) => {
      const d = new Date(iso);
      return `${String(d.getFullYear())}-${String(d.getMonth())}-${String(d.getDate())}`;
    }),
  ).size;
}
