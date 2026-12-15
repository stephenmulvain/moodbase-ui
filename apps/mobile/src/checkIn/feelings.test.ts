import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  NOTE_MAX,
  SUICIDAL_THOUGHTS,
  cleanNote,
  feelingsFor,
  feelingsForMood,
  needsSupportNow,
  toggleFeeling,
} from './feelings.ts';

describe('check-in feelings', () => {
  it('offers suicidal thoughts on Struggling, Low and Neutral only', () => {
    assert.ok(feelingsFor(1).includes(SUICIDAL_THOUGHTS));
    assert.ok(feelingsFor(2).includes(SUICIDAL_THOUGHTS));
    assert.ok(feelingsFor(3).includes(SUICIDAL_THOUGHTS));
    assert.ok(!feelingsFor(4).includes(SUICIDAL_THOUGHTS));
    assert.ok(!feelingsFor(5).includes(SUICIDAL_THOUGHTS));
  });

  it('needs support when suicidal thoughts are picked', () => {
    assert.equal(needsSupportNow(['Sadness', SUICIDAL_THOUGHTS]), true);
    assert.equal(needsSupportNow(['Sadness']), false);
    assert.equal(needsSupportNow(undefined), false);
  });

  it('keeps suicidal thoughts when the mood moves from Struggling to Low', () => {
    assert.deepEqual(feelingsForMood(2, ['Despair', SUICIDAL_THOUGHTS, 'Sadness']), [
      'Sadness',
      SUICIDAL_THOUGHTS,
    ]);
  });

  it('toggles a feeling on and off', () => {
    assert.deepEqual(toggleFeeling([], 'Calm'), ['Calm']);
    assert.deepEqual(toggleFeeling(['Calm', 'Proud'], 'Calm'), ['Proud']);
  });

  it('trims and caps a note', () => {
    assert.equal(cleanNote('  Long walk with Sam.  '), 'Long walk with Sam.');
    assert.equal(cleanNote('x'.repeat(NOTE_MAX + 50)).length, NOTE_MAX);
  });
});
