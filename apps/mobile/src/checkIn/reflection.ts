import type { AreaKey, CheckIn } from '../state/checkIns';
import { needsSupportNow } from './feelings.ts';

/**
 * The reflection prompt on the Saved screen (Figma › Next up › A reflection prompt after
 * saving). Written from fixed rules, not AI, so every sentence can be read and reviewed:
 * - built only from what was entered in this check-in;
 * - reflects the person's words back and asks one open question, never says why they feel
 *   this way;
 * - never shown after "Suicidal thoughts" (support comes first).
 */
export interface Reflection {
  /** "You said work was tough and you slept under 6 hours." */
  said: string;
  question: string;
}

const toughPhrase: Record<AreaKey, string> = {
  partner: 'things with your partner were tough',
  home: 'home was tough',
  work: 'work was tough',
  friends: 'things with friends were tough',
  health: 'your health was tough',
  money: 'money was tough',
};
const goodPhrase: Record<AreaKey, string> = {
  partner: 'things with your partner went well',
  home: 'home felt good',
  work: 'work went well',
  friends: 'time with friends went well',
  health: 'your health felt good',
  money: 'money felt okay',
};
const sleepPhrase: Record<string, string> = {
  under6: 'you slept under 6 hours',
  '6to8': 'you slept 6 to 8 hours',
  over8: 'you slept 8 hours or more',
};

const joinTwo = (parts: string[]) => parts.slice(0, 2).join(' and ');

const feltPhrase = (feelings: string[]) =>
  feelings.length === 0 ? '' : `you felt ${joinTwo(feelings.map((f) => f.toLowerCase()))}`;

/** One open question per mood band. Asks, never tells. */
export function reflectionQuestion(mood: CheckIn['mood']): string {
  if (mood <= 2) return 'What would make tomorrow a little easier?';
  if (mood === 3) return 'What’s one small thing that would help right now?';
  return 'What helped most today?';
}

/** The prompt for a saved check-in, or null when it shouldn't be shown. */
export function reflectionFor(checkIn: CheckIn): Reflection | null {
  if (needsSupportNow(checkIn.feelings)) return null;

  const hard = checkIn.mood <= 3;
  const tough = checkIn.areas.filter((a) => a.rating === 'tough').map((a) => toughPhrase[a.area]);
  const good = checkIn.areas.filter((a) => a.rating === 'good').map((a) => goodPhrase[a.area]);
  const felt = feltPhrase(checkIn.feelings ?? []);
  const sleep = checkIn.factors?.sleep ? sleepPhrase[checkIn.factors.sleep] : undefined;

  // On harder days lead with what was tough; on better days with what went well.
  const facts = (hard ? [tough[0], felt, sleep, good[0]] : [good[0], felt, sleep, tough[0]]).filter(
    (f): f is string => !!f,
  );

  const said = facts.length
    ? `You said ${joinTwo(facts)}.`
    : `You checked in feeling ${['', 'Struggling', 'Low', 'Neutral', 'Content', 'Happy'][checkIn.mood]}.`;

  return { said, question: reflectionQuestion(checkIn.mood) };
}

/** "2026-12-14" in local time, for hiding the prompt until tomorrow. */
export const localDay = (d: Date): string =>
  `${String(d.getFullYear())}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
