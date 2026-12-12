import type { SQLiteDatabase } from 'expo-sqlite';

export type Note = {
  id: number;
  title: string;
  content: string;
  category: string;
  is_pinned: number;
  created_at: string;
  updated_at: string;
};

export type NoteDraft = Pick<Note, 'title' | 'content' | 'category' | 'is_pinned'>;

export function listNotes(database: SQLiteDatabase, search = '', category = 'All') {
  const query = `%${search.trim()}%`;
  if (category === 'All') {
    return database.getAllAsync<Note>(
      `SELECT id, title, content, category, is_pinned, created_at, updated_at
       FROM notes WHERE deleted_at IS NULL AND (title LIKE ? OR content LIKE ? OR category LIKE ?)
       ORDER BY is_pinned DESC, updated_at DESC`, query, query, query,
    );
  }
  return database.getAllAsync<Note>(
    `SELECT id, title, content, category, is_pinned, created_at, updated_at
     FROM notes WHERE deleted_at IS NULL AND category = ? AND (title LIKE ? OR content LIKE ?)
     ORDER BY is_pinned DESC, updated_at DESC`, category, query, query,
  );
}

export async function saveNote(database: SQLiteDatabase, draft: NoteDraft, id?: number) {
  const now = new Date().toISOString();
  if (id) {
    await database.runAsync(
      'UPDATE notes SET title = ?, content = ?, category = ?, is_pinned = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL',
      draft.title.trim(), draft.content.trim(), draft.category, draft.is_pinned, now, id,
    );
  } else {
    await database.runAsync(
      'INSERT INTO notes (title, content, category, is_pinned, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
      draft.title.trim(), draft.content.trim(), draft.category, draft.is_pinned, now, now,
    );
  }
}

export function removeNote(database: SQLiteDatabase, id: number) {
  return database.runAsync('DELETE FROM notes WHERE id = ?', id);
}

export function toggleNotePin(database: SQLiteDatabase, note: Note) {
  return database.runAsync(
    'UPDATE notes SET is_pinned = ?, updated_at = ? WHERE id = ?',
    note.is_pinned ? 0 : 1, new Date().toISOString(), note.id,
  );
}
