import { tr } from '@/i18n/tr';
import { AppText, EmptyState, Screen } from '@/ui';

export default function GuideScreen() {
  return (
    <Screen title={tr.guide.title}>
      <EmptyState title={tr.guide.emptyTitle} description={tr.guide.emptyBody} />
      <AppText variant="caption" tone="secondary" style={{ textAlign: 'center' }}>
        {tr.medicalDisclaimer}
      </AppText>
    </Screen>
  );
}
