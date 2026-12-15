/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { CheckIn } from '../state/checkIns';
import {
  bandInsight,
  countInMonth,
  greeting,
  latestOn,
  monthGrid,
  monthMix,
  monthTitle,
  weekDays,
  weekRange,
  weekSummary,
} from './stats.ts';

let n = 0;
const at = (mood: CheckIn['mood'], d: number, h: number, month = 10): CheckIn => ({
  id: String(n++),
  createdAt: new Date(2026, month, d, h).toISOString(),
  mood,
  areas: [],
});
// Friday 20 November 2026, 10am. The week runs Mon 16 – Sun 22.
const now = new Date(2026, 10, 20, 10);

describe('home stats', () => {
  it('builds a Monday-to-Sunday week', () => {
    const days = weekDays(now);
    assert.equal(days[0]?.getDate(), 16);
    assert.equal(days[6]?.getDate(), 22);
    assert.equal(weekRange(days), '16–22 Nov');
    assert.equal(weekRange(weekDays(new Date(2026, 11, 2))), '30 Nov – 6 Dec');
  });

  it('shows the latest check-in of the day', () => {
    assert.equal(latestOn([at(2, 20, 8), at(5, 20, 9)], now)?.mood, 5);
  });

  it('summarises the week like Figma', () => {
    const week = [at(2, 16, 9), at(4, 17, 9), at(5, 18, 9), at(4, 19, 9), at(3, 20, 9)];
    assert.equal(weekSummary(week, now), 'Mostly Content this week, with 1 Happy day.');
    assert.equal(weekSummary([], now), 'No check-ins yet this week. That’s okay.');
    assert.equal(weekSummary([at(3, 20, 9)], now), 'Neutral so far this week.');
  });

  it('notices a harder week than last week', () => {
    const hard = [at(1, 16, 9), at(2, 17, 9), at(1, 18, 9)];
    assert.equal(weekSummary(hard, now), 'Struggling more than usual this week.');
    const lastWeekToo = [...hard, at(1, 9, 9), at(2, 10, 9), at(1, 11, 9)];
    assert.equal(weekSummary(lastWeekToo, now), 'A harder week. Be gentle with yourself.');
  });

  it('finds when you feel best, but only with enough check-ins', () => {
    const mornings = [at(2, 16, 9), at(3, 17, 9), at(2, 18, 9)];
    const evenings = [at(5, 16, 20), at(4, 17, 20)];
    assert.equal(
      bandInsight([...mornings, ...evenings], now),
      'You tend to feel lighter later in the day.',
    );
    assert.equal(bandInsight([at(2, 16, 9), at(5, 16, 20)], now), null);
  });

  it('counts this month by mood', () => {
    const mix = monthMix([at(1, 2, 9), at(4, 3, 9), at(4, 4, 9), at(5, 30, 9, 9)], now);
    assert.equal(mix.title, 'November so far');
    assert.equal(mix.total, 3);
    assert.deepEqual(mix.counts, { 1: 1, 2: 0, 3: 0, 4: 2, 5: 0 });
  });

  it('lays out a month Monday-first, like Figma', () => {
    // November 2026 starts on a Sunday, so the first week has six empty cells.
    const weeks = monthGrid(2026, 10);
    assert.equal(weeks.length, 6);
    assert.ok(weeks.every((w) => w.length === 7));
    assert.deepEqual(weeks[0]?.slice(0, 6), [null, null, null, null, null, null]);
    assert.equal(weeks[0]?.[6]?.getDate(), 1);
    assert.equal(weeks[5]?.[0]?.getDate(), 30);
    assert.equal(monthTitle(2026, 10), 'November 2026');
  });

  it('counts check-ins in a month', () => {
    assert.equal(countInMonth([at(3, 1, 9), at(4, 30, 20), at(2, 1, 9, 11)], 2026, 10), 2);
  });

  it('greets by time of day', () => {
    assert.equal(greeting(new Date(2026, 10, 20, 9)), 'Good morning');
    assert.equal(greeting(new Date(2026, 10, 20, 19)), 'Good evening');
  });
});
