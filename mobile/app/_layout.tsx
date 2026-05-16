import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '../src/hooks/useAuth';
import { colors } from '../src/constants/theme';

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '700' },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="listing/[id]" options={{ title: 'Объявление' }} />
        <Stack.Screen name="auth/login" options={{ title: 'Вход', presentation: 'modal' }} />
        <Stack.Screen name="auth/register" options={{ title: 'Регистрация', presentation: 'modal' }} />
        <Stack.Screen name="notifications" options={{ title: 'Уведомления' }} />
        <Stack.Screen name="messages/index" options={{ title: 'Сообщения' }} />
        <Stack.Screen name="submit/index" options={{ title: 'Подать объявление' }} />
      </Stack>
    </AuthProvider>
  );
}
