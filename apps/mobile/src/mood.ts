import { tokens } from './theme/tokens';

/** The Moodbase mood scale: 1 (lowest) to 5 (highest). */
export const moodLevels = [1, 2, 3, 4, 5] as const;
export type MoodLevel = (typeof moodLevels)[number];

export type MoodKey = keyof typeof tokens.color.mood;

interface MoodInfo {
  key: MoodKey;
  /** Supportive label: "Struggling", never "Terrible". */
  label: string;
  /** One-line description from onboarding ("Meet the faces"). */
  description: string;
  /** Fill colour from the app tokens. */
  color: string;
}

export const moods: Record<MoodLevel, MoodInfo> = {
  1: {
    key: 'struggling',
    label: 'Struggling',
    description: "A hard day. That's okay too",
    color: tokens.color.mood.struggling,
  },
  2: {
    key: 'low',
    label: 'Low',
    description: 'Flat, tired or a bit down',
    color: tokens.color.mood.low,
  },
  3: {
    key: 'neutral',
    label: 'Neutral',
    description: 'Not up, not down',
    color: tokens.color.mood.neutral,
  },
  4: {
    key: 'content',
    label: 'Content',
    description: 'Settled and okay with things',
    color: tokens.color.mood.content,
  },
  5: {
    key: 'happy',
    label: 'Happy',
    description: 'Lighter, joyful, full of energy',
    color: tokens.color.mood.happy,
  },
};

/** Spoken label for screen readers, e.g. "Struggling, 1 of 5". */
export const moodAccessibilityLabel = (level: MoodLevel): string =>
  `${moods[level].label}, ${level} of ${moodLevels.length}`;
