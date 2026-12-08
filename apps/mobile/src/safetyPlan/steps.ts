import {
  HandHeart,
  HeartPlus,
  LifeBuoy,
  OctagonAlert,
  TrafficCone,
  Users,
  type LucideIcon,
} from 'lucide-react-native';

import type { ContactStepKey, StepKey, TextStepKey } from './types';

interface StepBase {
  key: StepKey;
  title: string;
  description: string;
  icon: LucideIcon;
  /** "Need ideas?" prompts from Figma (up to three). */
  prompts: string[];
  /** Short name used in My safety plan. */
  sectionTitle: string;
}

export interface TextStep extends StepBase {
  kind: 'text';
  key: TextStepKey;
  fieldLabel: string;
  placeholder: string;
  addLabel: string;
}

export interface ContactStep extends StepBase {
  kind: 'contacts';
  key: ContactStepKey;
  addLabel: string;
}

export type Step = TextStep | ContactStep;

/** The six steps, in order. Copy is from Figma › Safety plan flow. */
export const steps: Step[] = [
  {
    kind: 'text',
    key: 'warningSigns',
    title: 'My warning signs',
    sectionTitle: 'Warning signs',
    description: 'Thoughts, feelings or habits that tell you a hard time might be building.',
    icon: OctagonAlert,
    fieldLabel: 'Warning sign',
    placeholder: 'e.g. Skipping meals',
    addLabel: 'Add a sign',
    prompts: [
      'What’s going on when things start to feel like too much?',
      'How does your body feel before a hard moment? A racing heart, not sleeping or eating?',
      'What do you stop or start doing?',
    ],
  },
  {
    kind: 'text',
    key: 'copingStrategies',
    title: 'Things that help me cope',
    sectionTitle: 'Things that help me cope',
    description: 'Small things you can do on your own to feel a little safer when it starts.',
    icon: LifeBuoy,
    fieldLabel: 'Something that helps',
    placeholder: 'e.g. Walk around the block',
    addLabel: 'Add something',
    prompts: [
      'What helps you calm down for the next few minutes?',
      'What can you do on your own, right where you are?',
    ],
  },
  {
    kind: 'text',
    key: 'distractions',
    title: 'People and places that distract me',
    sectionTitle: 'People and places',
    description:
      'Somewhere to go or someone to be around that takes your mind off things for a while.',
    icon: HeartPlus,
    fieldLabel: 'Person or place',
    placeholder: 'e.g. Coffee with Sam',
    addLabel: 'Add a person or place',
    prompts: [
      'Where do you feel calm? A park, a café, the gym?',
      'Who is easy to be around?',
      'You don’t need to tell them what’s going on.',
    ],
  },
  {
    kind: 'contacts',
    key: 'peopleToAsk',
    title: 'People I can ask for help',
    sectionTitle: 'People I can ask',
    description:
      'People you trust to reach out to when things are hard. If you can, tell them ahead of time.',
    icon: HandHeart,
    addLabel: 'Add a person',
    prompts: [
      'Who can you talk to about what you’re going through?',
      'Who in your family or friends could you call in a crisis?',
    ],
  },
  {
    kind: 'contacts',
    key: 'professionals',
    title: 'Professionals and crisis lines',
    sectionTitle: 'Professionals',
    description:
      'People trained to help in a crisis. We’ve added the line for your country to start.',
    icon: Users,
    addLabel: 'Add a professional',
    prompts: [
      'Which professionals do you trust to be on your plan?',
      'Add urgent care, a crisis team or a local clinic.',
    ],
  },
  {
    kind: 'text',
    key: 'makingSafer',
    title: 'Making my space safer',
    sectionTitle: 'Making my space safer',
    description:
      'Small changes that put some distance between you and things that could hurt you on a hard day.',
    icon: TrafficCone,
    fieldLabel: 'Something I’ll do',
    placeholder: 'e.g. Put things away in a locked box',
    addLabel: 'Add another',
    prompts: [
      'Is there anything you could put away, lock up or ask someone to look after?',
      'Who could help you with this?',
    ],
  },
];
