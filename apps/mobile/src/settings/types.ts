export type Reminder = 'morning' | 'lunchtime' | 'evening';
export type Factor =
  'sleep' | 'meds' | 'drinks' | 'exercise' | 'meditation' | 'caffeine' | 'marijuana';

/** User settings (spec §5). All optional and changeable later. */
export interface Settings {
  onboarded: boolean;
  name: string;
  reminders: Reminder[];
  trackedFactors: Factor[];
  weatherEnabled: boolean;
  /** Ask for Face ID, fingerprint or the phone passcode when Moodbase opens. */
  appLock: boolean;
  /** Local day ("2026-12-14") when "Not now" hid the reflection prompt. Empty if never. */
  reflectionsHiddenOn: string;
}

export const defaultSettings = (): Settings => ({
  onboarded: false,
  name: '',
  reminders: [],
  trackedFactors: ['sleep', 'meds'],
  weatherEnabled: false,
  appLock: false,
  reflectionsHiddenOn: '',
});

export const reminderTimes: Record<Reminder, { label: string; hour: number; minute: number }> = {
  morning: { label: 'Morning', hour: 9, minute: 0 },
  lunchtime: { label: 'Lunchtime', hour: 12, minute: 30 },
  evening: { label: 'Evening', hour: 20, minute: 0 },
};

export const factorLabels: Record<Factor, string> = {
  sleep: 'Sleep',
  meds: 'Medications',
  drinks: 'Alcoholic Drinks',
  exercise: 'Exercised',
  meditation: 'Meditated',
  caffeine: 'Caffeine',
  marijuana: 'Marijuana',
};

/** Parse stored settings, keeping only known values so old or damaged data still opens. */
export function parseSettings(json: string | null | undefined): Settings {
  const base = defaultSettings();
  if (!json) return base;
  try {
    const raw = JSON.parse(json) as Partial<Record<keyof Settings, unknown>>;
    const pick = <T extends string>(v: unknown, allowed: readonly T[], fallback: T[]): T[] =>
      Array.isArray(v)
        ? v.filter((x): x is T => (allowed as readonly unknown[]).includes(x))
        : fallback;
    return {
      onboarded: raw.onboarded === true,
      name: typeof raw.name === 'string' ? raw.name.slice(0, 40) : '',
      reminders: pick(raw.reminders, Object.keys(reminderTimes) as Reminder[], []),
      trackedFactors: pick(
        raw.trackedFactors,
        Object.keys(factorLabels) as Factor[],
        base.trackedFactors,
      ),
      weatherEnabled: raw.weatherEnabled === true,
      appLock: raw.appLock === true,
      reflectionsHiddenOn:
        typeof raw.reflectionsHiddenOn === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(raw.reflectionsHiddenOn)
          ? raw.reflectionsHiddenOn
          : '',
    };
  } catch {
    return base;
  }
}

/** ", Daniel" for "Good morning, Daniel" — or nothing if no name was given. */
export const withName = (name: string): string => (name.trim() ? `, ${name.trim()}` : '');
