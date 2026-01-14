import { MaterialIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { doc, setDoc } from "firebase/firestore";

import { db } from "@/src/lib/firebase";
import { useAuth } from "@/src/providers/AuthProvider";
import { useThemeMode } from "@/src/providers/ThemeProvider";
import { useI18n } from "@/src/providers/I18nProvider";
import { DEFAULT_ROLE_VALUE, ROLE_KEY_BY_VALUE, ROLE_OPTIONS } from "@/src/lib/roles";
import { usePopup } from "@/src/providers/PopupProvider";

const BRAND_BLUE = "#0EA5E9";
const MUTED_ICON = "#64748b";
const DEFAULT_AVATAR_URI =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuA8THfx2cscl0IxUcdCI-ixGvv4A1T8_ym7u2PsrjQqtleLD4BHXmJV0P8w_te6H3zHoaeISHIob8ZQVjUOtA0oXwSSSLwqSlCurWQwLGNOcgCH1qZYjzhlILSOKIlzPvTawd9O-6NboQnB4NOrVxEKO1bVW37IjPW3KsHW-IC7YBmMeJJQ4RLk_73hzuj44YrUhb01wi6Oj8uIB1vUDlyWN81Ft55JjP0yLLWY2M134XyALv54TBpESSagZ4nSuI92TwhO02bPpoA";
const CLOUDINARY_CLOUD_NAME = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

export default function EditProfileScreen() {
  const { resolvedScheme } = useThemeMode();
  const { t } = useI18n();
  const { showPopup } = usePopup();
  const isDark = resolvedScheme === "dark";
  const { profile, profileLoading, user } = useAuth();
  const [activeField, setActiveField] = useState<"name" | null>(null);
  const [nameValue, setNameValue] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [roleValue, setRoleValue] = useState("");
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const placeholderColor = isDark ? "#64748b" : "#94a3b8";
  const background = isDark ? "#020617" : "#ffffff";
  const ringOffset = isDark ? "#020617" : "#f8fafc";

  const avatarSize = 128;
  const ringSize = avatarSize + 8;
  const outerSize = ringSize + 8;
  const currentName = profile?.fullName?.trim() || "";
  const currentRoleValue = profile?.role?.trim() || DEFAULT_ROLE_VALUE;
  const avatarUri =
    avatarPreview || profile?.photoURL || user?.photoURL || DEFAULT_AVATAR_URI;
  const fullNamePlaceholder = profileLoading
    ? "..."
    : currentName || t("profile.fullNamePlaceholder");
  const selectedRoleValue = roleValue || currentRoleValue;
  const selectedRoleKey = ROLE_KEY_BY_VALUE[selectedRoleValue];
  const roleLabel = selectedRoleKey ? t(`roles.${selectedRoleKey}`) : selectedRoleValue;
  const isBusy = uploading || saving;

  const onPickPhoto = async () => {
    if (uploading) return;
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
      showPopup({
        variant: "error",
        title: t("profile.alerts.cloudinaryTitle"),
        message: t("profile.alerts.cloudinaryMessage"),
      });
      return;
    }

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showPopup({
        variant: "warning",
        title: t("profile.alerts.permissionTitle"),
        message: t("profile.alerts.permissionMessage"),
      });
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });

    if (result.canceled) return;
    const asset = result.assets?.[0];
    if (!asset?.uri) return;

    const previousPhoto =
      avatarPreview || profile?.photoURL || user?.photoURL || null;
    setAvatarPreview(asset.uri);
    setUploading(true);

    try {
      const uriParts = asset.uri.split(".");
      const extension = uriParts.length > 1 ? uriParts[uriParts.length - 1] : "jpg";
      const fileName = asset.fileName || `profile.${extension}`;
      const file = {
        uri: asset.uri,
        name: fileName,
        type: asset.mimeType || "image/jpeg",
      } as unknown as Blob;

      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const json = await response.json();
      if (!response.ok) {
        throw new Error(json?.error?.message || t("profile.alerts.uploadFailedMessage"));
      }

      const secureUrl = json?.secure_url;
      if (!secureUrl) {
        throw new Error(t("profile.alerts.uploadFailedMessage"));
      }

      if (user?.uid) {
        const profileRef = doc(db, "users", user.uid);
        await setDoc(profileRef, { photoURL: secureUrl }, { merge: true });
      }

      setAvatarPreview(secureUrl);
    } catch (error) {
      setAvatarPreview(previousPhoto);
      showPopup({
        variant: "error",
        title: t("profile.alerts.uploadFailedTitle"),
        message:
          error instanceof Error ? error.message : t("profile.alerts.uploadFailedMessage"),
      });
    } finally {
      setUploading(false);
    }
  };

  const onSaveProfile = async () => {
    if (saving) return;
    if (!user?.uid) {
      showPopup({
        variant: "error",
        title: t("profile.alerts.unavailableTitle"),
        message: t("profile.alerts.unavailableMessage"),
      });
      return;
    }

    const nextName = nameValue.trim() || currentName;
    const nextRole = roleValue.trim() || currentRoleValue;

    if (!nextName) {
      showPopup({
        variant: "warning",
        title: t("profile.alerts.missingNameTitle"),
        message: t("profile.alerts.missingNameMessage"),
      });
      return;
    }

    setSaving(true);
    try {
      const profileRef = doc(db, "users", user.uid);
      await setDoc(profileRef, { fullName: nextName, role: nextRole }, { merge: true });
    } catch (error) {
      showPopup({
        variant: "error",
        title: t("profile.alerts.saveFailedTitle"),
        message:
          error instanceof Error ? error.message : t("profile.alerts.saveFailedMessage"),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="flex-1 bg-white dark:bg-[#020617]">
      <SafeAreaView edges={["top"]} style={{ backgroundColor: background }} />

      <View className="px-6 pt-4 pb-5 border-b border-slate-200/70 dark:border-slate-800/60 bg-white/90 dark:bg-[#020617]/90">
        <View className="flex-row items-center gap-4">
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full items-center justify-center bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 active:opacity-80"
          >
            <MaterialIcons name="arrow-back-ios-new" size={18} color={isDark ? "#cbd5f5" : "#0f172a"} />
          </Pressable>
          <Text className="text-2xl font-bold text-slate-900 dark:text-white">
            {t("profile.editTitle")}
          </Text>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 32, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="items-center gap-4">
          <Pressable
            onPress={onPickPhoto}
            disabled={uploading}
            className="relative items-center justify-center active:opacity-90"
          >
            <View
              style={{
                width: outerSize,
                height: outerSize,
                borderRadius: outerSize / 2,
                backgroundColor: ringOffset,
                alignItems: "center",
                justifyContent: "center",
                shadowColor: "#020617",
                shadowOpacity: isDark ? 0.55 : 0.2,
                shadowRadius: 18,
                shadowOffset: { width: 0, height: 12 },
                elevation: 12,
                }}
              >
                <View
                  style={{
                    width: ringSize,
                    height: ringSize,
                    borderRadius: ringSize / 2,
                    borderWidth: 4,
                    borderColor: "rgba(14,165,233,0.2)",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <View
                    style={{
                      width: avatarSize,
                      height: avatarSize,
                      borderRadius: avatarSize / 2,
                      overflow: "hidden",
                    }}
                  >
                    <Image
                      source={{
                        uri: avatarUri,
                      }}
                      style={{
                        width: avatarSize,
                        height: avatarSize,
                        borderRadius: avatarSize / 2,
                      }}
                    />
                  </View>
                </View>
              </View>
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                right: 4,
                bottom: 4,
                backgroundColor: BRAND_BLUE,
                borderWidth: 3,
                borderColor: ringOffset,
                shadowColor: BRAND_BLUE,
                shadowOpacity: 0.3,
                shadowRadius: 8,
                shadowOffset: { width: 0, height: 4 },
                elevation: 6,
                position: "absolute",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {uploading ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <MaterialIcons name="photo-camera" size={18} color="#ffffff" />
              )}
            </View>
          </Pressable>

          <Pressable onPress={onPickPhoto} disabled={uploading} className="active:opacity-80">
            <Text className="text-xs font-semibold text-slate-500 uppercase tracking-[2px]">
              {t("profile.tapToChangePhoto")}
            </Text>
          </Pressable>
        </View>

        <View className="mt-10 gap-6">
          <View className="gap-2">
            <Text className="text-sm font-semibold text-slate-600 dark:text-slate-400 ml-1">
              {t("profile.fullName")}
            </Text>
            <View className="flex-row items-center rounded-[28px] border border-slate-200 dark:border-slate-700/50 bg-slate-100/90 dark:bg-slate-800/70 px-4 py-4">
              <MaterialIcons
                name="person"
                size={20}
                color={activeField === "name" ? BRAND_BLUE : MUTED_ICON}
              />
              <TextInput
                value={nameValue}
                onChangeText={setNameValue}
                placeholder={fullNamePlaceholder}
                placeholderTextColor={placeholderColor}
                selectionColor={BRAND_BLUE}
                onFocus={() => setActiveField("name")}
                onBlur={() => setActiveField(null)}
                autoCapitalize="words"
                className="flex-1 ml-3 text-sm font-medium text-slate-900 dark:text-white"
              />
            </View>
          </View>

          <View className="gap-2">
            <Text className="text-sm font-semibold text-slate-600 dark:text-slate-400 ml-1">
              {t("profile.farmRole")}
            </Text>
            <Pressable
              onPress={() => setRoleModalOpen(true)}
              className="flex-row items-center rounded-[28px] border border-slate-200 dark:border-slate-700/50 bg-slate-100/90 dark:bg-slate-800/70 px-4 py-4 active:opacity-80"
            >
              <MaterialIcons name="work" size={20} color={MUTED_ICON} />
              <Text className="flex-1 ml-3 text-sm font-semibold text-slate-900 dark:text-white">
                {roleLabel}
              </Text>
              <MaterialIcons name="expand-more" size={20} color={MUTED_ICON} />
            </Pressable>
          </View>
        </View>

        <View className="mt-10 gap-3">
          <Pressable
            onPress={onSaveProfile}
            disabled={isBusy}
            className="w-full rounded-[28px] py-4 items-center border border-sky-500/70 bg-sky-500 active:opacity-90"
          >
            {saving ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <Text className="text-white font-bold text-base">
                {t("profile.saveChanges")}
              </Text>
            )}
          </Pressable>
          <Pressable className="w-full rounded-[28px] py-4 items-center border border-slate-200 dark:border-slate-700/50 bg-slate-100/70 dark:bg-slate-800/60 active:opacity-90">
            <Text className="text-slate-700 dark:text-slate-300 font-semibold text-base">
              {t("profile.cancel")}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      <Modal
        transparent
        visible={roleModalOpen}
        animationType="fade"
        onRequestClose={() => setRoleModalOpen(false)}
      >
        <TouchableWithoutFeedback onPress={() => setRoleModalOpen(false)}>
          <View
            style={{
              flex: 1,
              backgroundColor: "rgba(15,23,42,0.45)",
              justifyContent: "flex-end",
            }}
          >
            <TouchableWithoutFeedback>
              <View
                style={{
                  backgroundColor: isDark ? "#0b1426" : "#ffffff",
                  borderTopLeftRadius: 28,
                  borderTopRightRadius: 28,
                  paddingHorizontal: 20,
                  paddingTop: 18,
                  paddingBottom: 28,
                  borderWidth: 1,
                  borderColor: isDark ? "rgba(148,163,184,0.2)" : "#e2e8f0",
                }}
              >
                <Text className="text-base font-semibold text-slate-800 dark:text-white mb-4">
                  {t("profile.selectRole")}
                </Text>
                {ROLE_OPTIONS.map((role) => {
                  const selected = selectedRoleValue === role.value;
                  const label = t(`roles.${role.key}`);
                  return (
                    <Pressable
                      key={role.value}
                      onPress={() => {
                        setRoleValue(role.value);
                        setRoleModalOpen(false);
                      }}
                      className="py-3"
                    >
                      <Text
                        className={
                          selected
                            ? "text-sky-500 font-semibold text-base"
                            : "text-slate-700 dark:text-slate-200 text-base"
                        }
                      >
                        {label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}
