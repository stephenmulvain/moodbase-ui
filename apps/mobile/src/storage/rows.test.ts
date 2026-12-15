/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { checkInToRow, countDays, rowToCheckIn, type CheckInRow } from './rows.ts';

const row = (overrides: Partial<CheckInRow> = {}): CheckInRow => ({
  id: 'a',
  created_at: '2026-12-07T18:00:00.000Z',
  updated_at: '2026-12-07T18:00:00.000Z',
  mood: 1,
  areas: JSON.stringify([{ area: 'partner', rating: 'tough', tags: ['Argument'] }]),
  factors: JSON.stringify({ sleep: 'over8', meds: 'taken' }),
  feelings: JSON.stringify(['Despair', 'Suicidal thoughts']),
  note: 'Rough night.',
  ...overrides,
});

describe('check-in rows', () => {
  it('round-trips a check-in', () => {
    const checkIn = rowToCheckIn(row());
    assert.ok(checkIn);
    assert.deepEqual(rowToCheckIn(checkInToRow(checkIn, 'later')), checkIn);
  });

  it('keeps createdAt when a row is updated', () => {
    const checkIn = rowToCheckIn(row());
    assert.ok(checkIn);
    assert.equal(checkInToRow(checkIn, '2026-12-08T00:00:00.000Z').created_at, checkIn.createdAt);
  });

  it('keeps tracked-factor answers and survives old or damaged rows', () => {
    assert.deepEqual(rowToCheckIn(row())?.factors, { sleep: 'over8', meds: 'taken' });
    assert.deepEqual(rowToCheckIn(row({ factors: 'not json' }))?.factors, {});
    assert.deepEqual(rowToCheckIn(row({ factors: '[1]' }))?.factors, {});
  });

  it('keeps feelings and the note, and survives rows from before v5', () => {
    const checkIn = rowToCheckIn(row());
    assert.deepEqual(checkIn?.feelings, ['Despair', 'Suicidal thoughts']);
    assert.equal(checkIn?.note, 'Rough night.');
    assert.deepEqual(rowToCheckIn(row({ feelings: 'not json' }))?.feelings, []);
    assert.deepEqual(rowToCheckIn(row({ feelings: '[1, "Calm"]' }))?.feelings, ['Calm']);
  });

  it('rejects a mood outside 1–5', () => {
    assert.equal(rowToCheckIn(row({ mood: 0 })), null);
    assert.equal(rowToCheckIn(row({ mood: 6 })), null);
    assert.equal(rowToCheckIn(row({ mood: 2.5 })), null);
  });

  it('drops damaged area data instead of failing', () => {
    assert.deepEqual(rowToCheckIn(row({ areas: 'not json' }))?.areas, []);
    const mixed = JSON.stringify([
      { area: 'work', rating: 'good', tags: [] },
      { area: 'space', rating: 'good', tags: [] },
      { area: 'home', rating: 'meh', tags: [] },
    ]);
    assert.deepEqual(rowToCheckIn(row({ areas: mixed }))?.areas, [
      { area: 'work', rating: 'good', tags: [] },
    ]);
  });

  it('counts distinct days', () => {
    const t = (d: number, h: number) => new Date(2026, 11, d, h).toISOString();
    assert.equal(countDays([]), 0);
    assert.equal(countDays([t(7, 9), t(7, 21), t(8, 9)]), 2);
  });
});
