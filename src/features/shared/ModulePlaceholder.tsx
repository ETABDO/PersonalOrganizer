import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppCard } from '@/components/ui/AppCard';
import { AppIcon, type AppIconName } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useAppTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/palette';

type Props = { title: string; icon: AppIconName; description: string; phase: number; nextStep: string };

export function ModulePlaceholder({ title, icon, description, phase, nextStep }: Props) {
  const { colors } = useAppTheme();
  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <View>
          <AppText variant="caption" weight="bold" style={{ color: colors.primary, letterSpacing: 1.1 }}>MYLIFE</AppText>
          <AppText variant="display" weight="bold" style={styles.title}>{title}</AppText>
          <AppText tone="secondary" style={styles.description}>{description}</AppText>
        </View>
        <AppCard elevated style={styles.card}>
          <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}><AppIcon name={icon} size={28} tintColor={colors.primary} /></View>
          <View style={[styles.phaseBadge, { backgroundColor: colors.background }]}><AppText variant="caption" weight="semibold" style={{ color: colors.primary }}>PLANNED FOR PHASE {phase}</AppText></View>
          <AppText variant="section" weight="semibold" style={styles.cardTitle}>This space is on the way</AppText>
          <AppText tone="secondary" style={styles.cardDescription}>{nextStep}</AppText>
          <PrimaryButton title="Back to Home" icon="home" onPress={() => router.navigate('/')} />
        </AppCard>
        <AppText variant="caption" tone="tertiary" style={styles.note}>This preview is intentionally not a working {title.toLowerCase()} module yet.</AppText>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { flex: 1, padding: spacing.page, justifyContent: 'center', gap: 26 },
  title: { marginTop: 12, fontSize: 30, letterSpacing: -0.8 },
  description: { marginTop: 6, lineHeight: 22, maxWidth: 320 },
  card: { alignItems: 'center', paddingVertical: 28, gap: 13 },
  iconBox: { width: 66, height: 66, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  phaseBadge: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: radius.pill },
  cardTitle: { textAlign: 'center', marginTop: 2 },
  cardDescription: { textAlign: 'center', lineHeight: 22, marginBottom: 5 },
  note: { textAlign: 'center', lineHeight: 18 },
});
