import { router, useLocalSearchParams } from 'expo-router';
import {
  Check,
  Clock,
  ListOrdered,
  MessageCircle,
  Pencil,
  Phone,
  PhoneCall,
  Play,
  X,
} from 'lucide-react-native';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { IconButton } from '../../components/IconButton';
import { MoodFace } from '../../components/MoodFace';
import { PillButton } from '../../components/PillButton';
import { PlanSectionRow } from '../../components/SafetyPlanParts';
import { SupportNow } from '../../components/SupportNow';
import { needsSupportNow } from '../../checkIn/feelings';
import { localDay, reflectionFor } from '../../checkIn/reflection';
import { ReflectionCard } from '../../components/ReflectionCard';
import { Text } from '../../components/Text';
import { moods } from '../../mood';
import { useCheckInDraft } from '../../state/checkInDraft';
import { useCheckIns } from '../../state/checkIns';
import { useSafetyPlan } from '../../state/safetyPlan';
import { useSettings } from '../../state/settings';
import { withName } from '../../settings/types';
import { tint } from '../../theme/color';
import { hardShadow } from '../../theme/shadow';
import { tokens } from '../../theme/tokens';

/** Check-in step 3, the result (Figma: Check-in – Saved). */
export default function Saved() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { checkIns, daysCheckedIn, update } = useCheckIns();
  const { load } = useCheckInDraft();
  const { hasPlan } = useSafetyPlan();
  const { settings, save: saveSettings } = useSettings();
  const insets = useSafeAreaInsets();
  const checkIn = checkIns.find((c) => c.id === id);
  if (!checkIn) return null;

  const mood = moods[checkIn.mood];
  // "Suicidal thoughts" leads with 988 and the safety plan, whatever face was picked.
  const supportNow = needsSupportNow(checkIn.feelings);
  const needsSupport = checkIn.mood <= 2 || supportNow;
  const today = localDay(new Date());
  // Rules-based, from this entry only; null after "Suicidal thoughts" (support comes first).
  const reflection = settings.reflectionsHiddenOn === today ? null : reflectionFor(checkIn);
  const saveNote = async (note: string) => {
    const { id: _id, createdAt: _createdAt, ...entry } = checkIn;
    await update(checkIn.id, { ...entry, note });
  };
  const notNow = () => void saveSettings({ ...settings, reflectionsHiddenOn: today });
  const days = `${String(daysCheckedIn)} ${daysCheckedIn === 1 ? 'day' : 'days'}`;

  const edit = () => {
    load({
      editingId: checkIn.id,
      mood: checkIn.mood,
      areas: Object.fromEntries(checkIn.areas.map((a) => [a.area, a])),
      factors: checkIn.factors ?? {},
      feelings: checkIn.feelings ?? [],
      note: checkIn.note ?? '',
    });
    router.replace('/check-in');
  };
  const home = () => router.dismissTo('/');

  return (
    <View style={[styles.page, { paddingTop: insets.top + tokens.space[2] }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <IconButton icon={X} accessibilityLabel="Close" onPress={home} />

        <View
          style={styles.hero}
          accessible
          accessibilityLabel={`Saved. You're feeling ${mood.label}`}
        >
          <View style={[styles.ring, ring(172), { backgroundColor: mood.color }]} />
          <View style={[styles.ring, ring(131), { backgroundColor: tint(mood.color, 0.08) }]} />
          <View style={{ zIndex: 1 }}>
            <MoodFace mood={checkIn.mood} size={100} accessible={false} />
          </View>
          <View style={[styles.tick, hardShadow('s', 1.5)]}>
            <Check size={22} color={tokens.color.icon.default} strokeWidth={2.5} />
          </View>
        </View>

        <View>
          <Text variant="displayXl" style={styles.center} accessibilityRole="header">
            {mood.label}
          </Text>
          <View style={styles.describeRow}>
            <Text variant="bodyS" tone="secondary" style={{ flex: 1 }}>
              {mood.description}
            </Text>
            <PillButton
              label="Edit"
              icon={Pencil}
              accessibilityHint="Change this check-in"
              onPress={edit}
            />
          </View>
        </View>

        <Text variant="bodyXl" tone="secondary" style={styles.center}>
          Thanks for checking in{withName(settings.name)}. That’s {days} of looking after yourself.
        </Text>

        {needsSupport && (
          <>
            {supportNow && <SupportNow />}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Take a breath. Box breathing, 2 to 4 minutes"
              onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: 'box' } })}
              style={({ pressed }) => [styles.card, hardShadow('m', 1.5, pressed)]}
            >
              <View style={styles.pattern}>
                <BoxPattern />
              </View>
              <View style={{ flex: 1, gap: tokens.space[1] }}>
                <Text variant="headingS">Take a breath</Text>
                <Text variant="caption" tone="secondary">
                  A steady rhythm. Go at your own pace.
                </Text>
                <View style={styles.meta}>
                  <Clock size={14} color={tokens.color.text.secondary} />
                  <Text variant="labelXs" tone="secondary">
                    2–4 min
                  </Text>
                  <View style={styles.rhythm}>
                    <Text variant="labelS">4 · 4 · 4 · 4</Text>
                  </View>
                </View>
              </View>
              <View style={styles.play}>
                <Play size={22} color={tokens.color.icon.default} />
              </View>
            </Pressable>

            {!supportNow && (
              <View style={[styles.card, styles.talk, hardShadow('m', 1.5)]}>
                <View style={styles.talkRow}>
                  <View style={styles.talkIcon}>
                    <PhoneCall size={22} color={tokens.color.icon.default} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text variant="labelM">Do you want to talk?</Text>
                    <Text variant="caption" tone="secondary">
                      Call or text 988, free and any time. You’re not alone.
                    </Text>
                  </View>
                </View>
                <View style={styles.talkActions}>
                  <PillButton
                    label="Call 988"
                    icon={Phone}
                    accessibilityLabel="Call 988, the Suicide and Crisis Lifeline"
                    onPress={() => void Linking.openURL('tel:988')}
                  />
                  <PillButton
                    label="Text 988"
                    icon={MessageCircle}
                    accessibilityLabel="Text 988, the Suicide and Crisis Lifeline"
                    onPress={() => void Linking.openURL('sms:988')}
                  />
                </View>
              </View>
            )}

            <PlanSectionRow
              icon={ListOrdered}
              title="My safety plan"
              summary={hasPlan ? 'Your steps for a hard day' : 'Make a plan for days like this'}
              onPress={() => router.push('/safety-plan')}
            />
          </>
        )}

        {reflection && (
          <ReflectionCard
            reflection={reflection}
            note={checkIn.note ?? ''}
            onSaveNote={saveNote}
            onNotNow={notNow}
          />
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + tokens.space[4] }]}>
        <Button label="Back to Home" onPress={home} />
      </View>
    </View>
  );
}

/** Box-breathing rhythm picture: a square traced from the bottom-left corner. */
function BoxPattern() {
  return (
    <Svg width={48} height={48} viewBox="0 0 48 48" accessible={false}>
      <Path d="M10 38V10h28v28H10" stroke={tokens.color.icon.default} strokeWidth={3} fill="none" />
      <Circle cx={10} cy={38} r={4} fill={tokens.color.icon.default} />
    </Svg>
  );
}

const ring = (d: number) => ({ width: d, height: d, borderRadius: d / 2 });

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: tokens.color.surface.muted },
  content: {
    paddingHorizontal: tokens.space[6],
    paddingBottom: tokens.space[6],
    gap: tokens.space[3],
  },
  center: { textAlign: 'center' },
  hero: { height: 172, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute' },
  tick: {
    position: 'absolute',
    zIndex: 2,
    left: '50%',
    marginLeft: 40,
    top: 115,
    width: 41,
    height: 41,
    borderRadius: tokens.radius.full,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.action.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  describeRow: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[3] },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[3],
    padding: tokens.space[4],
    borderRadius: tokens.radius.xl,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
  },
  pattern: {
    width: 64,
    height: 64,
    borderRadius: tokens.radius.lg,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[1] },
  rhythm: {
    marginLeft: tokens.space[1],
    paddingHorizontal: tokens.space[2],
    paddingVertical: 2,
    borderRadius: tokens.radius.full,
    backgroundColor: tokens.color.surface.muted,
  },
  play: {
    width: 44,
    height: 44,
    borderRadius: tokens.radius.full,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  talk: { flexDirection: 'column', alignItems: 'stretch' },
  talkRow: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  talkIcon: {
    width: 40,
    height: 40,
    borderRadius: tokens.radius.full,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  talkActions: { flexDirection: 'row', gap: tokens.space[2], paddingLeft: 53 },
  footer: { paddingHorizontal: tokens.space[6], paddingTop: tokens.space[3] },
});
