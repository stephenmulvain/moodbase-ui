/**
 * Insights (spec §6.5, Figma › Insights – Story + why). Turns check-ins into a few plain-language
 * patterns. Everything runs on the phone. Wording says things "line up", never that one causes
 * the other: these are patterns, not proof.
 */
import { cleanFactors, factorOptions } from '../settings/factors.ts';
import type { Factor } from '../settings/types';
import type { CheckIn } from '../state/checkIns';

type Mood = CheckIn['mood'];

export const MOOD_WORDS: Record<Mood, string> = {
  1: 'Struggling',
  2: 'Low',
  3: 'Neutral',
  4: 'Content',
  5: 'Happy',
};

/** How far back insights look. */
export const WINDOW_DAYS = 30;

const dayKey = (d: Date) =>
  `${String(d.getFullYear())}-${String(d.getMonth() + 1)}-${String(d.getDate())}`;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** One day: its average mood (rounded) and the latest answer for each factor that day. */
export interface Day {
  key: string;
  date: Date;
  mood: Mood;
  factors: Partial<Record<Factor, string>>;
}

export function toDays(checkIns: readonly CheckIn[], now: Date, windowDays = WINDOW_DAYS): Day[] {
  const from = startOfDay(now);
  from.setDate(from.getDate() - (windowDays - 1));
  const byDay = new Map<string, CheckIn[]>();
  for (const c of checkIns) {
    const d = new Date(c.createdAt);
    if (d < from || d > now) continue;
    const k = dayKey(d);
    byDay.set(k, [...(byDay.get(k) ?? []), c]);
  }
  return [...byDay.entries()]
    .map(([key, list]) => {
      const sorted = [...list].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      const factors: Partial<Record<Factor, string>> = {};
      for (const c of sorted) Object.assign(factors, cleanFactors(c.factors));
      const avg = sorted.reduce((s, c) => s + c.mood, 0) / sorted.length;
      const first = sorted[0];
      return {
        key,
        date: startOfDay(new Date(first ? first.createdAt : now)),
        mood: Math.min(5, Math.max(1, Math.round(avg))) as Mood,
        factors,
      };
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}

/** Days with each answer for one factor, and how their moods spread. */
export interface AnswerGroup {
  value: string;
  label: string;
  days: number;
  /** Count of days at each mood, index 0 = Struggling … 4 = Happy. */
  moods: [number, number, number, number, number];
  average: number;
  /** The mood most days with this answer had (ties go to the higher mood). */
  typical: Mood;
  /** Days that were Content or Happy. */
  lighter: number;
}

export function groupByAnswer(days: readonly Day[], factor: Factor): AnswerGroup[] {
  return factorOptions[factor]
    .map((option) => {
      const matching = days.filter((d) => d.factors[factor] === option.value);
      const moods: AnswerGroup['moods'] = [0, 0, 0, 0, 0];
      for (const d of matching) moods[d.mood - 1] += 1;
      const total = matching.length;
      const average = total ? matching.reduce((s, d) => s + d.mood, 0) / total : 0;
      let typical: Mood = 3;
      let most = -1;
      moods.forEach((n, i) => {
        if (n >= most && n > 0) {
          most = n;
          typical = (i + 1) as Mood;
        }
      });
      return {
        value: option.value,
        label: option.label,
        days: total,
        moods,
        average,
        typical,
        lighter: moods[3] + moods[4],
      };
    })
    .filter((g) => g.days > 0);
}

export type Strength = 'strong' | 'early';

export interface FactorInsight {
  factor: Factor;
  title: string;
  body: string;
  /** Answer with the lighter days, and the heavier one. */
  better: AnswerGroup;
  worse: AnswerGroup;
  days: number;
  strength: Strength;
  /** Average-mood gap between the two answers, for ranking. */
  gap: number;
}

/** Minimum days per answer before a pattern is shown at all. */
const MIN_DAYS = 2;
/** Minimum average-mood gap (in mood levels) to count as a pattern. */
const MIN_GAP = 0.75;

const titles: Partial<Record<Factor, Record<string, string>>> = {
  sleep: { over8: 'Sleep is your superpower', '6to8': 'Enough sleep, lighter days' },
  meds: { taken: 'Meds days are steadier days' },
  exercise: { yes: 'Moving lines up with lighter days' },
  meditation: { yes: 'Meditating lines up with calmer days' },
  drinks: { none: 'Days without drinks feel lighter' },
  caffeine: { none: 'Less caffeine, lighter days' },
  marijuana: { no: 'Days without marijuana feel lighter' },
};

export function factorInsight(
  days: readonly Day[],
  factor: Factor,
  factorLabel: string,
): FactorInsight | null {
  const groups = groupByAnswer(days, factor).filter((g) => g.days >= MIN_DAYS);
  if (groups.length < 2) return null;
  const sorted = [...groups].sort((a, b) => b.average - a.average);
  const better = sorted[0];
  const worse = sorted[sorted.length - 1];
  if (!better || !worse) return null;
  const gap = better.average - worse.average;
  if (gap < MIN_GAP) return null;

  const total = groups.reduce((s, g) => s + g.days, 0);
  const strength: Strength = better.days >= 4 && worse.days >= 4 && gap >= 1 ? 'strong' : 'early';
  const title = titles[factor]?.[better.value] ?? `${factorLabel} lines up with your mood`;
  const body =
    better.typical === worse.typical
      ? `On “${better.label}” days you were Content or Happy ${String(better.lighter)} of ${String(better.days)} times, compared with ${String(worse.lighter)} of ${String(worse.days)} on “${worse.label}” days.`
      : `On “${better.label}” days your mood was usually ${MOOD_WORDS[better.typical]}. On “${worse.label}” days, usually ${MOOD_WORDS[worse.typical]}.`;
  return {
    factor,
    title,
    body,
    better,
    worse,
    days: total,
    strength,
    gap,
  };
}

/** The strongest patterns first, at most `limit`. */
export function topInsights(
  days: readonly Day[],
  factors: readonly Factor[],
  labels: Record<Factor, string>,
  limit = 3,
): FactorInsight[] {
  return factors
    .map((f) => factorInsight(days, f, labels[f]))
    .filter((i): i is FactorInsight => i !== null)
    .sort((a, b) => (a.strength === b.strength ? b.gap - a.gap : a.strength === 'strong' ? -1 : 1))
    .slice(0, limit);
}

/** Factors with at least one answer in the window, for "Explore by factor". */
export function factorsWithData(days: readonly Day[], factors: readonly Factor[]): Factor[] {
  return factors.filter((f) => days.some((d) => d.factors[f] !== undefined));
}

/** Summary card at the top: this week against last week, by Content-or-Happy days. */
export interface WeekStory {
  title: string;
  body: string;
  mood: Mood;
}

/** Days of check-ins this week before the story compares with last week. */
export const MIN_DAYS_TO_COMPARE = 3;

export function weekStory(checkIns: readonly CheckIn[], now: Date): WeekStory | null {
  const today = startOfDay(now);
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const lastMonday = new Date(monday);
  lastMonday.setDate(monday.getDate() - 7);

  // Like for like: this week so far against the same days of last week (Mon–today), never a
  // part week against a whole one.
  const sameDayLastWeek = new Date(today);
  sameDayLastWeek.setDate(today.getDate() - 7);
  const thisWeek = toDays(checkIns, now, 14).filter((d) => d.date >= monday);
  const lastWeek = toDays(checkIns, now, 14).filter(
    (d) => d.date >= lastMonday && d.date <= sameDayLastWeek,
  );
  if (thisWeek.length === 0) return null;

  const lighter = (ds: Day[]) => ds.filter((d) => d.mood >= 4).length;
  const heavier = (ds: Day[]) => ds.filter((d) => d.mood <= 2).length;
  const now4 = lighter(thisWeek);
  const before4 = lighter(lastWeek);
  const avg = thisWeek.reduce((s, d) => s + d.mood, 0) / thisWeek.length;
  const mood = Math.min(5, Math.max(1, Math.round(avg))) as Mood;
  const of = `${String(now4)} of ${String(thisWeek.length)} ${thisWeek.length === 1 ? 'day' : 'days'}`;

  if (heavier(thisWeek) >= 3) {
    return {
      title: 'A harder week',
      body: `${String(heavier(thisWeek))} days were Low or Struggling. Be gentle with yourself.`,
      mood,
    };
  }
  // One or two days are too few to call a week steadier or bumpier.
  if (lastWeek.length === 0 || thisWeek.length < MIN_DAYS_TO_COMPARE) {
    const soFar = `${String(thisWeek.length)} ${thisWeek.length === 1 ? 'day' : 'days'} checked in so far.`;
    return {
      title: 'Your week so far',
      body: now4 > 0 ? `Content or better on ${of}.` : soFar,
      mood,
    };
  }
  if (now4 > before4) {
    return {
      title: 'A steadier week',
      body: `Content or better on ${of}, up from ${String(before4)} by this point last week.`,
      mood,
    };
  }
  if (now4 < before4) {
    return {
      title: 'A bumpier week',
      body: `Content or better on ${of}, down from ${String(before4)} by this point last week. That’s okay.`,
      mood,
    };
  }
  return {
    title: 'A steady week',
    body: `Content or better on ${of}, same as this point last week.`,
    mood,
  };
}
