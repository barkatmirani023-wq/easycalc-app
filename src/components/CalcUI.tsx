// Native mobile UI for EasyCalc. This is deliberately NOT the website:
// no bordered web cards, no blue hero rectangle, no grid, no A-Z list.
// Surfaces are soft, borderless and rounded (radius 20-28) with shadows,
// colour comes from each category's own palette, and everything is sized
// for one thumb: 56px+ touch targets, pill search, horizontal snap rows.
import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { Calculator } from '../lib/types';
import { categories, categoryName } from '../lib/categories';
import { cleanText } from '../lib/text';
import { useTheme, type Theme } from '../lib/store';
import { CategoryArt, CategoryIcon, PALETTES } from './CategoryArt';

export function countForCategory(slug: string, all: Calculator[]): number {
  return all.filter((c) => c.category === slug).length;
}

const shadow = {
  shadowColor: '#171412',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.1,
  shadowRadius: 14,
  elevation: 4,
};

export function SearchBar({ value, onChange, placeholder, autoFocus, onDark, onSubmit }: { value: string; onChange: (v: string) => void; placeholder: string; autoFocus?: boolean; onDark?: boolean; onSubmit?: () => void }) {
  const t = useTheme();
  // onDark: the search bar sits on the coloured header band (Ref 5 Student
  // Portal), so it is always a white pill with dark text, like the reference.
  const bg = onDark ? '#ffffff' : t.card;
  const ink = onDark ? '#171412' : t.text;
  const dim = onDark ? '#7A7268' : t.muted;
  return (
    <View style={[styles.searchWrap, { backgroundColor: bg }, shadow]}>
      <Ionicons name="search" size={22} color={dim} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={dim}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        clearButtonMode="while-editing"
        autoFocus={autoFocus}
        style={[styles.search, { color: ink }]}
      />
      {value.length > 0 && (
        <Pressable onPress={() => onChange('')} accessibilityLabel="Clear search" hitSlop={10}>
          <Ionicons name="close-circle" size={22} color={dim} />
        </Pressable>
      )}
    </View>
  );
}

// Native list row: big 56px rounded icon tile, one line of text, round chevron.
export function CalculatorRow({ calc, badge }: { calc: Calculator; badge?: string }) {
  const t = useTheme();
  const p = PALETTES[calc.category] || PALETTES.finance;
  return (
    <Link href={`/calculator/${calc.slug}` as never} asChild>
      <Pressable style={StyleSheet.flatten([styles.row, { backgroundColor: t.card }, shadow])}>
        <CategoryIcon slug={calc.category} size={56} />
        <View style={styles.rowText}>
          <Text style={[styles.rowName, { color: t.text }]} numberOfLines={1}>
            {cleanText(calc.name)}
          </Text>
          <Text style={[styles.rowDesc, { color: t.muted }]} numberOfLines={1}>
            {cleanText(calc.description)}
          </Text>
          <Text style={[styles.rowCat, { color: p.accent }]}>{badge || categoryName(calc.category)}</Text>
        </View>
        <View style={[styles.chev, { backgroundColor: t.fieldBg }]}>
          <Ionicons name="chevron-forward" size={20} color={t.muted} />
        </View>
      </Pressable>
    </Link>
  );
}

// Big colourful snap card for the home quick-picks carousel. Colour-led:
// the whole card is the category colour, art on top, white text.
export function QuickPickCard({ calc, note }: { calc: Calculator; note?: string }) {
  const p = PALETTES[calc.category] || PALETTES.finance;
  return (
    <Link href={`/calculator/${calc.slug}` as never} asChild>
      <Pressable style={StyleSheet.flatten([styles.pick, { backgroundColor: p.accent }, shadow])}>
        <View style={styles.pickArt}>
          <CategoryArt slug={calc.category} size={96} />
        </View>
        <Text style={styles.pickName} numberOfLines={2}>
          {cleanText(calc.name)}
        </Text>
        <Text style={styles.pickNote} numberOfLines={1}>
          {note || cleanText(calc.description)}
        </Text>
        <View style={styles.pickGo}>
          <Text style={styles.pickGoText}>Open</Text>
          <Ionicons name="arrow-forward" size={16} color="#ffffff" />
        </View>
      </Pressable>
    </Link>
  );
}

// Horizontal category pill: coloured icon dot + name + count, for swipe rows.
export function CategoryPill({ slug, count }: { slug: string; count: number }) {
  const t = useTheme();
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) return null;
  return (
    <Link href={`/category/${slug}` as never} asChild>
      <Pressable style={StyleSheet.flatten([styles.pill, { backgroundColor: t.card }, shadow])}>
        <CategoryIcon slug={slug} size={44} />
        <View>
          <Text style={[styles.pillName, { color: t.text }]}>{cleanText(cat.name)}</Text>
          <Text style={[styles.pillCount, { color: t.muted }]}>{count} tools</Text>
        </View>
      </Pressable>
    </Link>
  );
}

// Large colourful category card for the Explore tab: art band on top.
export function CategoryCard({ slug, count, big }: { slug: string; count: number; big?: boolean }) {
  const t = useTheme();
  const cat = categories.find((c) => c.slug === slug);
  const p = PALETTES[slug] || PALETTES.finance;
  if (!cat) return null;
  return (
    <Link href={`/category/${slug}` as never} asChild>
      <Pressable style={StyleSheet.flatten([styles.catCard, big && styles.catCardBig, { backgroundColor: t.card }, shadow])}>
        <View style={[styles.catArt, { backgroundColor: p.bg }]}>
          <CategoryArt slug={slug} size={150} />
        </View>
        <View style={styles.catBody}>
          <Text style={[styles.catName, { color: t.text }]}>{cleanText(cat.name)}</Text>
          <Text style={[styles.catDesc, { color: t.muted }]} numberOfLines={2}>
            {cleanText(cat.description)}
          </Text>
          <View style={[styles.catChip, { backgroundColor: p.bg }]}>
            <Text style={[styles.catCount, { color: p.deep }]}>{count} calculators</Text>
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

export function SectionTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: t.text }]}>{title}</Text>
      {action}
    </View>
  );
}

// Pastel overview stat card, from the Student Application (Ref 3): a soft
// coloured tile, a white icon circle, a label and one big number.
export function StatCard({ icon, label, value, sub, bg, deep }: { icon: string; label: string; value: string; sub?: string; bg: string; deep: string }) {
  const t = useTheme();
  return (
    <View style={[styles.stat, { backgroundColor: bg }]}>
      <View style={styles.statIcon}>
        <Ionicons name={icon as never} size={24} color={deep} />
      </View>
      <Text style={[styles.statLabel, { color: deep }]}>{label}</Text>
      <Text style={[styles.statValue, { color: t.text }]}>{value}</Text>
      {sub ? (
        <Text style={[styles.statSub, { color: t.muted }]} numberOfLines={1}>
          {sub}
        </Text>
      ) : null}
    </View>
  );
}

// Pastel Quick Access tile, from the Student Portal (Ref 5): a soft coloured
// tile in a 3-column grid, a white icon circle, a name, a subtitle and a
// chevron, for the most used calculators on Home.
export function QuickTile({ calc, bg, deep }: { calc: Calculator; bg: string; deep: string }) {
  const t = useTheme();
  return (
    <Link href={`/calculator/${calc.slug}` as never} asChild>
      <Pressable style={StyleSheet.flatten([styles.tile, { backgroundColor: bg }])}>
        <View style={styles.tileIcon}>
          <CategoryIcon slug={calc.category} size={40} />
        </View>
        <Text style={[styles.tileName, { color: t.text }]} numberOfLines={1}>
          {cleanText(calc.name)}
        </Text>
        <Text style={[styles.tileSub, { color: t.muted }]} numberOfLines={1}>
          {categoryName(calc.category)}
        </Text>
        <Ionicons name="chevron-forward" size={18} color={deep} />
      </Pressable>
    </Link>
  );
}

// Subjects card, from the E-Learning app (Ref 1): a 2-column card with the
// category art, its name, its tool count and a full-width Open button,
// like the reference Enroll button.
export function SubjectCard({ slug, count }: { slug: string; count: number }) {
  const t = useTheme();
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) return null;
  return (
    <Link href={`/category/${slug}` as never} asChild>
      <Pressable style={StyleSheet.flatten([styles.subject, { backgroundColor: t.card }, shadow])}>
        <CategoryIcon slug={slug} size={64} />
        <Text style={[styles.subjectName, { color: t.text }]} numberOfLines={1}>
          {cleanText(cat.name)}
        </Text>
        <Text style={[styles.subjectCount, { color: t.muted }]}>{count} tools</Text>
        <View style={[styles.openBtn, { backgroundColor: t.accent }]}>
          <Text style={styles.openBtnText}>Open</Text>
        </View>
      </Pressable>
    </Link>
  );
}

// Numbered list row, from the Chapter List (Ref 1): a numbered tile, the
// name, the category, and a chevron — used for the Browse-all list.
export function NumberedRow({ index, calc }: { index: number; calc: Calculator }) {
  const t = useTheme();
  const p = PALETTES[calc.category] || PALETTES.finance;
  return (
    <Link href={`/calculator/${calc.slug}` as never} asChild>
      <Pressable style={StyleSheet.flatten([styles.numRow, { backgroundColor: t.card }, shadow])}>
        <View style={[styles.numTile, { backgroundColor: p.bg }]}>
          <Text style={[styles.numText, { color: p.deep }]}>{index + 1}</Text>
        </View>
        <View style={styles.rowText}>
          <Text style={[styles.rowName, { color: t.text }]} numberOfLines={1}>
            {cleanText(calc.name)}
          </Text>
          <Text style={[styles.rowDesc, { color: t.muted }]} numberOfLines={1}>
            {categoryName(calc.category)}
          </Text>
        </View>
        <View style={[styles.chev, { backgroundColor: t.fieldBg }]}>
          <Ionicons name="chevron-forward" size={20} color={t.muted} />
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 4,
    minHeight: 56,
    marginBottom: 16,
  },
  search: { flex: 1, fontSize: 17, fontWeight: '600', paddingVertical: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 24,
    padding: 12,
    marginBottom: 12,
  },
  rowText: { flex: 1, gap: 2 },
  rowName: { fontSize: 17, fontWeight: '800' },
  rowDesc: { fontSize: 13, lineHeight: 18 },
  rowCat: { fontSize: 12, fontWeight: '800' },
  chev: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  pick: { width: 208, height: 196, borderRadius: 28, padding: 16, marginRight: 12, justifyContent: 'flex-end', gap: 4 },
  pickArt: { position: 'absolute', top: 12, right: 12, opacity: 0.95 },
  pickName: { fontSize: 19, fontWeight: '900', color: '#ffffff', lineHeight: 24 },
  pickNote: { fontSize: 13, color: 'rgba(255,255,255,0.85)', fontWeight: '600' },
  pickGo: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  pickGoText: { fontSize: 14, fontWeight: '800', color: '#ffffff' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 999, paddingVertical: 8, paddingLeft: 8, paddingRight: 18, marginRight: 10 },
  pillName: { fontSize: 15, fontWeight: '800' },
  pillCount: { fontSize: 12, fontWeight: '700' },
  catCard: { borderRadius: 28, overflow: 'hidden', marginBottom: 16 },
  catCardBig: { width: '100%' },
  catArt: { alignItems: 'center', paddingVertical: 10 },
  catBody: { padding: 16, gap: 6 },
  catName: { fontSize: 20, fontWeight: '900' },
  catDesc: { fontSize: 14, lineHeight: 20 },
  catChip: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, marginTop: 4 },
  catCount: { fontSize: 13, fontWeight: '800' },
  section: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, marginBottom: 12 },
  sectionTitle: { fontSize: 21, fontWeight: '900' },
  stat: { flex: 1, borderRadius: 24, padding: 16, gap: 6 },
  statIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center' },
  statLabel: { fontSize: 13, fontWeight: '800' },
  statValue: { fontSize: 22, fontWeight: '900' },
  statSub: { fontSize: 12, fontWeight: '700' },
  tile: { flex: 1, borderRadius: 24, padding: 14, gap: 4, minHeight: 138 },
  tileIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  tileName: { fontSize: 14, fontWeight: '800', marginTop: 4 },
  tileSub: { fontSize: 12, fontWeight: '600' },
  subject: { flex: 1, borderRadius: 24, padding: 16, alignItems: 'center', gap: 6, margin: 6 },
  subjectName: { fontSize: 16, fontWeight: '900', textAlign: 'center' },
  subjectCount: { fontSize: 13, fontWeight: '700' },
  openBtn: { alignSelf: 'stretch', borderRadius: 999, paddingVertical: 10, alignItems: 'center', marginTop: 4 },
  openBtnText: { fontSize: 14, fontWeight: '800', color: '#ffffff' },
  numRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 24,
    padding: 12,
    marginBottom: 12,
  },
  numTile: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  numText: { fontSize: 18, fontWeight: '900' },
});

export type { Theme };
