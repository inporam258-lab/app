import { Stack } from 'expo-router';
import { ThemeProvider } from '@rneui/themed';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

const theme = {
  lightColors: {
    primary: '#8B5CF6', // Purple
    secondary: '#A78BFA',
    background: '#FFFFFF',
    white: '#FFFFFF',
    black: '#000000',
    grey0: '#F3F4F6',
    grey1: '#E5E7EB',
    grey2: '#D1D5DB',
    grey3: '#9CA3AF',
    grey4: '#6B7280',
    grey5: '#374151',
    greyOutline: '#D1D5DB',
    searchBg: '#F3F4F6',
    success: '#10B981',
    error: '#EF4444',
    warning: '#F59E0B',
    divider: '#E5E7EB',
  },
  darkColors: {
    primary: '#8B5CF6',
    secondary: '#A78BFA',
    background: '#FFFFFF',
    white: '#FFFFFF',
    black: '#000000',
  },
  mode: 'light' as const,
};

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider theme={theme}>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="employee-details" />
            <Stack.Screen name="pin-setup" />
            <Stack.Screen name="pin-verify" />
          </Stack>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}