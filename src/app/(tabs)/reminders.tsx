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
import { cancelReminderNotification, scheduleReminderNotification } from '@/features/reminders/services/notifications';
import { advanceReminder, createReminder, deleteReminder, listReminders, setReminderCompleted, updateReminder, type Reminder, type ReminderDraft, type RepeatRule } from '@/features/reminders/data/remindersRepository';
import { radius, spacing } from '@/theme/palette';
import { useAppTheme } from '@/theme/ThemeProvider';

const REPEATS: { value: RepeatRule; label: string }[] = [
  { value: 'once', label: 'Does not repeat' },
  { value: 'daily', label: 'Every day' },
  { value: 'weekly', label: 'Every week' },
  { value: 'monthly', label: 'Every month' },
];

function makeDefaultDate() {
  const date = new Date(Date.now() + 60 * 60 * 1000);
  date.setSeconds(0, 0);
  return date;
}

function displayDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(value));
}

function displayTime(value: string) {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(value));
}

function startOfDay(value: Date) {
  const result = new Date(value);
  result.setHours(0, 0, 0, 0);
  return result;
}

function plusDays(value: Date, amount: number) {
  const result = new Date(value);
  result.setDate(result.getDate() + amount);
  return result;
}

function getNextOccurrence(reminder: Reminder) {
  const next = new Date(reminder.due_at);
  const rule = reminder.repeat_rule;
  if (rule === 'daily') next.setDate(next.getDate() + 1);
  if (rule === 'weekly') next.setDate(next.getDate() + 7);
  if (rule === 'monthly') {
    const day = next.getDate();
    next.setDate(1);
    next.setMonth(next.getMonth() + 1);
    next.setDate(Math.min(day, new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()));
  }
  while (next.getTime() <= Date.now() && rule && rule !== 'once') {
    if (rule === 'daily') next.setDate(next.getDate() + 1);
    else if (rule === 'weekly') next.setDate(next.getDate() + 7);
    else {
      const day = new Date(reminder.due_at).getDate();
      next.setDate(1);
      next.setMonth(next.getMonth() + 1);
      next.setDate(Math.min(day, new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()));
    }
  }
  return next;
}

const emptyDraft = (): ReminderDraft => ({ title: '', notes: '', due_at: makeDefaultDate().toISOString(), repeat_rule: 'once' });

export default function RemindersScreen() {
  const { colors } = useAppTheme();
  const { ready, error: databaseError } = useDatabaseState();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [showCompleted, setShowCompleted] = useState(false);
  const [weekStart, setWeekStart] = useState(() => startOfDay(new Date()));
  const [selectedDate, setSelectedDate] = useState(() => startOfDay(new Date()));
  const [editorVisible, setEditorVisible] = useState(false);
  const [editing, setEditing] = useState<Reminder | null>(null);
  const [draft, setDraft] = useState<ReminderDraft>(emptyDraft());
  const [pickerMode, setPickerMode] = useState<'date' | 'time' | null>(null);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!ready) return;
    try {
      setReminders(await listReminders(await getDatabase(), showCompleted));
      setLoadError(null);
    } catch {
      setLoadError('Reminders could not be loaded. Please try again.');
    }
  }, [ready, showCompleted]);

  useFocusEffect(useCallback(() => { void reload(); }, [reload]));

  const weekDates = useMemo(() => Array.from({ length: 7 }, (_, index) => plusDays(weekStart, index)), [weekStart]);
  const visibleReminders = useMemo(() => {
    if (showCompleted) return reminders;
    const selected = startOfDay(selectedDate);
    return reminders.flatMap((reminder) => {
      const base = startOfDay(new Date(reminder.due_at));
      if (base > selected) return [];
      const rule = reminder.repeat_rule ?? 'once';
      const original = new Date(reminder.due_at);
      const matches = rule === 'once'
        ? base.getTime() === selected.getTime()
        : rule === 'daily'
          ? true
          : rule === 'weekly'
            ? original.getDay() === selected.getDay()
            : original.getDate() === selected.getDate();
      if (!matches || rule === 'once' || base.getTime() === selected.getTime()) return matches ? [reminder] : [];
      const date = new Date(selected);
      date.setHours(original.getHours(), original.getMinutes(), 0, 0);
      return [{ ...reminder, due_at: date.toISOString() }];
    });
  }, [reminders, selectedDate, showCompleted]);

  const beginCreate = () => {
    setEditing(null);
    setDraft(emptyDraft());
    setEditorVisible(true);
  };

  const beginEdit = (reminder: Reminder) => {
    setEditing(reminder);
    setDraft({ title: reminder.title, notes: reminder.notes, due_at: reminder.due_at, repeat_rule: reminder.repeat_rule ?? 'once' });
    setEditorVisible(true);
  };

  const save = async () => {
    if (!draft.title.trim()) {
      Alert.alert('Title required', 'Add a title before saving this reminder.');
      return;
    }
    const dueDate = new Date(draft.due_at);
    if (Number.isNaN(dueDate.getTime()) || dueDate.getTime() <= Date.now()) {
      Alert.alert('Choose a future time', 'Set this reminder for a date and time that have not passed.');
      return;
    }
    setSaving(true);
    let newNotification: string | null = null;
    try {
      newNotification = await scheduleReminderNotification(draft);
      const database = await getDatabase();
      if (editing) {
        await updateReminder(database, editing.id, draft, newNotification);
        await cancelReminderNotification(editing.notification_id);
      } else {
        await createReminder(database, draft, newNotification);
      }
      setEditorVisible(false);
      await reload();
      if (!newNotification) Alert.alert('Reminder saved', 'Notifications are disabled, so this reminder will appear in the app but will not alert you.');
    } catch (error) {
      if (newNotification) await cancelReminderNotification(newNotification).catch(() => undefined);
      Alert.alert('Could not save reminder', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const complete = async (reminder: Reminder) => {
    try {
      if (reminder.repeat_rule && reminder.repeat_rule !== 'once') {
        await advanceReminder(await getDatabase(), reminder.id, getNextOccurrence(reminder).toISOString());
      } else {
        await setReminderCompleted(await getDatabase(), reminder, true);
        await cancelReminderNotification(reminder.notification_id);
      }
      await reload();
    } catch {
      Alert.alert('Could not update reminder', 'Please try again.');
    }
  };

  const confirmDelete = (reminder: Reminder) => Alert.alert('Delete reminder?', `“${reminder.title}” will be removed from this device.`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: async () => {
      try {
        await deleteReminder(await getDatabase(), reminder.id);
        await cancelReminderNotification(reminder.notification_id);
        setEditorVisible(false);
        await reload();
      } catch {
        Alert.alert('Could not delete reminder', 'Please try again.');
      }
    } },
  ]);

  const updatePickedDate = (_event: DateTimePickerEvent, picked?: Date) => {
    setPickerMode(null);
    if (!picked) return;
    const updated = new Date(draft.due_at);
    if (pickerMode === 'date') updated.setFullYear(picked.getFullYear(), picked.getMonth(), picked.getDate());
    if (pickerMode === 'time') updated.setHours(picked.getHours(), picked.getMinutes(), 0, 0);
    setDraft((current) => ({ ...current, due_at: updated.toISOString() }));
  };

  const renderReminder = ({ item }: { item: Reminder }) => (
    <AppCard style={styles.reminderCard}>
      <Pressable style={styles.reminderMain} onPress={() => beginEdit(item)} accessibilityRole="button" accessibilityLabel={`Edit reminder ${item.title}`}>
        <View style={[styles.dateBlock, { backgroundColor: colors.primarySoft }]}>
          <AppText variant="caption" weight="bold" style={{ color: colors.primary }}>{new Intl.DateTimeFormat(undefined, { month: 'short' }).format(new Date(item.due_at)).toUpperCase()}</AppText>
          <AppText variant="title" weight="bold" style={{ color: colors.primary }}>{new Intl.DateTimeFormat(undefined, { day: 'numeric' }).format(new Date(item.due_at))}</AppText>
        </View>
        <View style={styles.reminderCopy}>
          <AppText weight="semibold" numberOfLines={1}>{item.title}</AppText>
          {item.notes ? <AppText variant="caption" tone="secondary" numberOfLines={1}>{item.notes}</AppText> : null}
          <View style={styles.reminderMeta}><AppIcon name="clock" size={13} tintColor={colors.textTertiary} /><AppText variant="caption" tone="secondary">{displayTime(item.due_at)}</AppText>{item.repeat_rule && item.repeat_rule !== 'once' ? <AppText variant="caption" style={{ color: colors.primary }}>{item.repeat_rule}</AppText> : null}</View>
        </View>
      </Pressable>
      {!showCompleted ? <Pressable onPress={() => void complete(item)} accessibilityRole="button" accessibilityLabel={`Complete ${item.title}`} style={[styles.completeButton, { borderColor: colors.border }]}><AppIcon name="check" size={18} tintColor={colors.primary} /></Pressable> : null}
    </AppCard>
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.page}>
        <View style={styles.header}>
          <View><AppText variant="caption" weight="bold" style={{ color: colors.primary }}>MYLIFE</AppText><AppText variant="display" weight="bold">Reminders</AppText></View>
          {!showCompleted ? <Pressable accessibilityRole="button" accessibilityLabel="Create reminder" onPress={beginCreate} style={[styles.addButton, { backgroundColor: colors.primary }]}><AppIcon name="plus" size={24} tintColor="#FFFFFF" /></Pressable> : null}
        </View>
        <View style={[styles.segment, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {[{ label: 'Upcoming', value: false }, { label: 'Completed', value: true }].map((item) => <Pressable key={item.label} onPress={() => setShowCompleted(item.value)} style={[styles.segmentOption, showCompleted === item.value && { backgroundColor: colors.primary }]}><AppText variant="caption" weight="semibold" style={{ color: showCompleted === item.value ? '#FFFFFF' : colors.textSecondary }}>{item.label}</AppText></Pressable>)}
        </View>
        {!showCompleted ? <>
          <View style={styles.weekHeading}>
            <AppText weight="semibold">{new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(weekStart)}</AppText>
            <View style={styles.weekArrows}>
              <Pressable accessibilityRole="button" accessibilityLabel="Previous week" onPress={() => { const start = plusDays(weekStart, -7); setWeekStart(start); setSelectedDate(start); }} style={[styles.weekArrow, { borderColor: colors.border }]}><AppText variant="section" style={{ color: colors.textSecondary }}>‹</AppText></Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Next week" onPress={() => { const start = plusDays(weekStart, 7); setWeekStart(start); setSelectedDate(start); }} style={[styles.weekArrow, { borderColor: colors.border }]}><AppText variant="section" style={{ color: colors.textSecondary }}>›</AppText></Pressable>
            </View>
          </View>
          <View style={styles.weekStrip}>
            {weekDates.map((date) => {
              const selected = startOfDay(date).getTime() === startOfDay(selectedDate).getTime();
              return <Pressable key={date.toISOString()} onPress={() => setSelectedDate(date)} accessibilityRole="button" accessibilityLabel={displayDate(date.toISOString())} style={[styles.dayCell, { backgroundColor: selected ? colors.primary : colors.surface, borderColor: selected ? colors.primary : colors.border }]}>
                <AppText variant="caption" weight="semibold" style={{ color: selected ? '#FFFFFF' : colors.textTertiary }}>{new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(date)}</AppText>
                <AppText weight="bold" style={{ color: selected ? '#FFFFFF' : colors.text }}>{date.getDate()}</AppText>
              </Pressable>;
            })}
          </View>
        </> : null}
        <AppText variant="section" weight="semibold" style={styles.listTitle}>{showCompleted ? 'Completed reminders' : 'Your schedule'}</AppText>
        {databaseError || loadError ? <AppCard><AppText style={{ color: colors.danger }}>{databaseError ?? loadError}</AppText></AppCard> : null}
        {ready && visibleReminders.length === 0 ? <View style={styles.empty}>
          <View style={[styles.emptyIcon, { backgroundColor: colors.primarySoft }]}><AppIcon name={showCompleted ? 'check' : 'calendar'} size={25} tintColor={colors.primary} /></View>
          <AppText variant="section" weight="semibold">{showCompleted ? 'Nothing completed yet' : 'Your schedule is clear'}</AppText>
          <AppText tone="secondary" style={styles.emptyCopy}>{showCompleted ? 'Completed reminders will be listed here.' : 'Add a reminder and MyLife will alert you at the right time.'}</AppText>
          {!showCompleted ? <PrimaryButton title="Create reminder" icon="plus" onPress={beginCreate} style={styles.createButton} /> : null}
        </View> : null}
        {!ready && !databaseError ? <View style={styles.empty}><AppText tone="secondary">Opening your reminders…</AppText></View> : null}
        {visibleReminders.length > 0 ? <FlatList data={visibleReminders} renderItem={renderReminder} keyExtractor={(item) => String(item.id)} contentContainerStyle={styles.list} showsVerticalScrollIndicator={false} /> : null}
      </View>

      <Modal visible={editorVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setEditorVisible(false)}>
        <KeyboardAvoidingView style={[styles.modal, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.modalHeader}>
            <Pressable onPress={() => setEditorVisible(false)} accessibilityRole="button"><AppText weight="semibold" tone="secondary">Cancel</AppText></Pressable>
            <AppText variant="section" weight="bold">{editing ? 'Edit reminder' : 'New reminder'}</AppText>
            {editing ? <Pressable accessibilityRole="button" onPress={() => confirmDelete(editing)}><AppText weight="semibold" style={{ color: colors.danger }}>Delete</AppText></Pressable> : <View style={{ width: 48 }} />}
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.editorBody}>
            <TextInput value={draft.title} onChangeText={(title) => setDraft((current) => ({ ...current, title }))} placeholder="What do you need to remember?" placeholderTextColor={colors.textTertiary} style={[styles.titleInput, { color: colors.text, borderBottomColor: colors.border }]} maxLength={120} returnKeyType="next" />
            <TextInput value={draft.notes} onChangeText={(notes) => setDraft((current) => ({ ...current, notes }))} placeholder="Add a detail (optional)" placeholderTextColor={colors.textTertiary} style={[styles.notesInput, { color: colors.text }]} multiline maxLength={500} />
            <AppText variant="caption" weight="semibold" tone="secondary">DATE AND TIME</AppText>
            <View style={styles.dateActions}>
              <Pressable onPress={() => setPickerMode('date')} style={[styles.dateAction, { backgroundColor: colors.surface, borderColor: colors.border }]}><AppIcon name="calendar" size={17} tintColor={colors.primary} /><AppText weight="semibold">{displayDate(draft.due_at)}</AppText></Pressable>
              <Pressable onPress={() => setPickerMode('time')} style={[styles.dateAction, { backgroundColor: colors.surface, borderColor: colors.border }]}><AppIcon name="clock" size={17} tintColor={colors.primary} /><AppText weight="semibold">{displayTime(draft.due_at)}</AppText></Pressable>
            </View>
            {pickerMode ? <DateTimePicker value={new Date(draft.due_at)} mode={pickerMode} display={Platform.OS === 'android' ? 'default' : 'spinner'} minimumDate={pickerMode === 'date' ? new Date() : undefined} onChange={updatePickedDate} /> : null}
            <AppText variant="caption" weight="semibold" tone="secondary" style={styles.repeatLabel}>REPEAT</AppText>
            <View style={styles.repeatOptions}>{REPEATS.map((repeat) => { const selected = draft.repeat_rule === repeat.value; return <Pressable key={repeat.value} onPress={() => setDraft((current) => ({ ...current, repeat_rule: repeat.value }))} style={[styles.repeatOption, { backgroundColor: selected ? colors.primarySoft : colors.surface, borderColor: selected ? colors.primary : colors.border }]}><AppText variant="caption" weight="semibold" style={{ color: selected ? colors.primary : colors.textSecondary }}>{repeat.label}</AppText></Pressable>; })}</View>
          </ScrollView>
          <View style={styles.modalActions}><PrimaryButton title={saving ? 'Saving…' : editing ? 'Save changes' : 'Save reminder'} onPress={() => void save()} disabled={saving} style={styles.saveButton} /></View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  page: { flex: 1, paddingHorizontal: spacing.page, paddingTop: 8 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 17 },
  addButton: { width: 46, height: 46, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  segment: { flexDirection: 'row', borderWidth: 1, borderRadius: radius.button, padding: 4 },
  segmentOption: { flex: 1, minHeight: 39, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  weekHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, marginBottom: 9 },
  weekArrows: { flexDirection: 'row', gap: 8 },
  weekArrow: { width: 34, height: 34, borderWidth: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  weekStrip: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  dayCell: { flex: 1, minHeight: 58, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  listTitle: { marginTop: 17, marginBottom: 12 },
  list: { gap: 11, paddingBottom: 24 },
  reminderCard: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 13 },
  reminderMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  dateBlock: { width: 48, minHeight: 53, borderRadius: 15, alignItems: 'center', justifyContent: 'center', gap: 1 },
  reminderCopy: { flex: 1, gap: 4 },
  reminderMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 1 },
  completeButton: { width: 39, height: 39, borderWidth: 1, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 25 },
  emptyIcon: { width: 58, height: 58, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  emptyCopy: { textAlign: 'center', lineHeight: 21 },
  createButton: { marginTop: 6 },
  modal: { flex: 1, paddingTop: 12 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.page, paddingVertical: 12 },
  editorBody: { padding: spacing.page, gap: 13, flexGrow: 1 },
  titleInput: { paddingVertical: 14, fontSize: 22, fontWeight: '700', borderBottomWidth: 1 },
  notesInput: { minHeight: 68, fontSize: 15, lineHeight: 22, textAlignVertical: 'top', paddingTop: 10 },
  dateActions: { flexDirection: 'row', gap: 9 },
  dateAction: { flex: 1, minHeight: 48, borderWidth: 1, borderRadius: radius.button, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  repeatLabel: { marginTop: 7 },
  repeatOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  repeatOption: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 9 },
  modalActions: { padding: spacing.page, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#77777730' },
  saveButton: { width: '100%' },
});
