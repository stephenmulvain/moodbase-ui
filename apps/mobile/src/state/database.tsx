import type { SQLiteDatabase } from 'expo-sqlite';
import * as Notifications from 'expo-notifications';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

import { deleteAllData, openDatabase } from '../storage/db';

interface DatabaseValue {
  db: SQLiteDatabase;
  /** Whether the database file is encrypted (false in Expo Go, which has no SQLCipher). */
  encrypted: boolean;
  /** Deletes the database, its key and any reminders, then starts again with an empty one. */
  wipe: () => Promise<void>;
}

const DatabaseContext = createContext<DatabaseValue | null>(null);

/** Opens the encrypted database once and shares it with every store. */
export function DatabaseProvider({
  children,
  loading,
  failed,
}: {
  children: ReactNode;
  loading: ReactNode;
  failed: (message: string) => ReactNode;
}) {
  const [opened, setOpened] = useState<Awaited<ReturnType<typeof openDatabase>> | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Bumped after a wipe so the database is opened again and every store reloads from empty.
  const [generation, setGeneration] = useState(0);

  useEffect(() => {
    let cancelled = false;
    openDatabase()
      .then((db) => {
        if (!cancelled) setOpened(db);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(String(e));
      });
    return () => {
      cancelled = true;
    };
  }, [generation]);

  if (error) return failed(error);
  if (!opened) return loading;

  const value: DatabaseValue = {
    ...opened,
    wipe: async () => {
      if (Platform.OS !== 'web') await Notifications.cancelAllScheduledNotificationsAsync();
      await deleteAllData(opened.db);
      setOpened(null);
      setGeneration((g) => g + 1);
    },
  };
  return (
    <DatabaseContext.Provider key={generation} value={value}>
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabase(): DatabaseValue {
  const value = useContext(DatabaseContext);
  if (!value) throw new Error('useDatabase must be used inside <DatabaseProvider>');
  return value;
}
