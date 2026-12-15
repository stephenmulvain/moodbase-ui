import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { canAddContact, canAddText, contactRows, textRows } from './rows.ts';

describe('safety plan rows', () => {
  it('starts each text step with one empty item', () => {
    assert.deepEqual(textRows([]), ['']);
    assert.deepEqual(textRows(['Skipping meals']), ['Skipping meals']);
  });

  it('offers Add only once the last item is filled in', () => {
    assert.equal(canAddText([]), false);
    assert.equal(canAddText(['  ']), false);
    assert.equal(canAddText(['Skipping meals']), true);
    assert.equal(canAddText(['Skipping meals', '']), false);
  });

  it('starts each contact step with one empty person', () => {
    assert.deepEqual(contactRows([]), [{ name: '', phone: '' }]);
    assert.equal(canAddContact([]), false);
    assert.equal(canAddContact([{ name: 'Alex', phone: '' }]), true);
    assert.equal(
      canAddContact([
        { name: 'Alex', phone: '' },
        { name: '', phone: '' },
      ]),
      false,
    );
  });
});
