import { MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useI18n } from "@/src/providers/I18nProvider";
import { useThemeMode } from "@/src/providers/ThemeProvider";

const BRAND_BLUE = "#0EA5E9";
const BRAND_GREEN = "#22C55E";
const TEAM_CARD_RADIUS = 24;
const TEAM_CARD_PADDING_X = 16;
const TEAM_CARD_PADDING_Y = 12;
const AVATAR_SIZE = 48;
const HERO_BACKGROUND_IMAGE = {
  uri: "https://res.cloudinary.com/dpxewmqk2/image/upload/v1768328284/TECSC_jvuanz.png",
};

const TEAM_MEMBERS = [
  {
    key: "alex",
    nameKey: "aboutUs.team.alexName",
    roleKey: "aboutUs.team.alexRole",
    avatar:
      "https://res.cloudinary.com/dpxewmqk2/image/upload/v1768237223/i7mfs3lbeduphvqq3y7n.jpg",
    ringColor: "rgba(14,165,233,0.35)",
  },
  {
    key: "sarah",
    nameKey: "aboutUs.team.sarahName",
    roleKey: "aboutUs.team.sarahRole",
    avatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBQNksUtv91d-Wrd7QPnZP_6GFkIpTnSvf69BKP7vRAtRIPnYOUQzoed01pKBKdE92N6cN43VYlFTBv9wOxfoZpqcD16TtcfY9MH0I7zjCCxO8jBnLM_IPsQbLCzFlcPLBLVGKe9LuGb1fPAYwqAi5CNnPVwXefBci3mm4RchMfCfqD7bwW6i3yu2LO52uYC9OvcMKha2la7GtdtFa1iMTuoSUXL8Gcvs0tKPGK9WcOhDlKM17t-FAPf90adflMdqkSed7-kBdOj-Y",
    ringColor: "rgba(34,197,94,0.35)",
  },
  {
    key: "marcus",
    nameKey: "aboutUs.team.marcusName",
    roleKey: "aboutUs.team.marcusRole",
    avatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAJGigPn1wFVS44g524vGSeOCgipxdKs99_wzrz5fwYmis1LouDNQW-A9RcP7qRfTtWcxRHV4eV0wightEuJw6xfxpMo1RHDZeJaZFyBeR-X_XwClwSZKibfwkLdRaZPqTdqAjlJVc8HQI7bPYsNKVf6GRTxdbsOZX0I1v6jCIF2u-YomBQ5OCM03lN7Xs2496SHSeN1uEr7OOAFie5O8DFUpSzlz7RDvqxmWKyPxZN9f3OSe9yIeVeQbSPXsRaJOC7mCk_SK06e-Y",
    ringColor: "rgba(148,163,184,0.4)",
  },
] as const;

const SOCIAL_LINKS = [
  { key: "instagram", icon: "instagram", labelKey: "aboutUs.social.instagram" },
  { key: "twitter", icon: "twitter", labelKey: "aboutUs.social.twitter" },
  { key: "github", icon: "github", labelKey: "aboutUs.social.github" },
] as const;

export default function AboutUsScreen() {
  const { resolvedScheme } = useThemeMode();
  const { t } = useI18n();
  const isDark = resolvedScheme === "dark";

  const theme = {
    background: isDark ? "#020617" : "#f8fafc",
    headerBackground: isDark ? "rgba(2,6,23,0.9)" : "rgba(248,250,252,0.95)",
    headerBorder: isDark ? "rgba(148,163,184,0.2)" : "#e2e8f0",
    headerIconBg: isDark ? "#1e293b" : "#f1f5f9",
    headerIconBorder: isDark ? "rgba(148,163,184,0.35)" : "#e2e8f0",
    headerIconColor: isDark ? "#e2e8f0" : "#0f172a",
    textPrimary: isDark ? "#ffffff" : "#0f172a",
    textMuted: isDark ? "#cbd5e1" : "#475569",
    textSoft: isDark ? "#94a3b8" : "#64748b",
    textSubtle: isDark ? "#64748b" : "#94a3b8",
    panelBorder: isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)",
    joinBorder: isDark ? "#334155" : "#cbd5e1",
    joinBackground: "transparent",
    connectLabel: isDark ? "#64748b" : "#94a3b8",
    line: isDark ? "rgba(30,41,59,0.5)" : "#e2e8f0",
    version: isDark ? "#64748b" : "#94a3b8",
    copyright: isDark ? "#475569" : "#94a3b8",
    iconMuted: isDark ? "#94a3b8" : "#64748b",
  };

  const joinBackgroundPressed = isDark ? "rgba(30,41,59,0.2)" : "rgba(15,23,42,0.04)";
  const joinBorderPressed = "rgba(14,165,233,0.5)";
  const joinIconBackground = isDark ? "rgba(30,41,59,0.5)" : "rgba(15,23,42,0.04)";
  const headerIconPressedBg = isDark ? "#273449" : "#e2e8f0";
  const headerIconPressedBorder = isDark ? "rgba(148,163,184,0.5)" : "#cbd5e1";

  const teamCardGradient = isDark
    ? ["rgba(30,41,59,0.9)", "rgba(15,23,42,0.95)"]
    : ["rgba(255,255,255,0.98)", "rgba(241,245,249,0.9)"];
  const teamCardShadow = isDark ? "#020617" : "#94a3b8";
  const teamCardShadowOpacity = isDark ? 0.35 : 0.15;

  const heroGradient = isDark
    ? ["rgba(255,255,255,0.12)", "rgba(255,255,255,0.03)"]
    : ["rgba(15,23,42,0.06)", "rgba(15,23,42,0.01)"];
  const heroBorder = isDark ? "rgba(255,255,255,0.14)" : "rgba(15,23,42,0.08)";
  const heroTopBorder = isDark ? "rgba(255,255,255,0.22)" : "rgba(15,23,42,0.14)";
  const heroShadow = isDark ? "#020617" : "#94a3b8";

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <SafeAreaView edges={["top"]} style={{ backgroundColor: theme.background }} />

      <View
        className="pt-4 pb-5 border-b"
        style={{
          backgroundColor: theme.headerBackground,
          borderBottomColor: theme.headerBorder,
          paddingHorizontal: 15,
          paddingBottom: 10,
        }}
      >
        <View className="flex-row items-center gap-4">
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.headerBackButton,
              {
                backgroundColor: pressed ? headerIconPressedBg : theme.headerIconBg,
                borderColor: pressed ? headerIconPressedBorder : theme.headerIconBorder,
                shadowColor: isDark ? "#020617" : "#94a3b8",
              },
            ]}
          >
            <MaterialIcons
              name="arrow-back-ios-new"
              size={20}
              color={theme.headerIconColor}
            />
          </Pressable>
          <Text
            style={{
              color: theme.textPrimary,
              fontWeight: "800",
              fontSize: 25,
              lineHeight: 36,
            }}
          >
            {t("aboutUs.title")}
          </Text>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 24, paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="gap-8">
          <View>
            <LinearGradient
              colors={heroGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                borderRadius: 28,
                padding: 28,
                borderWidth: 1,
                borderColor: heroBorder,
                borderTopColor: heroTopBorder,
                shadowColor: heroShadow,
                shadowOpacity: isDark ? 0.45 : 0.18,
                shadowRadius: 20,
                shadowOffset: { width: 0, height: 12 },
                elevation: 10,
              }}
            >
              <Image
                pointerEvents="none"
                source={HERO_BACKGROUND_IMAGE}
                resizeMode="cover"
                style={[
                  StyleSheet.absoluteFillObject,
                  styles.heroBackgroundImage,
                  { opacity: isDark ? 0.3 : 0.22 },
                ]}
              />
              <View className="items-center gap-6">
                <LinearGradient
                  colors={[BRAND_BLUE, BRAND_GREEN]}
                  start={{ x: 0.1, y: 0.1 }}
                  end={{ x: 0.9, y: 0.9 }}
                  style={{
                    width: 84,
                    height: 84,
                    borderRadius: 42,
                    alignItems: "center",
                    justifyContent: "center",
                    shadowColor: BRAND_BLUE,
                    shadowOpacity: 0.35,
                    shadowRadius: 14,
                    shadowOffset: { width: 0, height: 8 },
                    elevation: 10,
                  }}
                >
                  <MaterialIcons name="agriculture" size={46} color="#ffffff" />
                </LinearGradient>

                <View className="items-center gap-2">
                  <Text
                    className="text-center"
                    style={{
                      color: theme.textPrimary,
                      fontWeight: "800",
                      fontSize: 25,
                      lineHeight: 36,
                    }}
                  >
                    {t("aboutUs.hero.name")}{" "}
                    <Text style={{ color: BRAND_BLUE, fontWeight: "900" }}>
                      {t("aboutUs.hero.year")}
                    </Text>
                  </Text>
                  <Text
                    className="text-center"
                    style={{
                      color: theme.textMuted,
                      fontStyle: "italic",
                      textAlign: "center",
                      fontSize: 16,
                      lineHeight: 22,
                      maxWidth: 400,
                    }}
                  >
                    {t("aboutUs.hero.tagline")}
                  </Text>
                </View>
              </View>
            </LinearGradient>
          </View>

          <View className="gap-4 px-1">
            <Text
              className="text-sm"
              style={{
                color: BRAND_BLUE,
                textTransform: "uppercase",
                letterSpacing: 3.2,
                fontWeight: "800",
              }}
            >
              {t("aboutUs.story.title")}
            </Text>
            <View className="gap-4">
              <Text
                className="leading-relaxed"
                style={{ color: theme.textMuted, fontSize: 15, lineHeight: 22 }}
              >
                {t("aboutUs.story.paragraph1")}
              </Text>
              <Text
                className="leading-relaxed"
                style={{ color: theme.textSoft, fontSize: 15, lineHeight: 22 }}
              >
                {t("aboutUs.story.paragraph2")}
              </Text>
            </View>
          </View>

          <View className="gap-4">
            <Text
              className="text-sm px-1"
              style={{
                color: BRAND_GREEN,
                textTransform: "uppercase",
                letterSpacing: 3.2,
                fontWeight: "800",
              }}
            >
              {t("aboutUs.team.title")}
            </Text>
            <View className="gap-3">
              {TEAM_MEMBERS.map((member) => (
                <LinearGradient
                  key={member.key}
                  colors={teamCardGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[
                    styles.teamCard,
                    {
                      borderColor: theme.panelBorder,
                      shadowColor: teamCardShadow,
                      shadowOpacity: teamCardShadowOpacity,
                    },
                  ]}
                >
                  <View
                    className="w-12 h-12 rounded-full border p-0.5 items-center justify-center"
                    style={[styles.avatarWrap, { borderColor: member.ringColor }]}
                  >
                    <Image
                      source={{ uri: member.avatar }}
                      className="w-full h-full rounded-full"
                      resizeMode="cover"
                    />
                  </View>
                  <View className="flex-col">
                    <Text className="text-sm font-semibold" style={{ color: theme.textPrimary }}>
                      {t(member.nameKey)}
                    </Text>
                    <Text className="text-[11px] font-medium" style={{ color: theme.textSoft }}>
                      {t(member.roleKey)}
                    </Text>
                  </View>
                </LinearGradient>
              ))}
            </View>
          </View>

          <View
            className="pt-4 flex-row items-center justify-between border-t"
            style={{ borderTopColor: theme.line }}
          >
            <Text
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: theme.connectLabel }}
            >
              {t("aboutUs.connect")}
            </Text>
            <View className="flex-row items-center gap-5">
              {SOCIAL_LINKS.map((item) => (
                <Pressable
                  key={item.key}
                  accessibilityRole="button"
                  accessibilityLabel={t(item.labelKey)}
                  className="w-8 h-8 items-center justify-center"
                  onPress={() => {}}
                  style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
                >
                  <MaterialCommunityIcons
                    name={item.icon}
                    size={20}
                    color={theme.iconMuted}
                  />
                </Pressable>
              ))}
            </View>
          </View>

          <View className="pt-8 pb-8 items-center" style={{ opacity: 0.6 }}>
            <Text
              className="text-[10px] font-bold uppercase tracking-widest"
              style={{ color: theme.version }}
            >
              {t("aboutUs.versionLabel")}
            </Text>
            <Text className="text-[10px] mt-1" style={{ color: theme.copyright }}>
              {t("aboutUs.copyright")}
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  headerBackButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  teamCard: {
    borderRadius: TEAM_CARD_RADIUS,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: TEAM_CARD_PADDING_X,
    paddingVertical: TEAM_CARD_PADDING_Y,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  avatarWrap: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    marginRight: 14,
  },
  joinCard: {
    borderRadius: TEAM_CARD_RADIUS,
    borderWidth: 1,
    borderStyle: "dashed",
    paddingHorizontal: TEAM_CARD_PADDING_X,
    paddingVertical: TEAM_CARD_PADDING_Y,
    flexDirection: "row",
    alignItems: "center",
  },
  joinIconWrap: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    borderWidth: 1,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },
  heroBackgroundImage: {
    borderRadius: 28,
  },
});