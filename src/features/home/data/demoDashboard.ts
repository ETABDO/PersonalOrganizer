function sampleDate(offsetDays: number) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return {
    day: new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date),
    month: new Intl.DateTimeFormat('en', { month: 'short' }).format(date).toUpperCase(),
  };
}

const tomorrow = sampleDate(1);
const followingDay = sampleDate(2);

export const demoDashboard = {
  balance: '8,420.50',
  income: '12,400.00',
  spending: '3,979.50',
  noteCount: 12,
  reminderCount: 3,
  folderCount: 8,
  upcoming: [
    { id: 'reminder-1', ...tomorrow, title: 'Review project outline', time: '10:30 AM', color: '#4F46E5' },
    { id: 'reminder-2', ...followingDay, title: 'Call with the design team', time: '2:00 PM', color: '#0EA5A4' },
  ],
  recentNote: { title: 'Ideas for the weekend', category: 'PERSONAL', updated: 'Updated yesterday' },
  recentTransactions: [
    { id: 'transaction-1', title: 'Coffee & breakfast', category: 'Food', amount: '−85.00 MAD', kind: 'expense' },
    { id: 'transaction-2', title: 'Monthly salary', category: 'Income', amount: '+9,500.00 MAD', kind: 'income' },
  ] as const,
};
