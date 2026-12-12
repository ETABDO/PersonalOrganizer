import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from './AppIcon';
import { AppText } from './AppText';
import { useAppTheme } from '@/theme/ThemeProvider';

type Props = { title: string; action?: string; onAction?: () => void };

export function SectionHeading({ title, action, onAction }: Props) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.row}>
      <AppText variant="section" weight="semibold">{title}</AppText>
      {action && onAction ? (
        <Pressable onPress={onAction} accessibilityRole="button" hitSlop={8} style={styles.action}>
          <AppText variant="caption" weight="semibold" style={{ color: colors.primary }}>{action}</AppText>
          <AppIcon name="chevronRight" size={14} tintColor={colors.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 1 },
});
