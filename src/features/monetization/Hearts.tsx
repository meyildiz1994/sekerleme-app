import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useAppTheme } from '@/ui';

const HEART = 'M12 21s-7.5-4.6-9.6-9.1C.9 8.6 3 5 6.4 5c2.1 0 3.6 1.2 4.6 2.7C12 6.2 13.5 5 15.6 5 19 5 21.1 8.6 19.6 11.9 17.5 16.4 12 21 12 21z';

/** Maskotun çevresinde süzülen küçük kalpler (konumlar kutunun yüzdesi olarak) */
const SPOTS = [
  { left: '14%', top: '22%', size: 22, rotate: '-14deg', opacity: 0.9 },
  { left: '78%', top: '14%', size: 18, rotate: '12deg', opacity: 0.8 },
  { left: '84%', top: '52%', size: 26, rotate: '18deg', opacity: 0.9 },
  { left: '6%', top: '60%', size: 16, rotate: '-8deg', opacity: 0.6 },
  { left: '62%', top: '2%', size: 14, rotate: '6deg', opacity: 0.6 },
] as const;

export function Hearts() {
  const { colors } = useAppTheme();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {SPOTS.map((s, i) => (
        <View
          key={i}
          style={{ position: 'absolute', left: s.left, top: s.top, opacity: s.opacity, transform: [{ rotate: s.rotate }] }}>
          <Svg width={s.size} height={s.size} viewBox="0 0 24 24">
            <Path d={HEART} fill={colors.accent} />
          </Svg>
        </View>
      ))}
    </View>
  );
}
