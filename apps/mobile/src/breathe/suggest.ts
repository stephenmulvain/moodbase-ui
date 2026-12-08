import type { CheckIn } from '../state/checkIns';

const MOOD_WORDS = ['', 'Struggling', 'Low', 'Neutral', 'Content', 'Happy'];

const partOfDay = (d: Date) =>
  d.getHours() < 12 ? 'this morning' : d.getHours() < 18 ? 'this afternoon' : 'this evening';

/**
 * "Suggested for you" on the Breathe tab. Uses today's latest check-in if there is one, otherwise
 * the time of day (spec Q5 is still open; this is a first rule to try).
 */
export function suggestExercise(
  checkIns: readonly CheckIn[],
  now: Date,
): { id: string; reason: string } {
  const today = checkIns
    .filter((c) => new Date(c.createdAt).toDateString() === now.toDateString())
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];

  if (today) {
    const when = partOfDay(new Date(today.createdAt));
    const word = MOOD_WORDS[today.mood] ?? '';
    if (today.mood <= 2)
      return {
        id: 'sigh',
        reason: `You checked in as ${word} ${when}. One minute can help you reset.`,
      };
    if (now.getHours() >= 20)
      return {
        id: '478',
        reason: `You checked in as ${word} ${when}. A slow breath out can help you wind down.`,
      };
    return {
      id: 'box',
      reason: `You checked in as ${word} ${when}. A steady rhythm to help you stay focused.`,
    };
  }
  if (now.getHours() >= 20 || now.getHours() < 5)
    return { id: '478', reason: 'A slow breath out to help you wind down for the night.' };
  return { id: 'sigh', reason: 'A quick reset. One minute is enough.' };
}
