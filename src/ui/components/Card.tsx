import { StyleSheet, View, type ViewProps } from 'react-native';

import { useAppTheme } from '../theme';
import { radius, spacing } from '../tokens';

type Props = ViewProps & { tone?: 'plain' | 'soft' };

/** Beyaz, köşeleri yuvarlak, gölgesi çok hafif kart. soft: pembe vurgulu kart. */
export function Card({ style, tone = 'plain', ...rest }: Props) {
  const { colors, name } = useAppTheme();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: tone === 'soft' ? colors.surfaceRaised : colors.surface },
        name === 'light' && tone === 'plain' && styles.shadow,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm },
  shadow: {
    shadowColor: '#6B3A4A',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
});
