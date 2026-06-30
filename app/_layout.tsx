import React, { useEffect, useState } from 'react';
import { Slot, useRouter, useSegments, Stack } from 'expo-router';
import { AuthProvider, useAuth } from '@/auth';
import { View, ActivityIndicator } from 'react-native';
import { AppProvider } from '@/context/AppContext';
import { DownloadProvider } from '@/context/DownloadContext';
function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const segments = useSegments();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (loading) return;

    if (!ready) setReady(true);

    const route = segments.join('/');
    const isInAuthPages = route.startsWith('login') || route.startsWith('signup');
    const isInLanding = route.startsWith('Landingpage');

    if (segments[0] === undefined || route === '') {
      router.replace('/Landingpage');
    }

    if (user && isInAuthPages) {
      router.replace('/aura-home');
      return;
    }

    if (!user && !isInAuthPages && !isInLanding) {
      router.replace('/login');
      return;
    }
  }, [user, loading, segments, ready, router]);

  if (loading || !ready) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <DownloadProvider>
    <AppProvider>
      <AuthProvider>
        <AuthGate>

          <Stack screenOptions={{ headerShown: false }}>
            <Slot />
            
          </Stack>
        </AuthGate>
      </AuthProvider>
    </AppProvider>
    </DownloadProvider>
  );
}
