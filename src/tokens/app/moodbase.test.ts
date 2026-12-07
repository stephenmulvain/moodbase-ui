import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../contrast';
import app from './moodbase.json';

const c = app.color;
const ink = c.text.primary.$value;

/** Pairs the app actually uses, with the WCAG 2.1 AA minimum for each. */
const pairs: { name: string; fg: string; bg: string; min: number }[] = [
  ...(['primary', 'secondary', 'tertiary', 'placeholder'] as const).flatMap((level) =>
    (['card', 'page', 'calm'] as const).map((surface) => ({
      name: `text.${level} on surface.${surface}`,
      fg: c.text[level].$value,
      bg: c.surface[surface].$value,
      min: 4.5,
    })),
  ),
  ...(Object.keys(c.mood).filter((k) => !k.startsWith('$')) as (keyof typeof c.mood)[])
    .filter((k): k is Exclude<keyof typeof c.mood, '$description'> => k !== '$description')
    .map((mood) => ({ name: `ink on mood.${mood}`, fg: ink, bg: c.mood[mood].$value, min: 4.5 })),
  {
    name: 'label on action.primary',
    fg: c.action['on-primary'].$value,
    bg: c.action.primary.$value,
    min: 4.5,
  },
  {
    name: 'label on action.selected',
    fg: c.action['on-selected'].$value,
    bg: c.action.selected.$value,
    min: 4.5,
  },
  { name: 'ink on action.active-pill', fg: ink, bg: c.action['active-pill'].$value, min: 4.5 },
  {
    name: 'border.strong on surface.page',
    fg: c.border.strong.$value,
    bg: c.surface.page.$value,
    min: 3,
  },
  {
    name: 'border.control on surface.card',
    fg: c.border.control.$value,
    bg: c.surface.card.$value,
    min: 3,
  },
  {
    name: 'border.control on surface.page',
    fg: c.border.control.$value,
    bg: c.surface.page.$value,
    min: 3,
  },
];

describe('Moodbase app tokens meet WCAG 2.1 AA', () => {
  it.each(pairs)('$name ≥ $min:1', ({ fg, bg, min }) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(min);
  });

  it('body text is never smaller than 13px (labels and overlines excepted)', () => {
    const body = Object.entries(app.type).filter(
      ([name]) => !name.startsWith('$') && !name.startsWith('label') && name !== 'overline',
    ) as [string, { $value: { fontSize: number } }][];
    for (const [, style] of body) expect(style.$value.fontSize).toBeGreaterThanOrEqual(13);
  });
});
