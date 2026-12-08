import type { SafetyPlan } from '../safetyPlan/types';
import type { CheckIn } from '../state/checkIns';
import type { Settings } from './types';

/**
 * "Export my data": everything Moodbase keeps, as readable JSON the user can save or share.
 * Built on the phone; nothing is uploaded.
 */
export function buildExport(
  checkIns: readonly CheckIn[],
  plan: SafetyPlan | null,
  settings: Settings,
  now: Date = new Date(),
): string {
  return JSON.stringify(
    {
      app: 'Moodbase',
      format: 1,
      exportedAt: now.toISOString(),
      settings: {
        name: settings.name,
        reminders: settings.reminders,
        trackedFactors: settings.trackedFactors,
      },
      checkIns: [...checkIns].sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
      safetyPlan: plan,
    },
    null,
    2,
  );
}

/** File name for an export, e.g. "moodbase-2026-12-07.json". */
export const exportFileName = (now: Date = new Date()): string => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `moodbase-${String(now.getFullYear())}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
};

/** The lines on "Delete all data?" that name exactly what will be lost. */
export function deletionSummary(checkIns: readonly CheckIn[], hasPlan: boolean): string[] {
  const lines: string[] = [];
  if (checkIns.length > 0) {
    const oldest = checkIns.reduce((a, b) => (a.createdAt < b.createdAt ? a : b));
    const since = new Date(oldest.createdAt).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'long',
    });
    const count = checkIns.length === 1 ? '1 check-in' : `${String(checkIns.length)} check-ins`;
    lines.push(`${count}, back to ${since}`);
  } else {
    lines.push('No check-ins yet');
  }
  lines.push(
    hasPlan ? 'Your safety plan and the people on it' : 'Your safety plan, if you started one',
  );
  lines.push('Your name, reminders and settings');
  return lines;
}

/** The second delete step only unlocks once the word is typed (any case, spaces ignored). */
export const isDeleteConfirmed = (typed: string): boolean =>
  typed.trim().toUpperCase() === 'DELETE';
