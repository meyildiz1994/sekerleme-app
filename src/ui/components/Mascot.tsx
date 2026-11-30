import { Image } from 'expo-image';

/** Lokum'un halleri (3D, şeffaf zemin). Kaynak: maskot çalışması, maskot/uygulama/. */
const SOURCES = {
  waving: require('../../../assets/images/lokum/lokum-el-salliyor.png'),
  sleeping: require('../../../assets/images/lokum/lokum-uyuyor.png'),
  happy: require('../../../assets/images/lokum/lokum-mutlu.png'),
  yawning: require('../../../assets/images/lokum/lokum-esniyor.png'),
  chef: require('../../../assets/images/lokum/lokum-asci.png'),
} as const;

export type MascotMood = keyof typeof SOURCES;

type Props = { mood?: MascotMood; size?: number };

export function Mascot({ mood = 'happy', size = 140 }: Props) {
  return (
    <Image
      source={SOURCES[mood]}
      style={{ width: size, height: size }}
      contentFit="contain"
      accessible={false}
    />
  );
}
