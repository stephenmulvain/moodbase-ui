import type { Exercise, Phase } from './exercises';

export interface Moment {
  phaseIndex: number;
  phase: Phase;
  /** Whole seconds left in this phase, counting down to 1 (shown big on screen). */
  countdown: number;
  /** 0–1 through the current phase. */
  phaseProgress: number;
  /** 0–1 through the current cycle. */
  cycleProgress: number;
  /** Lung level 0–1, for the graph, box and circle. */
  level: number;
}

const smoothstep = (t: number) => t * t * (3 - 2 * t);

/** Where the breath is `elapsed` seconds into an exercise. Pure, so it's easy to test. */
export function momentAt(exercise: Pick<Exercise, 'phases' | 'smooth'>, elapsed: number): Moment {
  const cycle = exercise.phases.reduce((total, ph) => total + ph.seconds, 0);
  let t = ((elapsed % cycle) + cycle) % cycle;
  let from = exercise.phases.at(-1)?.to ?? 0;
  for (let i = 0; i < exercise.phases.length; i++) {
    const phase = exercise.phases[i];
    if (!phase) break;
    if (t < phase.seconds || i === exercise.phases.length - 1) {
      const progress = Math.min(t / phase.seconds, 1);
      const eased = exercise.smooth ? smoothstep(progress) : progress;
      return {
        phaseIndex: i,
        phase,
        countdown: Math.max(1, Math.ceil(phase.seconds - t - 1e-9)),
        phaseProgress: progress,
        cycleProgress: (((elapsed % cycle) + cycle) % cycle) / cycle,
        level: from + (phase.to - from) * eased,
      };
    }
    t -= phase.seconds;
    from = phase.to;
  }
  throw new Error('Exercise has no phases');
}

/** "0:36" for the time left. */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(s / 60))}:${String(s % 60).padStart(2, '0')}`;
}
