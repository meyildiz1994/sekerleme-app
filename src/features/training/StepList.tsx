import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { TrainingStep } from '@/content/training';
import { TRAINING_TEXT } from '@/content/training';
import { AppText, radius, spacing, useAppTheme } from '@/ui';

const INFO = { ios: 'info.circle', android: 'info', web: 'info' } as const;

type Props = {
  steps: TrainingStep[];
  /** Verilirse adımlar işaretlenebilir (yalnızca hazırlık listesi); yoksa bilgi listesi */
  isDone?: (id: string) => boolean;
  onToggle?: (id: string) => void;
  /** Yalnızca başlıklar (Şimdi ekranındaki özet kart) */
  compact?: boolean;
};

/** Uyku eğitimi kuralları: kalın başlık, altında açıklaması. İşaretleme yok. */
function InfoList({ steps, compact }: { steps: TrainingStep[]; compact?: boolean }) {
  const { colors } = useAppTheme();
  return (
    <View>
      {steps.map((step, i) => (
        <View key={step.id} style={[styles.info, i > 0 && styles.divider, i > 0 && { borderTopColor: colors.border }]}>
          <AppText variant="label">{step.text}</AppText>
          {step.why && !compact ? <AppText tone="secondary">{step.why}</AppText> : null}
        </View>
      ))}
    </View>
  );
}

/** Hazırlık listesi işaretlenebilir; günlük kurallar yalnızca bilgi olarak gösterilir. */
export function StepList({ steps, isDone, onToggle, compact }: Props) {
  const { colors } = useAppTheme();
  const [openWhy, setOpenWhy] = useState<string | null>(null);
  if (!isDone) return <InfoList steps={steps} compact={compact} />;

  return (
    <View>
      {steps.map((step, i) => {
        const checked = isDone(step.id);
        return (
          <View key={step.id} style={[i > 0 && styles.divider, i > 0 && { borderTopColor: colors.border }]}>
            <View style={styles.row}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked, disabled: !onToggle }}
                accessibilityLabel={step.text}
                disabled={!onToggle}
                onPress={() => onToggle?.(step.id)}
                style={({ pressed }) => [styles.main, pressed && styles.pressed]}>
                <View
                  style={[
                    styles.box,
                    { borderColor: checked ? colors.primary : colors.border },
                    checked && { backgroundColor: colors.primary },
                    !onToggle && styles.muted,
                  ]}>
                  {checked ? <AppText style={[styles.tick, { color: colors.onPrimary }]}>✓</AppText> : null}
                </View>
                <AppText style={styles.flex} tone={checked ? 'secondary' : undefined}>
                  {step.text}
                </AppText>
              </Pressable>
              {step.why ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={TRAINING_TEXT.why}
                  accessibilityState={{ expanded: openWhy === step.id }}
                  hitSlop={10}
                  onPress={() => setOpenWhy((v) => (v === step.id ? null : step.id))}
                  style={({ pressed }) => [styles.infoButton, pressed && styles.pressed]}>
                  <SymbolView name={INFO} size={18} tintColor={colors.textSecondary} />
                </Pressable>
              ) : null}
            </View>
            {step.why && openWhy === step.id ? (
              <View style={[styles.bubble, { backgroundColor: colors.surfaceRaised }]} accessibilityLiveRegion="polite">
                <AppText variant="caption">{step.why}</AppText>
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  divider: { borderTopWidth: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 52,
    paddingVertical: spacing.xs,
  },
  flex: { flex: 1 },
  box: {
    width: 24,
    height: 24,
    borderRadius: radius.md / 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  muted: { opacity: 0.5 },
  tick: { fontSize: 14, lineHeight: 18 },
  infoButton: { padding: spacing.xs },
  info: { gap: spacing.xs, paddingVertical: spacing.md },
  bubble: { borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm, marginLeft: 24 + spacing.md },
  pressed: { opacity: 0.6 },
});
