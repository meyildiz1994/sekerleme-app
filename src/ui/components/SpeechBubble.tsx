import { StyleSheet, View } from 'react-native';

import { useAppTheme } from '../theme';
import { radius, spacing } from '../tokens';
import { AppText } from './AppText';

/** Maskotun söylediği soru: pembe balon, altında küçük kuyruk. */
export function SpeechBubble({ text }: { text: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.root}>
      <View style={[styles.bubble, { backgroundColor: colors.surfaceRaised }]}>
        <AppText variant="title" accessibilityRole="header" style={styles.text}>
          {text}
        </AppText>
      </View>
      <View style={[styles.tail, { borderTopColor: colors.surfaceRaised }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center' },
  bubble: { borderRadius: radius.xl, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, maxWidth: '100%' },
  text: { textAlign: 'center' },
  tail: {
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderTopWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
});
