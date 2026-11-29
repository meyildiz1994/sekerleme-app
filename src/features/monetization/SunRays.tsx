import { StyleSheet, View } from 'react-native';
import Svg, { Defs, G, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useAppTheme } from '@/ui';

const RAYS = 18;

/** Satın alma ekranının arkasındaki ışınlar: lokum pembesi ve krem, kenarlara doğru kaybolur */
export function SunRays({ size }: { size: number }) {
  const { colors } = useAppTheme();
  const r = size;
  const step = (Math.PI * 2) / RAYS;
  const wedges = Array.from({ length: RAYS }, (_, i) => {
    const a = i * step;
    const b = a + step / 2;
    return `M0,0 L${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)} L${(Math.cos(b) * r).toFixed(1)},${(Math.sin(b) * r).toFixed(1)} Z`;
  });

  return (
    <View pointerEvents="none" style={[styles.wrap, { width: size * 2, height: size * 2, marginLeft: -size, marginTop: -size }]}>
      <Svg width={size * 2} height={size * 2} viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`}>
        <Defs>
          <RadialGradient id="fade" cx="0" cy="0" r={r} gradientUnits="userSpaceOnUse">
            <Stop offset="0.15" stopColor={colors.background} stopOpacity="0" />
            <Stop offset="1" stopColor={colors.background} stopOpacity="1" />
          </RadialGradient>
        </Defs>
        <G>
          {wedges.map((d, i) => (
            <Path key={i} d={d} fill={i % 2 === 0 ? colors.accent : colors.surfaceRaised} opacity={i % 2 === 0 ? 0.32 : 0.9} />
          ))}
        </G>
        <Rect x={-r} y={-r} width={r * 2} height={r * 2} fill="url(#fade)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: '50%' },
});
