// Saved tab: favourites as swipeable colour cards, most used and recent as
// native rows. Empty states use a big soft icon, not a plain sentence.
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { calculators } from '../../lib/calculators';
import { ACCENTS, useAppData, useTheme } from '../../lib/store';
import { CalculatorRow, QuickPickCard, SectionTitle } from '../../components/CalcUI';

function EmptyState({ icon, text }: { icon: string; text: string }) {
  const t = useTheme();
  return (
    <View style={[styles.emptyCard, { backgroundColor: t.card }]}>
      <Ionicons name={icon as never} size={34} color={t.muted} />
      <Text style={[styles.empty, { color: t.muted }]}>{text}</Text>
    </View>
  );
}

export default function SavedScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { favorites, recents, mostUsed, usageCount, dark, toggleDark, accentName, setAccent } = useAppData();
  const favCalcs = useMemo(
    () => favorites.map((s) => calculators.find((c) => c.slug === s)).filter((c): c is NonNullable<typeof c> => !!c),
    [favorites],
  );
  const recentCalcs = useMemo(
    () => recents.map((s) => calculators.find((c) => c.slug === s)).filter((c): c is NonNullable<typeof c> => !!c),
    [recents],
  );
  const mostUsedCalcs = useMemo(
    () => mostUsed.map((s) => calculators.find((c) => c.slug === s)).filter((c): c is NonNullable<typeof c> => !!c),
    [mostUsed],
  );

  return (
    <ScrollView
      style={{ backgroundColor: t.bg }}
      contentContainerStyle={[styles.list, { paddingTop: insets.top + 12, paddingBottom: 120 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: t.text }]}>Saved</Text>
      <Text style={[styles.sub, { color: t.muted }]}>Your favourites stay on this device</Text>

      <SectionTitle title="Favourites" />
      {favCalcs.length === 0 ? (
        <EmptyState icon="heart-outline" text="No favourites yet • tap the star on any calculator to save it here" />
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carousel}>
          {favCalcs.map((c) => (
            <QuickPickCard key={c.slug} calc={c} note="Saved" />
          ))}
        </ScrollView>
      )}

      <SectionTitle title="Most used" />
      {mostUsedCalcs.length === 0 ? (
        <EmptyState icon="flame-outline" text="Open a calculator a few times and your most used ones will show up here" />
      ) : (
        mostUsedCalcs.map((c) => (
          <CalculatorRow key={c.slug} calc={c} badge={`Used ${usageCount(c.slug)} ${usageCount(c.slug) === 1 ? 'time' : 'times'}`} />
        ))
      )}

      <SectionTitle title="Recent" />
      {recentCalcs.length === 0 ? (
        <EmptyState icon="time-outline" text="Nothing recent yet • open a calculator and it will show up here" />
      ) : (
        recentCalcs.map((c) => <CalculatorRow key={c.slug} calc={c} badge="Recent" />)
      )}

      {/* Themes, from the Age+ screen (Ref 4): Light and Dark mode plus a
          row of theme colours to pick from. */}
      <SectionTitle title="Themes" />
      <View style={[styles.themeCard, { backgroundColor: t.card }]}>
        <View style={styles.modeRow}>
          <Pressable
            onPress={() => {
              if (dark) toggleDark();
            }}
            style={[styles.modeBtn, !dark && { backgroundColor: t.accent }]}
            accessibilityLabel="Light mode"
          >
            <Ionicons name="sunny" size={20} color={!dark ? '#ffffff' : t.text} />
            <Text style={[styles.modeText, { color: !dark ? '#ffffff' : t.text }]}>Light</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              if (!dark) toggleDark();
            }}
            style={[styles.modeBtn, dark && { backgroundColor: t.accent }]}
            accessibilityLabel="Dark mode"
          >
            <Ionicons name="moon" size={20} color={dark ? '#ffffff' : t.text} />
            <Text style={[styles.modeText, { color: dark ? '#ffffff' : t.text }]}>Dark</Text>
          </Pressable>
        </View>
        <View style={styles.swatches}>
          {ACCENTS.map((a) => (
            <Pressable
              key={a.name}
              onPress={() => setAccent(a.name)}
              style={[
                styles.swatch,
                { backgroundColor: a.accent },
                accentName === a.name && { borderWidth: 3, borderColor: t.text },
              ]}
              accessibilityLabel={`${a.name} theme`}
            >
              {accentName === a.name && <Ionicons name="checkmark" size={18} color="#ffffff" />}
            </Pressable>
          ))}
        </View>
        <Text style={[styles.themeName, { color: t.muted }]}>{accentName} theme</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 20 },
  title: { fontSize: 30, fontWeight: '900' },
  sub: { fontSize: 15, fontWeight: '600', marginTop: 4 },
  carousel: { paddingRight: 8 },
  emptyCard: {
    borderRadius: 24,
    padding: 22,
    alignItems: 'center',
    gap: 10,
    shadowColor: '#171412',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  empty: { fontSize: 15, lineHeight: 22, textAlign: 'center' },
  themeCard: { borderRadius: 24, padding: 18, gap: 14, marginBottom: 8 },
  modeRow: { flexDirection: 'row', gap: 10 },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 999,
    paddingVertical: 12,
  },
  modeText: { fontSize: 15, fontWeight: '800' },
  swatches: { flexDirection: 'row', gap: 12, justifyContent: 'center' },
  swatch: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  themeName: { fontSize: 14, fontWeight: '700', textAlign: 'center' },
});
