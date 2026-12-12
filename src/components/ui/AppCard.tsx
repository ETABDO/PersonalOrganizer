import { View, type ViewProps } from 'react-native';

import { elevation, radius, spacing } from '@/theme/palette';
import { useAppTheme } from '@/theme/ThemeProvider';

type Props = ViewProps & { padded?: boolean; elevated?: boolean };

export function AppCard({ children, padded = true, elevated = false, style, ...props }: Props) {
  const { colors } = useAppTheme();
  return (
    <View
      {...props}
      style={[
        { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.card, borderWidth: 1 },
        padded && { padding: spacing.card },
        elevated && elevation.card,
        style,
      ]}
    >
      {children}
    </View>
  );
}
