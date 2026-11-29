import { StyleSheet, View, type ViewProps } from 'react-native';

import { useAppTheme } from '../theme';
import { radius, spacing } from '../tokens';

export function Card({ style, ...rest }: ViewProps) {
  const { colors } = useAppTheme();
  return (
    <View
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.lg,
    gap: spacing.sm,
  },
});
