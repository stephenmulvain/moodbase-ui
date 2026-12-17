# Moodbase app: MVP spec

**Status:** Draft 1 · 7 Dec 2026 · Stephen Mulvain
**Build:** Expo (React Native, TypeScript), iOS first, then Android
**Source of truth for design:** Figma › Moodbase › Flows › "Round 1 ideas iteration 1"
https://www.figma.com/design/Y5J1p3wSjqvR9lxQrrZAdq/Moodbase?node-id=11-137

---

## 1. Why this exists

I wanted a reliable, private way to track my own mood and couldn't find an app that did it the way I needed. Moodbase helps one person notice how they feel, one check-in at a time, and see what lifts them up or drags them down. When a day is hard, help should be one tap away.

### Goals

1. **Check in within 10 seconds.** Picking a face is enough; everything else is optional.
2. **Spot patterns.** Show how sleep, meds, weather and life areas line up with mood, in plain words.
3. **Keep help close.** Struggling and Low check-ins always offer breathing and a way to talk to someone. The safety plan is never more than two taps away.
4. **Private by design.** No ads, no tracking, data encrypted on the device. Only the user can read it.

### Not in the MVP

- Sharing check-ins with a therapist or friend (sharing the safety plan _is_ in)
- Social features, streak pressure or gamification
- AI-written insights (insights are rule-based in the MVP; see 6.5)
- Web app or Android widgets
- Countries other than the US for crisis lines (show a "Find a helpline near you" link instead)

---

## 2. Users and needs

| Who                               | Needs                                | What it means for the design                                                                                |
| --------------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| Someone tracking their mood daily | Fast, judgement-free check-ins       | One-tap face; details optional; supportive words ("Struggling", not "Terrible")                             |
| Someone on medication             | See whether missed doses affect mood | Meds is a tracked factor with taken/missed                                                                  |
| Someone having a hard day         | Help without friction                | Breathing and 988 offered after every Struggling/Low check-in; "Get help" always visible in the safety plan |
| Someone wary of mood apps         | Trust that it's private              | Privacy promises shown in onboarding and kept in the architecture                                           |

---

## 3. Design foundations

Figma is the source of truth. `moodbase-ui` keeps its token architecture (DTCG JSON, primitive → semantic), but the **values and mood scale change to match Figma**.

### 3.1 Mood scale (replaces the current repo scale)

| Level | Label      | Short description (from onboarding) | Fill        |
| ----- | ---------- | ----------------------------------- | ----------- |
| 1     | Struggling | A hard day. That's okay too         | Soft pink   |
| 2     | Low        | Flat, tired or a bit down           | Soft yellow |
| 3     | Neutral    | Not up, not down                    | Pale blue   |
| 4     | Content    | Settled and okay with things        | Cyan        |
| 5     | Happy      | Lighter, joyful, full of energy     | Lime green  |

The repo currently uses Okay / Good / Great and lavender → gold. Update `mood.ts` labels and the `mood-1…5` semantic tokens. Pink for Struggling stays soft: it must never read as an error (`danger` stays reserved for errors and destructive actions).

### 3.2 Visual language

- Bold black outlines (2px) with a hard offset shadow on cards and primary buttons
- Primary action: lime green fill, black text, black outline
- Page background: pale blue with the faint repeating face pattern
- Display type: the chunky condensed headline face used in Figma; body: the sans used in Figma. **Confirm font names and licences before building** (open question Q4).
- Faces: the five mood faces are SVGs exported from the Figma Components page, used as React Native SVG components

### 3.3 Tokens in React Native

- Add a second output to `scripts/build-tokens.ts` that writes `tokens.native.ts` (a typed JS object) alongside `tokens.css`. One JSON source, two outputs.
- The native app imports tokens only. Components are rebuilt in React Native to match the web ones' API where it makes sense (`Button`, `Card`, `Text`, `TextField`, `Switch`, `Checkbox`, `MoodIcon`, `MoodPicker`, `Calendar`).
- The Calm/Warm brand switch is **not** in the MVP app. Light theme first; dark theme is a fast follow (tokens already support it).

---

## 4. App structure

Bottom tab bar, five items: **Home · Diary · Check in (centre, raised) · Insights · Breathe**.

The safety plan lives on Home (profile/settings menu) and is linked from every Struggling/Low check-in result.

```
Onboarding (first launch only)
└── Tabs
    ├── Home
    ├── Diary ─── Entry detail
    ├── Check in (modal flow) ─── Feeling → What's behind it? → Today's factors → Result
    ├── Insights ─── Why: <factor>
    └── Breathe ─── Exercise player
Safety plan (stack, reachable from Home and check-in results)
Settings (name, reminders, tracked factors, export, delete all data)
```

---

## 5. Data model (local-first)

All data is stored on the device in SQLite (`expo-sqlite`) with SQLCipher encryption. The key is kept in the iOS Keychain / Android Keystore (`expo-secure-store`).

```ts
type MoodLevel = 1 | 2 | 3 | 4 | 5;

interface CheckIn {
  id: string;
  createdAt: string; // ISO, local time zone kept
  mood: MoodLevel;
  feelings: string[]; // e.g. ["Calm", "Grateful"], from the list for that mood (v5)
  note?: string; // up to 1,000 characters (v5)
  areas: AreaRating[]; // "How did today go?"
  factors: FactorValue[]; // sleep, meds, drinks, exercise, caffeine
  weather?: WeatherSnapshot; // only if location is allowed
}

interface AreaRating {
  area: 'partner' | 'home' | 'work' | 'friends' | 'health' | 'money' | string; // custom via "Add factor"
  rating: 'good' | 'tough';
  tags: string[]; // e.g. ["Argument", "Felt distant"]
}

type FactorValue =
  | { kind: 'sleep'; hours: number }
  | { kind: 'meds'; taken: boolean }
  | { kind: 'drinks'; count: number }
  | { kind: 'exercise'; minutes: number }
  | { kind: 'caffeine'; cups: number };

interface WeatherSnapshot {
  condition: 'clear' | 'cloudy' | 'rain' | 'snow';
  tempC: number;
}

interface SafetyPlan {
  updatedAt: string;
  warningSigns: string[];
  copingStrategies: string[];
  distractions: string[]; // people and places
  peopleToAsk: Contact[];
  professionals: Contact[]; // 988 Lifeline added by default
  makingSafer: string[];
}

interface Contact {
  name: string;
  phone: string;
}

interface Settings {
  name?: string;
  reminders: ('morning' | 'lunchtime' | 'evening')[];
  trackedFactors: FactorValue['kind'][];
  weatherEnabled: boolean;
}
```

---

## 6. Features and acceptance criteria

Each feature links to its Figma section. Acceptance criteria use Given / When / Then.

### 6.1 Onboarding (6 screens)

Figma: "Onboarding" https://www.figma.com/design/Y5J1p3wSjqvR9lxQrrZAdq/Moodbase?node-id=44-7911

Screens: Welcome → Meet the faces → Check in, in seconds → Find your happy recipe → Make it yours.

**Decided (Q1):** the MVP is device-only, so the "Create your account" screen and the "I already have an account" button on Welcome are left out. Data stays on the phone; backup is by export (6.8). Accounts and sync can come later.

- **Given** first launch, **when** the app opens, **then** Welcome shows with the three promises: Encrypted, No ads ever, Only you can read it.
- **Given** a build that can't encrypt (Expo Go, the browser preview), **then** "Encrypted" reads "Stays on your phone" on Welcome and "On this phone" on the safety plan intro. The app only promises encryption when the database really is encrypted.
- **Given** screens 2–4, **when** the user taps Skip, **then** they jump to "Make it yours".
- **Given** "Make it yours", **when** the user leaves every field blank and taps "Start my first check-in", **then** defaults are saved (no name, no reminders, Sleep + Meds tracked) and the check-in flow opens.
- **Given** reminders are chosen, **when** the user continues, **then** the OS notification permission is requested once, with the reason in plain words.
- **Given** Weather is not tracked by default, **when** the user turns it on, **then** location permission is requested, and the app still works if it's denied.
- Motion follows the notes under each Figma frame. With Reduce Motion on, every animation becomes a fade or no motion.

### 6.2 Check-in

Figma: "Check in – Struggling / Low / Neutral / Content / Happy" (e.g. https://www.figma.com/design/Y5J1p3wSjqvR9lxQrrZAdq/Moodbase?node-id=84-19954)

Steps: **How are you feeling?** (face carousel + row of five faces) → **What's behind it?** (feelings for that mood, plus an optional note) → **How did today go?** (areas: Good / Tough, then optional tags) → **Result**.

- **Given** the user picks a face and taps Continue, **when** they tap "Save check-in" without adding anything else, **then** the check-in saves with just the mood and the Result screen shows.
- **Given** "What's behind it?", **then** it shows the feelings for the chosen mood as multi-select chips and an optional note ("What's on your mind?"). Both can be skipped. Changing the mood drops feelings that don't belong to the new mood.
- **Given** the mood is Struggling, Low or Neutral, **then** "Suicidal thoughts" is one of the feelings. **When** it's picked, **then** a support card appears straight away with Call 988, Text 988 and "Open my safety plan", in place of the note field (anything already typed is kept), and the Result screen leads with the same card, whatever face was picked.
- **Given** the mood is Struggling or Low and "Suicidal thoughts" isn't picked, **then** "What's behind it?" shows a quiet "If you need to talk to someone" row that opens Get help.
- **Given** "How did today go?", **when** the user taps an area's Good or Tough once, **then** it's selected; tapping it again clears it. Selecting Tough reveals that area's tags (e.g. Partner: Argument, Felt distant, Good talk).
- **Given** a saved check-in, **when** the Result screen shows, **then** it thanks the user by name and shows the day count ("That's 33 days of looking after yourself"), with Edit available.
- **Given** the mood is **Struggling or Low**, **when** the Result screen shows, **then** it includes "Take a breathe" (opens box breathing) and "Do you want to talk? Call or text 988" (opens the phone dialler or SMS).
- **Given** a saved check-in, **then** the Result screen shows one reflection question built from that entry only ("You said work was tough and you slept under 6 hours. What would make tomorrow a little easier?"). It's written by fixed rules, not AI, asks rather than explains, and never appears after "Suicidal thoughts". On Struggling and Low it sits below the support cards.
- **Given** the reflection, **when** the user taps "Write about it", **then** a note field opens in place and "Save note" adds it to the same Diary entry. **When** they tap "Not now", **then** it's hidden until tomorrow.
- **Given** the mood is Neutral, Content or Happy, **then** the Result screen shows the matching supportive message and no crisis card.
- **Given** a check-in was saved, **when** the user taps Edit on the Result screen or in Diary, **then** they can change any field, and `createdAt` doesn't change.
- Accessibility: each face has an accessible label ("Struggling, 1 of 5"); the carousel arrows and the face row both work with VoiceOver; the selected face is announced.

**Copy fix:** in the Figma, the second expanded area (Home) repeats "What happened with your partner?". Each area needs its own question.

### 6.3 Home

Figma: "Home" https://www.figma.com/design/Y5J1p3wSjqvR9lxQrrZAdq/Moodbase?node-id=46-12012

Contents: greeting + day count, **Check in** button, **This week** strip (Mon–Sun faces, today highlighted, one-line summary), **When you feel best** grid (morning / afternoon / evening × days), and **November so far** counts + month calendar when there's enough data.

- **Given** no check-ins, **then** the week strip shows empty dashed slots and the subtitle reads "Let's get started".
- **Given** a missed day, **then** its slot stays empty with no warning styling.
- **Given** 3+ check-ins in a time-of-day band, **then** "When you feel best" shows a one-line takeaway (e.g. "You tend to feel lighter later in the day").
- **Given** the month calendar, **then** each day shows the latest check-in's face, today is outlined, and days without a check-in stay as empty dashed slots. Tapping a face opens that check-in. The arrows move between months and stop at the current month.
- **Given** the week summary, **then** it's generated from counts ("Mostly Content this week, with 1 Happy day"; "Struggling more than usual this week" when Struggling/Low days ≥ 3).

### 6.4 Diary

Figma: "Diary" https://www.figma.com/design/Y5J1p3wSjqvR9lxQrrZAdq/Moodbase?node-id=46-12013

- **Given** check-ins exist, **then** they're listed newest first, grouped by day (Today, then weekday names for the last 7 days, then dates), showing face, mood, time, feelings and the first two lines of the note.
- **Given** the user taps an entry, **then** the entry detail opens (mood, feelings, note, areas, factors, weather) with Edit and Delete.
- **Given** Delete, **then** a confirmation names the entry ("Delete Thursday 7:40 pm check-in?") and the entry is removed only after confirmation.
- **Given** no check-ins, **then** an empty state invites the first check-in. _(Needs a Figma frame: open question Q2.)_

### 6.5 Insights

Figma: "Insights" + "Insights exploration" https://www.figma.com/design/Y5J1p3wSjqvR9lxQrrZAdq/Moodbase?node-id=46-12687

Week view: headline card ("A steadier week"), up to 3 insight cards, "Explore by factor" chips, and **Why: <factor>** detail (bar comparison + each-night dot plot).

Insights are **rule-based** in the MVP. Each insight compares mood on days with vs without a factor:

| Insight | Rule                              | Strength label                                                                   |
| ------- | --------------------------------- | -------------------------------------------------------------------------------- |
| Sleep   | Mood after ≥ 7h vs < 7h           | "Strong pattern" if ≥ 10 days and difference ≥ 1 level; "Early sign" if 5–9 days |
| Meds    | Mood on missed vs taken days      | Same thresholds                                                                  |
| Weather | Morning mood on rainy vs dry days | Same thresholds                                                                  |

- **Given** fewer than 5 days of data for a factor, **then** no insight is shown for it, and the card says how many more check-ins are needed. _(Needs a Figma frame: Q2.)_
- **Given** an insight card, **then** it always shows its basis ("Based on 5 nights · Strong pattern").
- **Given** Export, **then** a CSV of all check-ins is created and opened in the OS share sheet. Nothing leaves the device unless the user shares it.
- Charts never rely on colour alone: each mood point uses its face, and every chart has a text summary for screen readers.

### 6.6 Breathe

Figma: "Breathe" https://www.figma.com/design/Y5J1p3wSjqvR9lxQrrZAdq/Moodbase?node-id=46-12685

Exercises: Physiological sigh, Box (4·4·4·4), 4-7-8, Coherent (5·5), Pursed-lip (2·4), Belly breathing. Filters: All, Quick calm, Focus, Sleep, Grounding. A "Suggested for you" card is picked from the latest check-in.

- **Given** an exercise is playing, **then** the shape animates in time with the phases, the big number counts down each phase, and the phone gives a light haptic at each phase change.
- **Given** a chosen length (e.g. 2 min), **when** time runs out, **then** the exercise ends on a gentle finish screen.
- **Given** Pause, **then** the animation and timer stop and the button becomes Resume. Stop returns to the list.
- **Given** Reduce Motion is on, **then** the shape doesn't move; the phase text and countdown still update.
- The screen stays awake while an exercise is running.

### 6.7 Safety plan

Figma: "Safety plan flow" (based on the Stanley-Brown safety plan) https://www.figma.com/design/Y5J1p3wSjqvR9lxQrrZAdq/Moodbase?node-id=90-11974

Six steps: Warning signs · Things that help me cope · People and places that distract me · People I can ask for help · Professionals and crisis lines · Making my space safer. Then a confirmation screen, then "My safety plan".

- **Given** any safety plan screen, **then** "Get help" is visible in the header and opens the Get help sheet (Call 988, Text 988, the user's people with call buttons, and "Outside the US? Find a helpline near you").
- **Given** step 5, **then** the 988 Lifeline is always on the plan: a fixed row ("Call or text 988 · added for you") that can't be edited or removed. Older saved plans get it back.
- **Given** any step, **when** the user taps "Skip this step for now", **then** progress continues and the step is marked unfinished in "My safety plan".
- **Given** step 4, **when** the user taps "Add from contacts", **then** the OS contact picker opens (no access to the whole address book).
- **Given** "Share my plan", **then** a plain-text version of the plan goes to the OS share sheet.
- **Given** the plan is saved, **then** "My safety plan" shows "Updated today" and each step's summary, with Edit.
- The safety plan works fully offline.

### 6.8 Settings and privacy

- Change name, reminders and tracked factors.
- **Export all data** (CSV + safety plan text).
- **Delete all data**: a two-step confirmation that names what will be lost, then wipes the database and key.
- App lock with Face ID / passcode (optional, off by default).

---

## 7. Non-functional requirements

- **Accessibility:** WCAG 2.2 AA equivalent. Dynamic Type up to the largest size without clipping, 44×44pt touch targets, VoiceOver labels on every control, contrast ≥ 4.5:1 for text and ≥ 3:1 for UI.
- **Performance:** cold start to Home < 2s on an iPhone 12; check-in saves in < 100ms.
- **Privacy:** no analytics SDKs, no ads, no network calls except weather (only if enabled). No accounts or servers in the MVP.
- **Offline:** everything except weather works without a connection.
- **Testing:** unit tests for the insight rules and date grouping; component tests with React Native Testing Library; one end-to-end happy path (onboarding → check-in → Diary) with Maestro.

---

## 8. Build order

| #   | Slice                                                                  | Done when                                           |
| --- | ---------------------------------------------------------------------- | --------------------------------------------------- |
| 1   | Expo project, tokens → `tokens.native.ts`, fonts, mood faces as SVG    | Storybook-style screen shows every token and face   |
| 2   | Core components: Button, Card, Text, Chip, TextField, MoodIcon, TabBar | Matching Figma; component tests pass                |
| 3   | Encrypted storage + data model                                         | Can save, read, edit and delete a check-in in tests |
| 4   | Check-in flow + Result (including the Struggling/Low support cards)    | All 6.2 criteria pass                               |
| 5   | Diary + entry detail                                                   | All 6.4 criteria pass                               |
| 6   | Home                                                                   | All 6.3 criteria pass                               |
| 7   | Safety plan                                                            | All 6.7 criteria pass                               |
| 8   | Breathe                                                                | All 6.6 criteria pass                               |
| 9   | Insights (rules, then UI)                                              | All 6.5 criteria pass                               |
| 10  | Onboarding + settings + reminders                                      | All 6.1 and 6.8 criteria pass                       |

The safety plan comes before Breathe and Insights on purpose: the Result screen links to it.

---

## 9. Open questions

| #   | Question                                                                                                                                            | Why it matters                   |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Q1  | ~~Accounts~~ **Decided 7 Dec 2026: device-only for the MVP.** No account screen; backup by export.                                                  | Revisit when sync is needed.     |
| Q2  | Missing frames: Diary empty state, Diary entry detail, Insights "not enough data yet", Monthly/Yearly Insights, Settings                            | Needed before slices 5, 9 and 10 |
| Q3  | Feelings list: where do the feeling words (Peace, Gratitude…) get picked? The Result screen shows them, but the check-in frames don't show a picker | Data model and check-in step 2   |
| Q4  | Fonts: names and licences for the display and body faces                                                                                            | Licensing for app distribution   |
| Q5  | Should "Suggested for you" in Breathe use time of day too, or only the last mood?                                                                   | Rule for the suggestion          |
