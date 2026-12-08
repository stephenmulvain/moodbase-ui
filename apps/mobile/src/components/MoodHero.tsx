import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { moods, type MoodLevel } from '../mood';
import { tint } from '../theme/color';
import { duration, useReducedMotion } from '../theme/motion';
import { MoodFace } from './MoodFace';

const ringSize = (d: number) => ({ width: d, height: d, borderRadius: d / 2 });

function Rings({ mood, size }: { mood: MoodLevel; size: number }) {
  const color = moods[mood].color;
  return (
    <>
      <View style={[styles.ring, ringSize(size * 1.09), { backgroundColor: tint(color, 0.45) }]} />
      <View style={[styles.ring, ringSize(size * 0.79), { backgroundColor: color }]} />
      <View style={[styles.ring, ringSize(size * 0.64), { backgroundColor: tint(color, 0.08) }]} />
    </>
  );
}

/**
 * The big face and its rings on "How are you feeling?". When the mood changes the rings
 * cross-fade to the new colour and the face slides in from the side you moved towards, with a
 * small springy pop. With Reduce motion on, both simply fade.
 */
export function MoodHero({ mood, size }: { mood: MoodLevel; size: number }) {
  const reduced = useReducedMotion();
  const [previous, setPrevious] = useState<MoodLevel>(mood);
  const [direction, setDirection] = useState<1 | -1>(1);
  const fade = useRef(new Animated.Value(1)).current;
  const pop = useRef(new Animated.Value(1)).current;
  const last = useRef(mood);

  useEffect(() => {
    if (last.current === mood) return;
    setPrevious(last.current);
    setDirection(mood > last.current ? 1 : -1);
    last.current = mood;
    fade.setValue(0);
    pop.setValue(0);
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: duration.base,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      reduced
        ? Animated.timing(pop, { toValue: 1, duration: duration.quick, useNativeDriver: true })
        : Animated.spring(pop, { toValue: 1, friction: 5, tension: 140, useNativeDriver: true }),
    ]).start();
  }, [mood, reduced, fade, pop]);

  const move = reduced ? 0 : 1;
  const faceStyle = {
    opacity: pop.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }),
    transform: [
      {
        translateX: pop.interpolate({
          inputRange: [0, 1],
          outputRange: [direction * 28 * move, 0],
        }),
      },
      { scale: pop.interpolate({ inputRange: [0, 1], outputRange: [1 - 0.14 * move, 1] }) },
      {
        rotate: pop.interpolate({
          inputRange: [0, 1],
          outputRange: [`${String(direction * 8 * move)}deg`, '0deg'],
        }),
      },
    ],
  };

  return (
    <View style={[StyleSheet.absoluteFill, styles.center]} pointerEvents="none">
      <Rings mood={previous} size={size} />
      <Animated.View style={[StyleSheet.absoluteFill, styles.center, { opacity: fade }]}>
        <Rings mood={mood} size={size} />
      </Animated.View>
      <Animated.View style={faceStyle}>
        <MoodFace mood={mood} size={size * 0.42} accessible={false} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute' },
});
