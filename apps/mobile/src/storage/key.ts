import { getRandomBytesAsync } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

const KEY_NAME = 'moodbase.database-key.v1';

const toHex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

/**
 * The database key: 32 random bytes, created on first launch and kept in the iOS Keychain /
 * Android Keystore. It never leaves the device and is only readable while the phone is unlocked.
 */
export async function getDatabaseKey(): Promise<string> {
  const options = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
  const existing = await SecureStore.getItemAsync(KEY_NAME, options);
  if (existing) return existing;
  const key = toHex(await getRandomBytesAsync(32));
  await SecureStore.setItemAsync(KEY_NAME, key, options);
  return key;
}

/** Forget the key, e.g. after "Delete all data". Without it the old database can't be read. */
export async function deleteDatabaseKey(): Promise<void> {
  await SecureStore.deleteItemAsync(KEY_NAME);
}
