import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon, type AppIconName } from '@/components/ui/AppIcon';
import { useAppTheme } from '@/theme/ThemeProvider';

const tabItems: { name: string; title: { en: string; fr: string }; icon: AppIconName }[] = [
  { name: 'index', title: { en: 'Home', fr: 'Accueil' }, icon: 'home' },
  { name: 'notes', title: { en: 'Notes', fr: 'Notes' }, icon: 'notes' },
  { name: 'reminders', title: { en: 'Reminders', fr: 'Rappels' }, icon: 'reminders' },
  { name: 'files', title: { en: 'Files', fr: 'Fichiers' }, icon: 'files' },
  { name: 'finance', title: { en: 'Finance', fr: 'Finances' }, icon: 'finance' },
];

export default function TabLayout() {
  const { colors, language } = useAppTheme();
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
        <Tabs.Screen key={name} name={name} options={{ title: title[language], tabBarIcon: ({ color }) => <AppIcon name={icon} size={21} tintColor={color} /> }} />
      ))}
    </Tabs>
  );
}
