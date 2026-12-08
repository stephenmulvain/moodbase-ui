/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { CheckIn } from '../state/checkIns';
import { formatTime, groupByDay } from './group.ts';

const at = (y: number, mo: number, d: number, h: number, m = 0): CheckIn => ({
  id: `${String(d)}-${String(h)}-${String(m)}`,
  createdAt: new Date(y, mo, d, h, m).toISOString(),
  mood: 3,
  areas: [],
});

// Friday 20 November 2026, 10am local time
const now = new Date(2026, 10, 20, 10);

describe('groupByDay', () => {
  it('labels today, recent weekdays and older dates', () => {
    const groups = groupByDay(
      [at(2026, 10, 20, 9), at(2026, 10, 19, 19), at(2026, 10, 2, 8), at(2025, 11, 31, 8)],
      now,
    );
    assert.deepEqual(
      groups.map((g) => [g.title, g.subtitle]),
      [
        ['Today', 'Fri 20 Nov'],
        ['Thursday', 'Thu 19 Nov'],
        ['2 Nov', 'Monday'],
        ['31 Dec', '2025'],
      ],
    );
    assert.equal(groups[0]?.accessibilityLabel, 'Today, Friday 20 November');
  });

  it('puts the newest check-in first within a day', () => {
    const [today] = groupByDay([at(2026, 10, 20, 7), at(2026, 10, 20, 9, 24)], now);
    assert.deepEqual(
      today?.checkIns.map((c) => c.id),
      ['20-9-24', '20-7-0'],
    );
  });

  it('returns nothing for no check-ins', () => {
    assert.deepEqual(groupByDay([], now), []);
  });
});

describe('formatTime', () => {
  it('uses a 12-hour clock with am/pm', () => {
    assert.equal(formatTime(new Date(2026, 10, 20, 9, 24).toISOString()), '9:24 am');
    assert.equal(formatTime(new Date(2026, 10, 20, 0, 5).toISOString()), '12:05 am');
    assert.equal(formatTime(new Date(2026, 10, 20, 19, 40).toISOString()), '7:40 pm');
  });
});
