// Floating pill tab bar: it hovers above the content with a soft shadow
// instead of sitting on a hard top border like a web footer.
//
// The bar is drawn by hand from plain Pressable buttons instead of the
// navigator built in bar, so it renders the same on web and on native:
// the built in bar is native navigation chrome and on the live web build
// it never showed up, which left the app with no visible navigation at
// all. Every tab is a real button with the same pill styling as before.
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../lib/store';

type TabIcon = React.ComponentProps<typeof Ionicons>['name'];

const TABS: Array<{ name: string; title: string; icon: TabIcon; outline: TabIcon }> = [
  { name: 'index', title: 'Home', icon: 'home', outline: 'home-outline' },
  { name: 'categories', title: 'Explore', icon: 'compass', outline: 'compass-outline' },
  { name: 'saved', title: 'Saved', icon: 'heart', outline: 'heart-outline' },
  { name: 'history', title: 'History', icon: 'time', outline: 'time-outline' },
];

// The shape the Tabs navigator hands to a custom tab bar. Typed by hand
// so no navigation package type import is needed. Expo Router passes an
// emitter plus navigateToTab, not a navigation object.
type FloatingTabBarProps = {
  state: { index: number; routes: Array<{ key: string; name: string }> };
  descriptors: Record<string, { options: { title?: string } }>;
  emitter: {
    emit: (event: { type: 'tabPress'; target: string; canPreventDefault: true }) => {
      defaultPrevented: boolean;
    };
  };
  navigateToTab: (routeKey: string) => void;
};

function FloatingTabBar({ state, descriptors, emitter, navigateToTab }: FloatingTabBarProps) {
  const t = useTheme();
  return (
    <View style={[styles.bar, { backgroundColor: t.tabBg }]}>
      {state.routes.map((route, i) => {
        const focused = state.index === i;
        const tab = TABS.find((x) => x.name === route.name) ?? TABS[0];
        const label = descriptors[route.key]?.options?.title ?? tab.title;
        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };
        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            style={styles.item}
          >
            <Ionicons name={focused ? tab.icon : tab.outline} size={24} color={focused ? t.accent : t.muted} />
            <Text style={[styles.label, { color: focused ? t.accent : t.muted }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <FloatingTabBar {...props} />}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="categories" options={{ title: 'Explore' }} />
      <Tabs.Screen name="saved" options={{ title: 'Saved' }} />
      <Tabs.Screen name="history" options={{ title: 'History' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 20,
    height: 70,
    borderRadius: 35,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 0,
    elevation: 10,
    shadowColor: '#171412',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    paddingTop: 8,
    paddingBottom: 10,
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 30 },
  label: { fontSize: 11, fontWeight: '800' },
});
