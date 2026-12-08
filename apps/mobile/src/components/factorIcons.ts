import {
  Cannabis,
  Coffee,
  Dumbbell,
  Flower2,
  Moon,
  Pill,
  Wine,
  type LucideIcon,
} from 'lucide-react-native';

import type { Factor } from '../settings/types';

/** One icon per tracked factor, shared by the check-in and Insights. */
export const factorIcons: Record<Factor, LucideIcon> = {
  sleep: Moon,
  meds: Pill,
  drinks: Wine,
  exercise: Dumbbell,
  meditation: Flower2,
  caffeine: Coffee,
  marijuana: Cannabis,
};
