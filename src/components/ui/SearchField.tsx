import { StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';

import { AppIcon } from './AppIcon';
import { radius } from '@/theme/palette';
import { useAppTheme } from '@/theme/ThemeProvider';

type Props = Omit<TextInputProps, 'placeholderTextColor'> & { containerStyle?: StyleProp<ViewStyle> };

export function SearchField({ containerStyle, style, ...props }: Props) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }, containerStyle]}>
      <AppIcon name="search" size={19} tintColor={colors.textTertiary} />
      <TextInput
        {...props}
        placeholderTextColor={colors.textTertiary}
        returnKeyType="search"
        style={[styles.input, { color: colors.text }, style]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { height: 50, borderWidth: 1, borderRadius: radius.button, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14 },
  input: { flex: 1, height: '100%', fontSize: 15, padding: 0 },
});
