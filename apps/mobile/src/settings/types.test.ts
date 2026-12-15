/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { defaultSettings, parseSettings, withName } from './types.ts';

describe('settings', () => {
  it('defaults to Sleep and Meds, no reminders, not onboarded', () => {
    assert.deepEqual(defaultSettings(), {
      onboarded: false,
      name: '',
      reminders: [],
      trackedFactors: ['sleep', 'meds'],
      weatherEnabled: false,
      appLock: false,
      reflectionsHiddenOn: '',
    });
  });

  it('keeps only known values', () => {
    const s = parseSettings(
      JSON.stringify({
        onboarded: true,
        name: 'Daniel',
        reminders: ['morning', 'midnight'],
        trackedFactors: ['drinks', 7],
      }),
    );
    assert.deepEqual(s.reminders, ['morning']);
    assert.deepEqual(s.trackedFactors, ['drinks']);
    assert.equal(s.name, 'Daniel');
  });

  it('opens damaged data with defaults', () => {
    assert.deepEqual(parseSettings('{oops'), defaultSettings());
  });

  it('adds the name to a greeting only when there is one', () => {
    assert.equal(`Good morning${withName('  Daniel ')}`, 'Good morning, Daniel');
    assert.equal(`Good morning${withName('')}`, 'Good morning');
  });
});

describe('app lock', () => {
  it('is off unless saved as true', () => {
    assert.equal(parseSettings(JSON.stringify({ appLock: 'yes' })).appLock, false);
    assert.equal(parseSettings(JSON.stringify({ appLock: true })).appLock, true);
    assert.equal(
      parseSettings(JSON.stringify({ reflectionsHiddenOn: '2026-12-14' })).reflectionsHiddenOn,
      '2026-12-14',
    );
    assert.equal(
      parseSettings(JSON.stringify({ reflectionsHiddenOn: 'soon' })).reflectionsHiddenOn,
      '',
    );
  });
});
