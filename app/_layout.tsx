// app/_layout.tsx
import { Stack } from 'expo-router';
import { UserProvider } from '@/context/UserContext'; // <-- Bunu ekleyin

export default function RootLayout() {
  return (
    // Tüm uygulamayı UserProvider ile sarıyoruz
    <UserProvider>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        {/* Kayıt ekranı için yeni bir rota ekleyeceğiz */}
        <Stack.Screen name="register" options={{ headerShown: false }} /> 
      </Stack>
    </UserProvider>
  );
}