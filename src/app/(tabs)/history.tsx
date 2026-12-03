// History tab: saved results as soft cards with a colour icon tile.
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { calculators } from '../../lib/calculators';
import { useAppData, useTheme } from '../../lib/store';
import { CategoryIcon } from '../../components/CategoryArt';

export default function HistoryScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { history, clearHistory } = useAppData();

  return (
    <ScrollView
      style={{ backgroundColor: t.bg }}
      contentContainerStyle={[styles.list, { paddingTop: insets.top + 12, paddingBottom: 120 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.head}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: t.text }]}>History</Text>
          <Text style={[styles.sub, { color: t.muted }]}>Results you saved stay on this device</Text>
        </View>
        {history.length > 0 && (
          <Pressable onPress={clearHistory} style={[styles.clear, { backgroundColor: t.card }]} accessibilityLabel="Clear all history">
            <Text style={[styles.clearText, { color: t.accent }]}>Clear all</Text>
          </Pressable>
        )}
      </View>

      {history.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: t.card }]}>
          <Ionicons name="time-outline" size={34} color={t.muted} />
          <Text style={[styles.empty, { color: t.muted }]}>No saved results yet • open a calculator and tap Save result</Text>
        </View>
      ) : (
        history.map((h) => {
          const calc = calculators.find((c) => c.slug === h.slug);
          return (
            <Link key={h.id} href={`/calculator/${h.slug}` as never} asChild>
              <Pressable style={StyleSheet.flatten([styles.item, { backgroundColor: t.card }])}>
                <CategoryIcon slug={calc?.category || 'finance'} size={52} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[styles.name, { color: t.text }]} numberOfLines={1}>{h.name}</Text>
                  <Text style={[styles.result, { color: t.accent }]} numberOfLines={1}>{h.result}</Text>
                  <Text style={[styles.date, { color: t.muted }]}>
                    {new Date(h.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} •{' '}
                    {new Date(h.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={t.muted} />
              </Pressable>
            </Link>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 20 },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 18 },
  title: { fontSize: 30, fontWeight: '900' },
  sub: { fontSize: 15, fontWeight: '600', marginTop: 4 },
  clear: { borderRadius: 999, paddingHorizontal: 16, paddingVertical: 10 },
  clearText: { fontSize: 14, fontWeight: '800' },
  emptyCard: { borderRadius: 24, padding: 22, alignItems: 'center', gap: 10 },
  empty: { fontSize: 15, lineHeight: 22, textAlign: 'center' },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 24,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#171412',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  name: { fontSize: 16, fontWeight: '800' },
  result: { fontSize: 14, fontWeight: '800' },
  date: { fontSize: 12, fontWeight: '600' },
});
