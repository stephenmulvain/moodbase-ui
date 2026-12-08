import type { CheckIn } from '../state/checkIns';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export interface DayGroup {
  key: string;
  /** "Today", a weekday for the last 7 days, otherwise "12 Nov". */
  title: string;
  /** Short date beside the title, e.g. "Fri 20 Nov", or the year for older days. */
  subtitle: string;
  /** Spoken heading, e.g. "Today, Friday 20 November". */
  accessibilityLabel: string;
  checkIns: CheckIn[];
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const dayKey = (d: Date) =>
  `${String(d.getFullYear())}-${String(d.getMonth() + 1)}-${String(d.getDate())}`;
const longMonth = (m: number) =>
  [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ][m] ?? '';

/** Groups check-ins by local calendar day, newest day first and newest check-in first (spec §6.4). */
export function groupByDay(checkIns: readonly CheckIn[], now: Date): DayGroup[] {
  const today = startOfDay(now).getTime();
  const sorted = [...checkIns].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const groups = new Map<string, DayGroup>();

  for (const checkIn of sorted) {
    const date = new Date(checkIn.createdAt);
    const key = dayKey(date);
    let group = groups.get(key);
    if (!group) {
      const daysAgo = Math.round((today - startOfDay(date).getTime()) / 86_400_000);
      const weekday = WEEKDAYS[date.getDay()] ?? '';
      const short = `${weekday.slice(0, 3)} ${String(date.getDate())} ${MONTHS[date.getMonth()] ?? ''}`;
      const sameYear = date.getFullYear() === now.getFullYear();
      const title =
        daysAgo === 0
          ? 'Today'
          : daysAgo > 0 && daysAgo < 7
            ? weekday
            : `${String(date.getDate())} ${MONTHS[date.getMonth()] ?? ''}`;
      const subtitle =
        daysAgo >= 0 && daysAgo < 7 ? short : sameYear ? weekday : String(date.getFullYear());
      group = {
        key,
        title,
        subtitle,
        accessibilityLabel: `${daysAgo === 0 ? 'Today, ' : ''}${weekday} ${String(date.getDate())} ${longMonth(date.getMonth())}${sameYear ? '' : ` ${String(date.getFullYear())}`}`,
        checkIns: [],
      };
      groups.set(key, group);
    }
    group.checkIns.push(checkIn);
  }
  return [...groups.values()];
}

/** "9:24 am", matching the Figma diary. */
export function formatTime(iso: string): string {
  const d = new Date(iso);
  const h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${String(h % 12 || 12)}:${m} ${h < 12 ? 'am' : 'pm'}`;
}
