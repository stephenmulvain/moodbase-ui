# Moodbase app (Expo)

The Moodbase mobile app, built from [`docs/spec.md`](../../docs/spec.md). This is build step 1: the Expo project, the app tokens, the fonts and the five mood faces, shown on a foundations screen.

## Run it

```bash
cd apps/mobile
npm install
npx expo start      # then press i (iOS), a (Android) or w (web)
```

## Where things come from

| What                                    | Source                                               | In the app                                    |
| --------------------------------------- | ---------------------------------------------------- | --------------------------------------------- |
| Colours, type, spacing, radius, shadows | Figma › Foundations → `src/tokens/app/moodbase.json` | `src/theme/tokens.ts` (generated, don't edit) |
| Fonts                                   | Londrina Solid + Geist (SIL Open Font License)       | `src/theme/fonts.ts`                          |
| Mood faces                              | Figma › Components › Mood face (Plain)               | `src/components/MoodFace.tsx`                 |
| Mood scale                              | Spec 3.1                                             | `src/mood.ts`                                 |

After changing the token JSON, run `npm run tokens:native` from the repo root. CI fails if `tokens.ts` is out of date.
