import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme/ThemeProvider';
import { getDatabase } from '@/database/client';
import { listNotes, type Note } from '@/features/notes/data/notesRepository';

export function RecentNoteCard() {
  const { colors } = useAppTheme();
  const [note, setNote] = useState<Note | null>(null);
  useFocusEffect(useCallback(() => {
    let active = true;
    getDatabase().then((database) => listNotes(database))
      .then((notes) => { if (active) setNote(notes[0] ?? null); })
      .catch(() => { if (active) setNote(null); });
    return () => { active = false; };
  }, []));
  return (
    <AppCard style={styles.card}>
      <View style={[styles.noteIcon, { backgroundColor: colors.primarySoft }]}>
        <AppIcon name="notes" size={18} tintColor={colors.primary} />
      </View>
      <View style={styles.body}>
        <AppText weight="semibold" numberOfLines={1}>{note?.title ?? 'No notes yet'}</AppText>
        <View style={styles.meta}>
          <AppText variant="caption" tone="secondary" weight="semibold" style={styles.category}>{note?.category ?? 'Create your first note'}</AppText>
          <View style={[styles.dot, { backgroundColor: colors.textTertiary }]} />
          <AppText variant="caption" tone="secondary">{note ? new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(note.updated_at)) : 'Private on this device'}</AppText>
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
