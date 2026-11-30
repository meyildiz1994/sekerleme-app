import { useEffect } from 'react';

import { isNightDimTime } from '@/core';
import { useProfile } from '@/features/profile/ProfileProvider';
import { useAppTheme } from '@/ui';

import { useDay } from './DayProvider';

/** Gün durumuna göre temaya "şu an gece" bilgisini verir; ekranda bir şey çizmez.
 * Kurulum (bebek profili yokken) her zaman açık temada kalır. */
export function NightDimmer() {
  const { day, now } = useDay();
  const { baby } = useProfile();
  const { setNightActive } = useAppTheme();
  const active = !!baby && isNightDimTime(day.log, now);
  useEffect(() => {
    setNightActive(active);
  }, [active, setNightActive]);
  return null;
}
