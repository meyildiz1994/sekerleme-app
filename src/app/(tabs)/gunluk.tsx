import { tr } from '@/i18n/tr';
import { EmptyState, Screen } from '@/ui';

export default function LogScreen() {
  return (
    <Screen title={tr.log.title}>
      <EmptyState title={tr.log.emptyTitle} description={tr.log.emptyBody} />
    </Screen>
  );
}
