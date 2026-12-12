import { Text, type TextProps, type TextStyle } from 'react-native';

import { useAppTheme } from '@/theme/ThemeProvider';
import { typeScale } from '@/theme/palette';

type Props = TextProps & {
  variant?: 'display' | 'title' | 'section' | 'body' | 'caption';
  tone?: 'primary' | 'secondary' | 'tertiary' | 'inverse';
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
};

const weights: Record<NonNullable<Props['weight']>, TextStyle['fontWeight']> = {
  regular: '400', medium: '500', semibold: '600', bold: '700',
};

export function AppText({ variant = 'body', tone = 'primary', weight = 'regular', style, ...props }: Props) {
  const { colors } = useAppTheme();
  const color = tone === 'inverse'
    ? '#FFFFFF'
    : tone === 'secondary'
      ? colors.textSecondary
      : tone === 'tertiary'
        ? colors.textTertiary
        : colors.text;

  return <Text {...props} style={[{ color, fontSize: typeScale[variant], fontWeight: weights[weight] }, style]} />;
}
