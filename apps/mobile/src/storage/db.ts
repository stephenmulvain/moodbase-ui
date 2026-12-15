import { deleteDatabaseAsync, openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import type { CheckIn } from '../state/checkIns';
import { deleteDatabaseKey, getDatabaseKey } from './key';
import { checkInToRow, rowToCheckIn, type CheckInRow } from './rows';

const DATABASE_NAME = 'moodbase.db';

/** Schema changes, in order. Each runs once; `user_version` records how many have run. */
const migrations: string[] = [
  `CREATE TABLE check_ins (
     id TEXT PRIMARY KEY NOT NULL,
     created_at TEXT NOT NULL,
     updated_at TEXT NOT NULL,
     mood INTEGER NOT NULL CHECK (mood BETWEEN 1 AND 5),
     areas TEXT NOT NULL DEFAULT '[]'
   );
   CREATE INDEX check_ins_created_at ON check_ins (created_at DESC);`,
  // v2: the safety plan, stored as one JSON document (there is only ever one plan).
  `CREATE TABLE safety_plan (
     id INTEGER PRIMARY KEY CHECK (id = 1),
     data TEXT NOT NULL,
     updated_at TEXT NOT NULL
   );`,
  // v3: settings (name, reminders, tracked factors), also one JSON document.
  `CREATE TABLE settings (
     id INTEGER PRIMARY KEY CHECK (id = 1),
     data TEXT NOT NULL
   );`,
  // v4: answers for tracked factors (sleep, meds…) on each check-in, as JSON.
  `ALTER TABLE check_ins ADD COLUMN factors TEXT NOT NULL DEFAULT '{}';`,
  // v5: feelings (JSON array) and an optional note on each check-in.
  `ALTER TABLE check_ins ADD COLUMN feelings TEXT NOT NULL DEFAULT '[]';
   ALTER TABLE check_ins ADD COLUMN note TEXT NOT NULL DEFAULT '';`,
];

export interface Database {
  db: SQLiteDatabase;
  /** True when SQLCipher is active (development and store builds). False in Expo Go. */
  encrypted: boolean;
}

/**
 * Opens the encrypted database and brings the schema up to date.
 *
 * Encryption uses SQLCipher (the `useSQLCipher` option in app.json). Expo Go doesn't include
 * SQLCipher, so there the key is ignored and the file is plain SQLite inside the app's private
 * storage. `encrypted` reports which one is in use.
 */
export async function openDatabase(): Promise<Database> {
  const db = await openDatabaseAsync(DATABASE_NAME);
  const key = await getDatabaseKey();
  // Must be the first statement on a SQLCipher connection.
  await db.execAsync(`PRAGMA key = "x'${key}'";`);
  const cipher = await db.getFirstAsync<{ cipher_version: string }>('PRAGMA cipher_version;');
  await db.execAsync('PRAGMA journal_mode = WAL;');

  const version =
    (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version;'))?.user_version ?? 0;
  for (let i = version; i < migrations.length; i++) {
    const sql = migrations[i];
    if (!sql) continue;
    await db.withTransactionAsync(async () => {
      await db.execAsync(sql);
      await db.execAsync(`PRAGMA user_version = ${String(i + 1)};`);
    });
  }

  return { db, encrypted: Boolean(cipher?.cipher_version) };
}

export async function listCheckIns(db: SQLiteDatabase): Promise<CheckIn[]> {
  const rows = await db.getAllAsync<CheckInRow>(
    'SELECT * FROM check_ins ORDER BY created_at DESC;',
  );
  return rows.map(rowToCheckIn).filter((c): c is CheckIn => c !== null);
}

export async function insertCheckIn(db: SQLiteDatabase, checkIn: CheckIn): Promise<void> {
  const r = checkInToRow(checkIn, checkIn.createdAt);
  await db.runAsync(
    'INSERT INTO check_ins (id, created_at, updated_at, mood, areas, factors, feelings, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?);',
    [r.id, r.created_at, r.updated_at, r.mood, r.areas, r.factors, r.feelings, r.note],
  );
}

/** Updates mood, areas, factors, feelings and note. `created_at` is never changed (spec §6.2). */
export async function updateCheckIn(db: SQLiteDatabase, checkIn: CheckIn): Promise<void> {
  const r = checkInToRow(checkIn, new Date().toISOString());
  await db.runAsync(
    'UPDATE check_ins SET mood = ?, areas = ?, factors = ?, feelings = ?, note = ?, updated_at = ? WHERE id = ?;',
    [r.mood, r.areas, r.factors, r.feelings, r.note, r.updated_at, r.id],
  );
}

export async function deleteCheckIn(db: SQLiteDatabase, id: string): Promise<void> {
  await db.runAsync('DELETE FROM check_ins WHERE id = ?;', [id]);
}

export async function getSafetyPlanJson(db: SQLiteDatabase): Promise<string | null> {
  const row = await db.getFirstAsync<{ data: string }>(
    'SELECT data FROM safety_plan WHERE id = 1;',
  );
  return row?.data ?? null;
}

export async function saveSafetyPlanJson(
  db: SQLiteDatabase,
  data: string,
  updatedAt: string,
): Promise<void> {
  await db.runAsync(
    'INSERT INTO safety_plan (id, data, updated_at) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at;',
    [data, updatedAt],
  );
}

export async function getSettingsJson(db: SQLiteDatabase): Promise<string | null> {
  const row = await db.getFirstAsync<{ data: string }>('SELECT data FROM settings WHERE id = 1;');
  return row?.data ?? null;
}

export async function saveSettingsJson(db: SQLiteDatabase, data: string): Promise<void> {
  await db.runAsync(
    'INSERT INTO settings (id, data) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data;',
    [data],
  );
}

/**
 * "Delete all data": closes the database, deletes the file (and its WAL files), then forgets the
 * key. Even a leftover copy of the file couldn't be read without the key.
 */
export async function deleteAllData(db: SQLiteDatabase): Promise<void> {
  await db.closeAsync();
  await deleteDatabaseAsync(DATABASE_NAME);
  await deleteDatabaseKey();
}
