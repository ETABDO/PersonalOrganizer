import type { SQLiteDatabase } from 'expo-sqlite';

export type TransactionKind = 'income' | 'expense';
export type FinanceFilter = 'all' | TransactionKind;
export type Transaction = {
  id: number;
  title: string;
  category: string;
  amount_minor: number;
  kind: TransactionKind;
  occurred_at: string;
  created_at: string;
};
export type TransactionDraft = Pick<Transaction, 'title' | 'category' | 'amount_minor' | 'kind' | 'occurred_at'>;
export type FinanceSummary = { balance_minor: number; opening_minor: number; income_minor: number; expense_minor: number };
export type CategorySpending = { category: string; total_minor: number };

export async function getOpeningBalance(database: SQLiteDatabase) {
  const row = await database.getFirstAsync<{ value: string }>("SELECT value FROM settings WHERE key = 'opening_balance_minor'");
  const parsed = Number.parseInt(row?.value ?? '0', 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

export async function setOpeningBalance(database: SQLiteDatabase, amountMinor: number) {
  await database.runAsync(
    `INSERT INTO settings (key, value, updated_at) VALUES ('opening_balance_minor', ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    String(amountMinor), new Date().toISOString(),
  );
}

export async function getFinanceSummary(database: SQLiteDatabase, monthStart: string, monthEnd: string): Promise<FinanceSummary> {
  const [openingBalance, totals] = await Promise.all([
    getOpeningBalance(database),
    database.getFirstAsync<{ income_minor: number | null; expense_minor: number | null }>(
      `SELECT
        COALESCE(SUM(CASE WHEN kind = 'income' THEN amount_minor ELSE 0 END), 0) AS income_minor,
        COALESCE(SUM(CASE WHEN kind = 'expense' THEN amount_minor ELSE 0 END), 0) AS expense_minor
       FROM transactions WHERE occurred_at >= ? AND occurred_at < ?`, monthStart, monthEnd,
    ),
  ]);
  const balance = await database.getFirstAsync<{ total_minor: number | null }>(
    `SELECT COALESCE(SUM(CASE WHEN kind = 'income' THEN amount_minor ELSE -amount_minor END), 0) AS total_minor
     FROM transactions`,
  );
  return {
    balance_minor: openingBalance + (balance?.total_minor ?? 0),
    opening_minor: openingBalance,
    income_minor: totals?.income_minor ?? 0,
    expense_minor: totals?.expense_minor ?? 0,
  };
}

export function listTransactions(database: SQLiteDatabase, monthStart: string, monthEnd: string, filter: FinanceFilter) {
  const base = `SELECT id, title, category, amount_minor, kind, occurred_at, created_at FROM transactions
                WHERE occurred_at >= ? AND occurred_at < ?`;
  return filter === 'all'
    ? database.getAllAsync<Transaction>(`${base} ORDER BY occurred_at DESC, id DESC`, monthStart, monthEnd)
    : database.getAllAsync<Transaction>(`${base} AND kind = ? ORDER BY occurred_at DESC, id DESC`, monthStart, monthEnd, filter);
}

export function listCategorySpending(database: SQLiteDatabase, monthStart: string, monthEnd: string) {
  return database.getAllAsync<CategorySpending>(
    `SELECT category, SUM(amount_minor) AS total_minor FROM transactions
     WHERE kind = 'expense' AND occurred_at >= ? AND occurred_at < ?
     GROUP BY category ORDER BY total_minor DESC LIMIT 6`, monthStart, monthEnd,
  );
}

export function listRecentTransactions(database: SQLiteDatabase, limit = 3) {
  return database.getAllAsync<Transaction>(
    `SELECT id, title, category, amount_minor, kind, occurred_at, created_at
     FROM transactions ORDER BY occurred_at DESC, id DESC LIMIT ?`,
    Math.max(1, Math.min(10, Math.floor(limit))),
  );
}

export async function saveTransaction(database: SQLiteDatabase, draft: TransactionDraft, id?: number) {
  if (id) {
    await database.runAsync(
      `UPDATE transactions SET title = ?, category = ?, amount_minor = ?, kind = ?, occurred_at = ? WHERE id = ?`,
      draft.title.trim(), draft.category, draft.amount_minor, draft.kind, draft.occurred_at, id,
    );
  } else {
    await database.runAsync(
      `INSERT INTO transactions (title, category, amount_minor, kind, occurred_at, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
      draft.title.trim(), draft.category, draft.amount_minor, draft.kind, draft.occurred_at, new Date().toISOString(),
    );
  }
}

export function removeTransaction(database: SQLiteDatabase, id: number) {
  return database.runAsync('DELETE FROM transactions WHERE id = ?', id);
}
