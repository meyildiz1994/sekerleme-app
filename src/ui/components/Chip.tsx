import { StyleSheet, View } from 'react-native';

import { useAppTheme } from '../theme';
import { radius, spacing } from '../tokens';
import { AppText } from './AppText';

/** Küçük beyaz hap etiket, solunda renkli nokta. */
export function Chip({ label, dotColor }: { label: string; dotColor?: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.chip, { backgroundColor: colors.surface }]}>
      {dotColor ? <View style={[styles.dot, { backgroundColor: dotColor }]} /> : null}
      <AppText variant="caption" style={{ color: colors.text }}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
