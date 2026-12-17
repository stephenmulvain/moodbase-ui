/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { factorLabels } from '../settings/types.ts';
import type { CheckIn } from '../state/checkIns.ts';
import { factorInsight, groupByAnswer, toDays, topInsights, weekStory } from './analyse.ts';

const now = new Date(2026, 11, 10, 21, 0); // Thursday 10 Dec
const at = (day: number, hour = 9) => new Date(2026, 11, day, hour).toISOString();
const c = (day: number, mood: CheckIn['mood'], factors: Record<string, string> = {}, hour = 9) => ({
  id: `${String(day)}-${String(hour)}`,
  createdAt: at(day, hour),
  mood,
  areas: [],
  factors,
});

describe('days', () => {
  it('averages moods per day and keeps the latest answer for each factor', () => {
    const days = toDays(
      [c(9, 2, { sleep: 'under6' }, 8), c(9, 4, { sleep: 'over8', meds: 'taken' }, 20)],
      now,
    );
    assert.equal(days.length, 1);
    assert.equal(days[0]?.mood, 3);
    assert.deepEqual(days[0]?.factors, { sleep: 'over8', meds: 'taken' });
  });

  it('ignores check-ins outside the window', () => {
    assert.equal(toDays([c(1, 3)], now, 5).length, 0);
  });
});

describe('factor insights', () => {
  const sleepy = [
    c(1, 2, { sleep: 'under6' }),
    c(2, 2, { sleep: 'under6' }),
    c(3, 1, { sleep: 'under6' }),
    c(4, 2, { sleep: 'under6' }),
    c(5, 5, { sleep: 'over8' }),
    c(6, 4, { sleep: 'over8' }),
    c(7, 5, { sleep: 'over8' }),
    c(8, 5, { sleep: 'over8' }),
  ];

  it('groups days by answer', () => {
    const groups = groupByAnswer(toDays(sleepy, now), 'sleep');
    assert.deepEqual(
      groups.map((g) => [g.value, g.days, g.typical, g.lighter]),
      [
        ['under6', 4, 2, 0],
        ['over8', 4, 5, 4],
      ],
    );
  });

  it('finds a strong sleep pattern', () => {
    const insight = factorInsight(toDays(sleepy, now), 'sleep', 'Sleep');
    assert.equal(insight?.title, 'Sleep is your superpower');
    assert.equal(insight?.strength, 'strong');
    assert.equal(insight?.better.value, 'over8');
    assert.match(insight?.body ?? '', /usually Happy.*usually Low/);
  });

  it('stays quiet without enough days or a real gap', () => {
    assert.equal(factorInsight(toDays(sleepy.slice(0, 5), now), 'sleep', 'Sleep'), null);
    const flat = [
      c(1, 3, { meds: 'taken' }),
      c(2, 3, { meds: 'taken' }),
      c(3, 3, { meds: 'missed' }),
      c(4, 3, { meds: 'missed' }),
    ];
    assert.equal(factorInsight(toDays(flat, now), 'meds', 'Medications'), null);
  });

  it('ranks strong patterns before early signs', () => {
    const both = [
      ...sleepy,
      c(9, 4, { meds: 'taken' }, 10),
      c(10, 5, { meds: 'taken' }, 8),
      c(1, 2, { meds: 'missed' }, 10),
      c(2, 2, { meds: 'missed' }, 10),
    ];
    const list = topInsights(toDays(both, now), ['meds', 'sleep'], factorLabels);
    assert.deepEqual(
      list.map((i) => [i.factor, i.strength]),
      [
        ['sleep', 'strong'],
        ['meds', 'early'],
      ],
    );
  });
});

describe('week story', () => {
  it('compares Content-or-Happy days with last week', () => {
    const story = weekStory([c(7, 4), c(8, 5), c(9, 4), c(10, 2), c(1, 4), c(2, 3), c(3, 2)], now);
    assert.equal(story?.title, 'A steadier week');
    assert.equal(
      story?.body,
      'Content or better on 3 of 4 days, up from 1 by this point last week.',
    );
  });

  it('is gentle on a hard week', () => {
    assert.equal(weekStory([c(7, 2), c(8, 1), c(9, 2)], now)?.title, 'A harder week');
  });

  it('compares with the same days of last week, not the whole week', () => {
    // Thursday: last week's Friday–Sunday (4–6 Dec) don't count.
    const story = weekStory(
      [c(7, 4), c(8, 4), c(9, 3), c(1, 4), c(2, 4), c(4, 5), c(5, 5), c(6, 5)],
      now,
    );
    assert.equal(story?.title, 'A steady week');
  });

  it('doesn’t judge a week from one Monday check-in', () => {
    const monday = new Date(2026, 11, 14, 9, 30);
    const story = weekStory([c(14, 3), c(7, 4), c(8, 5), c(9, 5), c(10, 4)], monday);
    assert.equal(story?.title, 'Your week so far');
    assert.equal(story?.body, '1 day checked in so far.');
  });

  it('has nothing to say before the first check-in of the week', () => {
    assert.equal(weekStory([c(1, 4)], now), null);
  });
});
