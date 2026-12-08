import { useState } from 'react';
import { Share } from 'react-native';

import { useCheckIns } from '../state/checkIns';
import { useSafetyPlan } from '../state/safetyPlan';
import { useSettings } from '../state/settings';
import { buildExport, exportFileName } from './data';

/**
 * "Export my data": opens the phone's share sheet with everything as JSON, so it can be saved
 * to Files, emailed to yourself or kept in notes. Nothing is uploaded by Moodbase.
 */
export function useExport() {
  const { checkIns } = useCheckIns();
  const { plan, hasPlan } = useSafetyPlan();
  const { settings } = useSettings();
  const [note, setNote] = useState<string | null>(null);

  const exportData = async () => {
    setNote(null);
    try {
      await Share.share({
        title: exportFileName(),
        message: buildExport(checkIns, hasPlan ? plan : null, settings),
      });
    } catch {
      setNote('Sharing didn’t open. Please try again.');
    }
  };

  return { exportData, note };
}
