import type { FactorValues } from '../settings/factors';
import type { AreaKey, AreaRating, CheckIn } from '../state/checkIns';

/** One row of the `check_ins` table. `areas` is stored as JSON. */
export interface CheckInRow {
  id: string;
  created_at: string;
  updated_at: string;
  mood: number;
  areas: string;
  /** JSON object of tracked-factor answers (v4). */
  factors: string;
  /** JSON array of feeling words (v5). */
  feelings: string;
  /** Free-text note (v5). */
  note: string;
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
 * Tracked-factor answers. Only the shape is checked here (strings by name); unknown names or
 * answers are dropped when shown, via cleanFactors.
 */
function parseFactors(json: string | undefined): FactorValues {
  try {
    const raw: unknown = JSON.parse(json ?? '{}');
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return {};
    return Object.fromEntries(
      Object.entries(raw).filter(
        (e): e is [string, string] => typeof e[1] === 'string' && e[1].length <= 20,
      ),
    ) as FactorValues;
  } catch {
    return {};
  }
}

/** Feeling words: short strings only, so a damaged row can't flood the screen. */
function parseFeelings(json: string | undefined): string[] {
  try {
    const raw: unknown = JSON.parse(json ?? '[]');
    return Array.isArray(raw)
      ? raw.filter((f): f is string => typeof f === 'string' && f.length <= 40).slice(0, 30)
      : [];
  } catch {
    return [];
  }
}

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
    factors: parseFactors(row.factors),
    feelings: parseFeelings(row.feelings),
    note: typeof row.note === 'string' ? row.note : '',
  };
}

export function checkInToRow(checkIn: CheckIn, updatedAt: string): CheckInRow {
  return {
    id: checkIn.id,
    created_at: checkIn.createdAt,
    updated_at: updatedAt,
    mood: checkIn.mood,
    areas: JSON.stringify(checkIn.areas),
    factors: JSON.stringify(checkIn.factors ?? {}),
    feelings: JSON.stringify(checkIn.feelings ?? []),
    note: checkIn.note ?? '',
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
