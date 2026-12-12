import { StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme/ThemeProvider';
import { demoDashboard } from '@/features/home/data/demoDashboard';

export function RecentNoteCard() {
  const { colors } = useAppTheme();
  return (
    <AppCard style={styles.card}>
      <View style={[styles.noteIcon, { backgroundColor: colors.primarySoft }]}>
        <AppIcon name="notes" size={18} tintColor={colors.primary} />
      </View>
      <View style={styles.body}>
        <AppText weight="semibold" numberOfLines={1}>{demoDashboard.recentNote.title}</AppText>
        <View style={styles.meta}>
          <AppText variant="caption" tone="secondary" weight="semibold" style={styles.category}>{demoDashboard.recentNote.category}</AppText>
          <View style={[styles.dot, { backgroundColor: colors.textTertiary }]} />
          <AppText variant="caption" tone="secondary">{demoDashboard.recentNote.updated}</AppText>
        </View>
      </View>
      <AppIcon name="chevronRight" size={16} tintColor={colors.textTertiary} />
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  noteIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: 5 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  category: { fontSize: 9, letterSpacing: 0.65 },
  dot: { width: 3, height: 3, borderRadius: 2 },
});
