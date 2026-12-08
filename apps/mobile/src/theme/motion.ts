import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** Motion durations (ms). Short: Moodbase should feel calm, never busy. */
export const duration = { quick: 160, base: 240 } as const;

/** True when the phone's "Reduce motion" setting is on. Movement then becomes a plain fade. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let alive = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((on) => {
      if (alive) setReduced(on);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduced;
}
