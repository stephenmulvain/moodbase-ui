import type { CheckIn } from '../state/checkIns';

type Mood = CheckIn['mood'];
const WORDS: Record<Mood, string> = {
  1: 'Struggling',
  2: 'Low',
  3: 'Neutral',
  4: 'Content',
  5: 'Happy',
};
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const SHORT_MONTHS = MONTHS.map((m) => m.slice(0, 3));

export type Band = 'morning' | 'afternoon' | 'evening';
export const bands: Band[] = ['morning', 'afternoon', 'evening'];
export const bandOf = (d: Date): Band =>
  d.getHours() < 12 ? 'morning' : d.getHours() < 18 ? 'afternoon' : 'evening';

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

/** Monday to Sunday of the week containing `now`. */
export function weekDays(now: Date): Date[] {
  const today = startOfDay(now);
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  return Array.from(
    { length: 7 },
    (_, i) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i),
  );
}

/** "16–22 Nov", or "28 Nov – 4 Dec" across months. */
export function weekRange(days: Date[]): string {
  const first = days[0];
  const last = days[6];
  if (!first || !last) return '';
  return first.getMonth() === last.getMonth()
    ? `${String(first.getDate())}–${String(last.getDate())} ${SHORT_MONTHS[last.getMonth()] ?? ''}`
    : `${String(first.getDate())} ${SHORT_MONTHS[first.getMonth()] ?? ''} – ${String(last.getDate())} ${SHORT_MONTHS[last.getMonth()] ?? ''}`;
}

/** The latest check-in on a day (what the week strip shows). */
export function latestOn(checkIns: readonly CheckIn[], day: Date): CheckIn | undefined {
  return checkIns
    .filter((c) => sameDay(new Date(c.createdAt), day))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
}

/** The latest check-in in a time-of-day band on a day (the "When you feel best" grid). */
export function latestIn(checkIns: readonly CheckIn[], day: Date, band: Band): CheckIn | undefined {
  return checkIns
    .filter((c) => {
      const d = new Date(c.createdAt);
      return sameDay(d, day) && bandOf(d) === band;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
}

const plural = (n: number, word: string) => `${String(n)} ${word}${n === 1 ? '' : 's'}`;

/** One-line summary under "This week" (spec §6.3). */
export function weekSummary(checkIns: readonly CheckIn[], now: Date): string {
  const days = weekDays(now);
  const moods = days
    .map((d) => latestOn(checkIns, d)?.mood)
    .filter((m): m is Mood => m !== undefined);
  if (moods.length === 0) return 'No check-ins yet this week. That’s okay.';

  const hard = moods.filter((m) => m <= 2).length;
  if (hard >= 3) {
    const lastWeek = days.map((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 7));
    const hardBefore = lastWeek
      .map((d) => latestOn(checkIns, d)?.mood)
      .filter((m) => m !== undefined && m <= 2).length;
    return hard > hardBefore
      ? 'Struggling more than usual this week.'
      : 'A harder week. Be gentle with yourself.';
  }

  const counts = new Map<Mood, number>();
  for (const m of moods) counts.set(m, (counts.get(m) ?? 0) + 1);
  // Most common mood; on a tie, the most recent one.
  const top = [...moods]
    .reverse()
    .reduce((best, m) => ((counts.get(m) ?? 0) > (counts.get(best) ?? 0) ? m : best));
  if (moods.length === 1) return `${WORDS[top]} so far this week.`;
  const happy = counts.get(5) ?? 0;
  return top !== 5 && happy > 0
    ? `Mostly ${WORDS[top]} this week, with ${plural(happy, 'Happy day')}.`
    : `Mostly ${WORDS[top]} this week.`;
}

/**
 * "You tend to feel lighter later in the day." Shown once there are 3+ check-ins in a band and the
 * best band is clearly lighter (average at least half a level higher) than the hardest.
 */
export function bandInsight(checkIns: readonly CheckIn[], now: Date): string | null {
  const days = weekDays(now);
  const byBand = new Map<Band, number[]>();
  for (const c of checkIns) {
    const d = new Date(c.createdAt);
    if (!days.some((day) => sameDay(day, d))) continue;
    const list = byBand.get(bandOf(d)) ?? [];
    list.push(c.mood);
    byBand.set(bandOf(d), list);
  }
  const averages = [...byBand.entries()]
    .filter(([, list]) => list.length > 0)
    .map(([band, list]) => ({
      band,
      count: list.length,
      avg: list.reduce((a, b) => a + b, 0) / list.length,
    }));
  if (averages.length < 2 || !averages.some((a) => a.count >= 3)) return null;
  const best = averages.reduce((a, b) => (b.avg > a.avg ? b : a));
  const worst = averages.reduce((a, b) => (b.avg < a.avg ? b : a));
  if (best.avg - worst.avg < 0.5) return null;
  if (best.band === 'morning') return 'You tend to feel lighter in the morning.';
  if (best.band === 'afternoon') return 'You tend to feel lighter in the afternoon.';
  return 'You tend to feel lighter later in the day.';
}

/** Check-ins per mood so far this month ("November so far"). */
export function monthMix(
  checkIns: readonly CheckIn[],
  now: Date,
): { title: string; total: number; counts: Record<Mood, number> } {
  const counts: Record<Mood, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let total = 0;
  for (const c of checkIns) {
    const d = new Date(c.createdAt);
    if (d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()) {
      counts[c.mood] += 1;
      total += 1;
    }
  }
  return { title: `${MONTHS[now.getMonth()] ?? ''} so far`, total, counts };
}

/** "December 2026". */
export const monthTitle = (year: number, month: number): string =>
  `${MONTHS[month] ?? ''} ${String(year)}`;

/**
 * The month as Monday-first weeks for the calendar (Figma › Home – Monthly). Days outside the
 * month are null, so every week has 7 cells.
 */
export function monthGrid(year: number, month: number): (Date | null)[][] {
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7;
  const cells: (Date | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}

/** Check-ins in a month (for the calendar's count). */
export const countInMonth = (checkIns: readonly CheckIn[], year: number, month: number): number =>
  checkIns.filter((c) => {
    const d = new Date(c.createdAt);
    return d.getFullYear() === year && d.getMonth() === month;
  }).length;

/** "Good morning" / "Good afternoon" / "Good evening". */
export const greeting = (now: Date): string =>
  `Good ${now.getHours() < 12 ? 'morning' : now.getHours() < 18 ? 'afternoon' : 'evening'}`;
