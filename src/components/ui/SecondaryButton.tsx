import { Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from './AppText';
import { radius } from '@/theme/palette';
import { useAppTheme } from '@/theme/ThemeProvider';

type Props = Omit<PressableProps, 'children' | 'style'> & { title: string; style?: StyleProp<ViewStyle> };

export function SecondaryButton({ title, style, ...props }: Props) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      style={({ pressed }) => [styles.button, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed, style]}
    >
      <AppText weight="semibold">{title}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 52, borderRadius: radius.button, borderWidth: 1, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.75 },
});
