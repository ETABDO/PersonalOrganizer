import type { SQLiteDatabase } from 'expo-sqlite';

export type SearchKind = 'note' | 'reminder' | 'file' | 'folder' | 'transaction';
export type SearchFilter = 'all' | 'note' | 'reminder' | 'file' | 'transaction';
export type SearchResult = { kind: SearchKind; id: number; title: string; detail: string; updated_at: string };

export async function searchLocalData(database: SQLiteDatabase, search: string, filter: SearchFilter = 'all') {
  const term = search.trim();
  if (!term) return [];
  const pattern = `%${term}%`;
  const rows = await database.getAllAsync<SearchResult>(
    `SELECT kind, id, title, detail, updated_at FROM (
       SELECT 'note' AS kind, id, title, category AS detail, updated_at FROM notes
       WHERE deleted_at IS NULL AND (title LIKE ? OR content LIKE ? OR category LIKE ?)
       UNION ALL
       SELECT 'reminder', id, title, notes, due_at FROM reminders
       WHERE title LIKE ? OR notes LIKE ?
       UNION ALL
       SELECT 'file', id, name, COALESCE(mime_type, 'File'), created_at FROM files
       WHERE name LIKE ? OR mime_type LIKE ?
       UNION ALL
       SELECT 'folder', id, name, 'Folder', created_at FROM folders WHERE name LIKE ?
       UNION ALL
       SELECT 'transaction', id, title, category, occurred_at FROM transactions
       WHERE title LIKE ? OR category LIKE ?
     )
     WHERE (? = 'all' OR kind = ? OR (? = 'file' AND kind = 'folder'))
     ORDER BY updated_at DESC LIMIT 60`,
    pattern, pattern, pattern,
    pattern, pattern,
    pattern, pattern,
    pattern,
    pattern, pattern,
    filter, filter, filter,
  );
  return rows;
}
