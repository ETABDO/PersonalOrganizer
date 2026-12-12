import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon, type AppIconName } from '@/components/ui/AppIcon';
import { useAppTheme } from '@/theme/ThemeProvider';

const tabItems: { name: string; title: string; icon: AppIconName }[] = [
  { name: 'index', title: 'Home', icon: 'home' },
  { name: 'notes', title: 'Notes', icon: 'notes' },
  { name: 'reminders', title: 'Reminders', icon: 'reminders' },
  { name: 'files', title: 'Files', icon: 'files' },
  { name: 'finance', title: 'Finance', icon: 'finance' },
];

export default function TabLayout() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.textTertiary,
      tabBarLabelStyle: { fontSize: 10, fontWeight: '600', marginTop: 2 },
      tabBarStyle: { height: 68 + insets.bottom, paddingTop: 8, paddingBottom: Math.max(8, insets.bottom), backgroundColor: colors.tabBar, borderTopColor: colors.border, borderTopWidth: 1, elevation: 0 },
    }}>
      {tabItems.map(({ name, title, icon }) => (
        <Tabs.Screen key={name} name={name} options={{ title, tabBarIcon: ({ color }) => <AppIcon name={icon} size={21} tintColor={color} /> }} />
      ))}
    </Tabs>
  );
}
