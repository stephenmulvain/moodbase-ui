import type { PlanContact } from './types.ts';

/**
 * Each safety plan step starts with one empty item. "Add" appears once the last item has
 * something in it, so there's never a pile of empty fields to face on a hard day.
 */
export const textRows = (values: readonly string[]): string[] =>
  values.length > 0 ? [...values] : [''];

export const canAddText = (values: readonly string[]): boolean => {
  const last = textRows(values).at(-1);
  return !!last?.trim();
};

const isFilledContact = (c: PlanContact) => !!(c.name.trim() || c.phone.trim());

export const contactRows = (people: readonly PlanContact[]): PlanContact[] =>
  people.length > 0 ? [...people] : [{ name: '', phone: '' }];

export const canAddContact = (people: readonly PlanContact[]): boolean => {
  const last = contactRows(people).at(-1);
  return !!last && isFilledContact(last);
};
