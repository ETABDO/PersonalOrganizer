import { Directory, File, Paths } from 'expo-file-system';
import type { SQLiteDatabase } from 'expo-sqlite';

const TABLES = ['notes', 'reminders', 'folders', 'files', 'transactions', 'settings'] as const;
const RESTORE_ORDER: TableName[] = ['folders', 'notes', 'reminders', 'transactions', 'settings', 'files'];
type TableName = (typeof TABLES)[number];
type Row = Record<string, string | number | null>;
type Backup = { format: 'mylife-backup'; version: 1; createdAt: string; tables: Record<TableName, Row[]>; fileContents: Record<string, string> };

export async function createBackup(database: SQLiteDatabase) {
  const tables = {} as Backup['tables'];
  for (const table of TABLES) tables[table] = await database.getAllAsync<Row>(`SELECT * FROM ${table} ORDER BY ${table === 'settings' ? 'key' : 'id'}`);
  const fileContents: Record<string, string> = {};
  for (const row of tables.files) {
    const uri = row.local_uri;
    if (typeof uri !== 'string' || !new File(uri).exists) throw new Error(`File ${String(row.name ?? row.id)} is unavailable`);
    fileContents[String(row.id)] = await new File(uri).base64();
  }
  return { format: 'mylife-backup', version: 1, createdAt: new Date().toISOString(), tables, fileContents } satisfies Backup;
}

export async function writeBackup(backup: Backup) {
  const directory = new Directory(Paths.cache, 'mylife-backups');
  if (!directory.exists) directory.create({ idempotent: true, intermediates: true });
  const file = new File(directory, `mylife-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  await file.write(JSON.stringify(backup));
  return file.uri;
}

export async function restoreBackup(database: SQLiteDatabase, uri: string) {
  const parsed: unknown = JSON.parse(await new File(uri).text());
  if (!parsed || typeof parsed !== 'object') throw new Error('Invalid backup');
  const backup = parsed as Partial<Backup>;
  if (backup.format !== 'mylife-backup' || backup.version !== 1 || !backup.tables || !backup.fileContents) throw new Error('Unsupported backup format');
  const tables = backup.tables;
  const fileContents = backup.fileContents;
  for (const table of TABLES) if (!Array.isArray(tables[table])) throw new Error('Incomplete backup');

  const fileDirectory = new Directory(Paths.document, 'mylife-files');
  if (!fileDirectory.exists) fileDirectory.create({ idempotent: true, intermediates: true });
  const restoredUris = new Map<string, string>();
  for (const row of tables.files) {
    const data = fileContents[String(row.id)];
    if (!data) throw new Error(`Backup is missing file ${String(row.name ?? row.id)}`);
    const file = new File(fileDirectory, `restore-${Date.now().toString(36)}-${String(row.id)}-${String(row.name ?? 'file').replace(/[^\w.-]/g, '_')}`);
    await file.write(data, { encoding: 'base64' });
    restoredUris.set(String(row.id), file.uri);
  }

  await database.withTransactionAsync(async () => {
    await database.execAsync('DELETE FROM files; DELETE FROM transactions; DELETE FROM reminders; DELETE FROM notes; DELETE FROM folders; DELETE FROM settings;');
    for (const table of RESTORE_ORDER) {
      for (const raw of tables[table]) {
        const row = { ...raw };
        if (table === 'files' && row.id !== undefined) row.local_uri = restoredUris.get(String(row.id))!;
        const columns = Object.keys(row);
        if (!columns.length || columns.some((column) => !/^[a-z_]+$/.test(column))) throw new Error('Invalid backup column');
        const placeholders = columns.map(() => '?').join(', ');
        await database.runAsync(`INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`, ...columns.map((column) => row[column]));
      }
    }
  });
}
