import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColorScheme as useNWColorScheme } from "nativewind";
import { ReactNode, createContext, useContext, useEffect, useState } from "react";
import { useColorScheme as useSystemScheme } from "react-native";

type ThemeMode = "light" | "dark" | "system";
type ResolvedScheme = "light" | "dark";

type ThemeContextType = {
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
  resolvedScheme: ResolvedScheme;
};

const STORAGE_KEY = "@theme_mode";

const ThemeContext = createContext<ThemeContextType>({
  mode: "system",
  setMode: () => {},
  resolvedScheme: "light",
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useSystemScheme(); // light | dark
  const { setColorScheme } = useNWColorScheme();

  const [mode, setMode] = useState<ThemeMode>("system");
  const [ready, setReady] = useState(false);
  const systemResolved: ResolvedScheme = systemScheme === "dark" ? "dark" : "light";
  const resolvedScheme: ResolvedScheme = mode === "system" ? systemResolved : mode;

  // Cargar preferencia guardada
  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark" || saved === "system") {
        setMode(saved);
      }
      setReady(true);
    })();
  }, []);

  // Aplicar tema
  useEffect(() => {
    if (!ready) return;

    setColorScheme(resolvedScheme);

    AsyncStorage.setItem(STORAGE_KEY, mode);
  }, [mode, resolvedScheme, ready, setColorScheme]);

  if (!ready) return null; // evita flash

  return (
    <ThemeContext.Provider value={{ mode, setMode, resolvedScheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

/* ================= CONTEXT ================= */

export const useThemeMode = () => useContext(ThemeContext);
