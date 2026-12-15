import { withLifeline, type PlanContact, type SafetyPlan, type StepKey } from './types.ts';

const contactLine = (c: PlanContact) => (c.phone ? `${c.name}: ${c.phone}` : c.name);

const items = (plan: SafetyPlan, key: StepKey): string[] =>
  key === 'peopleToAsk' || key === 'professionals'
    ? plan[key].filter((c) => c.name.trim() || c.phone.trim()).map(contactLine)
    : plan[key].map((s) => s.trim()).filter(Boolean);

/** Names only for people, so summaries stay short and numbers never wrap mid-line. */
const summaryItems = (plan: SafetyPlan, key: StepKey): string[] =>
  key === 'peopleToAsk' || key === 'professionals'
    ? plan[key].filter((c) => c.name.trim() || c.phone.trim()).map((c) => c.name.trim() || c.phone)
    : items(plan, key);

/** Up to two entries, then a count: "Can't sleep · Skipping meals · +1 more", or "Not filled in yet". */
export function summarise(plan: SafetyPlan, key: StepKey): string {
  const all = summaryItems(plan, key);
  if (all.length === 0) return 'Not filled in yet';
  const shown = all.slice(0, 2).join(' · ');
  return all.length > 2 ? `${shown} · +${String(all.length - 2)} more` : shown;
}

export const isFilled = (plan: SafetyPlan, key: StepKey): boolean => items(plan, key).length > 0;

/** Plain-text plan for "Share my plan". */
export function planToText(
  plan: SafetyPlan,
  sections: { key: StepKey; sectionTitle: string }[],
): string {
  const body = sections
    .map((s, i) => {
      const list = items(plan, s.key);
      return `${String(i + 1)}. ${s.sectionTitle}\n${list.length ? list.map((l) => `- ${l}`).join('\n') : '- (not filled in yet)'}`;
    })
    .join('\n\n');
  return `My safety plan\n\nIn danger right now? Call or text 988.\n\n${body}\n`;
}

/** Remove blank rows before saving, but keep the plan's shape. */
export function tidy(plan: SafetyPlan): SafetyPlan {
  const text = (list: string[]) => list.map((s) => s.trim()).filter(Boolean);
  const people = (list: PlanContact[]) =>
    list
      .map((c) => ({ name: c.name.trim(), phone: c.phone.trim() }))
      .filter((c) => c.name || c.phone);
  return {
    ...plan,
    warningSigns: text(plan.warningSigns),
    copingStrategies: text(plan.copingStrategies),
    distractions: text(plan.distractions),
    makingSafer: text(plan.makingSafer),
    peopleToAsk: people(plan.peopleToAsk),
    professionals: people(plan.professionals),
  };
}

/** Parse a stored plan, filling in anything missing so old or damaged data still opens. */
export function parsePlan(json: string | null | undefined, fallback: SafetyPlan): SafetyPlan {
  if (!json) return fallback;
  try {
    const raw = JSON.parse(json) as Partial<Record<keyof SafetyPlan, unknown>>;
    const strings = (v: unknown) =>
      Array.isArray(v) ? v.filter((s): s is string => typeof s === 'string') : [];
    const contacts = (v: unknown): PlanContact[] =>
      Array.isArray(v)
        ? v
            .filter(
              (c): c is PlanContact =>
                typeof c === 'object' && c !== null && 'name' in c && 'phone' in c,
            )
            .map((c) => ({ name: String(c.name), phone: String(c.phone) }))
        : [];
    return {
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null,
      warningSigns: strings(raw.warningSigns),
      copingStrategies: strings(raw.copingStrategies),
      distractions: strings(raw.distractions),
      peopleToAsk: contacts(raw.peopleToAsk),
      // 988 is always on the plan, even if an older saved plan had it removed.
      professionals: withLifeline(
        Array.isArray(raw.professionals) ? contacts(raw.professionals) : fallback.professionals,
      ),
      makingSafer: strings(raw.makingSafer),
    };
  } catch {
    return fallback;
  }
}
