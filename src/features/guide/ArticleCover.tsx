import { LinearGradient } from 'expo-linear-gradient';
import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { coverFor, type ArticleCover as Cover } from '@/content/guide/covers';
import { colors, Mascot, radius } from '@/ui';

/** Kapak zeminleri: yalnızca tasarım tokenlarından. Gece kapağı her iki temada da gece moru. */
const TONES: Record<Cover['tone'], { gradient: [string, string]; icon: string }> = {
  night: { gradient: [colors.dark.backgroundTop, colors.dark.background], icon: colors.dark.accent },
  rose: { gradient: [colors.light.backgroundTop, colors.light.surfaceRaised], icon: colors.light.accent },
  cream: { gradient: [colors.light.surfaceRaised, colors.light.background], icon: colors.light.accent },
};

/** Süs ikonlarının kapak üzerindeki yerleri (yüzde) ve boyları */
const SPOTS = [
  { top: '14%', left: '9%', size: 26 },
  { top: '58%', left: '17%', size: 18 },
  { top: '18%', right: '10%', size: 20 },
  { top: '62%', right: '8%', size: 28 },
] as const;

type Props = {
  articleId: string;
  /** large: makale başı, small: liste kartı küçük resmi */
  size?: 'large' | 'small';
};

/** Makale kapağı: palet degradesi, Lokum ve konuya uygun süs ikonları. Dekoratif, ekran okuyucudan gizli. */
export function ArticleCover({ articleId, size = 'large' }: Props) {
  const cover = coverFor(articleId);
  const tone = TONES[cover.tone];
  const large = size === 'large';
  const icons = large ? cover.icons.concat(cover.icons) : cover.icons.slice(0, 1);

  return (
    <View
      style={[styles.base, large ? styles.large : styles.small]}
      accessible={false}
      importantForAccessibility="no-hide-descendants">
      <LinearGradient colors={tone.gradient} style={StyleSheet.absoluteFill} />
      {large ? <View style={[styles.glow, { backgroundColor: tone.icon }]} /> : null}
      {icons.map((icon, i) => {
        const spot = large ? SPOTS[i % SPOTS.length] : { top: '8%', right: '8%', size: 14 };
        const { size: iconSize, ...pos } = spot;
        return (
          <View key={i} style={[styles.icon, pos, { opacity: large ? 0.85 : 0.9 }]}>
            <SymbolView name={icon} size={iconSize} tintColor={tone.icon} />
          </View>
        );
      })}
      <Mascot mood={cover.mood} size={large ? 150 : 64} />
    </View>
  );
}

const styles = StyleSheet.create({
  base: { overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end' },
  large: { height: 190, borderRadius: radius.lg },
  small: { width: 76, height: 76, borderRadius: radius.md, justifyContent: 'center' },
  glow: { position: 'absolute', width: 170, height: 170, borderRadius: 85, bottom: -40, opacity: 0.18 },
  icon: { position: 'absolute' },
  band: { height: 96, borderRadius: radius.lg, overflow: 'hidden', alignItems: 'flex-end', paddingHorizontal: 20 },
  bandIcons: { flex: 1, flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center', alignSelf: 'center' },
});

const BAND_MOODS: Cover['mood'][] = ['happy', 'yawning', 'waving', 'sleeping'];

/** Metin arasındaki küçük görsel şerit: makalenin kapak tonu, ikonlar ve farklı bir Lokum hali. */
export function SectionArt({ articleId, index }: { articleId: string; index: number }) {
  const cover = coverFor(articleId);
  const tone = TONES[cover.tone];
  const mood = BAND_MOODS[(BAND_MOODS.indexOf(cover.mood) + index + 1) % BAND_MOODS.length];
  const left = index % 2 === 0;
  return (
    <View style={[styles.band, { flexDirection: left ? 'row' : 'row-reverse' }]} accessible={false} importantForAccessibility="no-hide-descendants">
      <LinearGradient
        colors={tone.gradient}
        start={{ x: left ? 0 : 1, y: 0 }}
        end={{ x: left ? 1 : 0, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Mascot mood={mood} size={84} />
      <View style={styles.bandIcons}>
        {cover.icons.concat(cover.icons.slice(0, 1)).map((icon, i) => (
          <SymbolView key={i} name={icon} size={i === 1 ? 26 : 18} tintColor={tone.icon} />
        ))}
      </View>
    </View>
  );
}

