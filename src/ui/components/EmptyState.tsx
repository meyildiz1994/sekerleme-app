import { StyleSheet, View } from 'react-native';

import { spacing } from '../tokens';
import { AppText } from './AppText';

type Props = { title: string; description: string };

/** Hiçbir ekran boş kalmaz: her boş durumun kendi açıklaması olur. */
export function EmptyState({ title, description }: Props) {
  return (
    <View style={styles.root}>
      <AppText variant="heading" style={styles.center}>
        {title}
      </AppText>
      <AppText tone="secondary" style={styles.center}>
        {description}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.xl },
  center: { textAlign: 'center' },
});
