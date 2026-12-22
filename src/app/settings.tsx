import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { radius, spacing } from '@/theme/palette';
import { useAppTheme, type ThemeMode } from '@/theme/ThemeProvider';

const modes: { value: ThemeMode; label: string; description: string }[] = [
  { value: 'system', label: 'System', description: 'Follow your device appearance' },
  { value: 'light', label: 'Light', description: 'Always use the light appearance' },
  { value: 'dark', label: 'Dark', description: 'Always use the dark appearance' },
];

export default function SettingsScreen() {
  const { colors, mode, setMode, language, setLanguage } = useAppTheme();
  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.header}>
          <View><AppText variant="caption" weight="bold" style={{ color: colors.primary }}>MYLIFE</AppText><AppText variant="display" weight="bold">Settings</AppText></View>
          <IconButton icon="arrowRight" label="Close settings" onPress={() => router.back()} />
        </View>
        <View style={styles.section}>
          <AppText variant="section" weight="semibold">Appearance</AppText>
          <AppCard style={styles.card}>{modes.map((item) => {
            const selected = mode === item.value;
            return <Pressable key={item.value} onPress={() => setMode(item.value)} accessibilityRole="radio" accessibilityState={{ selected }} style={[styles.option, { borderColor: selected ? colors.primary : colors.border }]}>
              <View style={[styles.radio, { borderColor: selected ? colors.primary : colors.textTertiary }]}>{selected ? <View style={[styles.dot, { backgroundColor: colors.primary }]} /> : null}</View>
              <View style={styles.copy}><AppText weight="semibold">{item.label}</AppText><AppText variant="caption" tone="secondary">{item.description}</AppText></View>
              {selected ? <AppIcon name="check" size={18} tintColor={colors.primary} /> : null}
            </Pressable>;
          })}</AppCard>
        </View>
        <View style={styles.section}>
          <AppText variant="section" weight="semibold">Language</AppText>
          <AppCard style={styles.card}>{(['en', 'fr'] as const).map((item) => {
            const selected = language === item;
            return <Pressable key={item} onPress={() => setLanguage(item)} accessibilityRole="radio" accessibilityState={{ selected }} style={[styles.language, { borderColor: selected ? colors.primary : colors.border }]}>
              <View style={styles.copy}><AppText weight="semibold">{item === 'en' ? 'English' : 'Français'}</AppText><AppText variant="caption" tone="secondary">{item === 'en' ? 'English' : 'French'}</AppText></View>
              {selected ? <AppIcon name="check" size={18} tintColor={colors.primary} /> : null}
            </Pressable>;
          })}</AppCard>
        </View>
        <AppText variant="caption" tone="tertiary" style={styles.note}>Your settings are saved on this device.</AppText>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 }, page: { paddingHorizontal: spacing.page, paddingTop: 8, paddingBottom: 30, gap: 24 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, section: { gap: 12 }, card: { padding: 12, gap: 8 },
  option: { minHeight: 64, borderWidth: 1, borderRadius: radius.button, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  language: { minHeight: 58, borderWidth: 1, borderRadius: radius.button, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: 'center', justifyContent: 'center' }, dot: { width: 10, height: 10, borderRadius: 5 }, copy: { flex: 1, gap: 3 }, note: { textAlign: 'center' },
});
