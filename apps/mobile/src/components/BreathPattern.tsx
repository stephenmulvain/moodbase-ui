import Svg, { Circle, Path } from 'react-native-svg';

import { curvePath } from '../breathe/curve';
import type { Exercise } from '../breathe/exercises';
import { tokens } from '../theme/tokens';

const ink = tokens.color.icon.default;

/** Figma › Breath pattern: a small picture of the rhythm (rises in, flat on hold, falls out). */
export function BreathPattern({ exercise, size = 48 }: { exercise: Exercise; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessible={false}>
      {exercise.shape === 'box' ? (
        <>
          <Path
            d="M10 38V10h28v28H10"
            stroke={ink}
            strokeWidth={3}
            fill="none"
            strokeLinejoin="round"
          />
          <Circle cx={10} cy={38} r={4} fill={ink} />
        </>
      ) : exercise.shape === 'circle' ? (
        <>
          <Circle
            cx={24}
            cy={24}
            r={18}
            stroke={ink}
            strokeWidth={2}
            strokeDasharray="3 3"
            fill="none"
          />
          <Circle
            cx={24}
            cy={24}
            r={11}
            stroke={ink}
            strokeWidth={3}
            fill={tokens.color.mood.low}
          />
        </>
      ) : (
        <Path
          d={curvePath(exercise, { x: 6, y: 10, width: 36, height: 28 })}
          stroke={ink}
          strokeWidth={3}
          fill="none"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}
    </Svg>
  );
}
