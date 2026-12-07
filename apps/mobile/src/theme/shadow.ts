import { tokens } from './tokens';

export type ShadowSize = keyof typeof tokens.shadowOffset;

/**
 * Hard ink shadow with no blur (the Figma "sticker" look), drawn as a thicker bottom border so it
 * looks identical on iOS, Android and web. Pass `pressed` to "push" the sticker down.
 */
export function hardShadow(size: ShadowSize, borderWidth: number, pressed = false) {
  const offset = tokens.shadowOffset[size];
  return {
    borderWidth,
    borderBottomWidth: pressed ? borderWidth : borderWidth + offset,
    transform: [{ translateY: pressed ? offset : 0 }],
  };
}
