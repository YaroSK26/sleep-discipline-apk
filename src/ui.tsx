import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const theme = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#000' },
  fill: { flex: 1 },
  page: { flexGrow: 1, padding: 24, gap: 18 },
  title: { color: '#fff', fontSize: 28, fontWeight: '700' },
  text: { color: '#fff', fontSize: 16 },
  mono: { color: '#fff', fontFamily: 'monospace', fontSize: 18 },
  label: { color: '#fff', fontSize: 14, fontWeight: '700' },
  input: {
    color: '#fff', fontFamily: 'monospace', fontSize: 18,
    borderWidth: 1, borderColor: '#fff', padding: 12, minHeight: 48,
  },
  button: {
    minHeight: 48, borderWidth: 1, borderColor: '#fff',
    alignItems: 'center', justifyContent: 'center', padding: 10,
  },
  disabled: { borderColor: '#333', opacity: 0.6 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
});

export function Page({ children, avoidKeyboard = false }: PropsWithChildren<{ avoidKeyboard?: boolean }>) {
  const content = (
    <ScrollView contentContainerStyle={theme.page} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );

  return (
    <SafeAreaView style={theme.safe}>
      {avoidKeyboard ? (
        <KeyboardAvoidingView style={theme.fill} behavior="padding">
          {content}
        </KeyboardAvoidingView>
      ) : content}
    </SafeAreaView>
  );
}

export function Button({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [theme.button, (pressed || disabled) && theme.disabled]}
    >
      <Text style={theme.label}>{label}</Text>
    </Pressable>
  );
}

export function Spacer() {
  return <View style={{ flex: 1 }} />;
}
