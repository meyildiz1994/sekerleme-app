import { Pressable, StyleSheet } from 'react-native';

import { useAppTheme } from '../theme';
import { radius, spacing } from '../tokens';
import { AppText } from './AppText';

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** Tek seçimli grupta "radio", çoklu seçimde "checkbox" */
  role?: 'radio' | 'checkbox';
};

/** Seçilebilir küçük hap: uyku yeri ve etiketler gibi hızlı seçimler için. */
export function ToggleChip({ label, selected, onPress, role = 'checkbox' }: Props) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? colors.primary : colors.surface,
          borderColor: selected ? colors.primary : colors.border,
        },
        pressed && styles.pressed,
      ]}>
      <AppText variant="label" style={{ color: selected ? colors.onPrimary : colors.text }}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1.5,
    paddingHorizontal: spacing.md,
  },
  pressed: { opacity: 0.7 },
});
