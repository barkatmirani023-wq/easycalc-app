// Home, rebuilt from the user's reference designs:
// - Ref 5 Student Portal: a curved gradient header with a greeting, a white
//   pill search bar, and a pastel Quick Access grid
// - Ref 3 Student Application: a 2x2 Overview of pastel stat cards
// - Ref 2 Medical app: a greeting, a dark-mode toggle and quick rows
// Nothing here is a website homepage: no hero rectangle, no category grid,
// no A-Z list on Home.
import React, { useMemo, useState } from 'react';
import { FlatList, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Link, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { calculators } from '../../lib/calculators';
import { categories } from '../../lib/categories';
import { cleanText } from '../../lib/text';
import { useAppData, useTheme } from '../../lib/store';
import {
  CalculatorRow,
  CategoryPill,
  QuickPickCard,
  QuickTile,
  SearchBar,
  SectionTitle,
  StatCard,
  countForCategory,
} from '../../components/CalcUI';

const POPULAR = [
  'mortgage-calculator',
  'bmi-calculator',
  'compound-interest-calculator',
  'percentage-calculator',
  'age-calculator',
  'tip-calculator',
  'loan-calculator',
  'calorie-calculator',
];

// Pastel tiles for the Quick Access grid (Ref 5), cycling through soft
// backgrounds so no two tiles in a row look the same.
const TILE_COLORS = [
  { bg: '#EDE9FE', deep: '#6D28D9' },
  { bg: '#DBEAFE', deep: '#1D4ED8' },
  { bg: '#D1FAE5', deep: '#047857' },
  { bg: '#FEF3C7', deep: '#B45309' },
  { bg: '#FCE7F3', deep: '#BE185D' },
  { bg: '#FFEDD5', deep: '#C2410C' },
];

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { dark, toggleDark, recents, favorites, mostUsed, usageCount, history, currencyCode } = useAppData();
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    const all = [...calculators].sort((a, b) => a.name.localeCompare(b.name));
    if (!q) return all;
    return all.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q),
    );
  }, [q]);

  const findCalcs = (slugs: string[]) =>
    slugs.map((s) => calculators.find((c) => c.slug === s)).filter((c): c is NonNullable<typeof c> => !!c);
  const popular = useMemo(() => findCalcs(POPULAR), []);
  const recentCalcs = useMemo(() => findCalcs(recents), [recents]);
  const favCalcs = useMemo(() => findCalcs(favorites), [favorites]);
  const mostUsedCalcs = useMemo(() => findCalcs(mostUsed), [mostUsed]);
  const latestSaved = history[0];
  const quickPicks = mostUsedCalcs.length > 0 ? mostUsedCalcs : popular;
  const quickAccess = popular.slice(0, 6);

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const dateLine = `${today} • ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  // Submitting the search bar opens the dedicated search page, so a search
  // has a real shareable URL on the web build. Typing still filters here.
  const submitSearch = () => {
    if (q) router.push({ pathname: '/search', params: { q: query.trim() } });
  };
  // Indigo-violet header like the Student Portal (Ref 5); deep indigo at night.
  const headerBg = dark ? '#312E81' : '#4F46E5';

  const seeAll = (href: '/(tabs)/saved' | '/(tabs)/history', label: string) => (
    <Link href={href} asChild>
      <Pressable style={StyleSheet.flatten([styles.seeAllPill, { backgroundColor: t.accentSoft }])}>
        <Text style={[styles.seeAll, { color: t.accent }]}>{label}</Text>
      </Pressable>
    </Link>
  );

  if (q) {
    return (
      <View style={[styles.wrap, { backgroundColor: t.bg, paddingTop: insets.top + 12 }]}>
        <SearchBar value={query} onChange={setQuery} placeholder="Search 290 calculators" autoFocus onSubmit={submitSearch} />
        <Text style={[styles.count, { color: t.muted }]}>
          {filtered.length} result{filtered.length === 1 ? '' : 's'}
        </Text>
        <FlatList
          data={filtered}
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

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {/* Curved gradient-style header (Ref 5): greeting, date, dark toggle,
          and the white pill search bar sitting inside the header. */}
      <View style={[styles.header, { backgroundColor: headerBg, paddingTop: insets.top + 12 }]}>
        <View style={styles.decoA} />
        <View style={styles.decoB} />
        <View style={styles.greetRow}>
          <Image source={require('../../../assets/icon.png')} style={styles.avatar} />
          <View style={{ flex: 1 }}>
            <Text style={styles.greet}>{greeting()}</Text>
            <Text style={styles.dateLine}>{dateLine}</Text>
          </View>
          <Link href="/(tabs)/saved" asChild>
            <Pressable style={styles.darkBtn} accessibilityLabel="Change currency">
              <Text style={styles.curPill}>{currencyCode}</Text>
            </Pressable>
          </Link>
          <Pressable
            onPress={toggleDark}
            style={styles.darkBtn}
            accessibilityLabel="Toggle dark mode"
          >
            <Ionicons name={dark ? 'sunny' : 'moon'} size={22} color="#ffffff" />
          </Pressable>
        </View>
        <Text style={styles.helloSub}>Have a great day ahead</Text>
        <SearchBar value={query} onChange={setQuery} placeholder="Search 290 calculators" onDark onSubmit={submitSearch} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: 120 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Overview stat cards, 2x2 pastel (Ref 3 Student Application). */}
        <SectionTitle title="Overview" />
        <View style={styles.statRow}>
          <StatCard icon="calculator" label="Calculators" value="290" sub="11 topics" bg="#DBEAFE" deep="#1D4ED8" />
          <StatCard icon="grid" label="Categories" value="11" sub="Every topic" bg="#EDE9FE" deep="#6D28D9" />
        </View>
        <View style={styles.statRow}>
          <StatCard icon="heart" label="Saved" value={String(favorites.length)} sub="Your favourites" bg="#D1FAE5" deep="#047857" />
          <StatCard icon="time" label="Results saved" value={String(history.length)} sub="On this device" bg="#FEF3C7" deep="#B45309" />
        </View>

        {/* Quick Access pastel grid, 3 columns (Ref 5 Student Portal). */}
        <SectionTitle
          title="Quick Access"
          action={
            <Link href="/all" asChild>
              <Pressable style={StyleSheet.flatten([styles.seeAllPill, { backgroundColor: t.accentSoft }])}>
                <Text style={[styles.seeAll, { color: t.accent }]}>View All</Text>
              </Pressable>
            </Link>
          }
        />
        {[0, 1].map((row) => (
          <View key={row} style={styles.tileRow}>
            {quickAccess.slice(row * 3, row * 3 + 3).map((c, i) => (
              <QuickTile key={c.slug} calc={c} bg={TILE_COLORS[row * 3 + i].bg} deep={TILE_COLORS[row * 3 + i].deep} />
            ))}
          </View>
        ))}

        <SectionTitle title="Trending calculators" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={220}
          decelerationRate="fast"
          contentContainerStyle={styles.carousel}
        >
          {quickPicks.map((c) => (
            <QuickPickCard
              key={c.slug}
              calc={c}
              note={
                mostUsedCalcs.length > 0
                  ? `Used ${usageCount(c.slug)} ${usageCount(c.slug) === 1 ? 'time' : 'times'}`
                  : undefined
              }
            />
          ))}
        </ScrollView>

        <SectionTitle
          title="Categories"
          action={
            <Link href="/(tabs)/categories" asChild>
              <Pressable style={StyleSheet.flatten([styles.seeAllPill, { backgroundColor: t.accentSoft }])}>
                <Text style={[styles.seeAll, { color: t.accent }]}>Explore</Text>
              </Pressable>
            </Link>
          }
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillRow}>
          {categories.map((cat) => (
            <CategoryPill key={cat.slug} slug={cat.slug} count={countForCategory(cat.slug, calculators)} />
          ))}
        </ScrollView>

        {latestSaved && (
          <>
            <SectionTitle title="Latest saved result" action={seeAll('/(tabs)/history', 'History')} />
            <Link href={`/calculator/${latestSaved.slug}` as never} asChild>
              <Pressable style={StyleSheet.flatten([styles.savedBanner, { backgroundColor: t.accent }])}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.savedName}>{cleanText(latestSaved.name)}</Text>
                  <Text style={styles.savedResult}>{latestSaved.result}</Text>
                </View>
                <Ionicons name="arrow-forward-circle" size={32} color="#ffffff" />
              </Pressable>
            </Link>
          </>
        )}

        {favCalcs.length > 0 && (
          <>
            <SectionTitle title="Your favourites" action={seeAll('/(tabs)/saved', 'See all')} />
            {favCalcs.slice(0, 3).map((c) => (
              <CalculatorRow key={c.slug} calc={c} badge="Saved" />
            ))}
          </>
        )}

        {recentCalcs.length > 0 && (
          <>
            <SectionTitle title="Keep going" action={seeAll('/(tabs)/saved', 'See all')} />
            {recentCalcs.slice(0, 5).map((c) => (
              <CalculatorRow key={c.slug} calc={c} badge="Recent" />
            ))}
          </>
        )}

        <Pressable style={[styles.browseAll, { backgroundColor: t.card }]} onPress={() => router.push('/all')}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.browseTitle, { color: t.text }]}>Browse all 290 calculators</Text>
            <Text style={[styles.browseSub, { color: t.muted }]}>Every tool in one list • A to Z</Text>
          </View>
          <View style={[styles.browseGo, { backgroundColor: t.accent }]}>
            <Ionicons name="arrow-forward" size={22} color="#ffffff" />
          </View>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 20 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
  },
  decoA: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255,255,255,0.10)',
    top: -90,
    right: -60,
  },
  decoB: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.08)',
    top: 60,
    left: -50,
  },
  greetRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  avatar: { width: 52, height: 52, borderRadius: 16 },
  greet: { fontSize: 28, fontWeight: '900', color: '#ffffff' },
  dateLine: { fontSize: 14, fontWeight: '700', color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  helloSub: { fontSize: 15, fontWeight: '600', color: 'rgba(255,255,255,0.9)', marginBottom: 14, marginLeft: 64 },
  darkBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  curPill: { fontSize: 13, fontWeight: '900', color: '#ffffff' },
  body: { paddingHorizontal: 20, paddingTop: 4 },
  statRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  tileRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  carousel: { paddingRight: 8 },
  pillRow: { paddingRight: 8 },
  seeAllPill: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  seeAll: { fontSize: 13, fontWeight: '800' },
  count: { fontSize: 14, fontWeight: '700', marginBottom: 12 },
  empty: { fontSize: 15, textAlign: 'center', marginTop: 24 },
  savedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 28,
    padding: 20,
    shadowColor: '#171412',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 14,
    elevation: 4,
  },
  savedName: { fontSize: 17, fontWeight: '900', color: '#ffffff' },
  savedResult: { fontSize: 15, fontWeight: '700', color: 'rgba(255,255,255,0.9)', marginTop: 2 },
  browseAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 28,
    padding: 18,
    marginTop: 24,
    shadowColor: '#171412',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 4,
  },
  browseTitle: { fontSize: 17, fontWeight: '900' },
  browseSub: { fontSize: 13, fontWeight: '600', marginTop: 2 },
  browseGo: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
});
