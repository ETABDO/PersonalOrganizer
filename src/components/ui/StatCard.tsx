import { StyleSheet, View } from 'react-native';

import { AppCard } from './AppCard';
import { AppIcon, type AppIconName } from './AppIcon';
import { AppText } from './AppText';
import { useAppTheme } from '@/theme/ThemeProvider';

type Props = { icon: AppIconName; label: string; value: string; detail?: string };

export function StatCard({ icon, label, value, detail }: Props) {
  const { colors } = useAppTheme();
  return (
    <AppCard style={styles.card}>
      <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}><AppIcon name={icon} size={16} tintColor={colors.primary} /></View>
      <AppText variant="title" weight="bold" style={styles.value}>{value}</AppText>
      <AppText variant="caption" tone="secondary" numberOfLines={1}>{label}</AppText>
      {detail ? <AppText variant="caption" tone="tertiary">{detail}</AppText> : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'flex-start', gap: 5 },
  iconBox: { width: 31, height: 31, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  value: { fontSize: 19, fontVariant: ['tabular-nums'] },
});
