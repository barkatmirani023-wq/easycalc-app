// Browse-all screen, rebuilt as the Chapter List from the E-Learning app
// (Ref 1): a search bar with a square filter button, then numbered rows —
// a number tile, the name, the category and a chevron. The A-Z list lives
// here, on its own screen, reached from Home with one tap.
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { calculators } from '../lib/calculators';
import { useTheme } from '../lib/store';
import { NumberedRow, SearchBar } from '../components/CalcUI';

export default function AllScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'name' | 'category'>('name');
  const q = query.trim().toLowerCase();
  // Submitting the search bar opens the dedicated search page, so a search
  // has a real shareable URL on the web build. Typing still filters here.
  const submitSearch = () => {
    if (q) router.push({ pathname: '/search', params: { q: query.trim() } });
  };

  const list = useMemo(() => {
    const all = [...calculators].sort((a, b) =>
      sort === 'name' ? a.name.localeCompare(b.name) : a.category.localeCompare(b.category) || a.name.localeCompare(b.name),
    );
    if (!q) return all;
    return all.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q),
    );
  }, [q, sort]);

  return (
    <View style={[styles.wrap, { backgroundColor: t.bg, paddingTop: insets.top + 12 }]}>
      <View style={styles.head}>
        <Pressable onPress={() => router.back()} style={[styles.back, { backgroundColor: t.card }]} accessibilityLabel="Go back">
          <Ionicons name="arrow-back" size={24} color={t.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: t.text }]}>All calculators</Text>
          <Text style={[styles.sub, { color: t.muted }]}>290 tools in one list</Text>
        </View>
      </View>
      <View style={styles.searchRow}>
        <View style={{ flex: 1 }}>
          <SearchBar value={query} onChange={setQuery} placeholder="Search all 290" autoFocus={false} onSubmit={submitSearch} />
        </View>
        <Pressable
          onPress={() => setSort(sort === 'name' ? 'category' : 'name')}
          style={[styles.filterBtn, { backgroundColor: t.accent }]}
          accessibilityLabel={sort === 'name' ? 'Sort by category' : 'Sort by name'}
        >
          <Ionicons name="options" size={22} color="#ffffff" />
        </Pressable>
      </View>
      <Text style={[styles.count, { color: t.muted }]}>
        {list.length} tools • {sort === 'name' ? 'A to Z' : 'By topic'}
      </Text>
      <FlatList
        data={list}
        keyExtractor={(c) => c.slug}
        renderItem={({ item, index }) => <NumberedRow index={index} calc={item} />}
        contentContainerStyle={{ paddingBottom: 40 }}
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
  searchRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  filterBtn: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  count: { fontSize: 14, fontWeight: '700', marginBottom: 12 },
  empty: { fontSize: 15, textAlign: 'center', marginTop: 24 },
});
