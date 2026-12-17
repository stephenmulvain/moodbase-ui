import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { feelingsPreview, notePreview } from './preview.ts';

describe('diary previews', () => {
  it('shows up to three emotions, then a count', () => {
    assert.equal(feelingsPreview(['Anxious', 'Tired']), 'Anxious · Tired');
    assert.equal(feelingsPreview(['A', 'B', 'C', 'D', 'E']), 'A · B · C · +2');
    assert.equal(feelingsPreview(undefined), '');
  });

  it('puts the note on one line', () => {
    assert.equal(notePreview('Big deadline.\n\nBarely slept.  '), 'Big deadline. Barely slept.');
    assert.equal(notePreview(undefined), '');
  });
});
