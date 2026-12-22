import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { SearchField } from '@/components/ui/SearchField';
import { getDatabase } from '@/database/client';
import { useDatabaseState } from '@/database/DatabaseProvider';
import { searchLocalData, type SearchFilter, type SearchResult } from '@/features/search/data/searchRepository';
import { spacing, radius } from '@/theme/palette';
import { useAppTheme } from '@/theme/ThemeProvider';

const FILTERS: { value: SearchFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'note', label: 'Notes' },
  { value: 'reminder', label: 'Reminders' },
  { value: 'file', label: 'Files' },
  { value: 'transaction', label: 'Finance' },
];

function kindLabel(result: SearchResult) {
  if (result.kind === 'note') return 'Note';
  if (result.kind === 'reminder') return 'Reminder';
  if (result.kind === 'file' || result.kind === 'folder') return result.kind === 'folder' ? 'Folder' : 'File';
  return 'Transaction';
}

function iconName(result: SearchResult): 'notes' | 'reminders' | 'files' | 'finance' {
  if (result.kind === 'note') return 'notes';
  if (result.kind === 'reminder') return 'reminders';
  if (result.kind === 'file' || result.kind === 'folder') return 'files';
  return 'finance';
}

function openResult(result: SearchResult) {
  if (result.kind === 'note') router.navigate('/notes');
  else if (result.kind === 'reminder') router.navigate('/reminders');
  else if (result.kind === 'file' || result.kind === 'folder') router.navigate('/files');
  else router.navigate('/finance');
}

export default function SearchScreen() {
  const { colors } = useAppTheme();
  const { ready, error } = useDatabaseState();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<SearchFilter>('all');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const performSearch = useCallback(async () => {
    if (!ready || !query.trim()) {
      setResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    try {
      setResults(await searchLocalData(await getDatabase(), query, filter));
      setLoadError(false);
    } catch {
      setLoadError(true);
      setResults([]);
    } finally {
      setSearching(false);
    }
  }, [filter, query, ready]);

  useFocusEffect(useCallback(() => { void performSearch(); }, [performSearch]));
  const title = useMemo(() => query.trim() ? `Results for “${query.trim()}”` : 'Search your organizer', [query]);

  const renderResult = ({ item }: { item: SearchResult }) => <Pressable onPress={() => openResult(item)} accessibilityRole="button" accessibilityLabel={`Open ${kindLabel(item)} ${item.title}`}>
    <AppCard style={styles.result}>
      <View style={[styles.resultIcon, { backgroundColor: colors.primarySoft }]}><AppIcon name={iconName(item)} size={18} tintColor={colors.primary} /></View>
      <View style={styles.resultCopy}><View style={styles.resultHeading}><AppText weight="semibold" numberOfLines={1} style={styles.resultTitle}>{item.title}</AppText><AppText variant="caption" tone="tertiary">{kindLabel(item)}</AppText></View><AppText variant="caption" tone="secondary" numberOfLines={2}>{item.detail}</AppText></View>
      <AppIcon name="chevronRight" size={15} tintColor={colors.textTertiary} />
    </AppCard>
  </Pressable>;

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.page}>
        <View style={styles.header}><View><AppText variant="caption" weight="bold" style={{ color: colors.primary }}>MYLIFE</AppText><AppText variant="display" weight="bold">Search</AppText></View><IconButton icon="arrowRight" label="Close search" onPress={() => router.back()} /></View>
        <SearchField value={query} onChangeText={setQuery} placeholder="Notes, reminders, files, finance" autoFocus accessibilityLabel="Search all local data" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>{FILTERS.map((item) => { const selected = filter === item.value; return <Pressable key={item.value} onPress={() => setFilter(item.value)} style={[styles.filter, { backgroundColor: selected ? colors.primary : colors.surface, borderColor: selected ? colors.primary : colors.border }]}><AppText variant="caption" weight="semibold" style={{ color: selected ? '#FFFFFF' : colors.textSecondary }}>{item.label}</AppText></Pressable>; })}</ScrollView>
        <AppText variant="section" weight="semibold" style={styles.title}>{title}</AppText>
        {error || loadError ? <AppCard><AppText style={{ color: colors.danger }}>{error ?? 'Search is unavailable right now.'}</AppText></AppCard> : null}
        {!query.trim() ? <View style={styles.empty}><View style={[styles.emptyIcon, { backgroundColor: colors.primarySoft }]}><AppIcon name="search" size={24} tintColor={colors.primary} /></View><AppText variant="section" weight="semibold">Find something fast</AppText><AppText tone="secondary" style={styles.emptyText}>Search titles, note text, categories, reminders, file names, and transactions stored on this device.</AppText></View> : null}
        {query.trim() && !searching && results.length === 0 ? <View style={styles.empty}><AppText variant="section" weight="semibold">No results</AppText><AppText tone="secondary">Try another word or section.</AppText></View> : null}
        {searching ? <View style={styles.loading}><AppText tone="secondary">Searching on this device…</AppText></View> : results.length > 0 ? <FlatList data={results} renderItem={renderResult} keyExtractor={(item) => `${item.kind}-${item.id}`} contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} /> : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  page: { flex: 1, paddingHorizontal: spacing.page, paddingTop: 8 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 17 },
  filters: { gap: 8, paddingVertical: 13 },
  filter: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 13, paddingVertical: 9 },
  title: { marginTop: 5, marginBottom: 12 },
  list: { gap: 10, paddingBottom: 24 },
  result: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  resultIcon: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  resultCopy: { flex: 1, gap: 4 },
  resultHeading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  resultTitle: { flex: 1 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 11, paddingHorizontal: 24 },
  emptyIcon: { width: 56, height: 56, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  emptyText: { textAlign: 'center', lineHeight: 21 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
