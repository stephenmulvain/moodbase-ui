/**
 * Onboarding artwork, rebuilt from Figma › Flows › Onboarding. Vector parts (hand, speech bubble,
 * person, sunburst, sparkles) use the paths exported from Figma; faces use <MoodFace>. Each scene is
 * drawn at the Figma size (354 wide) and scaled to fit the screen.
 */
import {
  ArrowDown,
  ArrowUp,
  EyeOff,
  KeyRound,
  MegaphoneOff,
  Moon,
  Pill,
  Smartphone,
  Sun,
  Users,
  type LucideIcon,
} from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View, useWindowDimensions, type ViewStyle } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { moods, type MoodLevel } from '../../mood';
import { useDatabase } from '../../state/database';
import { tokens } from '../../theme/tokens';
import { MoodFace } from '../MoodFace';
import { Text } from '../Text';

const INK = '#171717';

/** Figma rotation is anticlockwise; React Native's is clockwise. */
const turn = (figmaDegrees: number): { rotate: `${number}deg` } => ({
  rotate: `${-figmaDegrees}deg`,
});

/** Places a box of size w×h centred on (cx, cy), optionally rotated (Figma degrees). */
function at(cx: number, cy: number, w: number, h: number, figmaRotation = 0): ViewStyle {
  return {
    position: 'absolute',
    left: cx - w / 2,
    top: cy - h / 2,
    width: w,
    height: h,
    transform: [turn(figmaRotation)],
  };
}

/** Draws children on a 354-wide Figma canvas, scaled down on narrow phones. */
export function Scene({
  width = 354,
  height,
  children,
}: {
  width?: number;
  height: number;
  children: ReactNode;
}) {
  const { width: screen } = useWindowDimensions();
  const scale = Math.min(1, (screen - tokens.space[6] * 2) / width);
  return (
    <View
      style={{ width: width * scale, height: height * scale, alignSelf: 'center' }}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      <View
        style={{
          width,
          height,
          transform: [
            { translateX: (width * scale - width) / 2 },
            { translateY: (height * scale - height) / 2 },
            { scale },
          ],
        }}
      >
        {children}
      </View>
    </View>
  );
}

/** Figma › Doodle layer: faint mood faces tiled behind every onboarding screen. */
export function DoodleWallpaper() {
  const { height } = useWindowDimensions();
  const rows = Math.ceil((height + 20) / 68) + 1;
  const faces: ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 6; c++) {
      const mood = (((2 * r + c) % 5) + 1) as MoodLevel;
      faces.push(
        <View
          key={`${String(r)}-${String(c)}`}
          style={{
            position: 'absolute',
            left: (r % 2 === 0 ? -20 : 16) + c * 72,
            top: -10 + r * 68,
            transform: [turn(c % 2 === 0 ? -12 : 12)],
          }}
        >
          <MoodFace mood={mood} size={44} accessible={false} />
        </View>,
      );
    }
  }
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { opacity: 0.056, overflow: 'hidden' }]}
      importantForAccessibility="no-hide-descendants"
    >
      {faces}
    </View>
  );
}

const sparkleColours = {
  yellow: '#FFD84D',
  green: '#6CEF00',
  pink: '#FFB3B3',
  white: '#FFFFFF',
  cyan: '#66FCFF',
} as const;

function Sparkle({
  colour,
  x,
  y,
  size,
  rotation = 0,
}: {
  colour: keyof typeof sparkleColours;
  x: number;
  y: number;
  size: number;
  rotation?: number;
}) {
  const a = size * 0.3586;
  const b = size * 0.6414;
  const m = size / 2;
  const d = `M${m} 0L${b} ${a}L${size} ${m}L${b} ${b}L${m} ${size}L${a} ${b}L0 ${m}L${a} ${a}Z`;
  return (
    <Svg
      width={size}
      height={size}
      viewBox={`-1 -1 ${size + 2} ${size + 2}`}
      style={{ position: 'absolute', left: x, top: y, transform: [turn(rotation)] }}
    >
      <Path
        d={d}
        fill={sparkleColours[colour]}
        stroke={INK}
        strokeWidth={size * 0.055}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function Glow({ x, y }: { x: number; y: number }) {
  return (
    <View
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: 300,
        height: 300,
        borderRadius: 150,
        backgroundColor: 'rgba(255,255,255,0.55)',
      }}
    />
  );
}

/** Figma › Face (Size=M): a plain face on its mood colour, in a ringed disc with a hard shadow. */
function FaceDisc({
  mood,
  size,
  cx,
  cy,
  rotation,
}: {
  mood: MoodLevel;
  size: number;
  cx: number;
  cy: number;
  rotation: number;
}) {
  return (
    <View
      style={[
        at(cx, cy, size, size, rotation),
        {
          borderRadius: size / 2,
          backgroundColor: moods[mood].color,
          borderWidth: 2.2,
          borderBottomWidth: 2.2 + 3.3,
          borderColor: INK,
          alignItems: 'center',
          justifyContent: 'center',
        },
      ]}
    >
      <MoodFace mood={mood} size={size * 0.78} accessible={false} />
    </View>
  );
}

// ─── 1 Welcome ────────────────────────────────────────────────────────────────

const HAND =
  'M21.6388 90.1023C14.734 77.2279 8.98832 53.9881 7.10314 45.8506C6.68265 44.0355 7.24321 42.1459 8.56067 40.8285L9.20196 40.1872C10.5815 38.8076 12.7156 38.5267 14.4052 39.5021C15.3953 40.0738 16.1177 41.0153 16.4136 42.1195L22.6073 65.2347C22.9318 66.4455 24.3165 67.0191 25.4021 66.3923C26.1494 65.9609 26.5138 65.0813 26.2905 64.2478L16.1789 26.5108C15.6676 24.6028 16.2131 22.5669 17.6099 21.1701C19.3794 19.4006 22.1168 19.0402 24.284 20.2915L24.4162 20.3678C25.7319 21.1274 26.6919 22.3785 27.0851 23.8459L36.1889 57.8218C36.5474 59.1599 38.0776 59.7937 39.2773 59.1011C40.1032 58.6243 40.5058 57.6523 40.259 56.7312L30.0719 18.7125C29.5958 16.9356 30.1038 15.0397 31.4045 13.7389C33.0524 12.091 35.6017 11.7554 37.6199 12.9206L37.8292 13.0415C39.0842 13.766 39.9999 14.9595 40.375 16.3592L49.77 51.4219C50.1576 52.8685 51.812 53.5538 53.109 52.805C54.0018 52.2895 54.4371 51.2387 54.1702 50.2429L46.3379 21.0123C45.8186 19.0741 46.3727 17.006 47.7916 15.5871C49.2106 14.1681 51.2787 13.614 53.2169 14.1334C55.1552 14.6527 56.6692 16.1667 57.1885 18.1049L69.1607 62.7857C69.6111 64.4667 71.966 64.5483 72.5317 62.9025L77.5907 50.6338C78.2428 49.0523 79.5945 47.865 81.2468 47.4222C83.1423 46.9143 85.1665 47.458 86.554 48.8456C87.8958 50.1874 88.453 52.1277 88.0256 53.9764L78.4683 95.3132C77.9454 97.5748 76.7208 99.6159 74.8808 101.031C71.0302 103.993 63.8694 109.017 57.8406 110.529C51.796 112.045 43.1289 110.973 38.217 110.135C35.7614 109.716 33.6003 108.336 32.1248 106.329C29.4397 102.676 24.9594 96.2936 21.6388 90.1023Z';
const HAND_CREASE =
  'M71.3527 62.4908L71.019 62.5802C70.7398 62.6551 70.4496 62.637 70.1683 62.5706C64.6027 61.2578 45.7869 68.2171 41.8883 83.8238';
const BUBBLE =
  'M22 4H108C120 4 126 10 126 22V48C126 60 120 66 108 66H86L98 82L70 66H22C10 66 4 60 4 48V22C4 10 10 4 22 4Z';
const HI =
  'M63.18 21.96C63.61 21.96 64 21.97 64.34 22L65.26 45.8C64.87 45.86 64.45 45.91 64 45.93C63.57 45.95 63.14 45.97 62.71 45.97H61.48C61.1 45.97 60.77 45.98 60.5 46H60.46C60.35 45.25 60.27 44.48 60.23 43.69C60.2 42.87 60.18 42.07 60.16 41.27C60.16 40.48 60.15 39.69 60.12 38.89C60.1 38.1 60.04 37.34 59.95 36.62L59.92 36.58C59.26 36.47 58.6 36.41 57.95 36.41C57.29 36.41 56.63 36.49 55.98 36.65C55.91 37.44 55.87 38.23 55.87 39C55.9 39.77 55.92 40.54 55.94 41.31C55.96 42.08 55.96 42.84 55.94 43.59C55.94 44.31 55.88 45.04 55.77 45.76C55.5 45.92 55.14 46 54.68 46C54.23 46 53.78 45.98 53.32 45.93C52.87 45.89 52.44 45.85 52.03 45.83C51.65 45.81 51.35 45.85 51.15 45.97C51.1 45.33 51.05 44.47 50.98 43.38C50.93 42.27 50.89 41.04 50.84 39.68C50.8 38.29 50.75 36.83 50.71 35.29C50.68 33.75 50.66 32.21 50.64 30.67C50.61 29.1 50.6 27.61 50.6 26.18C50.63 24.73 50.65 23.42 50.67 22.27V22.23H50.77C51.11 22.3 51.46 22.32 51.83 22.3C52.21 22.28 52.59 22.26 52.95 22.23C53.33 22.21 53.71 22.2 54.07 22.2C54.43 22.2 54.77 22.25 55.09 22.34C55.3 23.9 55.4 25.42 55.4 26.89C55.4 28.37 55.53 29.83 55.81 31.28H55.84C56.41 31.41 57.02 31.46 57.68 31.41C58.33 31.35 58.94 31.29 59.51 31.24H59.55C59.68 29.68 59.75 28.22 59.75 26.86C59.77 25.5 59.75 24 59.68 22.37C59.95 22.28 60.28 22.2 60.67 22.13C61.08 22.06 61.49 22.02 61.93 22C62.36 21.95 62.78 21.94 63.18 21.96ZM69.78 28.9C70.3 28.92 70.93 28.92 71.65 28.9H72.23V29C72.21 31.74 72.15 34.54 72.06 37.4C71.99 40.25 72.04 43.05 72.19 45.8C72.08 45.93 71.8 46 71.34 46C70.89 46.02 70.39 46.02 69.85 46C69.33 46 68.83 45.99 68.35 45.97C67.88 45.94 67.56 45.95 67.4 46C67.51 44.57 67.56 43.12 67.54 41.65C67.54 40.17 67.51 38.71 67.47 37.26C67.42 35.81 67.4 34.38 67.4 32.98C67.4 31.55 67.47 30.17 67.6 28.83V28.8C67.7 28.77 67.84 28.77 68.05 28.8C68.27 28.82 68.44 28.83 68.56 28.83C68.85 28.85 69.26 28.88 69.78 28.9ZM67.5 24.14C67.46 23.41 67.45 22.53 67.47 21.49L72.09 21.59V22.34C72.12 22.68 72.13 23.06 72.13 23.49C72.15 23.9 72.16 24.33 72.16 24.78C72.18 25.21 72.19 25.6 72.19 25.94C72.1 26.08 71.89 26.17 71.55 26.21C71.23 26.26 70.85 26.28 70.39 26.28C69.96 26.26 69.5 26.23 69 26.21C68.5 26.17 68.04 26.16 67.6 26.18C67.6 25.52 67.57 24.84 67.5 24.14ZM77.67 45.93H77.6L75.05 45.97C74.98 45.97 74.95 45.82 74.95 45.52C74.95 45.23 74.96 44.88 74.98 44.47C75.01 44.04 75.04 43.6 75.09 43.14C75.13 42.69 75.15 42.31 75.15 41.99V41.95C75.43 41.84 75.73 41.77 76.07 41.75C76.41 41.73 76.76 41.73 77.13 41.75C77.51 41.77 77.88 41.81 78.25 41.85C78.61 41.87 78.96 41.89 79.3 41.89C79.28 42.52 79.26 43.2 79.23 43.93C79.21 44.63 79.2 45.31 79.2 45.97H78.96C78.69 45.97 78.46 45.97 78.28 45.97C78.12 45.94 77.92 45.93 77.67 45.93ZM74.78 26.72C74.8 25.2 74.86 23.67 74.95 22.13H75.05C75.64 22.09 76.32 22.02 77.09 21.93C77.88 21.84 78.6 21.88 79.23 22.06C79.19 24.97 79.14 27.97 79.1 31.07C79.07 34.16 79.13 37.15 79.27 40.05C78.68 40.12 77.96 40.16 77.13 40.19C76.29 40.19 75.54 40.2 74.88 40.22H74.85C74.87 38.72 74.87 37.23 74.85 35.73C74.85 34.24 74.84 32.74 74.81 31.24C74.79 29.75 74.78 28.24 74.78 26.72Z';

export function HelloScene() {
  return (
    <Scene height={340}>
      <Glow x={27} y={50} />
      <Svg width={102} height={119} style={{ position: 'absolute', left: -16, top: 159 }}>
        <Path d={HAND} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
        <Path d={HAND_CREASE} stroke={INK} strokeWidth={3} fill="none" />
      </Svg>
      <View style={at(176.5, 199.5, 152, 152, -6)}>
        <MoodFace mood={4} size={152} accessible={false} />
      </View>
      <Sparkle colour="yellow" x={277} y={93} size={56} />
      <Sparkle colour="green" x={58} y={270} size={14} />
      <Svg width={130} height={88} style={{ position: 'absolute', left: 4, top: 64 }}>
        <Path d={BUBBLE} fill={INK} transform="translate(0 4)" />
        <Path d={BUBBLE} fill="#FFFFFF" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <Path d={HI} fill={INK} />
      </Svg>
      <Sparkle colour="pink" x={298} y={248} size={30} rotation={-29} />
    </Scene>
  );
}

const promises: { icon: LucideIcon; label: string; colour: string; rotation: number; y: number }[] =
  [
    { icon: KeyRound, label: 'Encrypted', colour: tokens.color.mood.content, rotation: -6, y: 0 },
    {
      icon: MegaphoneOff,
      label: 'No ads, ever',
      colour: tokens.color.mood.happy,
      rotation: 3,
      y: 4,
    },
    {
      icon: EyeOff,
      label: 'Only you can read it',
      colour: tokens.color.mood.low,
      rotation: -4,
      y: 0,
    },
  ];

/** Figma › Promise stickers: three tilted cards that overlap the bottom of the illustration. */
export function PromiseStickers() {
  // Only promise encryption when this build really encrypts (not in Expo Go or the browser).
  const { encrypted } = useDatabase();
  const shown = promises.map((p) =>
    p.label === 'Encrypted' && !encrypted
      ? { ...p, icon: Smartphone, label: 'Stays on your phone' }
      : p,
  );
  return (
    <View style={styles.promises}>
      {shown.map(({ icon: Icon, label, colour, rotation, y }) => (
        <View
          key={label}
          accessible
          accessibilityLabel={label}
          style={[
            styles.promise,
            { backgroundColor: colour, marginTop: y, transform: [turn(rotation)] },
          ]}
        >
          <View style={styles.promiseIcon}>
            <Icon size={28} color={INK} strokeWidth={2} />
          </View>
          <Text variant="headingS" style={styles.promiseLabel}>
            {label}
          </Text>
        </View>
      ))}
    </View>
  );
}

// ─── 3 Check in in seconds ────────────────────────────────────────────────────

const NECK =
  'M3.14877 12.5075C3.91145 5.39402 9.9147 0 17.069 0H36.6342C43.4761 0 49.3158 4.94515 50.4429 11.6935L55.0834 39.4758C56.4808 47.8421 50.1766 55.5192 41.6983 55.7759L14.4254 56.6015C5.93682 56.8585 -0.823745 49.5596 0.0815853 41.1155L3.14877 12.5075Z';
const QUESTION =
  'M79.268 105.052V103.804L79.476 99.852C79.8227 97.6333 80.2387 95.5187 80.724 93.508C81.2787 91.428 82.2147 89.4173 83.532 87.476C84.2947 86.02 85.4387 84.3213 86.964 82.38C88.5587 80.3693 89.9107 78.3933 91.02 76.452C92.1293 74.5107 92.6493 72.708 92.58 71.044C92.5107 69.38 91.228 68.0973 88.732 67.196C87.1373 66.5027 85.8893 66.364 84.988 66.78C84.156 67.1267 83.428 67.716 82.804 68.548C82.18 69.3107 81.5907 70.1427 81.036 71.044C80.4813 71.9453 79.7533 72.5693 78.852 72.916C76.7027 73.124 74.5533 73.1587 72.404 73.02C70.324 72.8813 68.244 72.7773 66.164 72.708V72.604C66.3027 69.9693 66.892 67.404 67.932 64.908C68.972 62.3427 70.3933 60.0547 72.196 58.044C73.9987 56.0333 76.1133 54.404 78.54 53.156C80.9667 51.8387 83.6707 51.1107 86.652 50.972C89.8413 50.6947 92.8573 51.0067 95.7 51.908C98.612 52.8093 101.108 54.196 103.188 56.068C105.337 57.94 106.967 60.1933 108.076 62.828C109.185 65.4627 109.567 68.3053 109.22 71.356C108.943 73.5747 108.353 75.5853 107.452 77.388C106.551 79.1907 105.511 80.8547 104.332 82.38C103.223 83.9053 102.148 85.1533 101.108 86.124C100.137 87.0253 99.132 88.1693 98.092 89.556C96.636 91.5667 95.5267 93.5773 94.764 95.588C94.0707 97.5987 93.4813 99.8173 92.996 102.244C92.8573 102.799 92.7187 103.388 92.58 104.012C92.4413 104.636 92.4413 105.225 92.58 105.78V105.884C90.4307 106.161 88.2813 106.231 86.132 106.092C84.052 105.953 81.9373 105.953 79.788 106.092H79.684C79.4067 105.815 79.268 105.468 79.268 105.052ZM91.644 124.5H91.436L79.684 124.396H79.372C79.2333 123.633 79.1293 122.663 79.06 121.484V117.948C79.1293 116.769 79.164 115.66 79.164 114.62C79.2333 113.58 79.268 112.817 79.268 112.332C79.9613 112.055 80.932 111.847 82.18 111.708C83.4973 111.569 84.8147 111.5 86.132 111.5C87.4493 111.5 88.6627 111.569 89.772 111.708C90.9507 111.777 91.7827 111.916 92.268 112.124C92.268 112.193 92.2333 112.783 92.164 113.892C92.0947 114.932 92.0253 116.145 91.956 117.532C91.8867 118.919 91.8173 120.271 91.748 121.588C91.6787 122.905 91.644 123.807 91.644 124.292V124.5Z';

export function HowAreYouScene() {
  return (
    <Scene height={340}>
      <Glow x={27} y={20} />
      <Svg width={354} height={260} style={{ position: 'absolute', left: 0, top: 209 }}>
        <Path
          d="M36 260C36 260 36 188 36 150C36 112 66 86 112 76L150 68C162 84 192 84 204 68L242 76C288 86 318 112 318 150C318 188 318 260 318 260H36Z"
          fill="#FFFFFF"
          stroke={INK}
          strokeWidth={3}
          strokeLinejoin="round"
        />
        <Path
          d="M150 68C162 84 192 84 204 68M86.5371 150L96 260M264.621 150L258 260"
          stroke={INK}
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M134.955 71.3413C141.435 80.6565 160.045 92.8471 177.784 92.6041C195.524 92.3611 210.387 81.1627 215.754 71.3413"
          stroke={INK}
          strokeWidth={2}
          fill="none"
        />
      </Svg>
      <Svg width={59} height={60} style={{ position: 'absolute', left: 149, top: 241 }}>
        <Path d={NECK} fill="#FFFFFF" stroke={INK} strokeWidth={3} transform="translate(1.5 1.5)" />
      </Svg>
      <Svg width={176} height={176} style={{ position: 'absolute', left: 89, top: 82 }}>
        <Rect x={3} y={3} width={170} height={170} rx={85} fill="#FFFFFF" fillOpacity={0.92} />
        <Rect
          x={3}
          y={3}
          width={170}
          height={170}
          rx={85}
          stroke="#8A8A8A"
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray="10 9"
          fill="none"
        />
        <Path d={QUESTION} fill={INK} />
      </Svg>
      <FaceDisc mood={2} size={80} cx={58} cy={268} rotation={8} />
      <FaceDisc mood={1} size={84} cx={33} cy={90} rotation={-12} />
      <FaceDisc mood={4} size={92} cx={319.5} cy={99.5} rotation={10} />
      <FaceDisc mood={5} size={96} cx={287} cy={280} rotation={-8} />
      <FaceDisc mood={3} size={96} cx={194} cy={6} rotation={0} />
      <Sparkle colour="yellow" x={79} y={23} size={35} />
      <Sparkle colour="green" x={330} y={170} size={16} />
      <Sparkle colour="white" x={40} y={180} size={12} />
      <Sparkle colour="pink" x={300} y={-20} size={14} />
    </Scene>
  );
}

// ─── 4 Find your happy recipe ────────────────────────────────────────────────

const SUNBURST =
  'M108.236 0L121.977 31.9758L145.826 6.62812L147.802 41.3752L178.882 25.713L168.854 59.0405L203.417 54.9528L182.595 82.8408L216.472 90.8207L187.368 109.906L216.472 128.99L182.595 136.97L203.417 164.858L168.854 160.771L178.882 194.098L147.802 178.436L145.826 213.183L121.977 187.835L108.236 219.811L94.4945 187.835L70.6457 213.183L68.6696 178.436L37.5897 194.098L47.617 160.771L13.0546 164.858L33.8759 136.97L0 128.99L29.1036 109.906L0 90.8207L33.8759 82.8408L13.0546 54.9528L47.617 59.0405L37.5897 25.713L68.6696 41.3752L70.6457 6.62812L94.4945 31.9758L108.236 0Z';
const CONNECTORS = [
  'M79.13 45.72L120.83 97.39',
  'M237.4 45.72L191.71 98.41',
  'M70.34 230.36L129.43 180.42',
  'M242.67 230.36L183.61 180.42',
];

function Ingredient({
  icon: Icon,
  label,
  w,
  cx,
  cy,
  rotation,
}: {
  icon: LucideIcon;
  label: string;
  w: number;
  cx: number;
  cy: number;
  rotation: number;
}) {
  return (
    <View style={[at(cx, cy, w, 34, rotation), styles.ingredient]}>
      <Icon size={16} color={INK} strokeWidth={2} />
      <Text variant="labelXs" style={{ fontSize: 12.3 }}>
        {label}
      </Text>
    </View>
  );
}

export function HappyRecipeScene() {
  return (
    <Scene width={311} height={432}>
      <Svg width={220} height={222} style={{ position: 'absolute', left: 46, top: 25 }}>
        <Path
          d={SUNBURST}
          fill="#FFFFFF"
          stroke={INK}
          strokeWidth={1.76}
          strokeLinejoin="round"
          transform="translate(1.5 1)"
        />
      </Svg>
      <Svg width={311} height={387} style={{ position: 'absolute', left: 0, top: 0 }}>
        {CONNECTORS.map((d) => (
          <Path
            key={d}
            d={d}
            stroke={INK}
            strokeWidth={1.76}
            strokeLinecap="round"
            strokeDasharray="2 4"
          />
        ))}
      </Svg>
      <View style={{ position: 'absolute', left: 103, top: 84 }}>
        <MoodFace mood={5} size={106} accessible={false} />
      </View>
      <Ingredient icon={Moon} label="8h sleep" w={95} cx={52.5} cy={44} rotation={-8} />
      <Ingredient icon={Sun} label="Sunny walk" w={112} cx={252.5} cy={24.5} rotation={7} />
      <Ingredient icon={Users} label="Friends" w={88} cx={57.5} cy={233.5} rotation={6} />
      <Ingredient icon={Pill} label="Meds taken" w={114} cx={247.5} cy={249.5} rotation={-6} />
      <Text variant="displayL" style={[styles.plus, { left: 53 }]}>
        +
      </Text>
      <Text variant="displayL" style={[styles.plus, { left: 248 }]}>
        +
      </Text>
      <View style={[at(133.5, 332, 248, 97, -2), styles.aha]}>
        <View style={styles.ahaBadge}>
          <Text variant="labelXs" style={{ fontSize: 10.5 }}>
            ✦ Your happy recipe
          </Text>
        </View>
        <Text variant="headingL" style={{ fontSize: 23, lineHeight: 27 }}>
          Happiest after 7h+ sleep
        </Text>
        <View style={styles.ahaLine}>
          <ArrowUp size={14} color={INK} strokeWidth={2} />
          <Text variant="labelXs" tone="secondary" style={{ fontSize: 12.3 }}>
            Content or Happy on 10 of 12 days
          </Text>
        </View>
      </View>
      <View style={[at(190.5, 398, 266, 43, 5), styles.watch]}>
        <ArrowDown size={19} color={INK} strokeWidth={2} />
        <Text variant="labelM" style={{ fontSize: 16.3 }}>
          Watch out: rainy mornings
        </Text>
      </View>
      <Sparkle colour="yellow" x={35} y={97} size={16} />
      <Sparkle colour="cyan" x={274} y={91} size={14} />
      <Sparkle colour="pink" x={155} y={7} size={12} />
      <Sparkle colour="green" x={288} y={264} size={12} />
    </Scene>
  );
}

const styles = StyleSheet.create({
  promises: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: tokens.space[2],
    marginTop: -tokens.space[6],
  },
  promise: {
    width: 108,
    minHeight: 128,
    alignItems: 'center',
    gap: tokens.space[2],
    paddingTop: tokens.space[3],
    paddingHorizontal: tokens.space[2],
    paddingBottom: tokens.space[2],
    borderRadius: 24,
    borderWidth: 2,
    borderBottomWidth: 6,
    borderColor: INK,
  },
  promiseIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    borderColor: INK,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  promiseLabel: { textAlign: 'center', fontSize: 19, lineHeight: 20 },
  ingredient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: 999,
    borderWidth: 1.76,
    borderBottomWidth: 1.76 + 3.5,
    borderColor: INK,
    backgroundColor: '#FFFFFF',
  },
  plus: { position: 'absolute', top: 120, fontSize: 30, lineHeight: 35 },
  aha: {
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: 14,
    borderRadius: 17.6,
    borderWidth: 1.76,
    borderBottomWidth: 1.76 + 3.5,
    borderColor: INK,
    backgroundColor: '#FFFFFF',
  },
  ahaBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 0.9,
    borderColor: INK,
    backgroundColor: tokens.color.action.primary,
  },
  ahaLine: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  watch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 2.7,
    borderBottomWidth: 2.7 + 5.4,
    borderColor: INK,
    backgroundColor: tokens.color.mood.struggling,
  },
});
