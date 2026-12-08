/**
 * Web stand-in for db.ts, used only by the browser preview (`npx expo start --web`).
 * Check-ins live in memory and disappear on reload. The phone app always uses db.ts.
 */
import type { SQLiteDatabase } from 'expo-sqlite';

import type { CheckIn } from '../state/checkIns';

const store = new Map<string, CheckIn>();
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

let plan: string | null = null;

export function getSafetyPlanJson(): Promise<string | null> {
  return Promise.resolve(plan);
}

export function saveSafetyPlanJson(_db: SQLiteDatabase, data: string): Promise<void> {
  plan = data;
  return Promise.resolve();
}
