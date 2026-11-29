import { Text, type TextProps } from 'react-native';

import { useAppTheme } from '../theme';
import { typography, type TypographyVariant } from '../tokens';

type Props = TextProps & {
  variant?: TypographyVariant;
  tone?: 'default' | 'secondary' | 'primary' | 'positive' | 'caution';
};

export function AppText({ variant = 'body', tone = 'default', style, ...rest }: Props) {
  const { colors } = useAppTheme();
  const color = {
    default: colors.text,
    secondary: colors.textSecondary,
    primary: colors.primary,
    positive: colors.positive,
    caution: colors.caution,
  }[tone];

  return <Text style={[typography[variant], { color }, style]} {...rest} />;
}
