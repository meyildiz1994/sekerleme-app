import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, type PressableProps } from 'react-native';

import { useAppTheme } from '../theme';
import { radius, spacing, touch, typography } from '../tokens';
import { AppText } from './AppText';

type Props = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  /** primary: tek ana stil. text: ikincil, zeminsiz. */
  variant?: 'primary' | 'text';
  /** Ana ekrandaki tek büyük aksiyon için daha yüksek buton */
  size?: 'normal' | 'big';
};

export function Button({ label, variant = 'primary', size = 'normal', onPress, disabled, ...rest }: Props) {
  const { colors } = useAppTheme();
  const isPrimary = variant === 'primary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={(event) => {
        if (Platform.OS !== 'web') {
          // Karanlıkta basıldığı hissedilsin
          Haptics.impactAsync(size === 'big' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
        }
        onPress?.(event);
      }}
      style={({ pressed }) => [
        styles.base,
        { minHeight: size === 'big' ? touch.bigAction : touch.button },
        isPrimary && { backgroundColor: colors.primary },
        pressed && { opacity: 0.8 },
        disabled && { opacity: 0.4 },
      ]}
      {...rest}>
      <AppText
        variant={size === 'big' ? 'title' : 'heading'}
        style={[
          { color: isPrimary ? colors.onPrimary : colors.primary },
          size === 'big' && { fontSize: typography.title.fontSize + 2 },
        ]}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
  },
});
