import { Pressable, StyleSheet, View } from 'react-native';

import { useAppTheme } from '../theme';
import { spacing } from '../tokens';
import { AppText } from './AppText';
import { IconButton } from './IconButton';

type Props = {
  step: number;
  total: number;
  onBack?: () => void;
  backLabel: string;
  rightLabel?: string;
  onRight?: () => void;
};

/** Kurulum adımlarının üst çubuğu: geri, ilerleme noktaları, isteğe bağlı "Atla". */
export function StepHeader({ step, total, onBack, backLabel, rightLabel, onRight }: Props) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.root}>
      <View style={styles.side}>
        {onBack ? (
          <IconButton icon={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }} label={backLabel} onPress={onBack} />
        ) : null}
      </View>
      <View style={styles.dots} accessibilityLabel={`${step} / ${total}`}>
        {Array.from({ length: total }, (_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              { backgroundColor: i < step ? colors.primary : colors.textSecondary, opacity: i < step ? 1 : 0.25 },
              i === step - 1 && styles.current,
            ]}
          />
        ))}
      </View>
      <View style={[styles.side, styles.right]}>
        {rightLabel && onRight ? (
          <Pressable accessibilityRole="button" onPress={onRight} hitSlop={12} style={styles.hit}>
            <AppText variant="label" tone="secondary">
              {rightLabel}
            </AppText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, paddingTop: spacing.sm },
  side: { width: 72 },
  right: { alignItems: 'flex-end' },
  hit: { minHeight: 44, minWidth: 44, justifyContent: 'center' },
  dots: { flex: 1, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  current: { width: 24 },
});
