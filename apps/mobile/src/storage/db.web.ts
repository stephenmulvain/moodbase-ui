/**
 * Web stand-in for db.ts, used only by the browser preview (`npx expo start --web`).
 * Check-ins live in memory and disappear on reload. The phone app always uses db.ts.
 */
import type { SQLiteDatabase } from 'expo-sqlite';

import type { CheckIn } from '../state/checkIns';

const store = new Map<string, CheckIn>();

// Browser preview only: open with ?demo to start with two weeks of sample check-ins.
if (typeof window !== 'undefined' && window.location.search.includes('demo')) {
  const now = new Date();
  const sample: [number, number, CheckIn['mood']][] = [
    [0, 9, 3],
    [1, 8, 4],
    [1, 19, 5],
    [2, 9, 4],
    [2, 14, 4],
    [3, 9, 5],
    [3, 20, 5],
    [4, 9, 2],
    [4, 13, 4],
    [5, 8, 3],
    [6, 9, 4],
    [6, 20, 5],
    [8, 9, 2],
    [9, 19, 4],
    [10, 9, 1],
    [11, 14, 3],
    [12, 20, 4],
  ];
  for (const [daysAgo, hour, mood] of sample) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, hour);
    if (d > now) continue;
    const id = `demo-${String(daysAgo)}-${String(hour)}`;
    // Sample answers that line up with mood, so Insights has something to show.
    const factors = {
      sleep: mood >= 4 ? 'over8' : mood === 3 ? '6to8' : 'under6',
      meds: mood <= 2 && daysAgo % 2 === 0 ? 'missed' : 'taken',
    };
    store.set(id, { id, createdAt: d.toISOString(), mood, areas: [], factors });
  }
}
const fakeDb = {} as SQLiteDatabase;

export interface Database {
  db: SQLiteDatabase;
  encrypted: boolean;
}

export function openDatabase(): Promise<Database> {
  return Promise.resolve({ db: fakeDb, encrypted: false });
}

export function listCheckIns(): Promise<CheckIn[]> {
  return Promise.resolve(
    [...store.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );
}

export function insertCheckIn(_db: SQLiteDatabase, checkIn: CheckIn): Promise<void> {
  store.set(checkIn.id, checkIn);
  return Promise.resolve();
}

export function updateCheckIn(_db: SQLiteDatabase, checkIn: CheckIn): Promise<void> {
  store.set(checkIn.id, checkIn);
  return Promise.resolve();
}

export function deleteCheckIn(_db: SQLiteDatabase, id: string): Promise<void> {
  store.delete(id);
  return Promise.resolve();
}

// Browser preview only: ?demo also starts with a filled-in safety plan.
let plan: string | null =
  typeof window !== 'undefined' && window.location.search.includes('demo')
    ? JSON.stringify({
        updatedAt: new Date().toISOString(),
        warningSigns: ['Can’t sleep, mind racing', 'Skipping meals', 'Staying in bed all day'],
        copingStrategies: ['Box breathing', 'A walk around the block'],
        distractions: ['Coffee with Sam'],
        peopleToAsk: [{ name: 'Sam', phone: '(555) 010-2234' }],
        professionals: [{ name: 'Dr. Patel', phone: '(555) 010-4421' }],
        makingSafer: [],
      })
    : null;

export function getSafetyPlanJson(): Promise<string | null> {
  return Promise.resolve(plan);
}

export function saveSafetyPlanJson(_db: SQLiteDatabase, data: string): Promise<void> {
  plan = data;
  return Promise.resolve();
}

let settings: string | null =
  typeof window !== 'undefined' && window.location.search.includes('demo')
    ? JSON.stringify({
        onboarded: true,
        name: 'Daniel',
        reminders: [],
        trackedFactors: ['sleep', 'meds'],
      })
    : null;

export function getSettingsJson(): Promise<string | null> {
  return Promise.resolve(settings);
}

export function saveSettingsJson(_db: SQLiteDatabase, data: string): Promise<void> {
  settings = data;
  return Promise.resolve();
}

export function deleteAllData(): Promise<void> {
  store.clear();
  plan = null;
  settings = null;
  return Promise.resolve();
}
