// Category screen: a full colour band for the category, then the tools in
// a rounded sheet below. No bordered web card header.
import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { calculators } from '../../lib/calculators';
import { categories } from '../../lib/categories';

// Static web export: prerender one HTML page per category, so every
// category has a real URL on the static host. Without this the export
// only writes a single literal category/[slug].html file and every real
// category URL returns 404 on Vercel.
export function generateStaticParams(): Array<{ slug: string }> {
  return categories.map((c) => ({ slug: c.slug }));
}
import { cleanText } from '../../lib/text';
import { useTheme } from '../../lib/store';
import { CalculatorRow } from '../../components/CalcUI';
import { CategoryArt, PALETTES } from '../../components/CategoryArt';

export default function CategoryScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const cat = categories.find((c) => c.slug === slug);
  const p = PALETTES[slug as string] || PALETTES.finance;
  const list = useMemo(
    () => calculators.filter((c) => c.category === slug).sort((a, b) => a.name.localeCompare(b.name)),
    [slug],
  );

  if (!cat) {
    return (
      <View style={[styles.emptyWrap, { backgroundColor: t.bg }]}>
        <Text style={[styles.empty, { color: t.muted }]}>Category not found</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: p.accent }}>
      <View style={[styles.band, { paddingTop: insets.top + 8 }]}>
        <View style={styles.bandTop}>
          <Pressable onPress={() => router.back()} style={styles.backBtn} accessibilityLabel="Go back">
            <Ionicons name="arrow-back" size={24} color="#ffffff" />
          </Pressable>
          <View style={[styles.countChip, { backgroundColor: 'rgba(255,255,255,0.22)' }]}>
            <Text style={styles.countText}>{list.length} tools</Text>
          </View>
        </View>
        <View style={styles.bandArt}>
          <CategoryArt slug={cat.slug} size={168} />
        </View>
        <Text style={styles.title}>{cleanText(cat.name)}</Text>
        <Text style={styles.desc}>{cleanText(cat.description)}</Text>
      </View>
      <View style={[styles.sheet, { backgroundColor: t.bg }]}>
        <FlatList
          data={list}
          keyExtractor={(c) => c.slug}
          renderItem={({ item }) => <CalculatorRow calc={item} />}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  band: { paddingHorizontal: 20, paddingBottom: 28 },
  bandTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' },
  countChip: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  countText: { fontSize: 13, fontWeight: '800', color: '#ffffff' },
  bandArt: { alignItems: 'center', marginTop: 8 },
  title: { fontSize: 30, fontWeight: '900', color: '#ffffff', marginTop: 4 },
  desc: { fontSize: 15, fontWeight: '600', color: 'rgba(255,255,255,0.9)', lineHeight: 21, marginTop: 4 },
  sheet: { flex: 1, borderTopLeftRadius: 32, borderTopRightRadius: 32, marginTop: -16, overflow: 'hidden' },
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { fontSize: 16 },
});
