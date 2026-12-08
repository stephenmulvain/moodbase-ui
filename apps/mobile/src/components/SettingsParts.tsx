import { router } from 'expo-router';
import { ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { hardShadow } from '../theme/shadow';
import { tokens } from '../theme/tokens';
import { IconButton } from './IconButton';
import { Text } from './Text';

const ink = tokens.color.border.strong;

/** Back button plus page title, as in Figma › Settings. */
export function SettingsHeader({ title }: { title?: string }) {
  return (
    <View style={styles.header}>
      <IconButton icon={ChevronLeft} accessibilityLabel="Back" onPress={() => router.back()} />
      {title && (
        <Text variant="displayL" accessibilityRole="header">
          {title}
        </Text>
      )}
    </View>
  );
}

/** Overline heading and its contents. */
export function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="overline" tone="secondary" style={styles.upper} accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

/** White card with the hard ink shadow; rows inside are split by hairlines. */
export function SettingsCard({ children }: { children: ReactNode }) {
  return <View style={[styles.card, hardShadow('s', 1.5)]}>{children}</View>;
}

export const SettingsDivider = () => <View style={styles.divider} />;

/** Figma › Switch. On is ink with a lime knob, so state doesn't rely on colour alone. */
export function Switch({ value }: { value: boolean }) {
  return (
    <View
      style={[
        styles.track,
        { backgroundColor: value ? tokens.color.surface.inverse : tokens.color.surface.card },
      ]}
    >
      <View
        style={[
          styles.knob,
          value
            ? { alignSelf: 'flex-end', backgroundColor: tokens.color.action.primary }
            : { alignSelf: 'flex-start', backgroundColor: tokens.color.surface.card },
        ]}
      />
    </View>
  );
}

/**
 * Figma › Settings row: icon, title, optional description, then a chevron or a switch. A row with
 * a switch is announced as a switch; the whole row is the touch target.
 */
export function SettingsRow({
  icon: Icon,
  title,
  description,
  onPress,
  switchValue,
  disabled,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  onPress: () => void;
  /** Set to show a switch instead of a chevron. */
  switchValue?: boolean;
  disabled?: boolean;
}) {
  const isSwitch = switchValue !== undefined;
  return (
    <Pressable
      accessibilityRole={isSwitch ? 'switch' : 'button'}
      accessibilityState={isSwitch ? { checked: switchValue, disabled } : { disabled }}
      accessibilityLabel={title}
      accessibilityHint={description}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { opacity: disabled ? 0.5 : pressed ? 0.7 : 1 }]}
    >
      <Icon size={22} color={tokens.color.icon.default} strokeWidth={2} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="labelM">{title}</Text>
        {description && (
          <Text variant="bodyS" tone="secondary">
            {description}
          </Text>
        )}
      </View>
      {isSwitch ? (
        <Switch value={switchValue} />
      ) : (
        <ChevronRight size={22} color={tokens.color.icon.default} />
      )}
    </Pressable>
  );
}

/** Soft note card, e.g. the privacy line at the foot of Settings. */
export function NoteCard({ children, tone }: { children: ReactNode; tone?: string }) {
  return (
    <View
      style={[
        styles.note,
        tone
          ? { backgroundColor: tone, borderColor: ink }
          : { borderColor: tokens.color.border.subtle },
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[3] },
  section: { gap: tokens.space[2] },
  upper: { textTransform: 'uppercase' },
  card: {
    borderRadius: tokens.radius.lg,
    borderColor: ink,
    backgroundColor: tokens.color.surface.card,
    overflow: 'hidden',
  },
  divider: { height: 1, backgroundColor: tokens.color.border.subtle },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[3],
    minHeight: 64,
    paddingVertical: tokens.space[3],
    paddingHorizontal: tokens.space[4],
  },
  track: {
    width: 48,
    height: 28,
    borderRadius: 14,
    borderWidth: tokens.borderWidth.default,
    borderColor: ink,
    padding: 2,
    justifyContent: 'center',
  },
  knob: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: tokens.borderWidth.default,
    borderColor: ink,
  },
  note: {
    gap: 4,
    padding: tokens.space[4],
    borderRadius: tokens.radius.md,
    borderWidth: tokens.borderWidth.default,
    backgroundColor: tokens.color.surface.card,
  },
});
