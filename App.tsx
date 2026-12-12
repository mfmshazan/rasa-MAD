import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

import { persistor, store } from '@/app/store';
import { ThemeProvider, useTheme } from '@/theme/ThemeContext';
import { AppErrorBoundary, LoadingView } from '@/components';
import { RootNavigator } from '@/navigation/RootNavigator';

const ThemedStatusBar = () => {
  const { isDark } = useTheme();
  return <StatusBar style={isDark ? 'light' : 'dark'} />;
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <ThemeProvider>
          <SafeAreaProvider>
            <ThemedStatusBar />
            <AppErrorBoundary>
              <PersistGate loading={<LoadingView />} persistor={persistor}>
                <RootNavigator />
              </PersistGate>
            </AppErrorBoundary>
          </SafeAreaProvider>
        </ThemeProvider>
      </Provider>
    </GestureHandlerRootView>
  );
}
