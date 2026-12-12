import { StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme/ThemeProvider';
import { demoDashboard } from '@/features/home/data/demoDashboard';

export function UpcomingCard() {
  const { colors } = useAppTheme();
  return (
    <AppCard style={styles.card}>
      {demoDashboard.upcoming.map((item, index) => (
        <View key={item.id} style={[styles.row, index > 0 && { borderTopColor: colors.border, borderTopWidth: 1 }]}>
          <View style={[styles.dateBox, { backgroundColor: colors.background }]}>
            <AppText weight="bold" style={{ fontSize: 16, lineHeight: 19 }}>{item.day}</AppText>
            <AppText variant="caption" tone="secondary" weight="semibold" style={styles.month}>{item.month}</AppText>
          </View>
          <View style={styles.details}>
            <AppText weight="semibold" numberOfLines={1}>{item.title}</AppText>
            <View style={styles.timeRow}>
              <AppIcon name="clock" size={13} tintColor={colors.textTertiary} />
              <AppText variant="caption" tone="secondary">{item.time}</AppText>
            </View>
          </View>
          <View style={[styles.accent, { backgroundColor: item.color }]} />
        </View>
      ))}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 2, paddingHorizontal: 14 },
  row: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  dateBox: { width: 43, height: 47, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  month: { fontSize: 9, letterSpacing: 0.4, marginTop: 1 },
  details: { flex: 1, gap: 6 },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  accent: { width: 4, height: 34, borderRadius: 3 },
});
