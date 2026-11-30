import { useCallback } from 'react';

import { deleteAllData, exportAllData } from '@/data';
import { useData } from '@/data/DatabaseProvider';
import { notificationService } from '@/services/notifications';
import { deleteAllRecordingFiles } from '@/services/recordings';
import { shareTextFile, type ShareResult } from '@/services/share';

import { useAppReset } from './AppReset';
import { exportFileBase, toExportJson, toSessionsCsv } from './exportFormat';

export type ExportKind = 'json' | 'csv';

export function useDataActions() {
  const { db, settings } = useData();
  const reset = useAppReset();

  const exportData = useCallback(
    async (kind: ExportKind): Promise<ShareResult> => {
      const now = new Date();
      const data = exportAllData(db, now);
      const base = exportFileBase(now);
      return kind === 'json'
        ? shareTextFile(`${base}.json`, toExportJson(data), 'application/json', 'public.json')
        : shareTextFile(`${base}.csv`, toSessionsCsv(data), 'text/csv', 'public.comma-separated-values-text');
    },
    [db],
  );

  /** Bildirimler, kayıtlar, onaylar ve ayarlar silinir; uygulama açılış akışına döner. */
  const deleteEverything = useCallback(async () => {
    try {
      await notificationService.cancelAll();
    } catch {
      // Bildirim izni yoksa ya da web önizlemesindeysek silinecek bildirim de yoktur
    }
    deleteAllRecordingFiles();
    deleteAllData(db, settings);
    reset();
  }, [db, settings, reset]);

  return { exportData, deleteEverything };
}
