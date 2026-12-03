// Search screen: a real /search route, so search has a shareable URL on
// the web build instead of living only as typed text on Home. With no
// query it lists all 290 tools A to Z; with a query it filters by name,
// description or topic. Reached by submitting any search bar in the app.
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { calculators } from '../lib/calculators';
import { useTheme } from '../lib/store';
import { CalculatorRow, SearchBar } from '../components/CalcUI';

export default function SearchScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { q } = useLocalSearchParams<{ q?: string | string[] }>();
  const initial = Array.isArray(q) ? q[0] ?? '' : q ?? '';
  const [query, setQuery] = useState(initial);
  // If a search bar elsewhere opens this page with a new query, take it.
  // Adjusted while rendering, the way React recommends for prop changes,
  // so no effect is needed to keep the two in step.
  const [lastParam, setLastParam] = useState(initial);
  if (lastParam !== initial) {
    setLastParam(initial);
    setQuery(initial);
  }

  const queryText = query.trim().toLowerCase();
  const list = useMemo(() => {
    const all = [...calculators].sort((a, b) => a.name.localeCompare(b.name));
    if (!queryText) return all;
    return all.filter(
      (c) =>
        c.name.toLowerCase().includes(queryText) ||
        c.description.toLowerCase().includes(queryText) ||
        c.category.toLowerCase().includes(queryText),
    );
  }, [queryText]);

  return (
    <View style={[styles.wrap, { backgroundColor: t.bg, paddingTop: insets.top + 12 }]}>
      <View style={styles.head}>
        <Pressable onPress={() => router.back()} style={[styles.back, { backgroundColor: t.card }]} accessibilityLabel="Go back">
          <Ionicons name="arrow-back" size={24} color={t.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: t.text }]}>Search</Text>
          <Text style={[styles.sub, { color: t.muted }]}>290 tools in one list</Text>
        </View>
      </View>
      <SearchBar value={query} onChange={setQuery} placeholder="Search 290 calculators" autoFocus={queryText === ''} />
      <Text style={[styles.count, { color: t.muted }]}>
        {list.length} result{list.length === 1 ? '' : 's'}
      </Text>
      <FlatList
        data={list}
        keyExtractor={(c) => c.slug}
        renderItem={({ item }) => <CalculatorRow calc={item} />}
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: t.muted }]}>No calculator found • try another word</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 20 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  back: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 26, fontWeight: '900' },
  sub: { fontSize: 14, fontWeight: '700', marginTop: 2 },
  count: { fontSize: 14, fontWeight: '700', marginBottom: 12 },
  empty: { fontSize: 15, textAlign: 'center', marginTop: 24 },
});
