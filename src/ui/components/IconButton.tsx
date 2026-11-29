import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet } from 'react-native';

import { useAppTheme } from '../theme';

type Props = {
  /** iOS'ta SF Symbol, Android ve web'de Material simge adı */
  icon: SymbolViewProps['name'];
  label: string;
  onPress?: () => void;
};

const SIZE = 44;

/**
 * Yuvarlak simge butonu. iOS 26'da sistemin Liquid Glass cam yüzeyini kullanır,
 * eski iOS, Android ve web'de beyaz yuvarlak buton olarak görünür.
 */
export function IconButton({ icon, label, onPress }: Props) {
  const { colors, name } = useAppTheme();
  const glass = isLiquidGlassAvailable();
  const symbol = <SymbolView name={icon} size={20} tintColor={colors.text} weight="semibold" />;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        styles.circle,
        !glass && [styles.fallback, { backgroundColor: colors.surface }],
        pressed && { opacity: 0.8 },
      ]}>
      {glass ? (
        <GlassView isInteractive colorScheme={name} style={[StyleSheet.absoluteFill, styles.circle]}>
          {symbol}
        </GlassView>
      ) : (
        symbol
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  circle: { width: SIZE, height: SIZE, borderRadius: SIZE / 2, alignItems: 'center', justifyContent: 'center' },
  fallback: {
    shadowColor: '#6B3A4A',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
});
