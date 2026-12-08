import { Lock } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { unlock } from '../settings/lock';
import { useSettings } from '../state/settings';
import { tokens } from '../theme/tokens';
import { Button } from './Button';
import { MoodFace } from './MoodFace';
import { Text } from './Text';

/** How long Moodbase can sit in the background before it locks again. */
const GRACE_MS = 30_000;

/**
 * App lock (Settings › App lock). When on, a cover hides everything until Face ID, fingerprint or
 * the phone passcode succeeds — at launch, and after Moodbase has been in the background a while.
 * The cover sits on top of the app, so where you were is kept.
 */
export function AppLock({ children }: { children: ReactNode }) {
  const { settings } = useSettings();
  const [locked, setLocked] = useState(settings.appLock);
  const leftAt = useRef<number | null>(null);
  const asking = useRef(false);

  const tryUnlock = useCallback(async () => {
    if (asking.current) return;
    asking.current = true;
    try {
      if (await unlock()) setLocked(false);
    } finally {
      asking.current = false;
    }
  }, []);

  useEffect(() => {
    if (!settings.appLock) setLocked(false);
  }, [settings.appLock]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (!settings.appLock) return;
      // The system prompt itself sends the app to "inactive"/"background"; ignore that.
      if (asking.current) return;
      if (state === 'background') leftAt.current = Date.now();
      if (state === 'active' && leftAt.current !== null) {
        if (Date.now() - leftAt.current > GRACE_MS) setLocked(true);
        leftAt.current = null;
      }
    });
    return () => sub.remove();
  }, [settings.appLock]);

  useEffect(() => {
    if (locked) void tryUnlock();
  }, [locked, tryUnlock]);

  return (
    <View style={{ flex: 1 }}>
      {children}
      {locked && (
        <View style={styles.cover} accessibilityViewIsModal>
          <View style={styles.face}>
            <MoodFace mood={3} size={64} accessible={false} />
          </View>
          <Text variant="headingL" accessibilityRole="header" style={styles.center}>
            Moodbase is locked
          </Text>
          <Text variant="bodyM" tone="secondary" style={styles.center}>
            Your check-ins stay private until you unlock.
          </Text>
          <View style={styles.button}>
            <Button label="Unlock" leadingIcon={Lock} onPress={() => void tryUnlock()} />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    ...StyleSheet.absoluteFill,
    backgroundColor: tokens.color.surface.page,
    alignItems: 'center',
    justifyContent: 'center',
    padding: tokens.space[6],
    gap: tokens.space[3],
  },
  face: {
    width: 104,
    height: 104,
    borderRadius: 52,
    borderWidth: 2,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.mood.neutral,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: tokens.space[2],
  },
  center: { textAlign: 'center' },
  button: { alignSelf: 'stretch', marginTop: tokens.space[4] },
});
