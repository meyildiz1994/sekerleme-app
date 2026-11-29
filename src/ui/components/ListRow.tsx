import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { useAppTheme } from '../theme';
import { spacing } from '../tokens';
import { AppText } from './AppText';

type Props = {
  label: string;
  description?: string;
  icon?: SymbolViewProps['name'];
  /** Sağda gösterilecek değer (ör. sürüm) */
  value?: string;
  onPress?: () => void;
  /** external: tarayıcıda açılır, danger: geri alınamaz işlem */
  kind?: 'default' | 'external' | 'danger';
  /** Kart içinde alt çizgi */
  divider?: boolean;
};

/** Ayarlar listesindeki satır: simge, metin, sağda ok ya da değer */
export function ListRow({ label, description, icon, value, onPress, kind = 'default', divider }: Props) {
  const { colors } = useAppTheme();
  const tint = kind === 'danger' ? colors.caution : colors.text;
  const trailing =
    kind === 'external'
      ? { ios: 'arrow.up.right', android: 'open_in_new', web: 'open_in_new' }
      : { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' };

  return (
    <Pressable
      accessibilityRole={kind === 'external' ? 'link' : onPress ? 'button' : 'text'}
      accessibilityHint={description}
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.row,
        divider && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
        pressed && styles.pressed,
      ]}>
      {icon ? <SymbolView name={icon} size={20} tintColor={tint} weight="medium" /> : null}
      <View style={styles.text}>
        <AppText variant="label" style={{ color: tint }}>
          {label}
        </AppText>
        {description ? (
          <AppText variant="caption" tone="secondary">
            {description}
          </AppText>
        ) : null}
      </View>
      {value ? <AppText tone="secondary">{value}</AppText> : null}
      {onPress && kind !== 'danger' ? (
        <SymbolView name={trailing as SymbolViewProps['name']} size={14} tintColor={colors.textSecondary} weight="semibold" />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 56, paddingVertical: spacing.sm },
  text: { flex: 1, gap: 2 },
  pressed: { opacity: 0.6 },
});
