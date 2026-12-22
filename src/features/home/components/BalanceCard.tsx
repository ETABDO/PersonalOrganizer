import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { getDatabase } from '@/database/client';
import { getFinanceSummary } from '@/features/finance/data/financeRepository';

function currency(amountMinor: number) {
  return new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amountMinor / 100);
}

export function BalanceCard() {
  const [balanceMinor, setBalanceMinor] = useState(0);
  const [incomeMinor, setIncomeMinor] = useState(0);
  const [expenseMinor, setExpenseMinor] = useState(0);
  useFocusEffect(useCallback(() => {
    let active = true;
    const month = new Date();
    const start = new Date(month.getFullYear(), month.getMonth(), 1).toISOString();
    const end = new Date(month.getFullYear(), month.getMonth() + 1, 1).toISOString();
    getDatabase().then((database) => getFinanceSummary(database, start, end)).then((summary) => {
      if (active) {
        setBalanceMinor(summary.balance_minor);
        setIncomeMinor(summary.income_minor);
        setExpenseMinor(summary.expense_minor);
      }
    }).catch(() => { if (active) { setBalanceMinor(0); setIncomeMinor(0); setExpenseMinor(0); } });
    return () => { active = false; };
  }, []));

  return (
    <View style={styles.card}>
      <View style={styles.glow} />
      <View style={styles.topRow}>
        <View>
          <AppText variant="caption" tone="inverse" weight="medium" style={styles.kicker}>AVAILABLE BALANCE</AppText>
          <View style={styles.amountRow}><AppText tone="inverse" weight="bold" style={styles.amount}>{currency(balanceMinor)}</AppText><AppText tone="inverse" variant="caption" weight="semibold" style={styles.currency}>MAD</AppText></View>
        </View>
        <View style={styles.walletIcon}><AppIcon name="wallet" size={20} tintColor="#FFFFFF" /></View>
      </View>
      <View style={styles.divider} />
      <View style={styles.bottomRow}>
        <View style={styles.metric}><View style={styles.metricLabel}><View style={[styles.dot, { backgroundColor: '#A7F3D0' }]} /><AppText variant="caption" tone="inverse" style={styles.metricCaption}>Income</AppText></View><AppText tone="inverse" weight="semibold" style={styles.metricValue}>+{currency(incomeMinor)}</AppText></View>
        <View style={styles.metric}><View style={styles.metricLabel}><View style={[styles.dot, { backgroundColor: '#FCD34D' }]} /><AppText variant="caption" tone="inverse" style={styles.metricCaption}>Spent</AppText></View><AppText tone="inverse" weight="semibold" style={styles.metricValue}>−{currency(expenseMinor)}</AppText></View>
        <View style={styles.period}><AppText tone="inverse" variant="caption" weight="medium">THIS MONTH</AppText><AppIcon name="arrowUpRight" size={15} tintColor="#FFFFFF" /></View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#4F46E5', borderRadius: 22, padding: 20, overflow: 'hidden' },
  glow: { position: 'absolute', top: -92, right: -55, width: 210, height: 210, borderRadius: 110, backgroundColor: 'rgba(255,255,255,0.09)' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  kicker: { opacity: 0.78, letterSpacing: 1.15, fontSize: 10 },
  amountRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 9 },
  amount: { fontSize: 29, letterSpacing: -0.8, fontVariant: ['tabular-nums'] },
  currency: { opacity: 0.78, letterSpacing: 0.7 },
  walletIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.15)' },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginTop: 18, marginBottom: 14 },
  bottomRow: { flexDirection: 'row', alignItems: 'center' },
  metric: { flex: 1 },
  metricLabel: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  metricCaption: { opacity: 0.78 },
  metricValue: { marginTop: 5, fontSize: 12, fontVariant: ['tabular-nums'] },
  period: { flexDirection: 'row', alignItems: 'center', gap: 2, alignSelf: 'flex-start', marginTop: 1, opacity: 0.85 },
});
