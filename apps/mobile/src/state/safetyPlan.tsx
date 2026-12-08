import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { parsePlan, tidy } from '../safetyPlan/text';
import { emptyPlan, type SafetyPlan } from '../safetyPlan/types';
import { getSafetyPlanJson, saveSafetyPlanJson } from '../storage/db';
import { useDatabase } from './database';

interface SafetyPlanValue {
  plan: SafetyPlan;
  /** True once the plan has been saved at least once. */
  hasPlan: boolean;
  /** Saves the whole plan (blank rows removed). Written to the database before it shows. */
  save: (plan: SafetyPlan) => Promise<void>;
}

const SafetyPlanContext = createContext<SafetyPlanValue | null>(null);

/** The safety plan, saved in the same encrypted database as check-ins. Works fully offline. */
export function SafetyPlanProvider({
  children,
  loading,
}: {
  children: ReactNode;
  loading: ReactNode;
}) {
  const { db } = useDatabase();
  const [plan, setPlan] = useState<SafetyPlan | null>(null);

  useEffect(() => {
    let cancelled = false;
    void getSafetyPlanJson(db).then((json) => {
      if (!cancelled) setPlan(parsePlan(json, emptyPlan()));
    });
    return () => {
      cancelled = true;
    };
  }, [db]);

  const value = useMemo<SafetyPlanValue | null>(() => {
    if (!plan) return null;
    return {
      plan,
      hasPlan: plan.updatedAt !== null,
      save: async (next) => {
        const saved = { ...tidy(next), updatedAt: new Date().toISOString() };
        await saveSafetyPlanJson(db, JSON.stringify(saved), saved.updatedAt);
        setPlan(saved);
      },
    };
  }, [db, plan]);

  if (!value) return loading;
  return <SafetyPlanContext.Provider value={value}>{children}</SafetyPlanContext.Provider>;
}

export function useSafetyPlan(): SafetyPlanValue {
  const value = useContext(SafetyPlanContext);
  if (!value) throw new Error('useSafetyPlan must be used inside <SafetyPlanProvider>');
  return value;
}
