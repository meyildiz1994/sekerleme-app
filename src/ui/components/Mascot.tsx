import { Image } from 'expo-image';

/** Lokum'un halleri. 3D şeffaf görseller gelince buradaki dosyalar değişecek. */
const SOURCES = {
  sleeping: require('../../../assets/images/lokum/lokum-uyuyor.png'),
} as const;

export type MascotMood = keyof typeof SOURCES;

type Props = { mood?: MascotMood; size?: number };

export function Mascot({ mood = 'sleeping', size = 140 }: Props) {
  return (
    <Image
      source={SOURCES[mood]}
      style={{ width: size, height: size * 1.1 }}
      contentFit="contain"
      accessibilityIgnoresInvertColors
      accessible={false}
    />
  );
}
