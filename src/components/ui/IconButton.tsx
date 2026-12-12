import { Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { AppIcon, type AppIconName } from './AppIcon';
import { useAppTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/palette';

type Props = Omit<PressableProps, 'children' | 'style'> & { icon: AppIconName; label: string; size?: number; style?: StyleProp<ViewStyle> };

export function IconButton({ icon, label, size = 42, style, ...props }: Props) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [
        styles.button,
        { width: size, height: size, backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.small },
        pressed && styles.pressed,
        style,
      ]}
    >
      <View pointerEvents="none">
        <AppIcon name={icon} size={19} tintColor={colors.text} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  pressed: { opacity: 0.72, transform: [{ scale: 0.97 }] },
});
