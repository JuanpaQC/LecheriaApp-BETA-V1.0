import { Stack } from "expo-router";

import "../global.css";
import { AuthProvider } from "@/src/providers/AuthProvider";
import { ThemeProvider } from "../src/providers/ThemeProvider";
import { I18nProvider } from "@/src/providers/I18nProvider";
import { PopupProvider } from "@/src/providers/PopupProvider";

export default function RootLayout() {
  return (
    <I18nProvider>
      <ThemeProvider>
        <PopupProvider>
          <AuthProvider>
            <Stack
              screenOptions={{
                headerShown: false,
                gestureEnabled: true,
                // Permite gesto de "swipe back" en iOS en toda la pantalla
                fullScreenGestureEnabled: true,
              }}
            >
              <Stack.Screen name="index" />
              <Stack.Screen name="login" />
              <Stack.Screen name="register" />
              <Stack.Screen name="auth-action" />
              <Stack.Screen name="(tabs)" />
            </Stack>
          </AuthProvider>
        </PopupProvider>
      </ThemeProvider>
    </I18nProvider>
  );
}
