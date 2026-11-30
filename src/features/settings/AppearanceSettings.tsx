import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { tr } from '@/i18n/tr';
import { AppText, radius, spacing, touch, useAppTheme, type ThemePreference } from '@/ui';

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'light', label: tr.settings.themeLight },
  { value: 'dark', label: tr.settings.themeDark },
  { value: 'system', label: tr.settings.themeSystem },
];

/** Tema seçimi ve gece otomatik karartma */
export function AppearanceSettings() {
  const { colors, preference, setPreference, autoNight, setAutoNight } = useAppTheme();
  return (
    <>
      <View style={[styles.segment, { backgroundColor: colors.surface }]} accessibilityRole="radiogroup">
        {OPTIONS.map((option) => {
          const selected = option.value === preference;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => setPreference(option.value)}
              style={[styles.option, selected && { backgroundColor: colors.primary }]}>
              <AppText variant="label" style={{ color: selected ? colors.onPrimary : colors.text }}>
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <View style={[styles.autoNight, { backgroundColor: colors.surface }]}>
        <View style={styles.flex}>
          <AppText variant="label">{tr.settings.autoNight}</AppText>
          <AppText variant="caption" tone="secondary">
            {tr.settings.autoNightHint}
          </AppText>
        </View>
        <Switch
          value={autoNight}
          onValueChange={setAutoNight}
          accessibilityLabel={tr.settings.autoNight}
          trackColor={{ true: colors.primary, false: colors.border }}
          thumbColor={colors.surface}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  autoNight: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.lg },
  flex: { flex: 1, gap: 2 },
  segment: { flexDirection: 'row', borderRadius: radius.pill, padding: spacing.xs, gap: spacing.xs },
  option: {
    flex: 1,
    minHeight: touch.button - spacing.sm,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
