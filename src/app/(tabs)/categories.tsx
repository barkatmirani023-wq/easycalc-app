// Explore tab, rebuilt as the Subjects screen from the E-Learning app
// (Ref 1): a 2-column grid of subject cards, each with its art, its name,
// its tool count and a full-width Open button, like the reference Enroll
// button. No single-column list, no web-style grid.
import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { calculators } from '../../lib/calculators';
import { categories } from '../../lib/categories';
import { useTheme } from '../../lib/store';
import { SubjectCard, countForCategory } from '../../components/CalcUI';

export default function CategoriesScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <FlatList
      data={categories}
      keyExtractor={(c) => c.slug}
      numColumns={2}
      columnWrapperStyle={styles.row}
      contentContainerStyle={[styles.list, { backgroundColor: t.bg, paddingTop: insets.top + 12, paddingBottom: 120 }]}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        <View style={styles.head}>
          <Text style={[styles.title, { color: t.text }]}>Subjects</Text>
          <Text style={[styles.sub, { color: t.muted }]}>Pick a topic and find the right tool fast</Text>
        </View>
      }
      renderItem={({ item }) => (
        <SubjectCard slug={item.slug} count={countForCategory(item.slug, calculators)} />
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 14 },
  row: { justifyContent: 'space-between' },
  head: { marginBottom: 12, paddingHorizontal: 6 },
  title: { fontSize: 30, fontWeight: '900' },
  sub: { fontSize: 15, fontWeight: '600', marginTop: 4 },
});
