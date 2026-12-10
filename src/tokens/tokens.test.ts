import { describe, expect, it } from 'vitest';
import { contrastRatio, contrastRequirements } from './contrast';
import { resolveSemantic, validateTokens } from './index';

describe('design tokens', () => {
  it('every semantic token references a primitive', () => {
    expect(validateTokens()).toEqual([]);
  });

  describe('meets WCAG 2.1 AA', () => {
    const colors = resolveSemantic();

    it.each(contrastRequirements)(
      '$foreground on $background ≥ $minimum:1 ($use)',
      ({ foreground, background, minimum }) => {
        const fg = colors[`color.${foreground}`];
        const bg = colors[`color.${background}`];
        if (!fg || !bg) throw new Error(`Missing color.${foreground} or color.${background}`);
        expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(minimum);
      },
    );
  });
});
