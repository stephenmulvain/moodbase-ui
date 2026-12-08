/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { cycleSeconds, exercises, findExercise, lengthRange } from './exercises.ts';
import { formatClock, momentAt } from './timeline.ts';

const box = findExercise('box');
const sigh = findExercise('sigh');
assert.ok(box && sigh);

describe('breathing timeline', () => {
  it('walks through box breathing phase by phase', () => {
    assert.equal(cycleSeconds(box), 16);
    assert.deepEqual(
      [0, 4, 8, 12].map((t) => momentAt(box, t).phase.label),
      ['Breathe in', 'Hold', 'Breathe out', 'Hold'],
    );
  });

  it('counts each phase down from its length to 1', () => {
    assert.equal(momentAt(box, 0).countdown, 4);
    assert.equal(momentAt(box, 0.5).countdown, 4);
    assert.equal(momentAt(box, 1).countdown, 3);
    assert.equal(momentAt(box, 3.9).countdown, 1);
  });

  it('fills and empties the lungs', () => {
    assert.equal(momentAt(box, 0).level, 0);
    assert.equal(momentAt(box, 2).level, 0.5);
    assert.equal(momentAt(box, 6).level, 1);
    assert.equal(momentAt(box, 10).level, 0.5);
  });

  it('loops after a full cycle', () => {
    assert.deepEqual(momentAt(box, 17), momentAt(box, 1));
  });

  it('handles the two breaths in of a sigh', () => {
    assert.equal(momentAt(sigh, 3).level, 0.75);
    assert.equal(momentAt(sigh, 3.5).phase.label, 'Breathe in again');
  });

  it('formats time left', () => {
    assert.equal(formatClock(36), '0:36');
    assert.equal(formatClock(120), '2:00');
    assert.equal(formatClock(-1), '0:00');
  });

  it('has a valid set of exercises', () => {
    assert.equal(exercises.length, 6);
    for (const e of exercises) {
      assert.ok(e.lengths.includes(e.defaultLength), e.id);
      assert.ok(
        e.phases.every((ph) => ph.seconds > 0),
        e.id,
      );
    }
    assert.equal(lengthRange(box), '1–4 min');
    assert.equal(lengthRange(sigh), '30 sec – 2 min');
  });
});
