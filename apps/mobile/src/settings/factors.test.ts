/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { cleanFactors, describeFactors, pickFactor } from './factors.ts';
import { factorLabels } from './types.ts';

describe('tracked factors in a check-in', () => {
  it('keeps only known factors and answers', () => {
    assert.deepEqual(
      cleanFactors({ sleep: 'over8', meds: 'sometimes', weather: 'sun', drinks: 3 }),
      {
        sleep: 'over8',
      },
    );
    assert.deepEqual(cleanFactors('nope'), {});
    assert.deepEqual(cleanFactors(null), {});
  });

  it('a second tap on the same answer clears it', () => {
    const once = pickFactor({}, 'meds', 'taken');
    assert.deepEqual(once, { meds: 'taken' });
    assert.deepEqual(pickFactor(once, 'meds', 'missed'), { meds: 'missed' });
    assert.deepEqual(pickFactor(once, 'meds', 'taken'), {});
  });

  it('describes answers with the Settings labels', () => {
    assert.deepEqual(describeFactors({ drinks: 'none', sleep: '6to8' }, factorLabels), [
      'Sleep: 6–8h',
      'Alcoholic Drinks: None',
    ]);
  });
});
