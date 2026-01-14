import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Localization from "expo-localization";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { translations, type SupportedLanguage } from "@/src/i18n/translations";

const LANGUAGE_STORAGE_KEY = "app.language";

type I18nContextValue = {
  language: SupportedLanguage;
  setLanguage: (next: SupportedLanguage) => Promise<void>;
  t: (key: string, values?: Record<string, string | number>) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<SupportedLanguage>(() =>
    getDeviceLanguage()
  );
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    const loadLanguage = async () => {
      try {
        const stored = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
        if (!active) return;
        if (stored) {
          setLanguageState(resolveLanguage(stored));
        }
      } finally {
        if (active) {
          setReady(true);
        }
      }
    };

    loadLanguage();

    return () => {
      active = false;
    };
  }, []);

  const setLanguage = useCallback(async (next: SupportedLanguage) => {
    setLanguageState(next);
    try {
      await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const t = useCallback(
    (key: string, values?: Record<string, string | number>) => {
      const dictionary = translations[language] ?? translations.en;
      const fallback = translations.en;
      const result =
        getTranslation(dictionary, key) ?? getTranslation(fallback, key) ?? key;
      if (typeof result !== "string") return key;
      if (!values) return result;
      return interpolate(result, values);
    },
    [language]
  );

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  if (!ready) {
    return null;
  }

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within I18nProvider");
  }
  return context;
}

function resolveLanguage(value?: string | null): SupportedLanguage {
  const normalized = (value ?? "").toLowerCase();
  if (normalized.startsWith("es")) return "es";
  return "en";
}

function getDeviceLanguage(): SupportedLanguage {
  const locales = Localization.getLocales();
  const primary = locales[0];
  return resolveLanguage(
    primary?.languageTag ?? primary?.languageCode ?? Localization.locale
  );
}

function getTranslation(dictionary: Record<string, unknown>, key: string) {
  const parts = key.split(".");
  let current: unknown = dictionary;
  for (const part of parts) {
    if (!current || typeof current !== "object") {
      return undefined;
    }
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === "string" ? current : undefined;
}

function interpolate(text: string, values: Record<string, string | number>) {
  return text.replace(/\{\{(\w+)\}\}/g, (_, key) =>
    key in values ? String(values[key]) : ""
  );
}
