import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { getDatabase } from '@/database/client';
import { useDatabaseState } from '@/database/DatabaseProvider';
import { addStoredFile, createFolder, deleteFolder, getStorageUsage, listAllFolders, listFiles, listFolders, moveStoredFile, removeStoredFile, renameFolder, renameStoredFile, type Folder, type StoredFile } from '@/features/files/data/filesRepository';
import { copyIntoPrivateStorage, deletePrivateFile } from '@/features/files/services/privateFileStorage';
import { radius, spacing } from '@/theme/palette';
import { useAppTheme } from '@/theme/ThemeProvider';

function formatBytes(value: number) {
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  if (value < 1024 * 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(1)} MB`;
  return `${(value / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function folderLabel(folder: Folder, allFolders: Folder[]) {
  const names = [folder.name];
  let parentId = folder.parent_id;
  while (parentId !== null) {
    const parent = allFolders.find((item) => item.id === parentId);
    if (!parent) break;
    names.unshift(parent.name);
    parentId = parent.parent_id;
  }
  return names.join(' / ');
}

export default function FilesScreen() {
  const { colors } = useAppTheme();
  const { ready, error: databaseError } = useDatabaseState();
  const [path, setPath] = useState<Folder[]>([]);
  const currentFolder = path.at(-1) ?? null;
  const currentFolderId = currentFolder?.id ?? null;
  const [folders, setFolders] = useState<Folder[]>([]);
  const [allFolders, setAllFolders] = useState<Folder[]>([]);
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [storageBytes, setStorageBytes] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [folderEditorOpen, setFolderEditorOpen] = useState(false);
  const [folderBeingRenamed, setFolderBeingRenamed] = useState<Folder | null>(null);
  const [renameFileTarget, setRenameFileTarget] = useState<StoredFile | null>(null);
  const [folderName, setFolderName] = useState('');
  const [actionFolder, setActionFolder] = useState<Folder | null>(null);
  const [actionFile, setActionFile] = useState<StoredFile | null>(null);
  const [movingFile, setMovingFile] = useState<StoredFile | null>(null);
  const [saving, setSaving] = useState(false);

  const reload = useCallback(async () => {
    if (!ready) return;
    try {
      const database = await getDatabase();
      const [currentFolders, currentFiles, everyFolder, usage] = await Promise.all([
        listFolders(database, currentFolderId),
        listFiles(database, currentFolderId),
        listAllFolders(database),
        getStorageUsage(database),
      ]);
      setFolders(currentFolders);
      setFiles(currentFiles);
      setAllFolders(everyFolder);
      setStorageBytes(usage);
      setLoadError(null);
    } catch {
      setLoadError('Your files could not be loaded. Please try again.');
    }
  }, [currentFolderId, ready]);

  useFocusEffect(useCallback(() => { void reload(); }, [reload]));

  const moveTargets = useMemo(() => [null, ...allFolders.filter((folder) => folder.id !== currentFolder?.id)], [allFolders, currentFolder?.id]);

  const openFolderEditor = (folder?: Folder) => {
    setFolderBeingRenamed(folder ?? null);
    setRenameFileTarget(null);
    setFolderName(folder?.name ?? '');
    setActionFolder(null);
    setFolderEditorOpen(true);
  };

  const saveFolder = async () => {
    const name = folderName.trim();
    if (!name) {
      Alert.alert('Folder name required', 'Enter a name before saving this folder.');
      return;
    }
    setSaving(true);
    try {
      const database = await getDatabase();
      if (folderBeingRenamed) await renameFolder(database, folderBeingRenamed.id, name);
      else if (renameFileTarget) await renameStoredFile(database, renameFileTarget.id, name);
      else await createFolder(database, name, currentFolderId);
      setFolderEditorOpen(false);
      setRenameFileTarget(null);
      await reload();
    } catch {
      Alert.alert('Could not save folder', 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const importFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: '*/*', multiple: false, copyToCacheDirectory: true });
      if (result.canceled) return;
      const asset = result.assets[0];
      let privateCopy: Awaited<ReturnType<typeof copyIntoPrivateStorage>> | undefined;
      try {
        privateCopy = await copyIntoPrivateStorage(asset);
        await addStoredFile(await getDatabase(), {
          folder_id: currentFolder?.id ?? null,
          name: asset.name,
          mime_type: asset.mimeType ?? null,
          local_uri: privateCopy.uri,
          size_bytes: asset.size ?? privateCopy.sizeBytes,
        });
        await reload();
      } catch (error) {
        if (privateCopy) await deletePrivateFile(privateCopy.uri).catch(() => undefined);
        throw error;
      }
    } catch (error) {
      Alert.alert('Could not import file', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  const openFile = async (file: StoredFile) => {
    try {
      await new File(file.local_uri).preview({ title: file.name, mimeType: file.mime_type ?? undefined });
    } catch {
      Alert.alert('Preview unavailable', 'No app on this device can preview this file type.');
    }
  };

  const confirmDeleteFolder = (folder: Folder) => Alert.alert('Delete folder?', `“${folder.name}” and its child folders will be removed. Files inside will stay on this device in the main folder.`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: async () => {
      try { await deleteFolder(await getDatabase(), folder.id); setActionFolder(null); await reload(); }
      catch { Alert.alert('Could not delete folder', 'Please try again.'); }
    } },
  ]);

  const confirmDeleteFile = (file: StoredFile) => Alert.alert('Delete file?', `“${file.name}” will be removed from this device.`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: async () => {
      try {
        await removeStoredFile(await getDatabase(), file.id);
        await deletePrivateFile(file.local_uri);
        setActionFile(null);
        await reload();
      } catch { Alert.alert('Could not delete file', 'Please try again.'); }
    } },
  ]);

  const renderFolder = ({ item }: { item: Folder }) => (
    <Pressable onPress={() => setPath((current) => [...current, item])} style={[styles.entry, { backgroundColor: colors.surface, borderColor: colors.border }]} accessibilityRole="button" accessibilityLabel={`Open folder ${item.name}`}>
      <View style={[styles.entryIcon, { backgroundColor: colors.primarySoft }]}><AppIcon name="folder" size={19} tintColor={colors.primary} /></View>
      <View style={styles.entryCopy}><AppText weight="semibold" numberOfLines={1}>{item.name}</AppText><AppText variant="caption" tone="secondary">Folder</AppText></View>
      <Pressable accessibilityRole="button" accessibilityLabel={`Actions for ${item.name}`} onPress={() => setActionFolder(item)} style={styles.moreButton}><AppText variant="title" tone="secondary">⋯</AppText></Pressable>
    </Pressable>
  );

  const renderFile = ({ item }: { item: StoredFile }) => (
    <Pressable onPress={() => void openFile(item)} style={[styles.entry, { backgroundColor: colors.surface, borderColor: colors.border }]} accessibilityRole="button" accessibilityLabel={`Open ${item.name}`}>
      <View style={[styles.entryIcon, { backgroundColor: colors.background }]}><AppIcon name={item.mime_type?.startsWith('image/') ? 'files' : 'notes'} size={19} tintColor={colors.textSecondary} /></View>
      <View style={styles.entryCopy}><AppText weight="semibold" numberOfLines={1}>{item.name}</AppText><AppText variant="caption" tone="secondary">{formatBytes(item.size_bytes)}</AppText></View>
      <Pressable accessibilityRole="button" accessibilityLabel={`Actions for ${item.name}`} onPress={() => setActionFile(item)} style={styles.moreButton}><AppText variant="title" tone="secondary">⋯</AppText></Pressable>
    </Pressable>
  );

  const entries = useMemo(() => [
    ...folders.map((item) => ({ kind: 'folder' as const, item })),
    ...files.map((item) => ({ kind: 'file' as const, item })),
  ], [files, folders]);

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.page}>
        <View style={styles.header}>
          <View><AppText variant="caption" weight="bold" style={{ color: colors.primary }}>MYLIFE</AppText><AppText variant="display" weight="bold">Files</AppText></View>
          <View style={styles.headerActions}>
            <Pressable accessibilityRole="button" accessibilityLabel="Create folder" onPress={() => openFolderEditor()} style={[styles.actionButton, { backgroundColor: colors.surface, borderColor: colors.border }]}><AppIcon name="folder" size={19} tintColor={colors.primary} /><AppIcon name="plus" size={12} tintColor={colors.primary} /></Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Import file" onPress={() => void importFile()} style={[styles.addButton, { backgroundColor: colors.primary }]}><AppIcon name="plus" size={24} tintColor="#FFFFFF" /></Pressable>
          </View>
        </View>
        <AppCard style={styles.storageCard}>
          <View style={[styles.storageIcon, { backgroundColor: colors.primarySoft }]}><AppIcon name="files" size={18} tintColor={colors.primary} /></View>
          <View style={styles.storageCopy}><AppText weight="semibold">Private storage</AppText><AppText variant="caption" tone="secondary">{formatBytes(storageBytes)} used on this device</AppText></View>
        </AppCard>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.breadcrumbs}>
          <Pressable onPress={() => setPath([])} accessibilityRole="button"><AppText variant="caption" weight={path.length ? 'medium' : 'semibold'} style={{ color: path.length ? colors.textSecondary : colors.primary }}>Files</AppText></Pressable>
          {path.map((folder, index) => <View key={folder.id} style={styles.crumb}><AppIcon name="chevronRight" size={13} tintColor={colors.textTertiary} /><Pressable onPress={() => setPath((current) => current.slice(0, index + 1))}><AppText variant="caption" weight={index === path.length - 1 ? 'semibold' : 'medium'} style={{ color: index === path.length - 1 ? colors.primary : colors.textSecondary }}>{folder.name}</AppText></Pressable></View>)}
        </ScrollView>
        {databaseError || loadError ? <AppCard><AppText style={{ color: colors.danger }}>{databaseError ?? loadError}</AppText></AppCard> : null}
        <FlatList
          data={entries}
          renderItem={({ item }) => item.kind === 'folder' ? renderFolder({ item: item.item }) : renderFile({ item: item.item })}
          keyExtractor={(entry) => `${entry.kind}-${entry.item.id}`}
          ListHeaderComponent={entries.length ? <AppText variant="section" weight="semibold" style={styles.listHeading}>{currentFolder ? currentFolder.name : 'Your library'}</AppText> : undefined}
          ListEmptyComponent={ready ? <View style={styles.empty}><View style={[styles.emptyIcon, { backgroundColor: colors.primarySoft }]}><AppIcon name="folder" size={24} tintColor={colors.primary} /></View><AppText variant="section" weight="semibold">This folder is empty</AppText><AppText tone="secondary" style={styles.emptyCopy}>Create a folder or import a document to keep it private on this device.</AppText></View> : <View style={styles.empty}><AppText tone="secondary">Opening your private files…</AppText></View>}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      </View>

      <Modal visible={folderEditorOpen} transparent animationType="fade" onRequestClose={() => setFolderEditorOpen(false)}>
        <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.dialog, { backgroundColor: colors.surface }]}>
            <AppText variant="section" weight="bold">{folderBeingRenamed ? 'Rename folder' : renameFileTarget ? 'Rename file' : 'New folder'}</AppText>
            <TextInput value={folderName} onChangeText={setFolderName} placeholder="Folder name" placeholderTextColor={colors.textTertiary} style={[styles.folderInput, { color: colors.text, borderColor: colors.border }]} autoFocus maxLength={80} returnKeyType="done" onSubmitEditing={() => void saveFolder()} />
            <View style={styles.dialogActions}><Pressable onPress={() => { setFolderEditorOpen(false); setRenameFileTarget(null); }}><AppText weight="semibold" tone="secondary">Cancel</AppText></Pressable><Pressable onPress={() => void saveFolder()} disabled={saving}><AppText weight="semibold" style={{ color: colors.primary }}>{saving ? 'Saving…' : 'Save'}</AppText></Pressable></View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <Modal visible={Boolean(actionFolder || actionFile)} transparent animationType="fade" onRequestClose={() => { setActionFolder(null); setActionFile(null); }}>
        <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
          <View style={[styles.actionDialog, { backgroundColor: colors.surface }]}>
            <AppText variant="section" weight="bold" numberOfLines={1}>{actionFolder?.name ?? actionFile?.name}</AppText>
            {actionFolder ? <>
              <Pressable style={styles.dialogItem} onPress={() => openFolderEditor(actionFolder)}><AppIcon name="notes" size={18} tintColor={colors.primary} /><AppText weight="semibold">Rename folder</AppText></Pressable>
              <Pressable style={styles.dialogItem} onPress={() => confirmDeleteFolder(actionFolder)}><AppIcon name="receipt" size={18} tintColor={colors.danger} /><AppText weight="semibold" style={{ color: colors.danger }}>Delete folder</AppText></Pressable>
            </> : actionFile ? <>
              <Pressable style={styles.dialogItem} onPress={() => { setFolderName(actionFile.name); setActionFile(null); setMovingFile(actionFile); }}><AppIcon name="folder" size={18} tintColor={colors.primary} /><AppText weight="semibold">Move to folder</AppText></Pressable>
              <Pressable style={styles.dialogItem} onPress={() => { setFolderBeingRenamed(null); setFolderName(actionFile.name); setActionFile(null); setMovingFile(null); setRenameFileTarget(actionFile); setFolderEditorOpen(true); }}><AppIcon name="notes" size={18} tintColor={colors.primary} /><AppText weight="semibold">Rename file</AppText></Pressable>
              <Pressable style={styles.dialogItem} onPress={() => confirmDeleteFile(actionFile)}><AppIcon name="receipt" size={18} tintColor={colors.danger} /><AppText weight="semibold" style={{ color: colors.danger }}>Delete file</AppText></Pressable>
            </> : null}
            <Pressable style={styles.dialogCancel} onPress={() => { setActionFolder(null); setActionFile(null); }}><AppText weight="semibold" tone="secondary">Cancel</AppText></Pressable>
          </View>
        </View>
      </Modal>

      <Modal visible={Boolean(movingFile)} transparent animationType="fade" onRequestClose={() => setMovingFile(null)}>
        <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
          <View style={[styles.actionDialog, { backgroundColor: colors.surface }]}>
            <AppText variant="section" weight="bold">Move to folder</AppText>
            <ScrollView style={styles.moveList}>
              {moveTargets.map((folder) => <Pressable key={folder ? `target-${folder.id}` : 'target-root'} style={styles.dialogItem} onPress={async () => {
                if (!movingFile) return;
                try { await moveStoredFile(await getDatabase(), movingFile.id, folder?.id ?? null); setMovingFile(null); await reload(); }
                catch { Alert.alert('Could not move file', 'Please try again.'); }
              }}><AppIcon name="folder" size={18} tintColor={colors.primary} /><AppText weight="semibold" numberOfLines={1}>{folder ? folderLabel(folder, allFolders) : 'Files (main folder)'}</AppText></Pressable>)}
            </ScrollView>
            <Pressable style={styles.dialogCancel} onPress={() => setMovingFile(null)}><AppText weight="semibold" tone="secondary">Cancel</AppText></Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  page: { flex: 1, paddingHorizontal: spacing.page, paddingTop: 8 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 17 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  actionButton: { minWidth: 46, height: 46, borderRadius: 16, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 1 },
  addButton: { width: 46, height: 46, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  storageCard: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13 },
  storageIcon: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  storageCopy: { gap: 3 },
  breadcrumbs: { gap: 8, alignItems: 'center', paddingVertical: 17 },
  crumb: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  list: { gap: 9, paddingBottom: 24 },
  listHeading: { marginBottom: 3 },
  fileList: { gap: 9, paddingTop: 9 },
  entry: { minHeight: 68, borderWidth: 1, borderRadius: radius.card, paddingHorizontal: 12, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 11 },
  entryIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  entryCopy: { flex: 1, gap: 4 },
  moreButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 24, paddingVertical: 30 },
  emptyIcon: { width: 58, height: 58, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  emptyCopy: { textAlign: 'center', lineHeight: 21 },
  modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.page },
  dialog: { width: '100%', borderRadius: radius.large, padding: spacing.card, gap: 16 },
  folderInput: { minHeight: 50, borderWidth: 1, borderRadius: radius.button, paddingHorizontal: 13, fontSize: 16 },
  dialogActions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 25, paddingTop: 5 },
  actionDialog: { width: '100%', maxHeight: '80%', borderRadius: radius.large, padding: spacing.card, gap: 8 },
  dialogItem: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 7 },
  dialogCancel: { alignItems: 'center', paddingTop: 9 },
  moveList: { maxHeight: 360 },
});
