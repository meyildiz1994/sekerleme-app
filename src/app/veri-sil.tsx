import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useDataActions } from '@/features/data/useDataActions';
import { tr } from '@/i18n/tr';
import { AppText, Button, Card, CheckMark, OptionPill, Screen, spacing, useAppTheme } from '@/ui';

export default function DeleteDataScreen() {
  const { deleteEverything } = useDataActions();
  const [understood, setUnderstood] = useState(false);
  const [busy, setBusy] = useState(false);
  const t = tr.settings.deleteScreen;
  const { colors } = useAppTheme();

  return (
    <Screen
      title={t.title}
      footer={
        <>
          <Button
            label={t.action}
            disabled={!understood || busy}
            onPress={() => {
              setBusy(true);
              // Başarılı olunca uygulama açılış akışına döner, bu ekran da kapanır
              deleteEverything().catch(() => setBusy(false));
            }}
          />
          <Button variant="text" label={t.cancel} onPress={() => router.back()} />
        </>
      }>
      <Card>
        <AppText>{t.body}</AppText>
        <View style={styles.list}>
          {t.items.map((item) => (
            <View key={item} style={styles.item}>
              <View style={[styles.bullet, { backgroundColor: colors.accent }]} />
              <AppText style={styles.flex}>{item}</AppText>
            </View>
          ))}
        </View>
        <AppText tone="secondary">{t.exportFirst}</AppText>
      </Card>
      <AppText variant="label" tone="caution" style={styles.center}>
        {t.undoWarning}
      </AppText>
      <OptionPill
        role="checkbox"
        label={t.confirm}
        selected={understood}
        onPress={() => setUnderstood(!understood)}
        right={<CheckMark checked={understood} />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.xs, paddingVertical: spacing.xs },
  center: { textAlign: 'center' },
  item: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  bullet: { width: 7, height: 7, borderRadius: 4, marginTop: 8 },
  flex: { flex: 1 },
});
