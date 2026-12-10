/**
 * Contrast on tinted backgrounds (Alert, Badge). These colours are computed in CSS with
 * color-mix(), so they aren't tokens; this test recomputes them with mixHex() and checks
 * them.
 */
import { describe, expect, it } from 'vitest';
import { contrastRatio, mixHex, TINT } from './contrast';
import { resolveSemantic } from './index';

const alertTones = ['success', 'warning', 'danger'] as const;
const badgeTones = ['text-muted', 'success', 'warning', 'danger'] as const;

describe('tinted feedback colours', () => {
  const colors = resolveSemantic();
  const get = (name: string): string => {
    const value = colors[`color.${name}`];
    if (!value) throw new Error(`Missing color.${name}`);
    return value;
  };
  const raised = get('surface-raised');

  it.each(alertTones)('Alert (%s): text ≥ 4.5:1 and icon ≥ 3:1 on its tint', (tone) => {
    const background = mixHex(get(tone), raised, TINT.alert);
    expect(contrastRatio(get('text'), background)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(get(tone), background)).toBeGreaterThanOrEqual(3);
  });

  it.each(badgeTones)('Badge (%s): text ≥ 4.5:1 on its tint', (tone) => {
    const background = mixHex(get(tone), raised, TINT.badge);
    expect(contrastRatio(get(tone), background)).toBeGreaterThanOrEqual(4.5);
  });
});
