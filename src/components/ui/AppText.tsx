import { Text, type TextProps, type TextStyle } from 'react-native';

import { useAppTheme } from '@/theme/ThemeProvider';
import { typeScale } from '@/theme/palette';
import { translateText } from '@/i18n/text';

type Props = TextProps & {
  variant?: 'display' | 'title' | 'section' | 'body' | 'caption';
  tone?: 'primary' | 'secondary' | 'tertiary' | 'inverse';
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
};

const weights: Record<NonNullable<Props['weight']>, TextStyle['fontWeight']> = {
  regular: '400', medium: '500', semibold: '600', bold: '700',
};

export function AppText({ variant = 'body', tone = 'primary', weight = 'regular', style, children, ...props }: Props) {
  const { colors, language } = useAppTheme();
  const color = tone === 'inverse'
    ? '#FFFFFF'
    : tone === 'secondary'
      ? colors.textSecondary
      : tone === 'tertiary'
        ? colors.textTertiary
        : colors.text;

  const content = typeof children === 'string' ? translateText(children, language) : children;
  return <Text {...props} style={[{ color, fontSize: typeScale[variant], fontWeight: weights[weight] }, style]}>{content}</Text>;
}
