import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { SOUNDS } from '@/content/sounds';
import { tr } from '@/i18n/tr';
import { AppText, Card, IconButton, Screen, spacing } from '@/ui';

export default function LicensesScreen() {
  return (
    <Screen
      title={tr.settings.about.licensesTitle}
      headerRight={
        <IconButton icon={{ ios: 'xmark', android: 'close', web: 'close' }} label={tr.settings.close} onPress={() => router.back()} />
      }>
      <AppText tone="secondary" style={styles.intro}>
        {tr.settings.about.licensesIntro}
      </AppText>
      <Card style={styles.card}>
        {SOUNDS.map((sound) => (
          <View key={sound.id} style={styles.item}>
            <AppText variant="label">{sound.title}</AppText>
            <AppText variant="caption" tone="secondary">
              {sound.credit}
            </AppText>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { paddingHorizontal: spacing.sm },
  card: { gap: spacing.md },
  item: { gap: 2 },
});
