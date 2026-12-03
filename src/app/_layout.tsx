import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useAppData } from '../lib/store';

// Native navigation: no web-style top header bar. Tab screens and detail
// screens draw their own headers, so the app feels like an app, not a page.
function RootNav() {
  const { dark } = useAppData();
  return (
    <>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="calculator/[slug]" />
        <Stack.Screen name="category/[slug]" />
        <Stack.Screen name="all" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      <RootNav />
    </AppProvider>
  );
}
