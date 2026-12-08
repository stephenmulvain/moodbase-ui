import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { reminderTimes, type Reminder } from './types';

/**
 * Daily check-in reminders, scheduled on the phone (no server). The wording never mentions
 * mood or health, so a notification on a lock screen gives nothing away.
 */
export async function scheduleReminders(
  reminders: Reminder[],
): Promise<'scheduled' | 'denied' | 'none'> {
  if (Platform.OS === 'web') return 'none';
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (reminders.length === 0) return 'none';

  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) return 'denied';

  for (const r of reminders) {
    const { hour, minute } = reminderTimes[r];
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Moodbase', body: 'A moment to check in, if you’d like.' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute },
    });
  }
  return 'scheduled';
}
