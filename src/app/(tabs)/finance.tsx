import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { getDatabase } from '@/database/client';
import { useDatabaseState } from '@/database/DatabaseProvider';
import { getFinanceSummary, listCategorySpending, listTransactions, removeTransaction, saveTransaction, setOpeningBalance, type CategorySpending, type FinanceFilter, type FinanceSummary, type Transaction, type TransactionDraft, type TransactionKind } from '@/features/finance/data/financeRepository';
import { radius, spacing } from '@/theme/palette';
import { useAppTheme } from '@/theme/ThemeProvider';

const CATEGORIES: Record<TransactionKind, string[]> = {
  expense: ['Food', 'Transport', 'Home', 'Shopping', 'Health', 'Bills', 'Other'],
  income: ['Salary', 'Freelance', 'Gift', 'Refund', 'Other'],
};

function monthBounds(month: Date) {
  const start = new Date(month.getFullYear(), month.getMonth(), 1);
  const end = new Date(month.getFullYear(), month.getMonth() + 1, 1);
  return { start: start.toISOString(), end: end.toISOString() };
}

function monthLabel(month: Date) {
  return new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(month);
}

function currency(amountMinor: number) {
  return new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amountMinor / 100);
}

function shortDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' }).format(new Date(value));
}

function emptyDraft(): TransactionDraft {
  return { title: '', category: CATEGORIES.expense[0], amount_minor: 0, kind: 'expense', occurred_at: new Date().toISOString() };
}

export default function FinanceScreen() {
  const { colors } = useAppTheme();
  const { ready, error: databaseError } = useDatabaseState();
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [filter, setFilter] = useState<FinanceFilter>('all');
  const [summary, setSummary] = useState<FinanceSummary>({ balance_minor: 0, opening_minor: 0, income_minor: 0, expense_minor: 0 });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<CategorySpending[]>([]);
  const [openingModal, setOpeningModal] = useState(false);
  const [openingText, setOpeningText] = useState('0');
  const [editorVisible, setEditorVisible] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [draft, setDraft] = useState<TransactionDraft>(emptyDraft());
  const [amountText, setAmountText] = useState('');
  const [pickerVisible, setPickerVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const bounds = useMemo(() => monthBounds(month), [month]);

  const reload = useCallback(async () => {
    if (!ready) return;
    try {
      const database = await getDatabase();
      const [currentSummary, items, chart] = await Promise.all([
        getFinanceSummary(database, bounds.start, bounds.end),
        listTransactions(database, bounds.start, bounds.end, filter),
        listCategorySpending(database, bounds.start, bounds.end),
      ]);
      setSummary(currentSummary);
      setTransactions(items);
      setCategories(chart);
      setLoadError(null);
    } catch {
      setLoadError('Your finance data could not be loaded. Please try again.');
    }
  }, [bounds.end, bounds.start, filter, ready]);

  useFocusEffect(useCallback(() => { void reload(); }, [reload]));
  const maxCategory = Math.max(...categories.map((item) => item.total_minor), 1);

  const startCreate = () => {
    setEditing(null);
    setDraft(emptyDraft());
    setAmountText('');
    setEditorVisible(true);
  };

  const startEdit = (item: Transaction) => {
    setEditing(item);
    setDraft({ title: item.title, category: item.category, amount_minor: item.amount_minor, kind: item.kind, occurred_at: item.occurred_at });
    setAmountText((item.amount_minor / 100).toFixed(2));
    setEditorVisible(true);
  };

  const save = async () => {
    const amount = Number(amountText.trim().replace(/\s/g, '').replace(',', '.'));
    if (!draft.title.trim()) {
      Alert.alert('Title required', 'Add a description before saving this transaction.');
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0 || !/^\d+(?:[.,]\d{1,2})?$/.test(amountText.trim())) {
      Alert.alert('Check the amount', 'Enter a positive amount with up to two decimal places.');
      return;
    }
    setSaving(true);
    try {
      await saveTransaction(await getDatabase(), { ...draft, amount_minor: Math.round(amount * 100) }, editing?.id);
      setEditorVisible(false);
      await reload();
    } catch {
      Alert.alert('Could not save transaction', 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const saveOpeningBalance = async () => {
    const amount = Number(openingText.trim().replace(/\s/g, '').replace(',', '.'));
    if (!Number.isFinite(amount) || !/^-?\d+(?:[.,]\d{1,2})?$/.test(openingText.trim())) {
      Alert.alert('Check the opening balance', 'Enter a number with up to two decimal places.');
      return;
    }
    try {
      await setOpeningBalance(await getDatabase(), Math.round(amount * 100));
      setOpeningModal(false);
      await reload();
    } catch {
      Alert.alert('Could not save opening balance', 'Please try again.');
    }
  };

  const openOpeningBalance = async () => {
    const database = await getDatabase();
    const row = await database.getFirstAsync<{ value: string }>("SELECT value FROM settings WHERE key = 'opening_balance_minor'");
    setOpeningText(((Number(row?.value ?? 0) || 0) / 100).toFixed(2));
    setOpeningModal(true);
  };

  const confirmDelete = (item: Transaction) => Alert.alert('Delete transaction?', `“${item.title}” will be removed from this device.`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: async () => {
      try { await removeTransaction(await getDatabase(), item.id); await reload(); }
      catch { Alert.alert('Could not delete transaction', 'Please try again.'); }
    } },
  ]);

  const updateDate = (_event: DateTimePickerEvent, picked?: Date) => {
    setPickerVisible(false);
    if (picked) setDraft((current) => ({ ...current, occurred_at: picked.toISOString() }));
  };

  const renderTransaction = ({ item }: { item: Transaction }) => {
    const income = item.kind === 'income';
    return <AppCard style={styles.transactionCard}>
      <Pressable onPress={() => startEdit(item)} style={styles.transactionMain} accessibilityRole="button" accessibilityLabel={`Edit ${item.kind} ${item.title}`}>
        <View style={[styles.transactionIcon, { backgroundColor: income ? `${colors.success}18` : colors.primarySoft }]}><AppIcon name={income ? 'arrowUpRight' : 'receipt'} size={18} tintColor={income ? colors.success : colors.primary} /></View>
        <View style={styles.transactionCopy}><AppText weight="semibold" numberOfLines={1}>{item.title}</AppText><AppText variant="caption" tone="secondary" numberOfLines={1}>{item.category} · {shortDate(item.occurred_at)}</AppText></View>
        <AppText weight="semibold" style={{ color: income ? colors.success : colors.text }}>{income ? '+' : '−'}{currency(item.amount_minor)} MAD</AppText>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${item.title}`} onPress={() => confirmDelete(item)} style={styles.deleteButton}><AppText variant="title" tone="tertiary">×</AppText></Pressable>
    </AppCard>;
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.page}>
        <View style={styles.header}>
          <View><AppText variant="caption" weight="bold" style={{ color: colors.primary }}>MYLIFE</AppText><AppText variant="display" weight="bold">Finance</AppText></View>
          <Pressable accessibilityRole="button" accessibilityLabel="Add transaction" onPress={startCreate} style={[styles.addButton, { backgroundColor: colors.primary }]}><AppIcon name="plus" size={24} tintColor="#FFFFFF" /></Pressable>
        </View>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <View style={[styles.balanceCard, { backgroundColor: colors.primary }]}>
            <View style={styles.balanceTop}><View><AppText variant="caption" tone="inverse" weight="semibold" style={styles.balanceLabel}>AVAILABLE BALANCE</AppText><View style={styles.amountRow}><AppText tone="inverse" weight="bold" style={styles.balanceAmount}>{currency(summary.balance_minor)}</AppText><AppText variant="caption" tone="inverse" weight="semibold">MAD</AppText></View></View><View style={styles.walletIcon}><AppIcon name="wallet" size={21} tintColor="#FFFFFF" /></View></View>
            <View style={styles.balanceRule} />
            <Pressable accessibilityRole="button" onPress={() => void openOpeningBalance()}><AppText variant="caption" tone="inverse" style={styles.openingLink}>Opening balance: {currency(summary.opening_minor)} MAD · Edit</AppText></Pressable>
          </View>
          <View style={styles.monthRow}>
            <Pressable accessibilityRole="button" accessibilityLabel="Previous month" onPress={() => setMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))} style={[styles.monthArrow, { borderColor: colors.border }]}><AppText variant="section" tone="secondary">‹</AppText></Pressable>
            <AppText variant="section" weight="semibold" style={styles.monthName}>{monthLabel(month)}</AppText>
            <Pressable accessibilityRole="button" accessibilityLabel="Next month" onPress={() => setMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))} style={[styles.monthArrow, { borderColor: colors.border }]}><AppText variant="section" tone="secondary">›</AppText></Pressable>
          </View>
          <View style={styles.summaryRow}>
            <AppCard style={styles.summaryCard}><View style={[styles.summaryMark, { backgroundColor: `${colors.success}18` }]}><AppIcon name="arrowUpRight" size={16} tintColor={colors.success} /></View><AppText variant="caption" tone="secondary">Income</AppText><AppText weight="bold" numberOfLines={1} style={{ color: colors.success }}>{currency(summary.income_minor)}</AppText><AppText variant="caption" tone="tertiary">MAD</AppText></AppCard>
            <AppCard style={styles.summaryCard}><View style={[styles.summaryMark, { backgroundColor: colors.primarySoft }]}><AppIcon name="receipt" size={15} tintColor={colors.primary} /></View><AppText variant="caption" tone="secondary">Spent</AppText><AppText weight="bold" numberOfLines={1}>{currency(summary.expense_minor)}</AppText><AppText variant="caption" tone="tertiary">MAD</AppText></AppCard>
          </View>
          <AppCard style={styles.chartCard}>
            <View style={styles.sectionHeader}><AppText variant="section" weight="semibold">Spending by category</AppText><AppText variant="caption" tone="secondary">MAD</AppText></View>
            {categories.length ? categories.map((item) => <View key={item.category} style={styles.chartRow}>
              <View style={styles.chartLabel}><AppText variant="caption" weight="medium" numberOfLines={1}>{item.category}</AppText><AppText variant="caption" tone="secondary">{currency(item.total_minor)}</AppText></View>
              <View style={[styles.barTrack, { backgroundColor: colors.background }]}><View style={[styles.barFill, { backgroundColor: colors.primary, width: `${Math.max(5, Math.round((item.total_minor / maxCategory) * 100))}%` }]} /></View>
            </View>) : <AppText variant="caption" tone="secondary" style={styles.noChart}>Expense categories will appear here.</AppText>}
          </AppCard>
          <View style={styles.transactionHeader}><AppText variant="section" weight="semibold">Transactions</AppText><AppText variant="caption" tone="secondary">{transactions.length}</AppText></View>
          <View style={styles.filters}>{([{ label: 'All', value: 'all' }, { label: 'Income', value: 'income' }, { label: 'Expenses', value: 'expense' }] as const).map((item) => {
            const selected = filter === item.value;
            return <Pressable key={item.value} onPress={() => setFilter(item.value)} style={[styles.filter, { backgroundColor: selected ? colors.primary : colors.surface, borderColor: selected ? colors.primary : colors.border }]}><AppText variant="caption" weight="semibold" style={{ color: selected ? '#FFFFFF' : colors.textSecondary }}>{item.label}</AppText></Pressable>;
          })}</View>
          {databaseError || loadError ? <AppCard><AppText style={{ color: colors.danger }}>{databaseError ?? loadError}</AppText></AppCard> : null}
          {!transactions.length ? <View style={styles.empty}><View style={[styles.emptyIcon, { backgroundColor: colors.primarySoft }]}><AppIcon name="finance" size={23} tintColor={colors.primary} /></View><AppText weight="semibold">No transactions this month</AppText><AppText variant="caption" tone="secondary" style={styles.emptyCopy}>Add an income or expense to see your monthly activity.</AppText></View> : <FlatList data={transactions} renderItem={renderTransaction} keyExtractor={(item) => String(item.id)} scrollEnabled={false} contentContainerStyle={styles.transactionList} />}
        </ScrollView>
      </View>

      <Modal visible={editorVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setEditorVisible(false)}>
        <KeyboardAvoidingView style={[styles.modal, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.modalHeader}><Pressable onPress={() => setEditorVisible(false)}><AppText weight="semibold" tone="secondary">Cancel</AppText></Pressable><AppText variant="section" weight="bold">{editing ? 'Edit transaction' : 'New transaction'}</AppText>{editing ? <Pressable onPress={() => confirmDelete(editing)}><AppText weight="semibold" style={{ color: colors.danger }}>Delete</AppText></Pressable> : <View style={{ width: 48 }} />}</View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.editorBody}>
            <View style={[styles.kindSwitch, { backgroundColor: colors.surface, borderColor: colors.border }]}>{(['expense', 'income'] as const).map((kind) => { const selected = draft.kind === kind; return <Pressable key={kind} onPress={() => setDraft((current) => ({ ...current, kind, category: CATEGORIES[kind][0] }))} style={[styles.kindOption, selected && { backgroundColor: kind === 'income' ? colors.success : colors.primary }]}><AppText weight="semibold" style={{ color: selected ? '#FFFFFF' : colors.textSecondary }}>{kind === 'income' ? 'Income' : 'Expense'}</AppText></Pressable>; })}</View>
            <AppText variant="caption" weight="semibold" tone="secondary">AMOUNT · MAD</AppText>
            <View style={[styles.amountInputWrap, { backgroundColor: colors.surface, borderColor: colors.border }]}><TextInput value={amountText} onChangeText={setAmountText} placeholder="0.00" placeholderTextColor={colors.textTertiary} keyboardType="decimal-pad" style={[styles.amountInput, { color: colors.text }]} /><AppText weight="semibold" tone="secondary">MAD</AppText></View>
            <AppText variant="caption" weight="semibold" tone="secondary">DESCRIPTION</AppText>
            <TextInput value={draft.title} onChangeText={(title) => setDraft((current) => ({ ...current, title }))} placeholder="What was this for?" placeholderTextColor={colors.textTertiary} style={[styles.textInput, { color: colors.text, borderColor: colors.border }]} maxLength={120} />
            <AppText variant="caption" weight="semibold" tone="secondary">CATEGORY</AppText>
            <View style={styles.categoryOptions}>{CATEGORIES[draft.kind].map((category) => { const selected = category === draft.category; return <Pressable key={category} onPress={() => setDraft((current) => ({ ...current, category }))} style={[styles.filter, { backgroundColor: selected ? colors.primarySoft : colors.surface, borderColor: selected ? colors.primary : colors.border }]}><AppText variant="caption" weight="semibold" style={{ color: selected ? colors.primary : colors.textSecondary }}>{category}</AppText></Pressable>; })}</View>
            <AppText variant="caption" weight="semibold" tone="secondary">DATE</AppText>
            <Pressable onPress={() => setPickerVisible(true)} style={[styles.dateButton, { backgroundColor: colors.surface, borderColor: colors.border }]}><AppIcon name="calendar" size={17} tintColor={colors.primary} /><AppText weight="semibold">{new Intl.DateTimeFormat(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(draft.occurred_at))}</AppText></Pressable>
            {pickerVisible ? <DateTimePicker value={new Date(draft.occurred_at)} mode="date" display={Platform.OS === 'android' ? 'default' : 'spinner'} onChange={updateDate} /> : null}
          </ScrollView>
          <View style={styles.modalActions}><PrimaryButton title={saving ? 'Saving…' : editing ? 'Save changes' : 'Save transaction'} onPress={() => void save()} disabled={saving} style={styles.saveButton} /></View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={openingModal} transparent animationType="fade" onRequestClose={() => setOpeningModal(false)}>
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}><View style={[styles.openingDialog, { backgroundColor: colors.surface }]}>
          <AppText variant="section" weight="bold">Opening balance</AppText><AppText variant="caption" tone="secondary">Set the amount before your recorded transactions.</AppText>
          <View style={[styles.amountInputWrap, { backgroundColor: colors.surface, borderColor: colors.border }]}><TextInput value={openingText} onChangeText={setOpeningText} keyboardType="numbers-and-punctuation" style={[styles.amountInput, { color: colors.text }]} /><AppText weight="semibold" tone="secondary">MAD</AppText></View>
          <View style={styles.dialogActions}><Pressable onPress={() => setOpeningModal(false)}><AppText weight="semibold" tone="secondary">Cancel</AppText></Pressable><Pressable onPress={() => void saveOpeningBalance()}><AppText weight="semibold" style={{ color: colors.primary }}>Save</AppText></Pressable></View>
        </View></View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  page: { flex: 1, paddingHorizontal: spacing.page, paddingTop: 8 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 17 },
  addButton: { width: 46, height: 46, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  content: { gap: 17, paddingBottom: 28 },
  balanceCard: { borderRadius: radius.large, padding: 18, overflow: 'hidden' },
  balanceTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  balanceLabel: { letterSpacing: 1 },
  amountRow: { flexDirection: 'row', alignItems: 'baseline', gap: 7, marginTop: 7 },
  balanceAmount: { fontSize: 28, fontVariant: ['tabular-nums'] },
  walletIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: '#FFFFFF24' },
  balanceRule: { height: 1, backgroundColor: '#FFFFFF36', marginTop: 16, marginBottom: 11 },
  openingLink: { opacity: 0.82 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  monthArrow: { width: 37, height: 37, borderWidth: 1, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  monthName: { textTransform: 'capitalize' },
  summaryRow: { flexDirection: 'row', gap: 10 },
  summaryCard: { flex: 1, gap: 5, padding: 13 },
  summaryMark: { width: 32, height: 32, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  chartCard: { gap: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chartRow: { gap: 6 },
  chartLabel: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  barTrack: { height: 7, borderRadius: 5, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 5 },
  noChart: { paddingVertical: 4 },
  transactionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 1 },
  filters: { flexDirection: 'row', gap: 8 },
  filter: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 9 },
  transactionList: { gap: 8 },
  transactionCard: { flexDirection: 'row', alignItems: 'center', padding: 11, gap: 2 },
  transactionMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  transactionIcon: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  transactionCopy: { flex: 1, gap: 3 },
  deleteButton: { width: 28, height: 34, alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', gap: 10, paddingVertical: 24 },
  emptyIcon: { width: 50, height: 50, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  emptyCopy: { textAlign: 'center', lineHeight: 20 },
  modal: { flex: 1, paddingTop: 12 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.page, paddingVertical: 12 },
  editorBody: { padding: spacing.page, gap: 12, flexGrow: 1 },
  kindSwitch: { flexDirection: 'row', borderWidth: 1, borderRadius: radius.button, padding: 4, marginBottom: 4 },
  kindOption: { flex: 1, minHeight: 41, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  amountInputWrap: { minHeight: 53, borderWidth: 1, borderRadius: radius.button, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 13 },
  amountInput: { flex: 1, minHeight: 50, fontSize: 21, fontWeight: '700', fontVariant: ['tabular-nums'] },
  textInput: { minHeight: 50, borderWidth: 1, borderRadius: radius.button, paddingHorizontal: 13, fontSize: 16 },
  categoryOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dateButton: { minHeight: 50, borderWidth: 1, borderRadius: radius.button, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 9 },
  modalActions: { padding: spacing.page, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#77777730' },
  saveButton: { width: '100%' },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.page },
  openingDialog: { width: '100%', borderRadius: radius.large, padding: spacing.card, gap: 14 },
  dialogActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 25, paddingTop: 2 },
});
