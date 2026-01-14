import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useMemo } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useThemeMode } from "@/src/providers/ThemeProvider";
import { useI18n } from "@/src/providers/I18nProvider";

const BrandBlue = "#0EA5E9";
const BrandGreen = "#22C55E";

const TAB_BAR_THEME = {
  dark: {
    shell: "#020617",
    surface: "#0b1426",
    border: "rgba(255,255,255,0.05)",
    shadowColor: "#020617",
    shadowOpacity: 0.6,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 12 },
    elevation: 24,
    inactiveIconBg: "rgba(148, 163, 184, 0.14)",
    inactiveIcon: "#94a3b8",
    inactiveLabel: "#94a3b8",
    activeLabel: "#ffffff",
  },
  light: {
    shell: "#ffffff",
    surface: "#f8fafc",
    border: "#e2e8f0",
    shadowColor: "#94a3b8",
    shadowOpacity: 0.22,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
    inactiveIconBg: "rgba(15, 23, 42, 0.06)",
    inactiveIcon: "#64748b",
    inactiveLabel: "#64748b",
    activeLabel: "#0f172a",
  },
} as const;

const TAB_META: Record<
  string,
  { icon: keyof typeof MaterialIcons.glyphMap; labelKey: string }
> = {
  index: { icon: "home", labelKey: "tabs.menu" },
  records: { icon: "folder-open", labelKey: "tabs.records" },
  sync: { icon: "sync-alt", labelKey: "tabs.sync" },
  settings: { icon: "settings", labelKey: "tabs.settings" },
};

export function MainTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { bottom } = useSafeAreaInsets();
  const insetBottom = Math.max(bottom, 12);
  const { resolvedScheme } = useThemeMode();
  const theme = resolvedScheme === "dark" ? TAB_BAR_THEME.dark : TAB_BAR_THEME.light;
  const { t } = useI18n();

  const items = useMemo(
    () =>
      state.routes
        .map((route, index) => {
          const meta = TAB_META[route.name];
          if (!meta) return null;
          return { route, index, meta };
        })
        .filter(Boolean) as {
        route: typeof state.routes[number];
        index: number;
        meta: { icon: keyof typeof MaterialIcons.glyphMap; labelKey: string };
      }[],
    [state.routes]
  );

  return (
    <View
      style={{
        paddingBottom: insetBottom,
        paddingTop: 10,
        backgroundColor: theme.shell,
      }}
    >
      <View
        style={{
          alignSelf: "center",
          width: "92%",
          paddingHorizontal: 18,
          paddingVertical: 12,
          borderRadius: 28,
          backgroundColor: theme.surface,
          borderWidth: 1,
          borderColor: theme.border,
          shadowColor: theme.shadowColor,
          shadowOpacity: theme.shadowOpacity,
          shadowRadius: theme.shadowRadius,
          shadowOffset: theme.shadowOffset,
          elevation: theme.elevation,
        }}
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          {items.map(({ route, index, meta }) => {
            const isFocused = state.index === index;

            const onPress = () => {
              const event = navigation.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });
              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name, route.params);
              }
            };

            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  flex: 1,
                  gap: 6,
                }}
              >
                {isFocused ? (
                  <LinearGradient
                    colors={[BrandBlue, BrandGreen]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 23,
                      alignItems: "center",
                      justifyContent: "center",
                      shadowColor: BrandBlue,
                      shadowOpacity: 0.4,
                      shadowRadius: 12,
                      shadowOffset: { width: 0, height: 6 },
                    }}
                  >
                    <MaterialIcons name={meta.icon} size={22} color="white" />
                  </LinearGradient>
                ) : (
                  <View
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 23,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: theme.inactiveIconBg,
                    }}
                  >
                    <MaterialIcons name={meta.icon} size={24} color={theme.inactiveIcon} />
                  </View>
                )}
                <Text
                  style={{
                    color: isFocused ? theme.activeLabel : theme.inactiveLabel,
                    fontSize: 12,
                    fontWeight: isFocused ? "700" : "500",
                  }}
                >
                  {t(meta.labelKey)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}
