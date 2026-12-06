import { useCallback } from 'react';

import { addDays, buildDoctorReport, getAge, localDateKey, selectBand, summarizeDays } from '@/core';
import { bundledSleepPlan } from '@/core/plan/default-plan';
import { deleteAllData, exportAllData, listDays, toBirthInfo } from '@/data';
import { useData } from '@/data/DatabaseProvider';
import { notificationService } from '@/services/notifications';
import { deleteAllRecordingFiles } from '@/services/recordings';
import { sharePdf, shareTextFile, type ShareResult } from '@/services/share';
import { useProfile } from '@/features/profile/ProfileProvider';
import { FOODS } from '@/content/food/foods';
import { tr } from '@/i18n/tr';

import { useAppReset } from './AppReset';
import { doctorReportHtml } from './doctorReport';
import { exportFileBase, toExportJson, toSessionsCsv } from './exportFormat';

/** Doktor özetinin kapsadığı gün sayısı */
export const REPORT_DAYS = 14;

export type ExportKind = 'json' | 'csv';

export function useDataActions() {
  const { db, settings } = useData();
  const reset = useAppReset();
  const { baby } = useProfile();

  const exportData = useCallback(
    async (kind: ExportKind): Promise<ShareResult> => {
      const now = new Date();
      const data = { ...exportAllData(db, now), foodTastings: settings.getFoodTastings() };
      const base = exportFileBase(now);
      return kind === 'json'
        ? shareTextFile(`${base}.json`, toExportJson(data), 'application/json', 'public.json')
        : shareTextFile(`${base}.csv`, toSessionsCsv(data), 'text/csv', 'public.comma-separated-values-text');
    },
    [db, settings],
  );

  /** Son 14 günün doktor özeti; kayıt yoksa 'empty' */
  const shareDoctorReport = useCallback(async (): Promise<ShareResult | 'empty'> => {
    if (!baby) return 'empty';
    const now = new Date();
    const toKey = localDateKey(now);
    const fromKey = addDays(toKey, -(REPORT_DAYS - 1));
    const birth = toBirthInfo(baby);
    const logs = listDays(db, baby.id, fromKey, toKey);
    if (logs.length === 0) return 'empty';
    const bandFor = (key: string) => selectBand(bundledSleepPlan, getAge(birth, new Date(`${key}T12:00:00`)).planAgeMonths);
    const report = buildDoctorReport(summarizeDays(logs, bandFor, now), logs, { fromKey, toKey });
    const html = doctorReportHtml(report, { name: baby.name, birthDate: baby.birthDate, dueDate: baby.dueDate, age: getAge(birth, now) }, now, {
      tastings: settings.getFoodTastings(),
      foods: FOODS,
    });
    return sharePdf(`${tr.report.fileName}-${toKey}.pdf`, html);
  }, [db, baby, settings]);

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

  return { exportData, shareDoctorReport, deleteEverything };
}
