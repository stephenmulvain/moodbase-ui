/** "Anxious · Tired · Sadness · +1" — the first few emotions for a Diary list entry. */
export function feelingsPreview(feelings: readonly string[] | undefined, max = 3): string {
  const list = feelings ?? [];
  const shown = list.slice(0, max).join(' · ');
  return list.length > max ? `${shown} · +${String(list.length - max)}` : shown;
}

/** The note on one line for the list; the full note is on the entry itself. */
export const notePreview = (note: string | undefined): string =>
  (note ?? '').replace(/\s+/g, ' ').trim();
