import type { SQLiteDatabase } from 'expo-sqlite';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { openDatabase } from '../storage/db';

interface DatabaseValue {
  db: SQLiteDatabase;
  /** Whether the database file is encrypted (false in Expo Go, which has no SQLCipher). */
  encrypted: boolean;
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
  const [value, setValue] = useState<DatabaseValue | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    openDatabase()
      .then((opened) => {
        if (!cancelled) setValue(opened);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(String(e));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) return failed(error);
  if (!value) return loading;
  return <DatabaseContext.Provider value={value}>{children}</DatabaseContext.Provider>;
}

export function useDatabase(): DatabaseValue {
  const value = useContext(DatabaseContext);
  if (!value) throw new Error('useDatabase must be used inside <DatabaseProvider>');
  return value;
}
