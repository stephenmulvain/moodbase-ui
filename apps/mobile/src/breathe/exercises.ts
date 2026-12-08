export type PhaseKind = 'in' | 'hold' | 'out';

export interface Phase {
  kind: PhaseKind;
  /** Spoken and shown, e.g. "Breathe in", "Breathe in again". */
  label: string;
  /** Short label on the picture, e.g. "In 4". */
  short: string;
  seconds: number;
  /** Lung level (0 empty – 1 full) at the end of this phase. */
  to: number;
}

export type Shape = 'box' | 'graph' | 'circle';
export type Filter = 'Quick calm' | 'Focus' | 'Sleep' | 'Grounding';

export interface Exercise {
  id: string;
  name: string;
  /** One line for the list card. */
  summary: string;
  /** How to do it, shown under the player. */
  howTo: string;
  rhythm: string;
  shape: Shape;
  /** The graph line is a smooth wave instead of straight ramps. */
  smooth?: boolean;
  phases: Phase[];
  /** Length choices in seconds; `defaultLength` is pre-selected. */
  lengths: number[];
  defaultLength: number;
  filters: Filter[];
}

const p = (kind: PhaseKind, label: string, seconds: number, to: number, short?: string): Phase => ({
  kind,
  label,
  seconds,
  to,
  short: short ?? `${kind === 'in' ? 'In' : kind === 'out' ? 'Out' : 'Hold'} ${String(seconds)}`,
});

/** The six exercises from Figma › Breathe. */
export const exercises: Exercise[] = [
  {
    id: 'sigh',
    name: 'Physiological sigh',
    summary: 'Two breaths in, one long breath out.',
    howTo:
      'Take a full breath in through your nose, then a short extra sip of air, then let it all out slowly through your mouth.',
    rhythm: 'In · in · out',
    shape: 'graph',
    phases: [
      p('in', 'Breathe in', 3, 0.75, 'In'),
      p('in', 'Breathe in again', 1, 1, 'In again'),
      p('out', 'Long breath out', 6, 0, 'Long out'),
    ],
    lengths: [30, 60, 120],
    defaultLength: 60,
    filters: ['Quick calm'],
  },
  {
    id: 'box',
    name: 'Box breathing',
    summary: 'A steady square rhythm to help you focus.',
    howTo:
      'Breathe in through your nose for 4, hold for 4, breathe out through your mouth for 4, then hold for 4. A steady rhythm that helps calm a busy mind.',
    rhythm: '4 · 4 · 4 · 4',
    shape: 'box',
    phases: [
      p('in', 'Breathe in', 4, 1),
      p('hold', 'Hold', 4, 1),
      p('out', 'Breathe out', 4, 0),
      p('hold', 'Hold', 4, 0),
    ],
    lengths: [60, 120, 240],
    defaultLength: 120,
    filters: ['Focus', 'Quick calm'],
  },
  {
    id: '478',
    name: '4-7-8 breathing',
    summary: 'A long, slow breath out to help you wind down.',
    howTo:
      'Breathe in through your nose for 4, hold gently for 7, then breathe out through your mouth for 8. Great before sleep.',
    rhythm: '4 · 7 · 8',
    shape: 'graph',
    phases: [p('in', 'Breathe in', 4, 1), p('hold', 'Hold', 7, 1), p('out', 'Breathe out', 8, 0)],
    lengths: [60, 120, 240],
    defaultLength: 120,
    filters: ['Sleep'],
  },
  {
    id: 'coherent',
    name: 'Coherent breathing',
    summary: 'Slow and even, like a gentle wave.',
    howTo: 'Breathe in gently for 5, then out for 5. Keep it soft and even, like a slow wave.',
    rhythm: '5 · 5',
    shape: 'graph',
    smooth: true,
    phases: [p('in', 'Breathe in', 5, 1), p('out', 'Breathe out', 5, 0)],
    lengths: [120, 300, 600],
    defaultLength: 300,
    filters: ['Focus', 'Grounding'],
  },
  {
    id: 'pursed-lip',
    name: 'Pursed-lip breathing',
    summary: 'Slows your breathing when it feels fast.',
    howTo:
      'Breathe in through your nose for 2, then purse your lips like you’re gently blowing out a candle and breathe out for 4.',
    rhythm: '2 · 4',
    shape: 'graph',
    phases: [p('in', 'Breathe in', 2, 1), p('out', 'Breathe out slowly', 4, 0)],
    lengths: [60, 120, 240],
    defaultLength: 60,
    filters: ['Quick calm'],
  },
  {
    id: 'belly',
    name: 'Belly breathing',
    summary: 'Feel your breath rise and fall.',
    howTo:
      'Rest one hand on your belly. Feel it rise as you breathe in, and fall as you breathe out. Your chest stays still.',
    rhythm: '4 · 6',
    shape: 'circle',
    phases: [p('in', 'Breathe in', 4, 1), p('out', 'Breathe out', 6, 0)],
    lengths: [60, 180, 300],
    defaultLength: 180,
    filters: ['Grounding', 'Sleep'],
  },
];

export const findExercise = (id: string): Exercise | undefined =>
  exercises.find((e) => e.id === id);

export const cycleSeconds = (e: Pick<Exercise, 'phases'>): number =>
  e.phases.reduce((t, ph) => t + ph.seconds, 0);

/** "2–4 min" or "30 sec – 2 min" for the list card. */
export function lengthRange(e: Exercise): string {
  const fmt = (s: number) => (s < 60 ? `${String(s)} sec` : `${String(s / 60)} min`);
  const min = Math.min(...e.lengths);
  const max = Math.max(...e.lengths);
  return min >= 60 ? `${String(min / 60)}–${String(max / 60)} min` : `${fmt(min)} – ${fmt(max)}`;
}

export const formatLength = (s: number): string =>
  s < 60 ? `${String(s)} sec` : `${String(s / 60)} min`;
