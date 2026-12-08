/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { CheckIn } from '../state/checkIns.ts';
import { buildExport, deletionSummary, exportFileName, isDeleteConfirmed } from './data.ts';
import { defaultSettings } from './types.ts';

const c = (id: string, createdAt: string): CheckIn => ({ id, createdAt, mood: 3, areas: [] });

describe('delete all data', () => {
  it('names how many check-ins and how far back', () => {
    const lines = deletionSummary(
      [c('a', '2026-12-06T10:00:00'), c('b', '2026-11-02T10:00:00'), c('c', '2026-11-20T10:00:00')],
      true,
    );
    assert.deepEqual(lines, [
      '3 check-ins, back to November 2',
      'Your safety plan and the people on it',
      'Your name, reminders and settings',
    ]);
  });

  it('copes with nothing saved yet', () => {
    assert.equal(deletionSummary([], false)[0], 'No check-ins yet');
  });

  it('only confirms when DELETE is typed', () => {
    assert.equal(isDeleteConfirmed('delete '), true);
    assert.equal(isDeleteConfirmed('DELET'), false);
    assert.equal(isDeleteConfirmed(''), false);
  });
});

describe('export', () => {
  it('includes check-ins oldest first and leaves out internal flags', () => {
    const json = JSON.parse(
      buildExport(
        [c('new', '2026-12-06T10:00:00Z'), c('old', '2026-12-01T10:00:00Z')],
        null,
        { ...defaultSettings(), onboarded: true, appLock: true, name: 'Sam' },
        new Date('2026-12-07T12:00:00Z'),
      ),
    ) as { checkIns: CheckIn[]; settings: Record<string, unknown>; exportedAt: string };
    assert.deepEqual(
      json.checkIns.map((x) => x.id),
      ['old', 'new'],
    );
    assert.equal(json.settings.name, 'Sam');
    assert.equal('appLock' in json.settings, false);
    assert.equal(json.exportedAt, '2026-12-07T12:00:00.000Z');
  });

  it('names the file by date', () => {
    assert.equal(exportFileName(new Date(2026, 11, 7)), 'moodbase-2026-12-07.json');
  });
});
