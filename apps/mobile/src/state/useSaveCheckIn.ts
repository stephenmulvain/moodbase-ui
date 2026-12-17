import { router } from 'expo-router';
import { useState } from 'react';

import { cleanNote } from '../checkIn/feelings';
import { useCheckInDraft } from './checkInDraft';
import { useCheckIns } from './checkIns';

/**
 * Saves the check-in draft (new or edited) and opens the Saved screen. Shared by "Save now" on
 * step 2 and "Save check-in" on step 3, so a check-in can be done in two taps.
 */
export function useSaveCheckIn() {
  const { draft } = useCheckInDraft();
  const { save, update } = useCheckIns();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);

  const saveCheckIn = async () => {
    setSaving(true);
    setSaveError(false);
    try {
      const entry = {
        mood: draft.mood,
        areas: Object.values(draft.areas),
        factors: draft.factors,
        feelings: draft.feelings,
        note: cleanNote(draft.note),
      };
      let id = draft.editingId;
      if (id) await update(id, entry);
      else id = (await save(entry)).id;
      router.replace({ pathname: '/check-in/saved', params: { id } });
    } catch {
      setSaveError(true);
      setSaving(false);
    }
  };

  return { saving, saveError, saveCheckIn };
}
