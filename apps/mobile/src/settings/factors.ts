import type { CheckIn } from '../state/checkIns';
import type { Factor } from './types';

/** What was picked for each tracked factor in one check-in, e.g. { sleep: 'over8', meds: 'taken' }. */
export type FactorValues = Partial<Record<Factor, string>>;

export interface FactorOption {
  value: string;
  label: string;
}

const yesNo: FactorOption[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
];
const amounts: FactorOption[] = [
  { value: 'none', label: 'None' },
  { value: 'some', label: '1–2' },
  { value: 'more', label: '3+' },
];

/**
 * The quick answers for each factor in "How did today go?" (Figma › Check-in › Tracked:
 * "7h", "Taken", "None"). One tap picks, a second tap clears. Kept short so a row fits one line.
 */
export const factorOptions: Record<Factor, FactorOption[]> = {
  sleep: [
    { value: 'under6', label: 'Under 6h' },
    { value: '6to8', label: '6–8h' },
    { value: 'over8', label: '8h+' },
  ],
  meds: [
    { value: 'taken', label: 'Taken' },
    { value: 'missed', label: 'Missed' },
  ],
  drinks: amounts,
  exercise: yesNo,
  meditation: yesNo,
  caffeine: amounts,
  marijuana: yesNo,
};

const factorOrder = Object.keys(factorOptions) as Factor[];

/** Keeps only known factors and answers, in a fixed order, so damaged data still opens. */
export function cleanFactors(raw: unknown): FactorValues {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return {};
  const input = raw as Record<string, unknown>;
  const out: FactorValues = {};
  for (const f of factorOrder) {
    const v = input[f];
    if (typeof v === 'string' && factorOptions[f].some((o) => o.value === v)) out[f] = v;
  }
  return out;
}

/** Picking the same answer again clears it ("Leave the rest"). */
export function pickFactor(values: FactorValues, factor: Factor, value: string): FactorValues {
  const next = { ...values };
  if (next[factor] === value) delete next[factor];
  else next[factor] = value;
  return next;
}

/** "Sleep: 8h+", for the Diary and the saved screen. */
export function describeFactors(
  values: FactorValues | undefined,
  labels: Record<Factor, string>,
): string[] {
  const clean = cleanFactors(values);
  return (Object.keys(clean) as Factor[]).map((f) => {
    const answer = factorOptions[f].find((o) => o.value === clean[f])?.label ?? '';
    return `${labels[f]}: ${answer}`;
  });
}

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

/**
 * Answers to carry into a new check-in: the latest answer for each factor from earlier today.
 * Sleep and meds rarely change between morning and evening, so there's no need to ask twice.
 * Answers from other days are never used.
 */
export function factorsFromToday(
  checkIns: readonly CheckIn[],
  now: Date = new Date(),
): FactorValues {
  const today = checkIns
    .filter((c) => sameDay(new Date(c.createdAt), now))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const merged: FactorValues = {};
  for (const c of today) Object.assign(merged, cleanFactors(c.factors));
  return merged;
}
