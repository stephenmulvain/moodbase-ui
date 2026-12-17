import { router } from 'expo-router';
import { BadgeQuestionMark, Lightbulb, Phone, type LucideIcon } from 'lucide-react-native';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import type { PlanContact } from '../safetyPlan/types';
import { hardShadow } from '../theme/shadow';
import { tokens } from '../theme/tokens';
import { PillButton } from './PillButton';
import { Text } from './Text';

/** Opens the Get help sheet. Always visible on safety plan screens (spec §6.7). */
export function GetHelpButton() {
  return (
    <PillButton
      label="Get help"
      icon={BadgeQuestionMark}
      onPress={() => router.push('/get-help')}
    />
  );
}

/** Figma › Progress stepper: done = ink, current = lime, upcoming = white. */
export function ProgressStepper({ current, total }: { current: number; total: number }) {
  return (
    <View
      style={styles.stepper}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${String(current)} of ${String(total)}`}
      accessibilityValue={{ min: 1, max: total, now: current }}
    >
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          style={[
            styles.segment,
            {
              backgroundColor:
                i + 1 < current
                  ? tokens.color.surface.inverse
                  : i + 1 === current
                    ? tokens.color.action.primary
                    : tokens.color.surface.card,
            },
          ]}
        />
      ))}
    </View>
  );
}

/** Figma › Prompt card: gentle "Need ideas?" prompts, up to three. */
export function PromptCard({ prompts }: { prompts: string[] }) {
  return (
    <View style={styles.prompt}>
      <View style={styles.promptHeader}>
        <Lightbulb size={24} color={tokens.color.icon.default} strokeWidth={2} />
        <Text variant="headingS" accessibilityRole="header">
          NEED IDEAS?
        </Text>
      </View>
      {prompts.slice(0, 3).map((prompt, i) => (
        <View key={prompt} style={styles.promptRow}>
          <View style={styles.number}>
            <Text variant="headingS">{String(i + 1)}</Text>
          </View>
          <Text variant="bodyM" style={{ flex: 1 }}>
            {prompt}
          </Text>
        </View>
      ))}
    </View>
  );
}

/** Figma › Contact row: a person or service on the plan. The call button dials directly. */
export function ContactRow({
  contact,
  detail,
  showCall = true,
}: {
  contact: PlanContact;
  /** Second line; defaults to the phone number. */
  detail?: string;
  showCall?: boolean;
}) {
  const initial = /\d/.test(contact.name.charAt(0))
    ? contact.name.slice(0, 3)
    : contact.name.charAt(0).toUpperCase();
  return (
    <View style={[styles.contact, hardShadow('s', 1.5)]}>
      <View style={styles.avatar}>
        <Text variant="labelM" numberOfLines={1}>
          {initial}
        </Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="headingS" numberOfLines={1}>
          {contact.name}
        </Text>
        <Text variant="bodyS" tone="secondary">
          {detail ?? contact.phone}
        </Text>
      </View>
      {showCall && contact.phone ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Call ${contact.name}`}
          onPress={() => void Linking.openURL(`tel:${contact.phone.replace(/[^\d+]/g, '')}`)}
          style={({ pressed }) => [styles.call, { opacity: pressed ? 0.7 : 1 }]}
        >
          <Phone size={20} color={tokens.color.icon.default} strokeWidth={2} />
        </Pressable>
      ) : null}
    </View>
  );
}

/** Figma › Plan section row: one step of the saved plan, summarised. */
export function PlanSectionRow({
  number,
  icon: Icon,
  title,
  summary,
  onPress,
}: {
  /** Step number (1–6) on My safety plan. */
  number?: number;
  /** Used instead of a number for the "My safety plan" shortcut (Home, Saved, Get help). */
  icon?: LucideIcon;
  title: string;
  summary: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={[number === undefined ? '' : `${String(number)}.`, `${title}.`, summary]
        .filter(Boolean)
        .join(' ')}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.section, { opacity: pressed ? 0.75 : 1 }]}
    >
      <View style={styles.sectionNumber}>
        {Icon ? (
          <Icon size={22} color={tokens.color.icon.default} strokeWidth={2.25} />
        ) : (
          <Text variant="headingS">{String(number)}</Text>
        )}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="labelM">{title}</Text>
        <Text variant="bodyS" tone="secondary">
          {summary}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stepper: { flexDirection: 'row', gap: 6 },
  segment: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
  },
  prompt: {
    gap: 10,
    paddingHorizontal: tokens.space[4],
    paddingVertical: 14,
    borderRadius: 18,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.mood.neutral,
  },
  promptHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  promptRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  number: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[3],
    paddingLeft: 14,
    paddingRight: tokens.space[3],
    paddingVertical: tokens.space[3],
    borderRadius: tokens.radius.md,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.mood.content,
    alignItems: 'center',
    justifyContent: 'center',
  },
  call: {
    width: tokens.size.touchTarget,
    height: tokens.size.touchTarget,
    borderRadius: tokens.radius.full,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.action.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[3],
    paddingHorizontal: 14,
    paddingVertical: tokens.space[3],
    borderRadius: tokens.radius.md,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
  },
  sectionNumber: {
    width: 51,
    height: 51,
    borderRadius: 26,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.action.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
