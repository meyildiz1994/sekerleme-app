import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { tr } from '@/i18n/tr';
import { AppText, Button, Card, radius, spacing, touch, useAppTheme, type ThemePreference } from '@/ui';

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'dark', label: tr.settings.themeDark },
  { value: 'light', label: tr.settings.themeLight },
  { value: 'system', label: tr.settings.themeSystem },
];

export default function SettingsScreen() {
  const { colors, preference, setPreference } = useAppTheme();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Card>
        <AppText variant="heading">{tr.settings.appearance}</AppText>
        <View style={[styles.segment, { backgroundColor: colors.surfaceRaised }]} accessibilityRole="radiogroup">
          {OPTIONS.map((option) => {
            const selected = option.value === preference;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => setPreference(option.value)}
                style={[styles.option, selected && { backgroundColor: colors.primary }]}>
                <AppText variant="heading" style={{ color: selected ? colors.onPrimary : colors.text }}>
                  {option.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </Card>
      <Card>
        <AppText variant="heading">{tr.settings.profile}</AppText>
        <Link href="/profil" asChild>
          <Button label={tr.settings.editProfile} variant="text" />
        </Link>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: spacing.lg, gap: spacing.md },
  segment: { flexDirection: 'row', borderRadius: radius.pill, padding: spacing.xs, gap: spacing.xs },
  option: {
    flex: 1,
    minHeight: touch.button - spacing.sm,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
