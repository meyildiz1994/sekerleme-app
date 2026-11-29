import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/** Şu anki zaman; ekran açıkken düzenli, uygulamaya dönülünce hemen güncellenir. */
export function useNow(intervalMs = 15_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = setInterval(tick, intervalMs);
    const sub = AppState.addEventListener('change', (state) => state === 'active' && tick());
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [intervalMs]);
  return now;
}
