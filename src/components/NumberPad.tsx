// Native numeric keypad for calculator number fields. Tapping a number
// field opens this pad at the bottom of the screen instead of the system
// keyboard, so the whole calculation stays one-thumb and in-app.
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../lib/store';

const KEYS: Array<{ label: string; value: string; wide?: boolean }> = [
  { label: '1', value: '1' },
  { label: '2', value: '2' },
  { label: '3', value: '3' },
  { label: '4', value: '4' },
  { label: '5', value: '5' },
  { label: '6', value: '6' },
  { label: '7', value: '7' },
  { label: '8', value: '8' },
  { label: '9', value: '9' },
  { label: '.', value: '.' },
  { label: '0', value: '0' },
  { label: '00', value: '00' },
];

export function NumberPad({
  onKey,
  onBackspace,
  onClear,
  onDone,
}: {
  onKey: (digit: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onDone: () => void;
}) {
  const t = useTheme();
  return (
    <View style={[styles.pad, { backgroundColor: t.sheet }]}>
      <View style={styles.topRow}>
        <Pressable onPress={onClear} style={[styles.utilBtn, { backgroundColor: t.fieldBg }]} accessibilityLabel="Clear field">
          <Text style={[styles.utilText, { color: t.text }]}>Clear</Text>
        </Pressable>
        <Pressable onPress={onBackspace} style={[styles.utilBtn, { backgroundColor: t.fieldBg }]} accessibilityLabel="Delete last digit">
          <Ionicons name="backspace" size={24} color={t.text} />
        </Pressable>
        <Pressable onPress={onDone} style={[styles.doneBtn, { backgroundColor: t.accent }]} accessibilityLabel="Done">
          <Text style={styles.doneText}>Done</Text>
        </Pressable>
      </View>
      <View style={styles.grid}>
        {KEYS.map((k) => (
          <Pressable
            key={k.label}
            onPress={() => onKey(k.value)}
            style={[styles.key, { backgroundColor: t.fieldBg }]}
            accessibilityLabel={`Digit ${k.label}`}
          >
            <Text style={[styles.keyText, { color: t.text }]}>{k.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 24,
    shadowColor: '#171412',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  topRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  utilBtn: { flex: 1, minHeight: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  utilText: { fontSize: 16, fontWeight: '800' },
  doneBtn: { flex: 1, minHeight: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  doneText: { fontSize: 16, fontWeight: '900', color: '#ffffff' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  key: { width: '30.5%', minHeight: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  keyText: { fontSize: 24, fontWeight: '800' },
});
