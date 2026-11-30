import { useEffect } from 'react';

import { isNightDimTime } from '@/core';
import { useAppTheme } from '@/ui';

import { useDay } from './DayProvider';

/** Gün durumuna göre temaya "şu an gece" bilgisini verir; ekranda bir şey çizmez. */
export function NightDimmer() {
  const { day, now } = useDay();
  const { setNightActive } = useAppTheme();
  const active = isNightDimTime(day.log, now);
  useEffect(() => {
    setNightActive(active);
  }, [active, setNightActive]);
  return null;
}
