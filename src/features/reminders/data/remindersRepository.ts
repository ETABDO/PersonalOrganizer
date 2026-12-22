import type { SQLiteDatabase } from 'expo-sqlite';

export type RepeatRule = 'once' | 'daily' | 'weekly' | 'monthly';

export type Reminder = {
  id: number;
  title: string;
  notes: string;
  due_at: string;
  repeat_rule: RepeatRule | null;
  is_completed: number;
  notification_id: string | null;
};

export type ReminderDraft = Pick<Reminder, 'title' | 'notes' | 'due_at' | 'repeat_rule'>;

export function listReminders(database: SQLiteDatabase, completed = false) {
  return database.getAllAsync<Reminder>(
    `SELECT id, title, notes, due_at, repeat_rule, is_completed, notification_id
     FROM reminders WHERE is_completed = ? ORDER BY due_at ASC`,
    completed ? 1 : 0,
  );
}

export async function createReminder(database: SQLiteDatabase, draft: ReminderDraft, notificationId: string | null) {
  const now = new Date().toISOString();
  const result = await database.runAsync(
    `INSERT INTO reminders (title, notes, due_at, repeat_rule, notification_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    draft.title.trim(), draft.notes.trim(), draft.due_at, draft.repeat_rule, notificationId, now, now,
  );
  return result.lastInsertRowId;
}

export function updateReminder(database: SQLiteDatabase, id: number, draft: ReminderDraft, notificationId: string | null) {
  return database.runAsync(
    `UPDATE reminders SET title = ?, notes = ?, due_at = ?, repeat_rule = ?, notification_id = ?, updated_at = ?
     WHERE id = ?`,
    draft.title.trim(), draft.notes.trim(), draft.due_at, draft.repeat_rule, notificationId, new Date().toISOString(), id,
  );
}

export function setReminderCompleted(database: SQLiteDatabase, reminder: Reminder, completed: boolean) {
  return database.runAsync(
    'UPDATE reminders SET is_completed = ?, updated_at = ? WHERE id = ?',
    completed ? 1 : 0, new Date().toISOString(), reminder.id,
  );
}

export function advanceReminder(database: SQLiteDatabase, id: number, nextDueAt: string) {
  return database.runAsync(
    'UPDATE reminders SET due_at = ?, updated_at = ? WHERE id = ? AND is_completed = 0',
    nextDueAt, new Date().toISOString(), id,
  );
}

export function deleteReminder(database: SQLiteDatabase, id: number) {
  return database.runAsync('DELETE FROM reminders WHERE id = ?', id);
}
