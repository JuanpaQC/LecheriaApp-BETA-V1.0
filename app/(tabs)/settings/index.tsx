import { useThemeMode } from "@/src/providers/ThemeProvider";
import { MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { signOut } from "firebase/auth";
import { useColorScheme as useNWScheme } from "nativewind";
import { useState } from "react";
import { Image, Pressable, ScrollView, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { auth } from "@/src/lib/firebase";
import { useAuth } from "@/src/providers/AuthProvider";
import { useI18n } from "@/src/providers/I18nProvider";
import { DEFAULT_ROLE_VALUE, ROLE_KEY_BY_VALUE } from "@/src/lib/roles";
import { type SupportedLanguage } from "@/src/i18n/translations";

const DEFAULT_AVATAR_URI =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuA8THfx2cscl0IxUcdCI-ixGvv4A1T8_ym7u2PsrjQqtleLD4BHXmJV0P8w_te6H3zHoaeISHIob8ZQVjUOtA0oXwSSSLwqSlCurWQwLGNOcgCH1qZYjzhlILSOKIlzPvTawd9O-6NboQnB4NOrVxEKO1bVW37IjPW3KsHW-IC7YBmMeJJQ4RLk_73hzuj44YrUhb01wi6Oj8uIB1vUDlyWN81Ft55JjP0yLLWY2M134XyALv54TBpESSagZ4nSuI92TwhO02bPpoA";
export default function SettingsScreen() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const { t, language, setLanguage } = useI18n();
  const { profile, profileLoading } = useAuth();
  const displayName = profile?.fullName?.trim() || (profileLoading ? "..." : "");
  const profilePhoto = profile?.photoURL || DEFAULT_AVATAR_URI;
  const profileRoleValue = profile?.role?.trim() || DEFAULT_ROLE_VALUE;
  const profileRoleKey = ROLE_KEY_BY_VALUE[profileRoleValue];
  const profileRole = profileRoleKey ? t(`roles.${profileRoleKey}`) : profileRoleValue;

  const BrandBlue = "#0EA5E9";
  const BrandGreen = "#22C55E";

  const { setMode } = useThemeMode();
  const { colorScheme } = useNWScheme();
  const isDark = colorScheme === "dark";

  const trackOff = isDark ? "#334155" : "#cbd5e1";
  const thumbOff = isDark ? "#94a3b8" : "#e2e8f0";

  const onEditProfile = () => {
    router.push("/settings/edit-profile");
  };

  const onAboutUs = () => {
    router.push("/settings/about-us");
  };

  const onSignOut = async () => {
    await signOut(auth);
    router.replace("/login");
  };

  const languageOptions: Array<{ code: SupportedLanguage; label: string }> = [
    { code: "en", label: t("settings.languageEnglish") },
    { code: "es", label: t("settings.languageSpanish") },
  ];

  // ✅ Un solo “padding X” para TODO (header + contenido)
  const SCREEN_X = 16; // px-4
  const HEADER_EXTRA_TOP = 12;

  return (
    // ✅ Este View sí respeta nativewind siempre
    <View className="flex-1 bg-white dark:bg-[#020617]">
      {/* ✅ Safe area solo para el TOP, sin className */}
      <SafeAreaView edges={["top"]} style={{ backgroundColor: isDark ? "#020617" : "#ffffff" }} />

      {/* Header custom */}
      <View
        className="pb-6 border-b border-slate-200 dark:border-slate-800/50 bg-white dark:bg-[#020617]"
        style={{
          paddingTop: HEADER_EXTRA_TOP,
          paddingHorizontal: SCREEN_X,
        }}
      >
        <Text className="text-3xl font-bold text-slate-900 dark:text-white">
          {t("settings.title")}
        </Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 10, paddingHorizontal: SCREEN_X, paddingTop: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="gap-6">
          <View className="rounded-[28px] bg-slate-100/80 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/40 p-4">
            <View className="flex-row items-center gap-4">
              <View className="relative">
                <Image
                  source={{
                    uri: profilePhoto,
                  }}
                  className="w-16 h-16 rounded-full border-2 border-sky-500/30"
                />
                <View className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-800" />
              </View>

              <View className="flex-1">
                <Text className="text-slate-900 dark:text-white text-xl font-bold">
                  {displayName}
                </Text>
                <Text className="text-slate-500 dark:text-slate-400 text-base">
                  {profileRole}
                </Text>
              </View>

              <Pressable
                onPress={onEditProfile}
                className="w-10 h-10 rounded-full items-center justify-center bg-slate-200/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/50 active:opacity-80"
              >
                <MaterialIcons name="edit" size={20} color={BrandBlue} />
              </Pressable>
            </View>
          </View>

          <View>
            <Text className="text-xs font-bold text-slate-500 uppercase tracking-[2px] mb-3 px-2">
              {t("settings.account")}
            </Text>

            <View className="rounded-[28px] overflow-hidden bg-slate-100/80 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/40">
              <Pressable
                onPress={onEditProfile}
                className="flex-row items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700/50 active:opacity-80"
              >
                <View className="flex-row items-center gap-3">
                  <View className="w-10 h-10 rounded-full items-center justify-center bg-sky-500/15">
                    <MaterialIcons name="person" size={20} color="#38bdf8" />
                  </View>
                  <Text className="text-slate-800 dark:text-slate-200 text-base font-medium">
                    {t("settings.personalInfo")}
                  </Text>
                </View>
                <MaterialIcons name="chevron-right" size={22} color={isDark ? "#475569" : "#94a3b8"} />
              </Pressable>

              <Pressable className="flex-row items-center justify-between p-4 active:opacity-80">
                <View className="flex-row items-center gap-3">
                  <View className="w-10 h-10 rounded-full items-center justify-center bg-emerald-500/15">
                    <MaterialCommunityIcons name="shield" size={20} color={BrandGreen} />
                  </View>
                  <Text className="text-slate-800 dark:text-slate-200 text-base font-medium">
                    {t("settings.securityLogin")}
                  </Text>
                </View>
                <MaterialIcons name="chevron-right" size={22} color={isDark ? "#475569" : "#94a3b8"} />
              </Pressable>
            </View>
          </View>

          <View>
            <Text className="text-xs font-semibold text-slate-500 uppercase tracking-[2px] mb-3 px-2">
              {t("settings.application")}
            </Text>

            <View className="rounded-[28px] overflow-hidden bg-slate-100/80 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/40">
              <View className="flex-row items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700/50">
                <View className="flex-row items-center gap-3">
                  <View className="w-10 h-10 rounded-full items-center justify-center bg-slate-200 dark:bg-slate-700/60">
                    <MaterialIcons name="notifications-active" size={20} color={isDark ? "#cbd5f5" : "#475569"} />
                  </View>
                  <Text className="text-slate-800 dark:text-slate-200 text-base font-medium">
                    {t("settings.notifications")}
                  </Text>
                </View>
                <Switch
                  value={notificationsEnabled}
                  onValueChange={setNotificationsEnabled}
                  trackColor={{ false: trackOff, true: BrandBlue }}
                  thumbColor={notificationsEnabled ? "#f8fafc" : thumbOff}
                  ios_backgroundColor={trackOff}
                />
              </View>

              <View className="flex-row items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700/50">
                <View className="flex-row items-center gap-3">
                  <View className="w-10 h-10 rounded-full items-center justify-center bg-slate-200 dark:bg-slate-700/60">
                    <MaterialIcons name={isDark ? "light-mode" : "dark-mode"} size={20} color={isDark ? "#cbd5f5" : "#475569"} />
                  </View>
                  <Text className="text-slate-800 dark:text-slate-200 text-base font-medium">
                    {t("settings.theme")}
                  </Text>
                </View>
                <Switch
                  value={isDark}
                  onValueChange={(value) => setMode(value ? "dark" : "light")}
                  trackColor={{ false: trackOff, true: BrandBlue }}
                  thumbColor={isDark ? "#f8fafc" : thumbOff}
                  ios_backgroundColor={trackOff}
                />
              </View>

              <View className="flex-row items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700/50">
                <View className="flex-row items-center gap-3">
                  <View className="w-10 h-10 rounded-full items-center justify-center bg-slate-200 dark:bg-slate-700/60">
                    <MaterialIcons name="language" size={20} color={isDark ? "#cbd5f5" : "#475569"} />
                  </View>
                  <Text className="text-slate-800 dark:text-slate-200 text-base font-medium">
                    {t("settings.language")}
                  </Text>
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    padding: 4,
                    borderRadius: 999,
                    gap: 6,
                    backgroundColor: isDark ? "rgba(15,23,42,0.6)" : "rgba(226,232,240,0.7)",
                    borderWidth: 1,
                    borderColor: isDark ? "rgba(148,163,184,0.3)" : "#e2e8f0",
                  }}
                >
                  {languageOptions.map((option) => {
                    const isActive = language === option.code;
                    return (
                      <Pressable
                        key={option.code}
                        onPress={() => void setLanguage(option.code)}
                        style={{
                          paddingHorizontal: 10,
                          paddingVertical: 6,
                          borderRadius: 999,
                          backgroundColor: isActive ? (isDark ? "#0f172a" : "#ffffff") : "transparent",
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: "600",
                            color: isActive ? (isDark ? "#ffffff" : "#0f172a") : isDark ? "#94a3b8" : "#64748b",
                          }}
                        >
                          {option.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <Pressable className="flex-row items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700/50 active:opacity-80">
                <View className="flex-row items-center gap-3">
                  <View className="w-10 h-10 rounded-full items-center justify-center bg-orange-500/15">
                    <MaterialIcons name="star" size={20} color="#fb923c" />
                  </View>
                  <Text className="text-slate-800 dark:text-slate-200 text-base font-medium">
                    {t("settings.rateApp")}
                  </Text>
                </View>
                <MaterialIcons name="open-in-new" size={20} color={isDark ? "#475569" : "#94a3b8"} />
              </Pressable>

              <Pressable
                onPress={onAboutUs}
                className="flex-row items-center justify-between p-4 active:opacity-80"
              >
                <View className="flex-row items-center gap-3">
                  <View className="w-10 h-10 rounded-full items-center justify-center bg-sky-500/15">
                    <MaterialIcons name="info" size={20} color="#38bdf8" />
                  </View>
                  <Text className="text-slate-800 dark:text-slate-200 text-base font-medium">
                    {t("settings.aboutUs")}
                  </Text>
                </View>
                <MaterialIcons name="chevron-right" size={22} color={isDark ? "#475569" : "#94a3b8"} />
              </Pressable>
            </View>
          </View>

          <View className="items-center pt-2">
            <Pressable
              className="px-4 py-2 rounded-lg active:opacity-80"
              onPress={onSignOut}
            >
              <Text className="text-red-500 dark:text-red-400 text-sm font-medium">
                {t("settings.logOut")}
              </Text>
            </Pressable>
            <Text className="text-slate-500 dark:text-slate-500 text-xs mt-4">
              {t("settings.version")}
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
