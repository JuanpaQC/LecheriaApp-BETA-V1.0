import { MaterialIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { useThemeMode } from "@/src/providers/ThemeProvider";

export type PopupVariant = "success" | "error" | "warning";

export type PopupAction = {
  label: string;
  onPress?: () => void;
};

type PopupModalProps = {
  visible: boolean;
  variant: PopupVariant;
  title: string;
  message: string;
  primaryAction: PopupAction;
  secondaryAction?: PopupAction | null;
  dismissible?: boolean;
  onRequestClose: () => void;
};

const COLORS = {
  primary: "#10B981",
  secondary: "#3B82F6",
  warning: "#F59E0B",
  danger: "#EF4444",
  dangerSoft: "#F87171",
  dark: "#0f172a",
  surfaceDark: "#1e293b",
  surfaceDarkLight: "#334155",
};

export function PopupModal({
  visible,
  variant,
  title,
  message,
  primaryAction,
  secondaryAction,
  dismissible = true,
  onRequestClose,
}: PopupModalProps) {
  const { resolvedScheme } = useThemeMode();
  const isDark = resolvedScheme === "dark";

  const surface = isDark ? COLORS.surfaceDark : "#ffffff";
  const surfaceBorder = isDark ? "rgba(255,255,255,0.1)" : "#e2e8f0";
  const surfaceLight = isDark ? COLORS.surfaceDarkLight : "#e2e8f0";
  const textPrimary = isDark ? "#ffffff" : "#0f172a";
  const textMuted = isDark ? "#94a3b8" : "#64748b";
  const overlayStrength = variant === "success" ? 0.8 : 0.6;
  const overlayColor = isDark
    ? `rgba(15,23,42,${overlayStrength})`
    : `rgba(15,23,42,${Math.min(overlayStrength, 0.35)})`;
  const blurIntensity =
    variant === "success" ? (isDark ? 50 : 40) : isDark ? 36 : 28;

  const handlePrimaryPress = () => {
    primaryAction.onPress?.();
    onRequestClose();
  };

  const handleSecondaryPress = () => {
    secondaryAction?.onPress?.();
    onRequestClose();
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onRequestClose}
    >
      <View style={styles.modalRoot}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={dismissible ? onRequestClose : undefined}
        >
          <BlurView
            tint={isDark ? "dark" : "light"}
            intensity={blurIntensity}
            style={StyleSheet.absoluteFill}
          />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: overlayColor }]} />
        </Pressable>

        {variant === "success" && (
          <View
            style={[
              styles.cardBase,
              styles.successCard,
              {
                backgroundColor: surface,
                borderColor: surfaceBorder,
                shadowOpacity: isDark ? 0.45 : 0.18,
              },
            ]}
          >
            <View style={styles.successIconWrap}>
              <View
                style={[
                  styles.successGlow,
                  { backgroundColor: "rgba(16,185,129,0.2)" },
                ]}
              />
              <LinearGradient
                colors={[COLORS.primary, "#16a34a"]}
                start={{ x: 0.1, y: 0.1 }}
                end={{ x: 0.9, y: 0.9 }}
                style={styles.successIcon}
              >
                <MaterialIcons name="check-circle" size={56} color="#ffffff" />
              </LinearGradient>
            </View>

            <Text style={[styles.titleLarge, { color: textPrimary }]}>{title}</Text>
            <Text
              style={[
                styles.bodyText,
                { color: textMuted, marginBottom: 40, paddingHorizontal: 8 },
              ]}
            >
              {message}
            </Text>

            <Pressable
              onPress={handlePrimaryPress}
              style={({ pressed }) => [
                styles.buttonPressable,
                pressed && styles.buttonPressed,
              ]}
            >
              <LinearGradient
                colors={[COLORS.secondary, COLORS.primary]}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.primaryGradient}
              >
                <Text style={styles.primaryTextLight}>{primaryAction.label}</Text>
              </LinearGradient>
            </Pressable>
          </View>
        )}

        {variant === "error" && (
          <View
            style={[
              styles.cardBase,
              styles.errorCard,
              {
                backgroundColor: surface,
                borderColor: surfaceLight,
                shadowOpacity: isDark ? 0.5 : 0.2,
              },
            ]}
          >
            <View style={styles.errorIconWrap}>
              <View
                style={[
                  styles.errorIconRing,
                  { borderColor: "rgba(239,68,68,0.15)" },
                ]}
              >
                <MaterialIcons name="error" size={48} color={COLORS.danger} />
              </View>
            </View>

            <View style={styles.errorCopy}>
              <Text style={[styles.titleMedium, { color: textPrimary }]}>{title}</Text>
              <Text style={[styles.bodyText, { color: textMuted }]}>{message}</Text>
            </View>

            <Pressable
              onPress={handlePrimaryPress}
              style={({ pressed }) => [
                styles.buttonPressable,
                pressed && styles.buttonPressed,
              ]}
            >
              <LinearGradient
                colors={[COLORS.danger, COLORS.dangerSoft]}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.primaryGradient}
              >
                <Text style={styles.primaryTextLight}>{primaryAction.label}</Text>
              </LinearGradient>
            </Pressable>

            {secondaryAction && (
              <Pressable
                onPress={handleSecondaryPress}
                style={({ pressed }) => [
                  styles.secondaryTextButton,
                  pressed && styles.secondaryPressed,
                ]}
              >
                <Text style={[styles.secondaryText, { color: textMuted }]}>
                  {secondaryAction.label}
                </Text>
              </Pressable>
            )}
          </View>
        )}

        {variant === "warning" && (
          <View
            style={[
              styles.cardBase,
              styles.warningCard,
              {
                backgroundColor: surface,
                borderColor: surfaceLight,
                shadowOpacity: isDark ? 0.45 : 0.18,
              },
            ]}
          >
            <View style={styles.warningIconOuter}>
              <View
                style={[
                  styles.warningIconInner,
                  { backgroundColor: "rgba(245,158,11,0.2)" },
                ]}
              >
                <MaterialIcons name="warning" size={36} color={COLORS.warning} />
              </View>
            </View>

            <Text style={[styles.titleMedium, { color: textPrimary }]}>{title}</Text>
            <Text style={[styles.bodyText, { color: textMuted }]}>{message}</Text>

            <View style={styles.warningActions}>
              <Pressable
                onPress={handlePrimaryPress}
                style={({ pressed }) => [
                  styles.warningPrimary,
                  pressed && styles.buttonPressed,
                ]}
              >
                <Text style={styles.warningPrimaryText}>{primaryAction.label}</Text>
              </Pressable>

              {secondaryAction && (
                <Pressable
                  onPress={handleSecondaryPress}
                  style={({ pressed }) => [
                    styles.warningSecondary,
                    { backgroundColor: isDark ? "rgba(51,65,85,0.5)" : "#f1f5f9" },
                    pressed && styles.buttonPressed,
                  ]}
                >
                  <Text style={[styles.warningSecondaryText, { color: textPrimary }]}>
                    {secondaryAction.label}
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  cardBase: {
    width: "100%",
    maxWidth: 360,
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: 32,
    paddingVertical: 32,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 16 },
    shadowRadius: 26,
    elevation: 18,
  },
  successCard: {
    maxWidth: 340,
    borderRadius: 40,
  },
  errorCard: {
    borderRadius: 32,
  },
  warningCard: {
    borderRadius: 24,
  },
  successIconWrap: {
    width: 96,
    height: 96,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  successGlow: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 48,
    shadowColor: "#10B981",
    shadowOpacity: 0.35,
    shadowRadius: 24,
  },
  successIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#10B981",
    shadowOpacity: 0.3,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  errorIconWrap: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  errorIconRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(239,68,68,0.1)",
  },
  warningIconOuter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(245,158,11,0.1)",
    marginBottom: 24,
  },
  warningIconInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  errorCopy: {
    alignItems: "center",
    marginBottom: 32,
    gap: 12,
  },
  titleLarge: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 12,
    textAlign: "center",
  },
  titleMedium: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 12,
  },
  bodyText: {
    fontSize: 16,
    lineHeight: 22,
    textAlign: "center",
  },
  buttonPressable: {
    width: "100%",
    borderRadius: 16,
    overflow: "hidden",
  },
  buttonPressed: {
    transform: [{ scale: 0.98 }],
  },
  primaryGradient: {
    paddingVertical: 16,
    alignItems: "center",
    borderRadius: 16,
  },
  primaryTextLight: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 18,
  },
  secondaryTextButton: {
    marginTop: 16,
  },
  secondaryPressed: {
    opacity: 0.7,
  },
  secondaryText: {
    fontSize: 14,
    fontWeight: "500",
  },
  warningActions: {
    width: "100%",
    marginTop: 32,
    gap: 12,
  },
  warningPrimary: {
    width: "100%",
    backgroundColor: COLORS.warning,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: COLORS.warning,
    shadowOpacity: 0.3,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  warningPrimaryText: {
    color: COLORS.dark,
    fontWeight: "700",
    fontSize: 18,
  },
  warningSecondary: {
    width: "100%",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  warningSecondaryText: {
    fontWeight: "600",
    fontSize: 18,
  },
});
