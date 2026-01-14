import { MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useMemo } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { useCurrentConditions } from "@/hooks/use-current-conditions";
import { useAuth } from "@/src/providers/AuthProvider";
import { useI18n } from "@/src/providers/I18nProvider";

const DEFAULT_AVATAR_URI =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuA8THfx2cscl0IxUcdCI-ixGvv4A1T8_ym7u2PsrjQqtleLD4BHXmJV0P8w_te6H3zHoaeISHIob8ZQVjUOtA0oXwSSSLwqSlCurWQwLGNOcgCH1qZYjzhlILSOKIlzPvTawd9O-6NboQnB4NOrVxEKO1bVW37IjPW3KsHW-IC7YBmMeJJQ4RLk_73hzuj44YrUhb01wi6Oj8uIB1vUDlyWN81Ft55JjP0yLLWY2M134XyALv54TBpESSagZ4nSuI92TwhO02bPpoA";

type EvalCard = {
  title: string;
  subtitle: string;
  icon: { lib: "mci" | "mi"; name: string };
  tone: "blue" | "green";
  onPress?: () => void;
};

export default function MenuScreen() {
  const { profile, profileLoading } = useAuth();
  const { t, language } = useI18n();
  const displayName = profile?.fullName?.trim() || (profileLoading ? "..." : "");
  const profilePhoto = profile?.photoURL || DEFAULT_AVATAR_URI;
  const { conditions, loading: conditionsLoading, error } = useCurrentConditions();
  const conditionsText = conditions
    ? `${t(`weather.${conditions.labelKey}`)}, ${Math.round(conditions.temperature)}°${conditions.unit}`
    : error
      ? t("menu.weather.unavailable")
      : conditionsLoading
        ? t("menu.weather.checking")
        : t("menu.weather.unavailable");
  const conditionsIcon = conditions?.iconName ?? "weather-cloudy";

  const cards: EvalCard[] = useMemo(
    () => [
      {
        title: t("menu.cards.health.title"),
        subtitle: t("menu.cards.health.subtitle"),
        icon: { lib: "mci", name: "heart-pulse" },
        tone: "blue",
      },
      {
        title: t("menu.cards.weight.title"),
        subtitle: t("menu.cards.weight.subtitle"),
        icon: { lib: "mci", name: "scale-bathroom" },
        tone: "green",
      },
      {
        title: t("menu.cards.breeding.title"),
        subtitle: t("menu.cards.breeding.subtitle"),
        icon: { lib: "mci", name: "dna" },
        tone: "blue",
      },
      {
        title: t("menu.cards.inventory.title"),
        subtitle: t("menu.cards.inventory.subtitle"),
        icon: { lib: "mci", name: "package-variant-closed" },
        tone: "green",
      },
    ],
    [language, t]
  );

  const BrandBlue = "#0EA5E9";
  const BrandGreen = "#22C55E";

  return (
    <View className="flex-1 bg-white dark:bg-slate-950">
      {/* Header */}
      <View className="px-6 pt-14 pb-8 bg-white/85 dark:bg-slate-950/85">
        <Animated.View entering={FadeInDown.duration(380)}>
          <View className="h-6 mb-3" />

          <View className="flex-row items-center justify-between mb-7">
            <View className="flex-row items-center gap-3">
              <View className="relative">
                <View className="w-14 h-14 rounded-full items-center justify-center">
                  <Image
                    source={{
                      uri: profilePhoto,
                    }}
                    className="w-14 h-14 rounded-full"
                  />
                  <View
                    className="absolute inset-0 rounded-full"
                    style={{
                      borderWidth: 2,
                      borderColor: "rgba(14,165,233,0.30)",
                    }}
                  />
                </View>

                <View className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-950" />
              </View>

              <View>
                <Text className="text-slate-500 dark:text-slate-400 text-sm font-semibold tracking-wider uppercase">
                  {t("menu.welcomeBack")}
                </Text>
                <Text className="text-slate-950 dark:text-white text-2xl font-extrabold tracking-tight">
                  {displayName}
                </Text>
              </View>
            </View>

            <Pressable className="w-11 h-11 rounded-full items-center justify-center bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 active:opacity-80">
              <MaterialIcons name="notifications" size={22} color={"#94a3b8"} />
            </Pressable>
          </View>

          <View className="rounded-2xl p-5 bg-slate-100/80 dark:bg-slate-800/65 border border-slate-200 dark:border-white/10">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-slate-500 dark:text-slate-400 text-sm font-semibold mb-1.5">
                  {t("menu.currentConditions")}
                </Text>
                <Text className="text-slate-950 dark:text-white text-xl font-extrabold">
                  {conditionsText}
                </Text>
              </View>

              <View className="w-11 h-11 rounded-full items-center justify-center bg-sky-500/15">
                <MaterialCommunityIcons
                  name={conditionsIcon as any}
                  size={24}
                  color={BrandBlue}
                />
              </View>
            </View>
          </View>
        </Animated.View>
      </View>

      {/* Content */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 0 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4">
          <Text className="text-slate-950 dark:text-white text-2xl font-extrabold mb-5 px-2">
            {t("menu.evaluations")}
          </Text>

          <View className="flex-row flex-wrap">
            {cards.map((c) => {
              const toneColor = c.tone === "blue" ? BrandBlue : BrandGreen;
              const toneBgInner =
                c.tone === "blue"
                  ? "rgba(14,165,233,0.35)"
                  : "rgba(34,197,94,0.35)";
              const toneBgOuter =
                c.tone === "blue"
                  ? "rgba(14,165,233,0.18)"
                  : "rgba(34,197,94,0.18)";

              return (
                <Pressable
                  key={c.title}
                  onPress={c.onPress}
                  className="w-1/2 p-2 active:opacity-90"
                >
                  <View className="h-44 rounded-[28px] p-5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/40 overflow-hidden">
                    <View className="justify-between flex-1">
                      <View className="mb-3">
                        <View
                          style={{
                            width: 56,
                            height: 56,
                            borderRadius: 28,
                            backgroundColor: toneBgOuter,
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <View
                            className="w-14 h-14 rounded-full items-center justify-center"
                            style={{
                              shadowColor: toneColor,
                              shadowOpacity: 0.3,
                              shadowRadius: 12,
                              shadowOffset: { width: 0, height: 6 },
                              transform: [{ translateY: 2 }],
                            }}
                          >
                            {c.icon.lib === "mci" ? (
                              <MaterialCommunityIcons
                                name={c.icon.name as any}
                                size={28}
                                color={toneColor}
                              />
                            ) : (
                              <MaterialIcons
                                name={c.icon.name as any}
                                size={28}
                                color={toneColor}
                              />
                            )}
                          </View>
                        </View>
                      </View>

                      <View>
                        <Text className="text-slate-950 dark:text-white text-[19px] font-extrabold leading-tight">
                          {c.title}
                        </Text>
                        <Text className="text-slate-500 dark:text-slate-400 text-[13px] mt-1">
                          {c.subtitle}
                        </Text>
                      </View>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <View className="mt-4 px-2">
            <View className="absolute left-2 right-2 top-2 bottom-2 rounded-full opacity-20">
              <LinearGradient
                colors={[BrandBlue, BrandGreen]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ flex: 1, borderRadius: 999 }}
              />
            </View>

            <Pressable className="active:opacity-90">
              <LinearGradient
                colors={[BrandBlue, BrandGreen]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{
                  height: 56,
                  borderRadius: 999,
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "row",
                  gap: 12,
                }}
              >
                <MaterialIcons name="add" size={22} color="white" />
                <Text className="text-white text-lg font-extrabold">
                  {t("menu.quickEntry")}
                </Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
