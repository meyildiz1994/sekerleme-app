import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { useDataActions, type ExportKind } from '@/features/data/useDataActions';
import { usePremium } from '@/features/monetization/PremiumProvider';
import { tr } from '@/i18n/tr';
import { AppText, Card, ListRow, spacing } from '@/ui';

export function DataSection() {
  const { exportData, shareDoctorReport } = useDataActions();
  const { has, openPaywall } = usePremium();
  const canReport = has('doctorReport');
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const run = (kind: ExportKind | 'doctor') => {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    (kind === 'doctor' ? shareDoctorReport() : exportData(kind))
      .then((result) =>
        setMessage(
          result === 'unavailable'
            ? tr.settings.data.exportUnavailable
            : result === 'empty'
              ? tr.settings.data.doctorPdfEmpty
              : null,
        ),
      )
      .catch(() => setMessage(tr.settings.data.exportFailed))
      .finally(() => setBusy(false));
  };

  return (
    <>
      <AppText variant="heading" style={styles.sectionTitle} accessibilityRole="header">
        {tr.settings.data.title}
      </AppText>
      <AppText tone="secondary" style={styles.sectionTitle}>
        {tr.settings.data.intro}
      </AppText>
      <Card style={styles.card}>
        <ListRow
          icon={{ ios: 'stethoscope', android: 'medical_information', web: 'medical_information' }}
          label={tr.settings.data.doctorPdf}
          description={canReport ? tr.settings.data.doctorPdfHint : tr.premium.locks.doctorReport}
          onPress={() => (canReport ? run('doctor') : openPaywall())}
          divider
        />
        <ListRow
          icon={{ ios: 'tablecells', android: 'table_view', web: 'table_view' }}
          label={tr.settings.data.exportCsv}
          description={tr.settings.data.exportCsvHint}
          onPress={() => run('csv')}
          divider
        />
        <ListRow
          icon={{ ios: 'doc.on.doc', android: 'file_copy', web: 'file_copy' }}
          label={tr.settings.data.exportJson}
          description={tr.settings.data.exportJsonHint}
          onPress={() => run('json')}
          divider
        />
        <ListRow
          icon={{ ios: 'trash', android: 'delete', web: 'delete' }}
          label={tr.settings.data.delete}
          description={tr.settings.data.deleteHint}
          kind="danger"
          onPress={() => router.push('/veri-sil')}
        />
      </Card>
      {message ? (
        <AppText tone="caution" style={styles.sectionTitle} accessibilityLiveRegion="polite">
          {message}
        </AppText>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { paddingHorizontal: spacing.sm },
  card: { paddingVertical: spacing.xs, gap: 0 },
});
