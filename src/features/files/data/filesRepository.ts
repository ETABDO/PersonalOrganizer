import type { SQLiteDatabase } from 'expo-sqlite';

export type Folder = { id: number; name: string; parent_id: number | null; created_at: string };
export type StoredFile = { id: number; folder_id: number | null; name: string; mime_type: string | null; local_uri: string; size_bytes: number; created_at: string };

export function listFolders(database: SQLiteDatabase, parentId: number | null) {
  return parentId === null
    ? database.getAllAsync<Folder>('SELECT id, name, parent_id, created_at FROM folders WHERE parent_id IS NULL ORDER BY name COLLATE NOCASE')
    : database.getAllAsync<Folder>('SELECT id, name, parent_id, created_at FROM folders WHERE parent_id = ? ORDER BY name COLLATE NOCASE', parentId);
}

export function listAllFolders(database: SQLiteDatabase) {
  return database.getAllAsync<Folder>('SELECT id, name, parent_id, created_at FROM folders ORDER BY name COLLATE NOCASE');
}

export function listFiles(database: SQLiteDatabase, folderId: number | null) {
  return folderId === null
    ? database.getAllAsync<StoredFile>('SELECT id, folder_id, name, mime_type, local_uri, size_bytes, created_at FROM files WHERE folder_id IS NULL ORDER BY name COLLATE NOCASE')
    : database.getAllAsync<StoredFile>('SELECT id, folder_id, name, mime_type, local_uri, size_bytes, created_at FROM files WHERE folder_id = ? ORDER BY name COLLATE NOCASE', folderId);
}

export async function getStorageUsage(database: SQLiteDatabase) {
  const row = await database.getFirstAsync<{ bytes: number | null }>('SELECT SUM(size_bytes) AS bytes FROM files');
  return row?.bytes ?? 0;
}

export async function createFolder(database: SQLiteDatabase, name: string, parentId: number | null) {
  const result = await database.runAsync('INSERT INTO folders (name, parent_id, created_at) VALUES (?, ?, ?)', name.trim(), parentId, new Date().toISOString());
  return result.lastInsertRowId;
}

export function renameFolder(database: SQLiteDatabase, id: number, name: string) {
  return database.runAsync('UPDATE folders SET name = ? WHERE id = ?', name.trim(), id);
}

export function deleteFolder(database: SQLiteDatabase, id: number) {
  return database.runAsync('DELETE FROM folders WHERE id = ?', id);
}

export function addStoredFile(database: SQLiteDatabase, file: Omit<StoredFile, 'id' | 'created_at'>) {
  return database.runAsync(
    'INSERT INTO files (folder_id, name, mime_type, local_uri, size_bytes, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    file.folder_id, file.name, file.mime_type, file.local_uri, file.size_bytes, new Date().toISOString(),
  );
}

export function renameStoredFile(database: SQLiteDatabase, id: number, name: string) {
  return database.runAsync('UPDATE files SET name = ? WHERE id = ?', name.trim(), id);
}

export function moveStoredFile(database: SQLiteDatabase, id: number, folderId: number | null) {
  return database.runAsync('UPDATE files SET folder_id = ? WHERE id = ?', folderId, id);
}

export function removeStoredFile(database: SQLiteDatabase, id: number) {
  return database.runAsync('DELETE FROM files WHERE id = ?', id);
}
