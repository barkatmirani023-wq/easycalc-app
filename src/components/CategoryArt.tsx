import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text } from 'react-native-svg';

// Attractive, distinct illustration for every category. Each category has
// its own palette and its own motif, so no two tiles look the same. These
// are drawn for the app and do not copy the small simple website SVGs.
export const PALETTES: Record<string, { bg: string; deep: string; accent: string; soft: string }> = {
  finance: { bg: '#dbeafe', deep: '#1d4ed8', accent: '#2563eb', soft: '#93c5fd' },
  math: { bg: '#ede9fe', deep: '#6d28d9', accent: '#7c3aed', soft: '#c4b5fd' },
  'health-and-fitness': { bg: '#d1fae5', deep: '#047857', accent: '#059669', soft: '#6ee7b7' },
  'construction-and-home': { bg: '#fef3c7', deep: '#b45309', accent: '#d97706', soft: '#fcd34d' },
  'business-and-profit': { bg: '#cffafe', deep: '#155e75', accent: '#0e7490', soft: '#67e8f9' },
  'date-and-time': { bg: '#fce7f3', deep: '#be185d', accent: '#db2777', soft: '#f9a8d4' },
  'unit-converters': { bg: '#ecfccb', deep: '#3f6212', accent: '#4d7c0f', soft: '#bef264' },
  science: { bg: '#e0e7ff', deep: '#3730a3', accent: '#4338ca', soft: '#a5b4fc' },
  'everyday-life': { bg: '#ffedd5', deep: '#c2410c', accent: '#ea580c', soft: '#fdba74' },
  'crypto-and-investment': { bg: '#fef9c3', deep: '#92400e', accent: '#b45309', soft: '#fbbf24' },
  travel: { bg: '#e0f2fe', deep: '#0369a1', accent: '#0284c7', soft: '#7dd3fc' },
};

function Motif({ slug, p }: { slug: string; p: { bg: string; deep: string; accent: string; soft: string } }) {
  switch (slug) {
    case 'finance':
      return (
        <G>
          <Circle cx="60" cy="46" r="24" fill={p.accent} />
          <Text x="60" y="56" fontSize="30" fontWeight="bold" fill="#ffffff" textAnchor="middle">$</Text>
          <Rect x="22" y="66" width="10" height="14" rx="2" fill={p.soft} />
          <Rect x="38" y="58" width="10" height="22" rx="2" fill={p.accent} />
          <Rect x="54" y="70" width="10" height="10" rx="2" fill={p.deep} />
          <Rect x="88" y="60" width="10" height="20" rx="2" fill={p.soft} />
        </G>
      );
    case 'math':
      return (
        <G>
          <Text x="60" y="58" fontSize="38" fontWeight="bold" fill={p.deep} textAnchor="middle">π</Text>
          <Circle cx="28" cy="30" r="9" fill="none" stroke={p.accent} strokeWidth="4" />
          <Rect x="84" y="58" width="18" height="18" fill="none" stroke={p.accent} strokeWidth="4" />
          <Path d="M24 74 L40 62 L52 74" fill="none" stroke={p.soft} strokeWidth="5" strokeLinecap="round" />
        </G>
      );
    case 'health-and-fitness':
      return (
        <G>
          <Path
            d="M60 78 C34 60 28 42 40 32 C48 26 58 30 60 38 C62 30 72 26 80 32 C92 42 86 60 60 78 Z"
            fill={p.accent}
          />
          <Path d="M22 52 h10 l5 -10 l7 18 l5 -8 h11" fill="none" stroke={p.deep} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </G>
      );
    case 'construction-and-home':
      return (
        <G>
          <Path d="M60 26 L96 56 L88 56 L88 82 L32 82 L32 56 L24 56 Z" fill={p.accent} />
          <Rect x="52" y="60" width="16" height="22" rx="2" fill="#ffffff" />
          <Path d="M60 18 L100 52" stroke={p.deep} strokeWidth="5" strokeLinecap="round" />
          <Path d="M20 52 L60 18" stroke={p.deep} strokeWidth="5" strokeLinecap="round" />
        </G>
      );
    case 'business-and-profit':
      return (
        <G>
          <Rect x="28" y="44" width="64" height="38" rx="8" fill={p.accent} />
          <Rect x="48" y="34" width="24" height="12" rx="5" fill="none" stroke={p.deep} strokeWidth="5" />
          <Line x1="28" y1="60" x2="92" y2="60" stroke="#ffffff" strokeWidth="4" />
          <Path d="M30 30 L44 20 L44 32 L58 22 L58 34" fill="none" stroke={p.deep} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </G>
      );
    case 'date-and-time':
      return (
        <G>
          <Rect x="26" y="30" width="68" height="52" rx="10" fill="#ffffff" stroke={p.accent} strokeWidth="4" />
          <Rect x="26" y="30" width="68" height="14" rx="7" fill={p.accent} />
          <Circle cx="82" cy="60" r="13" fill={p.bg} stroke={p.deep} strokeWidth="3" />
          <Path d="M82 54 v6 l5 3" fill="none" stroke={p.deep} strokeWidth="3" strokeLinecap="round" />
          <Circle cx="40" cy="58" r="3" fill={p.soft} />
          <Circle cx="54" cy="58" r="3" fill={p.soft} />
          <Circle cx="40" cy="70" r="3" fill={p.soft} />
          <Circle cx="54" cy="70" r="3" fill={p.soft} />
        </G>
      );
    case 'unit-converters':
      return (
        <G>
          <Rect x="20" y="40" width="80" height="22" rx="6" fill={p.accent} transform="rotate(-8 60 51)" />
          <Line x1="38" y1="46" x2="38" y2="56" stroke="#ffffff" strokeWidth="3" transform="rotate(-8 38 51)" />
          <Line x1="56" y1="42" x2="56" y2="54" stroke="#ffffff" strokeWidth="3" transform="rotate(-8 56 48)" />
          <Line x1="74" y1="38" x2="74" y2="50" stroke="#ffffff" strokeWidth="3" transform="rotate(-8 74 44)" />
          <Path d="M28 76 h64" stroke={p.deep} strokeWidth="4" strokeLinecap="round" />
          <Path d="M84 70 l8 6 l-8 6" fill="none" stroke={p.deep} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </G>
      );
    case 'science':
      return (
        <G>
          <Path d="M50 24 h20 v18 l14 26 a10 10 0 0 1 -9 14 h-30 a10 10 0 0 1 -9 -14 l14 -26 Z" fill={p.accent} />
          <Path d="M44 62 h32 l6 10 a5 5 0 0 1 -4 7 h-36 a5 5 0 0 1 -4 -7 Z" fill={p.soft} />
          <Circle cx="88" cy="28" r="4" fill={p.deep} />
          <Circle cx="96" cy="42" r="3" fill={p.accent} />
          <Circle cx="84" cy="52" r="2.5" fill={p.soft} />
        </G>
      );
    case 'everyday-life':
      return (
        <G>
          <Path d="M38 34 h44 v22 a18 18 0 0 1 -36 0 Z" fill={p.accent} />
          <Path d="M82 40 h6 a8 8 0 0 1 0 16 h-8" fill="none" stroke={p.deep} strokeWidth="4" />
          <Path d="M50 26 q3 -6 0 -10 M62 26 q3 -6 0 -10" fill="none" stroke={p.soft} strokeWidth="4" strokeLinecap="round" />
          <Circle cx="60" cy="78" r="12" fill={p.soft} />
          <Circle cx="60" cy="78" r="6" fill={p.deep} />
        </G>
      );
    case 'crypto-and-investment':
      return (
        <G>
          <Circle cx="60" cy="52" r="28" fill={p.accent} />
          <Circle cx="60" cy="52" r="21" fill="none" stroke="#ffffff" strokeWidth="3" />
          <Text x="60" y="63" fontSize="28" fontWeight="bold" fill="#ffffff" textAnchor="middle">₿</Text>
          <Circle cx="26" cy="26" r="4" fill={p.soft} />
          <Circle cx="94" cy="30" r="3" fill={p.deep} />
          <Circle cx="92" cy="76" r="4" fill={p.soft} />
        </G>
      );
    case 'travel':
      return (
        <G>
          <Circle cx="60" cy="52" r="26" fill={p.accent} />
          <Path d="M38 52 q22 -12 44 0 q-22 10 -44 0 Z" fill="#ffffff" />
          <Path d="M60 28 q-8 24 0 48 q8 -24 0 -48 Z" fill="#ffffff" opacity="0.7" />
          <Path d="M30 30 L44 18 L52 30 L66 16 L70 30 L84 22" fill="none" stroke={p.deep} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </G>
      );
    default:
      return (
        <G>
          <Circle cx="60" cy="52" r="26" fill={p.accent} />
          <Text x="60" y="62" fontSize="28" fontWeight="bold" fill="#ffffff" textAnchor="middle">E</Text>
        </G>
      );
  }
}

export function CategoryArt({ slug, size = 120, fluid = false }: { slug: string; size?: number; fluid?: boolean }) {
  const p = PALETTES[slug] || PALETTES.finance;
  const h = Math.round(size * 0.8);
  const inner = (
    <>
      <Rect x="1" y="1" width="118" height="94" rx="18" fill={p.bg} stroke={p.accent} strokeWidth="2" strokeOpacity="0.3" />
      <Circle cx="102" cy="14" r="18" fill={p.soft} opacity="0.55" />
      <Circle cx="12" cy="84" r="12" fill={p.soft} opacity="0.45" />
      <Motif slug={slug} p={p} />
    </>
  );
  // Fluid mode fills the card width so the art stays large on every phone.
  if (fluid) {
    return (
      <View style={fluidStyles.wrap}>
        <Svg width="100%" height="100%" viewBox="0 0 120 96">
          {inner}
        </Svg>
      </View>
    );
  }
  return (
    <Svg width={size} height={h} viewBox="0 0 120 96">
      {inner}
    </Svg>
  );
}

const fluidStyles = StyleSheet.create({
  wrap: { width: '100%', aspectRatio: 120 / 96 },
});

// Small round icon for list rows: same palette and motif, compact.
export function CategoryIcon({ slug, size = 48 }: { slug: string; size?: number }) {
  const p = PALETTES[slug] || PALETTES.finance;
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Circle cx="60" cy="60" r="56" fill={p.bg} />
      <Circle cx="60" cy="60" r="56" fill="none" stroke={p.accent} strokeWidth="3" opacity="0.35" />
      <G transform="translate(0 8)">
        <Motif slug={slug} p={p} />
      </G>
    </Svg>
  );
}
