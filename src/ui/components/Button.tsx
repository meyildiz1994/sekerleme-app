import * as Haptics from 'expo-haptics';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Platform, Pressable, StyleSheet, type PressableProps } from 'react-native';

import { useAppTheme } from '../theme';
import { radius, spacing, touch } from '../tokens';
import { AppText } from './AppText';

type Props = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  /** primary: koyu dolu hap. soft: pembe hap. text: zeminsiz. */
  variant?: 'primary' | 'soft' | 'text';
  size?: 'normal' | 'big';
  /** Yazının solunda küçük ikon */
  icon?: SymbolViewProps['name'];
  /** stacked: ikon üstte, yazı altta (iki satıra kadar); yan yana kutular için */
  layout?: 'row' | 'stacked';
};

export function Button({
  label,
  variant = 'primary',
  size = 'normal',
  icon,
  layout = 'row',
  onPress,
  disabled,
  ...rest
}: Props) {
  const { colors } = useAppTheme();
  const background = { primary: colors.primary, soft: colors.surfaceRaised, text: 'transparent' }[variant];
  const color = variant === 'primary' ? colors.onPrimary : colors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={(event) => {
        if (Platform.OS !== 'web') {
          Haptics.impactAsync(size === 'big' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
        }
        onPress?.(event);
      }}
      style={({ pressed }) => [
        styles.base,
        { minHeight: size === 'big' ? touch.bigAction : touch.button, backgroundColor: background },
        variant === 'text' && styles.text,
        layout === 'stacked' && styles.stacked,
        pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] },
        disabled && { opacity: 0.35 },
      ]}
      {...rest}>
      {icon ? <SymbolView name={icon} size={size === 'big' ? 22 : 18} tintColor={color} weight="semibold" /> : null}
      <AppText
        variant="label"
        numberOfLines={2}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        style={[styles.label, { color }, size === 'big' && styles.bigLabel]}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
  },
  label: { textAlign: 'center', flexShrink: 1 },
  text: { alignSelf: 'center', minHeight: 44 },
  stacked: {
    flexDirection: 'column',
    gap: spacing.xs,
    borderRadius: radius.lg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  bigLabel: { fontSize: 20 },
});
