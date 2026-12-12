import React, { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';

import { persistor, store } from '@/app/store';
import { ThemeProvider, useTheme } from '@/theme/ThemeContext';
import { fontAssets } from '@/theme/fonts';
import { AppErrorBoundary, SplashLoader } from '@/components';
import { RootNavigator } from '@/navigation/RootNavigator';

// Keep the native splash visible until we're ready to show UI.
SplashScreen.preventAutoHideAsync().catch(() => {
  // preventAutoHideAsync may throw in environments that don't support it (e.g. web).
});

const ThemedStatusBar = () => {
  const { isDark } = useTheme();
  return <StatusBar style={isDark ? 'light' : 'dark'} />;
};

/**
 * Holds all UI behind the splash loader until the Outfit brand fonts are ready.
 * Once loaded it dismisses the native splash (which is the same orange) and shows
 * the app — giving a seamless colour transition.
 */
const FontGate = ({ children }: { children: React.ReactNode }) => {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const [splashHidden, setSplashHidden] = useState(false);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync()
        .catch(() => {})
        .finally(() => setSplashHidden(true));
    }
  }, [fontsLoaded, fontError]);

  if (!splashHidden) {
    return <SplashLoader />;
  }
  return <>{children}</>;
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <ThemeProvider>
          <SafeAreaProvider>
            <ThemedStatusBar />
            <AppErrorBoundary>
              <FontGate>
                <PersistGate loading={<SplashLoader />} persistor={persistor}>
                  <RootNavigator />
                </PersistGate>
              </FontGate>
            </AppErrorBoundary>
          </SafeAreaProvider>
        </ThemeProvider>
      </Provider>
    </GestureHandlerRootView>
  );
}
