import type { MoodLevel } from '../mood';

/** Always leads straight to support (988 and the safety plan). Never used for insights. */
export const SUICIDAL_THOUGHTS = 'Suicidal thoughts';

/** Longest note kept. Plenty for a few lines, small enough to stay quick on a phone. */
export const NOTE_MAX = 1000;

/**
 * Feelings offered for each mood (Figma › Next up › Feelings and a note). Harder moods come
 * first in the list so the most likely words are near the top. "Suicidal thoughts" is offered
 * on Struggling, Low and Neutral, because people don't always pick a low face when it's bad.
 */
export const feelingsByMood: Record<MoodLevel, readonly string[]> = {
  1: ['Despair', 'Sadness', 'Pain', 'Grief', 'Heartache', 'Hopelessness', SUICIDAL_THOUGHTS],
  2: ['Sadness', 'Lonely', 'Anxious', 'Tired', 'Overwhelmed', 'Hopelessness', SUICIDAL_THOUGHTS],
  3: ['Tired', 'Restless', 'Bored', 'Distracted', 'Okay', 'Calm', SUICIDAL_THOUGHTS],
  4: ['Calm', 'Grateful', 'Hopeful', 'Proud', 'Relaxed', 'Connected', 'Focused'],
  5: ['Joyful', 'Excited', 'Grateful', 'Proud', 'Loved', 'Energised', 'Connected'],
};

export const feelingsFor = (mood: MoodLevel): readonly string[] => feelingsByMood[mood];

/** True when the check-in should lead with 988 and the safety plan. */
export const needsSupportNow = (feelings: readonly string[] | undefined): boolean =>
  (feelings ?? []).includes(SUICIDAL_THOUGHTS);

/** Keeps only feelings offered for this mood, in the order they're offered. */
export function feelingsForMood(mood: MoodLevel, feelings: readonly string[]): string[] {
  return feelingsFor(mood).filter((f) => feelings.includes(f));
}

/** Picking a selected feeling again clears it. */
export function toggleFeeling(feelings: readonly string[], feeling: string): string[] {
  return feelings.includes(feeling)
    ? feelings.filter((f) => f !== feeling)
    : [...feelings, feeling];
}

/** Trims a note and caps its length. */
export const cleanNote = (note: string): string => note.trim().slice(0, NOTE_MAX);
