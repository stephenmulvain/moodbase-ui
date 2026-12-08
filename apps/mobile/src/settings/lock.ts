import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

/** Whether the phone has Face ID, a fingerprint or at least a passcode set up. */
export async function canLock(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const level = await LocalAuthentication.getEnrolledLevelAsync();
  return level !== LocalAuthentication.SecurityLevel.NONE;
}

/** Ask for Face ID, fingerprint or the phone passcode. Resolves true when it's really you. */
export async function unlock(promptMessage = 'Unlock Moodbase'): Promise<boolean> {
  if (Platform.OS === 'web') return true;
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage,
    cancelLabel: 'Not now',
  });
  return result.success;
}
