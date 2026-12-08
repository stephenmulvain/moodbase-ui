import type { Exercise } from './exercises';
import { momentAt } from './timeline';

/**
 * SVG path of one breathing cycle: x runs across the cycle, y is the lung level
 * (full at the top). Used by the small rhythm pictures and the player graph.
 */
export function curvePath(
  exercise: Pick<Exercise, 'phases' | 'smooth'>,
  box: { x: number; y: number; width: number; height: number },
  untilProgress = 1,
  samples = 120,
): string {
  const cycle = exercise.phases.reduce((t, ph) => t + ph.seconds, 0);
  const points: string[] = [];
  const last = Math.max(1, Math.round(samples * untilProgress));
  for (let i = 0; i <= last; i++) {
    const progress = Math.min(i / samples, untilProgress);
    const level = momentAt(exercise, progress * cycle * 0.999999).level;
    const x = box.x + progress * box.width;
    const y = box.y + (1 - level) * box.height;
    points.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return points.join(' ');
}

/** x positions (0–1) where each phase ends, for the dashed dividers. */
export function phaseBoundaries(exercise: Pick<Exercise, 'phases'>): number[] {
  const cycle = exercise.phases.reduce((t, ph) => t + ph.seconds, 0);
  let t = 0;
  return exercise.phases.slice(0, -1).map((ph) => (t += ph.seconds) / cycle);
}
