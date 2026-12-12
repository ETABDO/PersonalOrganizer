import { Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { AppIcon, type AppIconName } from './AppIcon';
import { AppText } from './AppText';
import { radius } from '@/theme/palette';
import { useAppTheme } from '@/theme/ThemeProvider';

type Props = Omit<PressableProps, 'children' | 'style'> & { title: string; icon?: AppIconName; style?: StyleProp<ViewStyle> };

export function PrimaryButton({ title, icon, style, ...props }: Props) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      style={({ pressed }) => [styles.button, { backgroundColor: colors.primary }, pressed && styles.pressed, style]}
    >
      {icon ? <AppIcon name={icon} size={18} tintColor="#FFFFFF" /> : null}
      <AppText tone="inverse" weight="semibold">{title}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 52, borderRadius: radius.button, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
});
