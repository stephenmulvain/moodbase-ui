import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';

import type { SafetyPlan } from '../safetyPlan/types';
import { useSafetyPlan } from './safetyPlan';

const DraftContext = createContext<[SafetyPlan, Dispatch<SetStateAction<SafetyPlan>>] | null>(null);

/** The plan being edited across the six steps. Starts from the saved plan. */
export function SafetyPlanDraftProvider({ children }: { children: ReactNode }) {
  const { plan } = useSafetyPlan();
  const state = useState<SafetyPlan>(plan);
  return <DraftContext.Provider value={state}>{children}</DraftContext.Provider>;
}

export function useSafetyPlanDraft() {
  const value = useContext(DraftContext);
  if (!value) throw new Error('useSafetyPlanDraft must be used inside <SafetyPlanDraftProvider>');
  return value;
}
