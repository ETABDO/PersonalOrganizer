import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { getDatabase } from '@/database/client';
import { listRecentTransactions, type Transaction } from '@/features/finance/data/financeRepository';
import { BalanceCard } from '@/features/home/components/BalanceCard';
import { OverviewCard } from '@/features/home/components/OverviewCard';
import { RecentNoteCard } from '@/features/home/components/RecentNoteCard';
import { UpcomingCard } from '@/features/home/components/UpcomingCard';
import { useAppTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/palette';

function currentDateLabel(language: 'en' | 'fr') {
  return new Intl.DateTimeFormat(language === 'fr' ? 'fr-FR' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());
}

function greetingForCurrentTime(language: 'en' | 'fr') {
  const hour = new Date().getHours();
  if (language === 'fr') return hour < 12 ? 'Bonjour' : hour < 17 ? 'Bon après-midi' : 'Bonsoir';
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
}

export default function HomeScreen() {
  const { colors, scheme, toggleMode, language } = useAppTheme();
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  useFocusEffect(useCallback(() => {
    let active = true;
    getDatabase().then((database) => listRecentTransactions(database, 2))
      .then((items) => { if (active) setRecentTransactions(items); })
      .catch(() => { if (active) setRecentTransactions([]); });
    return () => { active = false; };
  }, []));

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <View style={styles.brandRow}>
              <View style={[styles.brandMark, { backgroundColor: colors.primary }]}><AppIcon name="sparkles" size={13} tintColor="#FFFFFF" /></View>
              <AppText variant="caption" weight="bold" style={[styles.brand, { color: colors.primary }]}>MYLIFE</AppText>
            </View>
            <AppText variant="title" weight="bold" style={styles.greeting}>{greetingForCurrentTime(language)}</AppText>
            <AppText variant="caption" tone="secondary">{currentDateLabel(language)}</AppText>
          </View>
          <View style={styles.headerActions}>
            <IconButton icon="search" label="Search all data" onPress={() => router.push('/search')} />
            <IconButton icon={scheme === 'dark' ? 'sun' : 'moon'} label={`Switch to ${scheme === 'dark' ? 'light' : 'dark'} theme`} onPress={toggleMode} />
            <Pressable accessibilityRole="button" accessibilityLabel="Open settings" onPress={() => router.push('/settings')} style={[styles.avatar, { backgroundColor: colors.primarySoft }]}><AppText weight="bold" style={{ color: colors.primary, fontSize: 13 }}>M</AppText></Pressable>
          </View>
        </View>

        <View><SectionHeading title="Your finances" action="Details" onAction={() => router.navigate('/finance')} /><BalanceCard /></View>
        <View><SectionHeading title="Your overview" action="Explore" onAction={() => router.navigate('/notes')} /><OverviewCard /></View>
        <View><SectionHeading title="Coming up" action="See all" onAction={() => router.navigate('/reminders')} /><UpcomingCard /></View>
        <View><SectionHeading title="Recent note" action="See all" onAction={() => router.navigate('/notes')} /><RecentNoteCard /></View>

        <View>
          <SectionHeading title="Recent activity" action="See all" onAction={() => router.navigate('/finance')} />
          <View style={[styles.activityCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {recentTransactions.length ? recentTransactions.map((transaction, index) => (
              <View key={transaction.id} style={[styles.transaction, index > 0 && { borderTopColor: colors.border, borderTopWidth: 1 }]}>
                <View style={[styles.transactionIcon, { backgroundColor: transaction.kind === 'income' ? `${colors.success}18` : colors.primarySoft }]}>
                  <AppIcon name={transaction.kind === 'income' ? 'arrowUpRight' : 'receipt'} size={16} tintColor={transaction.kind === 'income' ? colors.success : colors.primary} />
                </View>
                <View style={styles.transactionCopy}>
                  <AppText weight="semibold" numberOfLines={1}>{transaction.title}</AppText>
                  <AppText variant="caption" tone="secondary">{transaction.category}</AppText>
                </View>
                <AppText variant="caption" weight="semibold" style={{ color: transaction.kind === 'income' ? colors.success : colors.text }}>{transaction.kind === 'income' ? '+' : '−'}{new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(transaction.amount_minor / 100)} MAD</AppText>
              </View>
            )) : <AppText variant="caption" tone="secondary" style={styles.activityEmpty}>No transactions yet</AppText>}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { paddingHorizontal: spacing.page, paddingTop: 8, paddingBottom: 28, gap: spacing.section },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 },
  headerCopy: { gap: 3 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 },
  brandMark: { width: 21, height: 21, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  brand: { fontSize: 10, letterSpacing: 1.35 },
  greeting: { fontSize: 22, letterSpacing: -0.5 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  activityCard: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 14 },
  transaction: { minHeight: 65, flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 9 },
  transactionIcon: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  transactionCopy: { flex: 1, gap: 3 },
  activityEmpty: { textAlign: 'center', paddingVertical: 20 },
});
