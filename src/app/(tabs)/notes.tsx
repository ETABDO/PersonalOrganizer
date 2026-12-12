import { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { SearchField } from '@/components/ui/SearchField';
import { getDatabase } from '@/database/client';
import { useDatabaseState } from '@/database/DatabaseProvider';
import { listNotes, removeNote, saveNote, type Note, type NoteDraft } from '@/features/notes/data/notesRepository';
import { radius, spacing } from '@/theme/palette';
import { useAppTheme } from '@/theme/ThemeProvider';

const CATEGORIES = ['Personal', 'Work', 'Ideas', 'Lists'];
const EMPTY_DRAFT: NoteDraft = { title: '', content: '', category: 'Personal', is_pinned: 0 };

function updatedLabel(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date);
}

export default function NotesScreen() {
  const { colors } = useAppTheme();
  const { ready, error: databaseError } = useDatabaseState();
  const [notes, setNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [editorVisible, setEditorVisible] = useState(false);
  const [editingId, setEditingId] = useState<number | undefined>();
  const [draft, setDraft] = useState<NoteDraft>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!ready) return;
    try {
      const database = await getDatabase();
      setNotes(await listNotes(database, search, selectedCategory));
      setLoadError(null);
    } catch {
      setLoadError('Notes could not be loaded. Please try again.');
    }
  }, [ready, search, selectedCategory]);

  // Refresh on entry and whenever the search or category filter changes.
  useFocusEffect(useCallback(() => { void reload(); }, [reload]));

  const beginCreate = () => {
    setEditingId(undefined);
    setDraft(EMPTY_DRAFT);
    setEditorVisible(true);
  };

  const beginEdit = (note: Note) => {
    setEditingId(note.id);
    setDraft({ title: note.title, content: note.content, category: note.category, is_pinned: note.is_pinned });
    setEditorVisible(true);
  };

  const persist = async () => {
    if (!draft.title.trim()) {
      Alert.alert('Title required', 'Add a title before saving this note.');
      return;
    }
    setSaving(true);
    try {
      await saveNote(await getDatabase(), draft, editingId);
      setEditorVisible(false);
      await reload();
    } catch {
      Alert.alert('Could not save note', 'Your note was not saved. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (note: Note) => Alert.alert('Delete note?', `“${note.title}” will be removed from this device.`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: async () => {
      try { await removeNote(await getDatabase(), note.id); setEditorVisible(false); await reload(); }
      catch { Alert.alert('Could not delete note', 'Please try again.'); }
    } },
  ]);

  const categories = useMemo(() => ['All', ...new Set([...CATEGORIES, ...notes.map((note) => note.category)])], [notes]);

  const renderNote = ({ item }: { item: Note }) => (
    <Pressable accessibilityRole="button" accessibilityLabel={`Edit note ${item.title}`} onPress={() => beginEdit(item)}>
      <AppCard style={styles.noteCard}>
        <View style={styles.noteHeading}>
          <AppText variant="section" weight="semibold" numberOfLines={1} style={styles.noteTitle}>{item.title}</AppText>
          {item.is_pinned ? <AppIcon name="pin" size={17} tintColor={colors.primary} /> : null}
        </View>
        <AppText tone="secondary" numberOfLines={3} style={styles.noteContent}>{item.content || 'No details yet'}</AppText>
        <View style={styles.noteMeta}>
          <View style={[styles.categoryBadge, { backgroundColor: colors.primarySoft }]}><AppText variant="caption" weight="semibold" style={{ color: colors.primary }}>{item.category}</AppText></View>
          <AppText variant="caption" tone="tertiary">{updatedLabel(item.updated_at)}</AppText>
        </View>
      </AppCard>
    </Pressable>
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.page}>
        <View style={styles.header}>
          <View><AppText variant="caption" weight="bold" style={{ color: colors.primary }}>MYLIFE</AppText><AppText variant="display" weight="bold">Notes</AppText></View>
          <Pressable accessibilityRole="button" accessibilityLabel="Create note" onPress={beginCreate} style={[styles.addButton, { backgroundColor: colors.primary }]}><AppIcon name="plus" size={24} tintColor="#FFFFFF" /></Pressable>
        </View>
        <SearchField value={search} onChangeText={setSearch} placeholder="Search your notes" accessibilityLabel="Search notes" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {categories.map((category) => {
            const selected = selectedCategory === category;
            return <Pressable key={category} onPress={() => setSelectedCategory(category)} style={[styles.filter, { backgroundColor: selected ? colors.primary : colors.surface, borderColor: selected ? colors.primary : colors.border }]}><AppText variant="caption" weight="semibold" style={{ color: selected ? '#FFFFFF' : colors.textSecondary }}>{category}</AppText></Pressable>;
          })}
        </ScrollView>
        {databaseError || loadError ? <AppCard><AppText style={{ color: colors.danger }}>{databaseError ?? loadError}</AppText></AppCard> : null}
        {!ready && !databaseError ? <View style={styles.center}><AppText tone="secondary">Opening your private notes…</AppText></View> : null}
        {ready && notes.length === 0 ? (
          <View style={styles.center}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.primarySoft }]}><AppIcon name="notes" size={25} tintColor={colors.primary} /></View>
            <AppText variant="section" weight="semibold">{search ? 'No notes found' : 'Start with a note'}</AppText>
            <AppText tone="secondary" style={styles.emptyCopy}>{search ? 'Try a different word or category.' : 'Capture an idea, a list, or anything you want to remember.'}</AppText>
            {!search ? <PrimaryButton title="Create your first note" icon="plus" onPress={beginCreate} style={styles.createButton} /> : null}
          </View>
        ) : null}
        {notes.length > 0 ? <FlatList data={notes} renderItem={renderNote} keyExtractor={(item) => String(item.id)} contentContainerStyle={styles.list} showsVerticalScrollIndicator={false} /> : null}
      </View>

      <Modal visible={editorVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setEditorVisible(false)}>
        <KeyboardAvoidingView style={[styles.modal, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.modalHeader}>
            <Pressable onPress={() => setEditorVisible(false)} accessibilityRole="button"><AppText weight="semibold" tone="secondary">Cancel</AppText></Pressable>
            <AppText variant="section" weight="bold">{editingId ? 'Edit note' : 'New note'}</AppText>
            {editingId ? <Pressable accessibilityRole="button" onPress={() => { const note = notes.find((item) => item.id === editingId); if (note) confirmDelete(note); }}><AppText weight="semibold" style={{ color: colors.danger }}>Delete</AppText></Pressable> : <View style={{ width: 48 }} />}
          </View>
          <TextInput value={draft.title} onChangeText={(title) => setDraft((current) => ({ ...current, title }))} placeholder="Title" placeholderTextColor={colors.textTertiary} style={[styles.titleInput, { color: colors.text, borderBottomColor: colors.border }]} maxLength={120} returnKeyType="next" />
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.editorBody}>
            <AppText variant="caption" weight="semibold" tone="secondary">CATEGORY</AppText>
            <View style={styles.categoryOptions}>{CATEGORIES.map((category) => { const selected = draft.category === category; return <Pressable key={category} onPress={() => setDraft((current) => ({ ...current, category }))} style={[styles.filter, { backgroundColor: selected ? colors.primary : colors.surface, borderColor: selected ? colors.primary : colors.border }]}><AppText variant="caption" weight="semibold" style={{ color: selected ? '#FFFFFF' : colors.textSecondary }}>{category}</AppText></Pressable>; })}</View>
            <TextInput value={draft.content} onChangeText={(content) => setDraft((current) => ({ ...current, content }))} placeholder="Write something to remember…" placeholderTextColor={colors.textTertiary} multiline textAlignVertical="top" style={[styles.contentInput, { color: colors.text }]} />
          </ScrollView>
          <View style={styles.modalActions}>
            <Pressable onPress={() => setDraft((current) => ({ ...current, is_pinned: current.is_pinned ? 0 : 1 }))} style={[styles.pinButton, { borderColor: colors.border }]}><AppIcon name="pin" size={18} tintColor={draft.is_pinned ? colors.primary : colors.textSecondary} /><AppText weight="semibold" style={{ color: draft.is_pinned ? colors.primary : colors.textSecondary }}>{draft.is_pinned ? 'Pinned' : 'Pin note'}</AppText></Pressable>
            <PrimaryButton title={saving ? 'Saving…' : 'Save note'} onPress={persist} disabled={saving} style={styles.saveButton} />
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  page: { flex: 1, paddingHorizontal: spacing.page, paddingTop: 8 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  addButton: { width: 46, height: 46, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  filters: { gap: 8, paddingVertical: 14 },
  filter: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 15, paddingVertical: 9 },
  list: { gap: 12, paddingBottom: 24 },
  noteCard: { gap: 9 },
  noteHeading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  noteTitle: { flex: 1 },
  noteContent: { lineHeight: 21 },
  noteMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 3 },
  categoryBadge: { borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 5 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, gap: 12 },
  emptyIcon: { width: 58, height: 58, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  emptyCopy: { textAlign: 'center', lineHeight: 21 },
  createButton: { marginTop: 6 },
  modal: { flex: 1, paddingTop: 12 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.page, paddingVertical: 12 },
  titleInput: { marginHorizontal: spacing.page, paddingVertical: 15, fontSize: 24, fontWeight: '700', borderBottomWidth: 1 },
  editorBody: { padding: spacing.page, gap: 14, flexGrow: 1 },
  categoryOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  contentInput: { minHeight: 220, fontSize: 16, lineHeight: 24, paddingTop: 8 },
  modalActions: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#77777730', padding: spacing.page, flexDirection: 'row', gap: 10, alignItems: 'center' },
  pinButton: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, borderWidth: 1, borderRadius: radius.button },
  saveButton: { flex: 1 },
});
