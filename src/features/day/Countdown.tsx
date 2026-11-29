import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

import { AppText } from '@/ui';

const pad = (n: number) => String(n).padStart(2, '0');

/** Saniye saniye geri sayım (ör. kısa uyku beklemesi). Sıfırda durur. */
export function Countdown({ to }: { to: Date }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = Math.max(0, Math.ceil((to.getTime() - now) / 1000));
  const text = `${Math.floor(left / 60)}:${pad(left % 60)}`;
  return (
    <AppText variant="hero" style={styles.text} accessibilityRole="timer">
      {text}
    </AppText>
  );
}

const styles = StyleSheet.create({
  text: { textAlign: 'center', fontVariant: ['tabular-nums'] },
});
