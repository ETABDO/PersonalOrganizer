import { SymbolView, type SymbolViewProps } from 'expo-symbols';

export type AppIconName =
  | 'home' | 'notes' | 'reminders' | 'files' | 'finance'
  | 'sun' | 'moon' | 'chevronRight' | 'arrowUpRight' | 'sparkles'
  | 'calendar' | 'folder' | 'receipt' | 'pin' | 'clock' | 'plus'
  | 'wallet' | 'search' | 'bell' | 'check' | 'arrowRight';

const symbols: Record<AppIconName, NonNullable<SymbolViewProps['name']>> = {
  home: { ios: 'house.fill', android: 'home', web: 'home' },
  notes: { ios: 'note.text', android: 'description', web: 'description' },
  reminders: { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' },
  files: { ios: 'folder.fill', android: 'folder', web: 'folder' },
  finance: { ios: 'chart.pie.fill', android: 'account_balance_wallet', web: 'account_balance_wallet' },
  sun: { ios: 'sun.max.fill', android: 'light_mode', web: 'light_mode' },
  moon: { ios: 'moon.fill', android: 'dark_mode', web: 'dark_mode' },
  chevronRight: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  arrowUpRight: { ios: 'arrow.up.right', android: 'north_east', web: 'north_east' },
  sparkles: { ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' },
  calendar: { ios: 'calendar', android: 'calendar_today', web: 'calendar_today' },
  folder: { ios: 'folder', android: 'folder_open', web: 'folder_open' },
  receipt: { ios: 'receipt', android: 'receipt_long', web: 'receipt_long' },
  pin: { ios: 'pin.fill', android: 'push_pin', web: 'push_pin' },
  clock: { ios: 'clock.fill', android: 'schedule', web: 'schedule' },
  plus: { ios: 'plus', android: 'add', web: 'add' },
  wallet: { ios: 'wallet.bifold.fill', android: 'account_balance_wallet', web: 'account_balance_wallet' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  bell: { ios: 'bell', android: 'notifications_none', web: 'notifications_none' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  arrowRight: { ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' },
};

type Props = Omit<SymbolViewProps, 'name'> & { name: AppIconName };

export function AppIcon({ name, ...props }: Props) {
  return <SymbolView name={symbols[name]} {...props} />;
}
