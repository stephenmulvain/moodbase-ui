import {
  Briefcase,
  HeartPulse,
  Heart,
  House,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react-native';

import type { AreaKey } from './state/checkIns';

interface Area {
  key: AreaKey;
  label: string;
  icon: LucideIcon;
  /** Follow-up shown when the area was tough. Each area asks its own question (spec §6.2 copy fix). */
  question: string;
  tags: string[];
}

/**
 * "How did today go?" areas. Partner tags are from Figma; the others are first drafts
 * to review before launch.
 */
export const areas: Area[] = [
  {
    key: 'partner',
    label: 'Partner',
    icon: Heart,
    question: 'What happened with your partner?',
    tags: ['Argument', 'Felt distant', 'Good talk'],
  },
  {
    key: 'home',
    label: 'Home',
    icon: House,
    question: 'What happened at home?',
    tags: ['Chores piled up', 'Noisy', 'Felt alone'],
  },
  {
    key: 'work',
    label: 'Work',
    icon: Briefcase,
    question: 'What happened at work?',
    tags: ['Too much on', 'Hard conversation', 'Felt stuck'],
  },
  {
    key: 'friends',
    label: 'Friends',
    icon: Users,
    question: 'What happened with friends?',
    tags: ['Felt left out', 'Disagreement', 'Missed them'],
  },
  {
    key: 'health',
    label: 'Health',
    icon: HeartPulse,
    question: 'What happened with your health?',
    tags: ['Pain', 'Tired', 'Felt unwell'],
  },
  {
    key: 'money',
    label: 'Money',
    icon: Wallet,
    question: 'What happened with money?',
    tags: ['Unexpected bill', 'Worried', 'Overspent'],
  },
];
