/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { isFilled, parsePlan, planToText, summarise, tidy } from './text.ts';
import { emptyPlan, type SafetyPlan } from './types.ts';

const plan = (overrides: Partial<SafetyPlan> = {}): SafetyPlan => ({
  ...emptyPlan(),
  ...overrides,
});
const sections = [
  { key: 'warningSigns' as const, sectionTitle: 'Warning signs' },
  { key: 'professionals' as const, sectionTitle: 'Professionals' },
];

describe('safety plan text', () => {
  it('starts with the 988 Lifeline', () => {
    assert.deepEqual(emptyPlan().professionals, [{ name: '988 Lifeline', phone: '988' }]);
  });

  it('summarises a section', () => {
    const p = plan({
      warningSigns: ['Can’t sleep, mind racing', 'Skipping meals', 'Staying in bed'],
    });
    assert.equal(
      summarise(p, 'warningSigns'),
      'Can’t sleep, mind racing · Skipping meals · +1 more',
    );
    assert.equal(
      summarise(plan({ warningSigns: ['Skipping meals', 'Staying in bed'] }), 'warningSigns'),
      'Skipping meals · Staying in bed',
    );
    assert.equal(summarise(p, 'makingSafer'), 'Not filled in yet');
    const people = plan({ professionals: [{ name: 'Dr. Patel', phone: '(555) 010-4421' }] });
    assert.equal(summarise(people, 'professionals'), 'Dr. Patel');
    assert.equal(isFilled(p, 'makingSafer'), false);
  });

  it('ignores blank rows', () => {
    const p = tidy(
      plan({ warningSigns: ['  ', 'Skipping meals '], peopleToAsk: [{ name: ' ', phone: '' }] }),
    );
    assert.deepEqual(p.warningSigns, ['Skipping meals']);
    assert.deepEqual(p.peopleToAsk, []);
  });

  it('writes a shareable plan with the crisis line first', () => {
    const text = planToText(plan({ warningSigns: ['Skipping meals'] }), sections);
    assert.match(text, /^My safety plan\n\nIn danger right now\? Call or text 988\./);
    assert.match(text, /1\. Warning signs\n- Skipping meals/);
    assert.match(text, /2\. Professionals\n- 988 Lifeline: 988/);
  });

  it('opens damaged or missing data safely', () => {
    assert.deepEqual(parsePlan('nope', emptyPlan()), emptyPlan());
    assert.deepEqual(parsePlan(null, emptyPlan()), emptyPlan());
    const parsed = parsePlan(
      JSON.stringify({ warningSigns: ['a', 3], peopleToAsk: [{ name: 'Mum', phone: '1' }, 'x'] }),
      emptyPlan(),
    );
    assert.deepEqual(parsed.warningSigns, ['a']);
    assert.deepEqual(parsed.peopleToAsk, [{ name: 'Mum', phone: '1' }]);
    assert.deepEqual(parsed.professionals, emptyPlan().professionals);
  });
});

describe('988 Lifeline', () => {
  it('is always first on the plan and never duplicated', () => {
    const saved = JSON.stringify({
      professionals: [
        { name: 'Dr. Rivera', phone: '555-0199' },
        { name: '988', phone: '988' },
      ],
    });
    assert.deepEqual(
      parsePlan(saved, emptyPlan()).professionals.map((c) => c.name),
      ['988 Lifeline', 'Dr. Rivera'],
    );
  });

  it('comes back if an older plan removed it', () => {
    const saved = JSON.stringify({ professionals: [] });
    assert.deepEqual(parsePlan(saved, emptyPlan()).professionals, [
      { name: '988 Lifeline', phone: '988' },
    ]);
  });
});
