/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { cleanFactors, describeFactors, factorsFromToday, pickFactor } from './factors.ts';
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

describe('carrying answers into a new check-in', () => {
  const c = (createdAt: string, factors: Record<string, string>) => ({
    id: createdAt,
    createdAt,
    mood: 3 as const,
    areas: [],
    factors,
  });
  const now = new Date(2026, 11, 7, 20, 0);
  const at = (h: number, day = 7) => new Date(2026, 11, day, h).toISOString();

  it('uses the latest answer for each factor from earlier today', () => {
    const checkIns = [
      c(at(9), { sleep: 'under6', meds: 'missed' }),
      c(at(13), { meds: 'taken' }),
      c(at(8, 6), { drinks: 'more' }),
    ];
    assert.deepEqual(factorsFromToday(checkIns, now), { sleep: 'under6', meds: 'taken' });
  });

  it('starts empty on a new day', () => {
    assert.deepEqual(factorsFromToday([c(at(22, 6), { sleep: 'over8' })], now), {});
  });
});
