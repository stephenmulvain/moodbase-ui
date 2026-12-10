export interface PlanContact {
  name: string;
  phone: string;
}

/** The Stanley-Brown safety plan, in the user's own words (spec §5 and §6.7). */
export interface SafetyPlan {
  updatedAt: string | null;
  warningSigns: string[];
  copingStrategies: string[];
  distractions: string[];
  peopleToAsk: PlanContact[];
  professionals: PlanContact[];
  makingSafer: string[];
}

export type TextStepKey = 'warningSigns' | 'copingStrategies' | 'distractions' | 'makingSafer';
export type ContactStepKey = 'peopleToAsk' | 'professionals';
export type StepKey = TextStepKey | ContactStepKey;

export const LIFELINE: PlanContact = { name: '988 Lifeline', phone: '988' };

/** True for the 988 Lifeline entry. */
export const isLifeline = (c: PlanContact): boolean =>
  c.phone.replace(/\D/g, '') === LIFELINE.phone;

/**
 * The 988 Lifeline is always on the plan and can't be removed (spec §6.7): this puts it
 * first and drops any duplicate.
 */
export const withLifeline = (professionals: readonly PlanContact[]): PlanContact[] => [
  { ...LIFELINE },
  ...professionals.filter((c) => !isLifeline(c)),
];

/** A new plan. The 988 Lifeline is always on it (spec §6.7). */
export const emptyPlan = (): SafetyPlan => ({
  updatedAt: null,
  warningSigns: [],
  copingStrategies: [],
  distractions: [],
  peopleToAsk: [],
  professionals: [{ ...LIFELINE }],
  makingSafer: [],
});
