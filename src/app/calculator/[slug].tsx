// Native calculator screen. Nothing like the website's calculator page:
// the result lives in a big colour band that stays on screen, the inputs
// sit in a rounded sheet below it, number fields open a custom in-app
// keypad, and Copy / Share / Save sit in a sticky thumb bar at the bottom.
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { calculators } from '../../lib/calculators';
import { compute } from '../../lib/formulas';

// Static web export: prerender one HTML page per calculator, so every
// calculator has a real URL on the static host. Without this the export
// only writes a single literal calculator/[slug].html file and every real
// calculator URL returns 404 on Vercel.
export function generateStaticParams(): Array<{ slug: string }> {
  return calculators.map((c) => ({ slug: c.slug }));
}
import { formatValue, resultSummary } from '../../lib/format';
import { MONEY_INPUT_KEYS } from '../../lib/currency';
import { cleanText } from '../../lib/text';
import { useAppData, useTheme } from '../../lib/store';
import { QuickPickCard } from '../../components/CalcUI';
import { CategoryArt, PALETTES } from '../../components/CategoryArt';
import { NumberPad } from '../../components/NumberPad';

export default function CalculatorScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { addRecent, addHistory, favorites, toggleFavorite, isFavorite, currencyCode } = useAppData();
  const calc = calculators.find((c) => c.slug === slug);
  const [values, setValues] = useState<Record<string, number | string>>({});
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  // Custom keypad state: which number field is being typed into.
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [padText, setPadText] = useState('');

  useEffect(() => {
    if (calc) {
      setValues(Object.fromEntries(calc.inputs.map((i) => [i.key, i.defaultValue])));
      setCopied(false);
      setSaved(false);
      setActiveKey(null);
      addRecent(calc.slug);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calc?.slug]);

  const results = useMemo(() => {
    if (!calc) return {};
    try {
      return compute(calc.kind, values, calc.params || {});
    } catch {
      return {};
    }
  }, [calc, values]);

  const related = useMemo(() => {
    if (!calc) return [];
    return calculators.filter((c) => c.category === calc.category && c.slug !== calc.slug).slice(0, 6);
  }, [calc]);

  if (!calc) {
    return (
      <View style={[styles.emptyWrap, { backgroundColor: t.bg }]}>
        <Text style={[styles.empty, { color: t.muted }]}>Calculator not found</Text>
      </View>
    );
  }

  const p = PALETTES[calc.category] || PALETTES.finance;
  const summary = resultSummary(calc, results, currencyCode);
  const fav = isFavorite(calc.slug);
  const mainOutput = calc.outputs[0];
  const otherOutputs = calc.outputs.slice(1);

  const copyResult = async () => {
    await Clipboard.setStringAsync(`EasyCalc • ${calc.name} • ${summary}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareResult = async () => {
    try {
      await Share.share({ title: 'EasyCalc', message: `EasyCalc • ${calc.name} • ${summary}` });
    } catch {
      // Sharing is optional, ignore a cancelled share
    }
  };

  const saveResult = () => {
    addHistory({ slug: calc.slug, name: calc.name, result: summary });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const openPad = (key: string) => {
    setPadText(String(values[key] ?? ''));
    setActiveKey(key);
  };

  const applyPadText = (text: string) => {
    if (!activeKey) return;
    setPadText(text);
    setValues((v) => ({ ...v, [activeKey]: text === '' || text === '.' ? '' : Number(text) }));
  };

  const padKey = (digit: string) => {
    let next = padText;
    if (digit === '.') {
      if (next.includes('.')) return;
      next = next === '' ? '0.' : next + '.';
    } else if (digit === '00') {
      if (next === '' || next === '0') return;
      next = next + '00';
    } else {
      next = next === '0' ? digit : next + digit;
    }
    if (next.length > 12) return;
    applyPadText(next);
  };

  const padBackspace = () => applyPadText(padText.slice(0, -1));

  return (
    <View style={{ flex: 1, backgroundColor: p.accent }}>
      {/* Colour band: back, favourite, title, big result — stays on screen */}
      <View style={[styles.band, { paddingTop: insets.top + 8 }]}>
        <View style={styles.bandTop}>
          <Pressable onPress={() => router.back()} style={styles.roundBtn} accessibilityLabel="Go back">
            <Ionicons name="arrow-back" size={24} color="#ffffff" />
          </Pressable>
          <Pressable
            onPress={() => toggleFavorite(calc.slug)}
            style={[styles.roundBtn, fav && styles.favActive]}
            accessibilityLabel="Save to favorites"
          >
            <Ionicons name={fav ? 'star' : 'star-outline'} size={24} color="#ffffff" />
          </Pressable>
        </View>
        <View style={styles.bandHead}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{cleanText(calc.name)}</Text>
            <Text style={styles.desc}>{cleanText(calc.description)}</Text>
          </View>
          <CategoryArt slug={calc.category} size={92} />
        </View>
        <Text style={styles.resultLabel}>{mainOutput ? cleanText(mainOutput.label) : 'Result'}</Text>
        <Text style={styles.resultValue} numberOfLines={1} adjustsFontSizeToFit>
          {mainOutput ? formatValue(calc, mainOutput.key, results[mainOutput.key], currencyCode) : '—'}
        </Text>
        {/* Breakdown grid, from the Age+ calculator (Ref 4): the extra
            results sit in a 3-column grid of tiles — Weeks, Days, Hours in
            the reference — instead of small chips. */}
        {otherOutputs.length > 0 && (
          <View style={styles.otherGrid}>
            {otherOutputs.map((o) => (
              <View key={o.key} style={styles.otherTile}>
                <Text style={styles.otherLabel} numberOfLines={1}>
                  {cleanText(o.label)}
                </Text>
                <Text style={styles.otherValue} numberOfLines={1} adjustsFontSizeToFit>
                  {formatValue(calc, o.key, results[o.key], currencyCode)}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Rounded sheet: inputs, example, steps, questions, related */}
      <View style={[styles.sheet, { backgroundColor: t.sheet }]}>
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 22, paddingBottom: 160 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {calc.inputs.map((inp) => (
            <View key={inp.key} style={styles.inputBlock}>
              <Text style={[styles.inputLabel, { color: t.text }]}>
                {cleanText(inp.label)}
                {calc.outputs.some((o) => o.format === 'currency') && inp.type === 'number' && MONEY_INPUT_KEYS.has(inp.key) ? ` • ${currencyCode}` : ''}
                {inp.unit ? ` • ${cleanText(inp.unit)}` : ''}
              </Text>
              {inp.type === 'select' ? (
                <View style={styles.chips}>
                  {(inp.options || []).map((o) => {
                    const active = String(values[inp.key]) === String(o.value);
                    return (
                      <Pressable
                        key={String(o.value)}
                        onPress={() => setValues({ ...values, [inp.key]: o.value })}
                        style={[styles.chip, { backgroundColor: active ? t.accent : t.fieldBg }]}
                      >
                        <Text style={[styles.chipText, { color: active ? '#ffffff' : t.text }]}>{cleanText(o.label)}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : inp.type === 'number' ? (
                <Pressable
                  onPress={() => openPad(inp.key)}
                  style={[
                    styles.field,
                    { backgroundColor: t.fieldBg },
                    activeKey === inp.key && { borderWidth: 2, borderColor: t.accent },
                  ]}
                  accessibilityLabel={`${cleanText(inp.label)} value • tap to type`}
                >
                  <Text style={[styles.fieldText, { color: t.text }]} numberOfLines={1}>
                    {String(values[inp.key] ?? '') === '' ? cleanText(inp.label) : String(values[inp.key])}
                  </Text>
                  <Ionicons name="keypad-outline" size={22} color={t.muted} />
                </Pressable>
              ) : (
                <TextInput
                  value={String(values[inp.key] ?? '')}
                  onChangeText={(v) => setValues({ ...values, [inp.key]: v })}
                  placeholder="Year Month Day"
                  placeholderTextColor={t.muted}
                  style={[styles.textField, { backgroundColor: t.fieldBg, color: t.text }]}
                />
              )}
            </View>
          ))}
          <Text style={[styles.hint, { color: t.muted }]}>Tap a number to type it in • the result updates at once</Text>

          <Text style={[styles.section, { color: t.text }]}>Worked example</Text>
          <View style={[styles.exampleCard, { backgroundColor: t.fieldBg }]}>
            <Text style={[styles.body, { color: t.text }]}>{cleanText(calc.example)}</Text>
          </View>

          <Text style={[styles.section, { color: t.text }]}>How to use</Text>
          {calc.steps.map((s, i) => (
            <View key={i} style={styles.step}>
              <View style={[styles.stepNum, { backgroundColor: p.accent }]}>
                <Text style={styles.stepNumText}>{i + 1}</Text>
              </View>
              <Text style={[styles.body, { color: t.muted, flex: 1 }]}>{cleanText(s)}</Text>
            </View>
          ))}

          <Text style={[styles.section, { color: t.text }]}>Questions</Text>
          {calc.faqs.map((f, i) => (
            <Pressable
              key={i}
              onPress={() => setOpenFaq(openFaq === i ? null : i)}
              style={[styles.faq, { backgroundColor: t.fieldBg }]}
            >
              <View style={styles.faqHead}>
                <Text style={[styles.faqQ, { color: t.text, flex: 1 }]}>{cleanText(f.q)}</Text>
                <Ionicons name={openFaq === i ? 'chevron-up' : 'chevron-down'} size={20} color={t.muted} />
              </View>
              {openFaq === i && <Text style={[styles.body, { color: t.muted }]}>{cleanText(f.a)}</Text>}
            </Pressable>
          ))}

          {related.length > 0 && (
            <>
              <Text style={[styles.section, { color: t.text }]}>More in this topic</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 8 }}>
                {related.map((c) => (
                  <QuickPickCard key={c.slug} calc={c} />
                ))}
              </ScrollView>
            </>
          )}
        </ScrollView>
      </View>

      {/* Sticky thumb bar, or the keypad while typing */}
      {activeKey ? (
        <View style={[styles.bottomDock, { paddingBottom: insets.bottom }]}>
          <NumberPad
            onKey={padKey}
            onBackspace={padBackspace}
            onClear={() => applyPadText('')}
            onDone={() => setActiveKey(null)}
          />
        </View>
      ) : (
        <View style={[styles.bottomDock, { paddingBottom: insets.bottom + 12 }]}>
          <View style={[styles.actionBar, { backgroundColor: t.tabBg }]}>
            <Pressable onPress={copyResult} style={[styles.actionBtn, { backgroundColor: t.accent }]} accessibilityLabel="Copy result">
              <Ionicons name="copy-outline" size={20} color="#ffffff" />
              <Text style={styles.actionTextLight}>{copied ? 'Copied' : 'Copy'}</Text>
            </Pressable>
            <Pressable onPress={shareResult} style={[styles.actionBtn, { backgroundColor: t.fieldBg }]} accessibilityLabel="Share result">
              <Ionicons name="share-social-outline" size={20} color={t.text} />
              <Text style={[styles.actionText, { color: t.text }]}>Share</Text>
            </Pressable>
            <Pressable onPress={saveResult} style={[styles.actionBtn, { backgroundColor: t.fieldBg }]} accessibilityLabel="Save result">
              <Ionicons name="bookmark-outline" size={20} color={t.text} />
              <Text style={[styles.actionText, { color: t.text }]}>{saved ? 'Saved' : 'Save'}</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  band: { paddingHorizontal: 20, paddingBottom: 30 },
  bandTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  roundBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' },
  favActive: { backgroundColor: 'rgba(255,255,255,0.45)' },
  bandHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 },
  title: { fontSize: 26, fontWeight: '900', color: '#ffffff', lineHeight: 32 },
  desc: { fontSize: 14, fontWeight: '600', color: 'rgba(255,255,255,0.9)', lineHeight: 20, marginTop: 4 },
  resultLabel: { fontSize: 14, fontWeight: '800', color: 'rgba(255,255,255,0.85)', marginTop: 18 },
  resultValue: { fontSize: 44, fontWeight: '900', color: '#ffffff', marginTop: 2 },
  otherGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  otherTile: { flexGrow: 1, flexBasis: '30%', backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 10, gap: 2 },
  otherLabel: { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.85)' },
  otherValue: { fontSize: 15, fontWeight: '900', color: '#ffffff' },
  sheet: { flex: 1, borderTopLeftRadius: 32, borderTopRightRadius: 32, marginTop: -16, overflow: 'hidden' },
  inputBlock: { marginBottom: 16 },
  inputLabel: { fontSize: 16, fontWeight: '800', marginBottom: 8 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderRadius: 20,
    paddingHorizontal: 18,
    minHeight: 60,
  },
  fieldText: { fontSize: 19, fontWeight: '800', flex: 1 },
  textField: { fontSize: 18, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 16 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderRadius: 999, paddingHorizontal: 18, paddingVertical: 12 },
  chipText: { fontSize: 16, fontWeight: '800' },
  hint: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  section: { fontSize: 21, fontWeight: '900', marginTop: 20, marginBottom: 10 },
  exampleCard: { borderRadius: 20, padding: 16 },
  body: { fontSize: 15, lineHeight: 22 },
  step: { flexDirection: 'row', gap: 12, marginBottom: 12, alignItems: 'flex-start' },
  stepNum: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { color: '#ffffff', fontSize: 15, fontWeight: '900' },
  faq: { borderRadius: 20, padding: 16, marginBottom: 10, gap: 8 },
  faqHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  faqQ: { fontSize: 15, fontWeight: '800', lineHeight: 21 },
  bottomDock: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  actionBar: {
    flexDirection: 'row',
    gap: 10,
    marginHorizontal: 20,
    borderRadius: 28,
    padding: 10,
    shadowColor: '#171412',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 18,
    elevation: 10,
  },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 20, paddingVertical: 14 },
  actionText: { fontSize: 15, fontWeight: '800' },
  actionTextLight: { fontSize: 15, fontWeight: '800', color: '#ffffff' },
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { fontSize: 16 },
});
