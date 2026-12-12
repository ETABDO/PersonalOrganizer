import { StyleSheet, View } from 'react-native';

import { AppCard } from './AppCard';
import { AppIcon, type AppIconName } from './AppIcon';
import { AppText } from './AppText';
import { PrimaryButton } from './PrimaryButton';
import { useAppTheme } from '@/theme/ThemeProvider';

type Props = { icon: AppIconName; title: string; message: string; action?: string; onAction?: () => void };

export function EmptyState({ icon, title, message, action, onAction }: Props) {
  const { colors } = useAppTheme();
  return (
    <AppCard style={styles.card}>
      <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}><AppIcon name={icon} size={24} tintColor={colors.primary} /></View>
      <AppText variant="section" weight="semibold" style={styles.title}>{title}</AppText>
      <AppText tone="secondary" style={styles.message}>{message}</AppText>
      {action && onAction ? <PrimaryButton title={action} onPress={onAction} style={styles.action} /> : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', paddingVertical: 28, gap: 10 },
  iconBox: { width: 54, height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  title: { textAlign: 'center' },
  message: { textAlign: 'center', lineHeight: 22 },
  action: { alignSelf: 'stretch', marginTop: 4 },
});
