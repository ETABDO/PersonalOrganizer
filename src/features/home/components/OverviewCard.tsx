import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { AppCard } from '@/components/ui/AppCard';
import { AppIcon, type AppIconName } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme/ThemeProvider';
import { getDatabase } from '@/database/client';

const metrics: { label: string; value: number; icon: AppIconName }[] = [
  { label: 'Notes', value: 0, icon: 'notes' },
  { label: 'Reminders', value: 0, icon: 'reminders' },
  { label: 'Folders', value: 0, icon: 'files' },
];

export function OverviewCard() {
  const { colors } = useAppTheme();
  const [counts, setCounts] = useState({ notes: 0, reminders: 0, folders: 0 });
  useFocusEffect(useCallback(() => {
    let active = true;
    getDatabase().then(async (database) => {
      const [notes, reminders, folders] = await Promise.all([
        database.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM notes WHERE deleted_at IS NULL'),
        database.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM reminders WHERE is_completed = 0'),
        database.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM folders'),
      ]);
      if (active) {
        setCounts({ notes: notes?.count ?? 0, reminders: reminders?.count ?? 0, folders: folders?.count ?? 0 });
      }
    }).catch(() => { if (active) setCounts({ notes: 0, reminders: 0, folders: 0 }); });
    return () => { active = false; };
  }, []));
  const currentMetrics = metrics.map((metric) => ({
    ...metric,
    value: metric.label === 'Notes' ? counts.notes : metric.label === 'Reminders' ? counts.reminders : counts.folders,
  }));
  return (
    <AppCard style={styles.card}>
      {currentMetrics.map((metric) => (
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
