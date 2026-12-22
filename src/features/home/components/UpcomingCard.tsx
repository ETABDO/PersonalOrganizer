import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme/ThemeProvider';
import { getDatabase } from '@/database/client';
import { listReminders, type Reminder } from '@/features/reminders/data/remindersRepository';

export function UpcomingCard() {
  const { colors } = useAppTheme();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  useFocusEffect(useCallback(() => {
    let active = true;
    getDatabase().then((database) => listReminders(database))
      .then((items) => { if (active) setReminders(items.slice(0, 2)); })
      .catch(() => { if (active) setReminders([]); });
    return () => { active = false; };
  }, []));
  return (
    <AppCard style={styles.card}>
      {reminders.length ? reminders.map((item, index) => (
        <View key={item.id} style={[styles.row, index > 0 && { borderTopColor: colors.border, borderTopWidth: 1 }]}>
          <View style={[styles.dateBox, { backgroundColor: colors.background }]}>
            <AppText weight="bold" style={{ fontSize: 16, lineHeight: 19 }}>{new Intl.DateTimeFormat(undefined, { day: '2-digit' }).format(new Date(item.due_at))}</AppText>
            <AppText variant="caption" tone="secondary" weight="semibold" style={styles.month}>{new Intl.DateTimeFormat(undefined, { month: 'short' }).format(new Date(item.due_at)).toUpperCase()}</AppText>
          </View>
          <View style={styles.details}>
            <AppText weight="semibold" numberOfLines={1}>{item.title}</AppText>
            <View style={styles.timeRow}>
              <AppIcon name="clock" size={13} tintColor={colors.textTertiary} />
              <AppText variant="caption" tone="secondary">{new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(item.due_at))}</AppText>
            </View>
          </View>
          <View style={[styles.accent, { backgroundColor: index === 0 ? colors.primary : colors.success }]} />
        </View>
      )) : <AppText variant="caption" tone="secondary" style={styles.empty}>No upcoming reminders</AppText>}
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
  empty: { paddingVertical: 18, textAlign: 'center' },
});
