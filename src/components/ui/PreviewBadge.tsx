import { StyleSheet, View } from 'react-native';

import { AppIcon } from './AppIcon';
import { AppText } from './AppText';
import { radius } from '@/theme/palette';
import { useAppTheme } from '@/theme/ThemeProvider';

export function PreviewBadge() {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.badge, { backgroundColor: colors.primarySoft }]}>
      <AppIcon name="sparkles" size={13} tintColor={colors.primary} />
      <AppText variant="caption" weight="semibold" style={{ color: colors.primary }}>SAMPLE PREVIEW</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', minHeight: 28, paddingHorizontal: 10, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', gap: 6 },
});
