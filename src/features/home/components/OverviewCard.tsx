import { StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/ui/AppCard';
import { AppIcon, type AppIconName } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme/ThemeProvider';
import { demoDashboard } from '@/features/home/data/demoDashboard';

const metrics: { label: string; value: number; icon: AppIconName }[] = [
  { label: 'Notes', value: demoDashboard.noteCount, icon: 'notes' },
  { label: 'Reminders', value: demoDashboard.reminderCount, icon: 'reminders' },
  { label: 'Folders', value: demoDashboard.folderCount, icon: 'files' },
];

export function OverviewCard() {
  const { colors } = useAppTheme();
  return (
    <AppCard style={styles.card}>
      {metrics.map((metric) => (
        <View key={metric.label} style={styles.metric}>
          <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
            <AppIcon name={metric.icon} size={16} tintColor={colors.primary} />
          </View>
          <AppText variant="title" weight="bold" style={styles.value}>{metric.value}</AppText>
          <AppText variant="caption" tone="secondary" numberOfLines={1}>{metric.label}</AppText>
        </View>
      ))}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 16, paddingHorizontal: 10 },
  metric: { flex: 1, alignItems: 'center', gap: 3 },
  iconBox: { width: 31, height: 31, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginBottom: 3 },
  value: { fontSize: 19, fontVariant: ['tabular-nums'] },
});
