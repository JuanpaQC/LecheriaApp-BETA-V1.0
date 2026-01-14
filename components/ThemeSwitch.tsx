import { MaterialIcons } from "@expo/vector-icons";
import { useColorScheme as useNWScheme } from "nativewind";
import { useEffect, useMemo } from "react";
import { Pressable, ViewStyle } from "react-native";
import Animated, {
    interpolate,
    interpolateColor,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from "react-native-reanimated";
import { useThemeMode } from "../src/providers/ThemeProvider";

type Props = {
  style?: ViewStyle;
};

export default function ThemeSwitch({ style }: Props) {
  const { mode, setMode } = useThemeMode();
  const { colorScheme } = useNWScheme(); // "light" | "dark" (el actual aplicado)

  // true = dark activado (aunque venga de system)
  const isDark = colorScheme === "dark";

  // anim 0..1
  const t = useSharedValue(isDark ? 1 : 0);
  const iconPop = useSharedValue(1);

  useEffect(() => {
    t.value = withTiming(isDark ? 1 : 0, { duration: 220 });
    iconPop.value = withSpring(1.18, { damping: 10, stiffness: 220 });
    const id = setTimeout(() => {
      iconPop.value = withSpring(1, { damping: 12, stiffness: 220 });
    }, 140);
    return () => clearTimeout(id);
  }, [isDark]);

  const onToggle = () => {
    // Cambia SOLO entre light/dark.
    // Si estás en system, lo saca de system hacia el modo contrario a lo actual.
    if (mode === "system") {
      setMode(isDark ? "light" : "dark");
      return;
    }
    setMode(mode === "dark" ? "light" : "dark");
  };

  // Track
  const trackStyle = useAnimatedStyle(() => {
    const bg = interpolateColor(
      t.value,
      [0, 1],
      ["#E2E8F0", "#0F172A"] // slate-200 -> slate-900
    );
    const border = interpolateColor(
      t.value,
      [0, 1],
      ["#CBD5E1", "#334155"] // slate-300 -> slate-700
    );

    return {
      backgroundColor: bg,
      borderColor: border,
    };
  });

  // Thumb moves left->right
  const thumbStyle = useAnimatedStyle(() => {
    const x = interpolate(t.value, [0, 1], [1, 25]);
    return {
      transform: [{ translateX: withSpring(x, { damping: 14, stiffness: 220 }) }],
    };
  });

  // Icon scale (little pop)
  const iconStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: iconPop.value }],
    };
  });

  // If you're in system, show a subtle "auto" dot
  const showSystemDot = useMemo(() => mode === "system", [mode]);

  return (
    <Pressable onPress={onToggle} style={style} hitSlop={12}>
      <Animated.View
        style={[
          {
            width: 58,
            height: 32,
            borderRadius: 999,
            borderWidth: 1,
            padding: 2,
            justifyContent: "center",
          },
          trackStyle,
        ]}
      >
        <Animated.View
          style={[
            {
              width: 26,
              height: 26,
              borderRadius: 999,
              backgroundColor: "#FFFFFF",
              alignItems: "center",
              justifyContent: "center",
              shadowColor: "#000",
              shadowOpacity: 0.18,
              shadowRadius: 6,
              shadowOffset: { width: 0, height: 3 },
              elevation: 3,
            },
            thumbStyle,
          ]}
        >
          <Animated.View style={iconStyle}>
            <MaterialIcons
              name={isDark ? "dark-mode" : "light-mode"}
              size={16}
              color={isDark ? "#0F172A" : "#0F172A"}
            />
          </Animated.View>
        </Animated.View>

        {/* system indicator dot */}
        {showSystemDot ? (
          <Animated.View
            style={[
              {
                position: "absolute",
                right: 6,
                top: 6,
                width: 6,
                height: 6,
                borderRadius: 999,
                backgroundColor: isDark ? "#22C55E" : "#3B82F6",
                opacity: 0.9,
              },
            ]}
          />
        ) : null}
      </Animated.View>
    </Pressable>
  );
}
