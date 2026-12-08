import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

import { curvePath, phaseBoundaries } from '../breathe/curve';
import type { Exercise } from '../breathe/exercises';
import type { Moment } from '../breathe/timeline';
import { hardShadow } from '../theme/shadow';
import { tokens } from '../theme/tokens';
import { Text } from './Text';

const ink = tokens.color.icon.default;
const lime = tokens.color.action.primary;

interface Props {
  exercise: Exercise;
  moment: Moment;
  /** With reduced motion the shape stays still; the countdown and words still change. */
  still: boolean;
}

/** The moving picture in the Breathe player (Figma › Breathe player screens). */
export function BreathVisual({ exercise, moment, still }: Props) {
  if (exercise.shape === 'box')
    return <BoxVisual exercise={exercise} moment={moment} still={still} />;
  if (exercise.shape === 'circle')
    return <CircleVisual exercise={exercise} moment={moment} still={still} />;
  return <GraphVisual exercise={exercise} moment={moment} still={still} />;
}

function Count({ moment }: { moment: Moment }) {
  return (
    <View style={styles.count} accessible={false} importantForAccessibility="no-hide-descendants">
      <Text variant="displayXl" style={styles.bigNumber}>
        {String(moment.countdown)}
      </Text>
      <Text variant="headingM" style={styles.center}>
        {moment.phase.label}
      </Text>
    </View>
  );
}

function Chip({ label, active }: { label: string; active: boolean }) {
  return (
    <View style={[styles.chip, active && styles.chipActive]}>
      <Text variant="labelS" style={active ? { color: tokens.color.action.onSelected } : undefined}>
        {label}
      </Text>
    </View>
  );
}

/** Box breathing: a dot travels up, across, down and back along a square. */
function BoxVisual({ exercise, moment, still }: Props) {
  const S = 150;
  const progress = still ? moment.phaseIndex / 4 : moment.cycleProgress;
  // Perimeter from bottom-left: up the left (in), across the top (hold), down the right (out), back (hold).
  const along = progress * 4;
  const side = Math.floor(along);
  const f = along - side;
  const corners = [
    [0, S],
    [0, 0],
    [S, 0],
    [S, S],
    [0, S],
  ] as const;
  const a = corners[side] ?? corners[0];
  const b = corners[side + 1] ?? corners[0];
  const dot = { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f };
  const traveled = [
    ...corners.slice(0, side + 1).map(([x, y]) => `${String(x)} ${String(y)}`),
    `${String(dot.x)} ${String(dot.y)}`,
  ]
    .map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt}`)
    .join(' ');
  const labels = exercise.phases.map((ph) => ph.short);
  const pad = 12;

  return (
    <View style={styles.boxWrap}>
      <Chip label={labels[1] ?? ''} active={moment.phaseIndex === 1} />
      <View style={styles.boxRow}>
        <Chip label={labels[0] ?? ''} active={moment.phaseIndex === 0} />
        <View style={{ width: S + pad * 2, height: S + pad * 2 }}>
          <Svg
            width={S + pad * 2}
            height={S + pad * 2}
            style={StyleSheet.absoluteFill}
            accessible={false}
          >
            <Rect
              x={pad}
              y={pad}
              width={S}
              height={S}
              rx={20}
              stroke={ink}
              strokeWidth={2}
              fill={tokens.color.surface.card}
            />
            <Path
              d={traveled}
              transform={`translate(${String(pad)} ${String(pad)})`}
              stroke={lime}
              strokeWidth={6}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Circle
              cx={dot.x + pad}
              cy={dot.y + pad}
              r={9}
              fill={tokens.color.surface.card}
              stroke={ink}
              strokeWidth={2.5}
            />
          </Svg>
          <View style={[StyleSheet.absoluteFill, styles.center, { justifyContent: 'center' }]}>
            <Count moment={moment} />
          </View>
        </View>
        <Chip label={labels[2] ?? ''} active={moment.phaseIndex === 2} />
      </View>
      <Chip label={labels[3] ?? ''} active={moment.phaseIndex === 3} />
    </View>
  );
}

/** Sigh, 4-7-8, coherent and pursed-lip: the breath drawn as a line, filled in as you go. */
function GraphVisual({ exercise, moment, still }: Props) {
  const W = 230;
  const H = 110;
  const box = { x: 8, y: 12, width: W - 16, height: H - 24 };
  const progress = still ? startOfPhase(exercise, moment.phaseIndex) : moment.cycleProgress;
  const dotX = box.x + progress * box.width;
  const level = still
    ? (exercise.phases[moment.phaseIndex - 1]?.to ?? exercise.phases.at(-1)?.to ?? 0)
    : moment.level;
  const dotY = box.y + (1 - level) * box.height;

  return (
    <View style={styles.graphWrap}>
      <Count moment={moment} />
      <View style={[styles.graphCard, hardShadow('m', 1.5)]}>
        <Svg width={W} height={H} accessible={false}>
          {phaseBoundaries(exercise).map((x) => (
            <Line
              key={x}
              x1={box.x + x * box.width}
              x2={box.x + x * box.width}
              y1={4}
              y2={H - 4}
              stroke={ink}
              strokeWidth={1.5}
              strokeDasharray="4 4"
            />
          ))}
          <Path
            d={curvePath(exercise, box)}
            stroke={ink}
            strokeWidth={2}
            strokeDasharray="3 4"
            fill="none"
          />
          <Path
            d={curvePath(exercise, box, progress)}
            stroke={ink}
            strokeWidth={7}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d={curvePath(exercise, box, progress)}
            stroke={lime}
            strokeWidth={4}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle
            cx={dotX}
            cy={dotY}
            r={8}
            fill={tokens.color.surface.card}
            stroke={ink}
            strokeWidth={2.5}
          />
        </Svg>
        <View style={styles.chips}>
          {exercise.phases.map((ph, i) => (
            <Chip
              key={`${ph.short}-${String(i)}`}
              label={ph.short}
              active={moment.phaseIndex === i}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

/** Belly breathing: a circle grows as you breathe in and shrinks as you breathe out. */
function CircleVisual({ exercise, moment, still }: Props) {
  const D = 190;
  const level = still ? 0.6 : moment.level;
  const inner = D * (0.55 + 0.4 * level);
  return (
    <View style={styles.graphWrap}>
      <View style={{ width: D, height: D, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={D} height={D} style={StyleSheet.absoluteFill} accessible={false}>
          <Circle
            cx={D / 2}
            cy={D / 2}
            r={D / 2 - 2}
            stroke={ink}
            strokeWidth={2}
            strokeDasharray="4 6"
            fill="none"
          />
          <Circle
            cx={D / 2}
            cy={D / 2}
            r={inner / 2}
            stroke={ink}
            strokeWidth={3}
            fill={tokens.color.mood.low}
          />
        </Svg>
        <Count moment={moment} />
      </View>
      <View style={styles.chips}>
        {exercise.phases.map((ph, i) => (
          <Chip key={ph.short} label={ph.short} active={moment.phaseIndex === i} />
        ))}
      </View>
    </View>
  );
}

const startOfPhase = (exercise: Exercise, index: number) => {
  const cycle = exercise.phases.reduce((t, ph) => t + ph.seconds, 0);
  return exercise.phases.slice(0, index).reduce((t, ph) => t + ph.seconds, 0) / cycle;
};

const styles = StyleSheet.create({
  center: { alignItems: 'center', textAlign: 'center' },
  count: { alignItems: 'center' },
  bigNumber: { fontSize: 64, lineHeight: 64 },
  chip: {
    paddingHorizontal: tokens.space[2],
    paddingVertical: 3,
    borderRadius: tokens.radius.full,
    borderWidth: 1.5,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
  },
  chipActive: { backgroundColor: tokens.color.surface.inverse },
  boxWrap: { alignItems: 'center', gap: tokens.space[2] },
  boxRow: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[2] },
  graphWrap: { alignItems: 'center', gap: tokens.space[3] },
  graphCard: {
    alignItems: 'center',
    gap: tokens.space[2],
    padding: tokens.space[3],
    borderRadius: tokens.radius.lg,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
  },
  chips: { flexDirection: 'row', gap: tokens.space[2], flexWrap: 'wrap', justifyContent: 'center' },
});
