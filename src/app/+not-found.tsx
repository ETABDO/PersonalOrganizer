import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useAppTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/palette';

export default function NotFoundScreen() {
  const { colors } = useAppTheme();
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <AppText variant="display" weight="bold">Page not found</AppText>
        <AppText tone="secondary">This page is not part of MyLife.</AppText>
        <Link href="/" asChild><PrimaryButton title="Go to Home" icon="home" /></Link>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ safeArea: { flex: 1 }, content: { flex: 1, justifyContent: 'center', padding: spacing.page, gap: 14 } });
