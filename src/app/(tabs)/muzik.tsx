import { tr } from '@/i18n/tr';
import { EmptyState, Screen } from '@/ui';

export default function MusicScreen() {
  return (
    <Screen title={tr.music.title}>
      <EmptyState title={tr.music.emptyTitle} description={tr.music.emptyBody} />
    </Screen>
  );
}
