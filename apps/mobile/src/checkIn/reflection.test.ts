import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { CheckIn } from '../state/checkIns';
import { localDay, reflectionFor } from './reflection.ts';

const entry = (overrides: Partial<CheckIn> = {}): CheckIn => ({
  id: 'a',
  createdAt: '2026-12-14T20:00:00.000Z',
  mood: 2,
  areas: [],
  factors: {},
  feelings: [],
  note: '',
  ...overrides,
});

describe('reflection prompt', () => {
  it('reflects a hard day back, tough things first', () => {
    const r = reflectionFor(
      entry({
        mood: 2,
        areas: [
          { area: 'friends', rating: 'good', tags: [] },
          { area: 'work', rating: 'tough', tags: [] },
        ],
        factors: { sleep: 'under6' },
      }),
    );
    assert.deepEqual(r, {
      said: 'You said work was tough and you slept under 6 hours.',
      question: 'What would make tomorrow a little easier?',
    });
  });

  it('leads with what went well on a good day', () => {
    const r = reflectionFor(
      entry({
        mood: 4,
        areas: [{ area: 'work', rating: 'good', tags: [] }],
        feelings: ['Grateful'],
      }),
    );
    assert.equal(r?.said, 'You said work went well and you felt grateful.');
    assert.equal(r?.question, 'What helped most today?');
  });

  it('still asks when nothing else was added', () => {
    assert.equal(reflectionFor(entry({ mood: 3 }))?.said, 'You checked in feeling Neutral.');
  });

  it('is never shown after suicidal thoughts', () => {
    assert.equal(reflectionFor(entry({ mood: 3, feelings: ['Suicidal thoughts'] })), null);
  });

  it('formats a local day', () => {
    assert.equal(localDay(new Date(2026, 0, 5, 23, 0)), '2026-01-05');
  });
});
