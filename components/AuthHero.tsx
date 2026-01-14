import ThemeSwitch from "@/components/ThemeSwitch";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useMemo } from "react";
import { ImageBackground, StyleProp, Text, View, ViewStyle } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";

import { useI18n } from "@/src/providers/I18nProvider";

type AuthHeroProps = {
  showThemeSwitch?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
};

const DEFAULT_HEIGHT = 360;

export default function AuthHero({
  showThemeSwitch = true,
  containerStyle,
  contentStyle,
}: AuthHeroProps) {
  const { t } = useI18n();
  const heroImage = useMemo(
    () => ({
      uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuA0vkX_DpbC0u4_C5MHLQZ14HyoMLEXNoIGToe4Xqk_zqR7w85PydfPE3zz8nl-2VXhAtgfdvHNrdV3-2VvBdm-PbQkXLk_A3xbuEu_lzxXAFpixccLkxF-FKS8NFLwR30RaaioR18Ov0umQZR4VikFqpIPBr3uWRmzpNp4r9I3BkWMyHO7_a1gzN3EwpdxixHCeOuA8dakP7dynIiGgltqmonsf1ZUA9GmF2k65JfWsHjOKv-mReDwhFOQKmLueC9FzVN8p1tg-fg",
    }),
    []
  );

  return (
    <Animated.View
      // Permite animación de altura/radio desde el padre
      style={[
        {
          height: DEFAULT_HEIGHT,
          minHeight: 320,
          borderBottomLeftRadius: 48,
          borderBottomRightRadius: 48,
          overflow: "hidden",
        },
        containerStyle,
      ]}
    >
      {showThemeSwitch && (
        <View style={{ position: "absolute", top: 56, right: 20, zIndex: 50 }}>
          <ThemeSwitch />
        </View>
      )}

      <ImageBackground source={heroImage} resizeMode="cover" style={{ flex: 1 }}>
        <LinearGradient
          colors={[
            "rgba(255,255,255,0.05)",
            "rgba(15,23,42,0.45)",
            "rgba(15,23,42,0.9)",
          ]}
          locations={[0, 0.55, 1]}
          style={{ position: "absolute", inset: 0 }}
        />

        <View
          style={{
            position: "absolute",
            bottom: 24,
          left: 32,
          right: 32,
        }}
      >
          <Animated.View entering={FadeInUp.duration(500)} style={contentStyle}>
            <LinearGradient
              colors={["#3B82F6", "#10B981"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                width: 56,
                height: 56,
                borderRadius: 28,
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 14,
                shadowColor: "#000",
                shadowOpacity: 0.35,
                shadowRadius: 12,
                shadowOffset: { width: 0, height: 6 },
                elevation: 10,
              }}
            >
              <MaterialCommunityIcons name="tractor" size={26} color="white" />
            </LinearGradient>

            <Text
              style={{ fontSize: 44, fontWeight: "800", color: "white", lineHeight: 46 }}
            >
              {t("brand.titleLine1")}
            </Text>
            <Text
              style={{
                fontSize: 44,
                fontWeight: "800",
                color: "#10B981",
                lineHeight: 46,
                marginTop: 2,
              }}
            >
              {t("brand.titleLine2")}
            </Text>
          </Animated.View>
        </View>
      </ImageBackground>
    </Animated.View>
  );
}
