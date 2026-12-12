export const demoDashboard = {
  balance: '8,420.50',
  income: '12,400.00',
  spending: '3,979.50',
  noteCount: 12,
  reminderCount: 3,
  folderCount: 8,
  upcoming: [
    { id: 'reminder-1', day: '13', month: 'DEC', title: 'Review project outline', time: '10:30 AM', color: '#4F46E5' },
    { id: 'reminder-2', day: '14', month: 'DEC', title: 'Call with the design team', time: '2:00 PM', color: '#0EA5A4' },
  ],
  recentNote: { title: 'Ideas for the weekend', category: 'PERSONAL', updated: 'Updated yesterday' },
  recentTransactions: [
    { id: 'transaction-1', title: 'Coffee & breakfast', category: 'Food', amount: '−85.00 MAD', kind: 'expense' },
    { id: 'transaction-2', title: 'Monthly salary', category: 'Income', amount: '+9,500.00 MAD', kind: 'income' },
  ] as const,
};
