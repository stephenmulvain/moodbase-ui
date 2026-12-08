import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

import { moods, type MoodLevel } from '../mood';
import { duration, useReducedMotion } from '../theme/motion';
import { Text } from './Text';

/** The big mood word. Fades up into place when the mood changes. */
export function MoodWord({ mood }: { mood: MoodLevel }) {
  const reduced = useReducedMotion();
  const anim = useRef(new Animated.Value(1)).current;
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    anim.setValue(0);
    Animated.timing(anim, {
      toValue: 1,
      duration: duration.base,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [mood, anim]);

  return (
    <Animated.View
      style={{
        zIndex: 1,
        opacity: anim,
        transform: [
          {
            translateY: anim.interpolate({
              inputRange: [0, 1],
              outputRange: [reduced ? 0 : 10, 0],
            }),
          },
        ],
      }}
    >
      <Text variant="moodWord" style={{ textAlign: 'center' }} accessibilityLiveRegion="polite">
        {moods[mood].label}
      </Text>
    </Animated.View>
  );
}
