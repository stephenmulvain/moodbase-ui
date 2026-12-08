/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { CheckIn } from '../state/checkIns';
import { suggestExercise } from './suggest.ts';

const checkIn = (mood: CheckIn['mood'], at: Date): CheckIn => ({
  id: 'x',
  createdAt: at.toISOString(),
  mood,
  areas: [],
});
const morning = new Date(2026, 11, 7, 9);
const noon = new Date(2026, 11, 7, 12);

describe('suggestExercise', () => {
  it('suggests a sigh after a hard check-in today', () => {
    const s = suggestExercise([checkIn(2, morning)], noon);
    assert.equal(s.id, 'sigh');
    assert.equal(s.reason, 'You checked in as Low this morning. One minute can help you reset.');
  });

  it('suggests 4-7-8 late in the evening', () => {
    assert.equal(suggestExercise([checkIn(4, morning)], new Date(2026, 11, 7, 21)).id, '478');
    assert.equal(suggestExercise([], new Date(2026, 11, 7, 22)).id, '478');
  });

  it('ignores check-ins from other days', () => {
    assert.equal(
      suggestExercise([checkIn(1, new Date(2026, 11, 6, 9))], noon).reason,
      'A quick reset. One minute is enough.',
    );
  });
});
