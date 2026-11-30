import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type AccessibilityRole } from 'react-native';

import { useAppTheme } from '../theme';
import { radius, spacing, touch } from '../tokens';
import { AppText } from './AppText';

type Props = {
  label: string;
  description?: string;
  selected?: boolean;
  onPress?: () => void;
  /** Sağdaki öğe (onay kutusu, anahtar) varsa metin sola yaslanır */
  right?: ReactNode;
  role?: AccessibilityRole;
};

/** Beyaz hap seçenek; seçilince pembe dolar. */
export function OptionPill({ label, description, selected, onPress, right, role = 'button' }: Props) {
  const { colors } = useAppTheme();
  const centered = !right && !description;
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityState={role === 'checkbox' ? { checked: !!selected } : { selected: !!selected }}
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.pill,
        {
          backgroundColor: selected ? colors.surfaceRaised : colors.surface,
          borderColor: selected ? colors.surfaceRaised : colors.border,
          borderRadius: description ? radius.lg : radius.pill,
        },
        pressed && { opacity: 0.85 },
      ]}>
      <View style={[styles.text, centered && styles.centered]}>
        <AppText variant="label" style={centered && styles.centerText}>
          {label}
        </AppText>
        {description ? (
          <AppText variant="caption" tone="secondary">
            {description}
          </AppText>
        ) : null}
      </View>
      {right}
    </Pressable>
  );
}

export function CheckMark({ checked }: { checked: boolean }) {
  const { colors } = useAppTheme();
  return (
    <View
      style={[
        styles.check,
        { borderColor: checked ? colors.primary : colors.textSecondary },
        checked && { backgroundColor: colors.primary },
      ]}>
      {checked ? <AppText style={{ color: colors.onPrimary, fontSize: 15, lineHeight: 18 }}>✓</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    minHeight: touch.button,
    borderWidth: 1.5,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  text: { flex: 1, gap: spacing.xs },
  centered: { alignItems: 'center' },
  centerText: { textAlign: 'center' },
  check: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
