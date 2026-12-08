import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { parseSettings, type Settings } from '../settings/types';
import { getSettingsJson, saveSettingsJson } from '../storage/db';
import { useDatabase } from './database';

interface SettingsValue {
  settings: Settings;
  save: (next: Settings) => Promise<void>;
}

const SettingsContext = createContext<SettingsValue | null>(null);

/** Name, reminders and tracked factors, saved in the encrypted database. */
export function SettingsProvider({
  children,
  loading,
}: {
  children: ReactNode;
  loading: ReactNode;
}) {
  const { db } = useDatabase();
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    let cancelled = false;
    void getSettingsJson(db).then((json) => {
      if (!cancelled) setSettings(parseSettings(json));
    });
    return () => {
      cancelled = true;
    };
  }, [db]);

  const value = useMemo<SettingsValue | null>(
    () =>
      settings && {
        settings,
        save: async (next) => {
          await saveSettingsJson(db, JSON.stringify(next));
          setSettings(next);
        },
      },
    [db, settings],
  );

  if (!value) return loading;
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsValue {
  const value = useContext(SettingsContext);
  if (!value) throw new Error('useSettings must be used inside <SettingsProvider>');
  return value;
}
