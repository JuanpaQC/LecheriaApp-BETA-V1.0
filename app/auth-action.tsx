import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import {
  applyActionCode,
  confirmPasswordReset,
  verifyPasswordResetCode,
} from "firebase/auth";

import { auth } from "@/src/lib/firebase";
import { useI18n } from "@/src/providers/I18nProvider";

type Status = "loading" | "ready" | "success" | "error";

export default function AuthActionScreen() {
  const { t } = useI18n();
  const params = useLocalSearchParams();
  const modeParam = useMemo(() => {
    const mode = params.mode;
    return Array.isArray(mode) ? mode[0] : mode;
  }, [params.mode]);
  const codeParam = useMemo(() => {
    const code = params.oobCode;
    return Array.isArray(code) ? code[0] : code;
  }, [params.oobCode]);

  const [status, setStatus] = useState<Status>("loading");
  const [messageKey, setMessageKey] = useState("authAction.processing");
  const [resetEmail, setResetEmail] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!modeParam || !codeParam) {
      setStatus("error");
      setMessageKey("authAction.invalidLink");
      return;
    }

    if (modeParam === "verifyEmail") {
      applyActionCode(auth, codeParam)
        .then(() => {
          setStatus("success");
          setMessageKey("authAction.verifySuccess");
        })
        .catch(() => {
          setStatus("error");
          setMessageKey("authAction.verifyError");
        });
      return;
    }

    if (modeParam === "resetPassword") {
      verifyPasswordResetCode(auth, codeParam)
        .then((email) => {
          setResetEmail(email);
          setStatus("ready");
          setMessageKey("authAction.resetPrompt");
        })
        .catch(() => {
          setStatus("error");
          setMessageKey("authAction.resetInvalid");
        });
      return;
    }

    setStatus("error");
    setMessageKey("authAction.unsupported");
  }, [codeParam, modeParam]);

  useEffect(() => {
    if (status !== "success") {
      return;
    }

    const timeout = setTimeout(() => {
      router.replace("/login");
    }, 2200);

    return () => clearTimeout(timeout);
  }, [status]);

  const onSubmitReset = async () => {
    if (!codeParam) {
      setStatus("error");
      setMessageKey("authAction.resetInvalid");
      return;
    }

    if (!newPassword || !confirmPassword) {
      setMessageKey("authAction.passwordRequired");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessageKey("authAction.passwordMismatch");
      return;
    }

    try {
      setStatus("loading");
      await confirmPasswordReset(auth, codeParam, newPassword);
      setStatus("success");
      setMessageKey("authAction.passwordUpdated");
    } catch (error) {
      setStatus("error");
      setMessageKey("authAction.resetFailed");
    }
  };

  const message = t(messageKey);

  return (
    <View className="flex-1 bg-white dark:bg-slate-950 px-6 justify-center">
      <View className="rounded-3xl bg-slate-100/80 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/40 p-6">
        <Text className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          {modeParam === "resetPassword"
            ? t("authAction.titleReset")
            : t("authAction.titleVerify")}
        </Text>
        <Text className="text-slate-600 dark:text-slate-300 mb-6">{message}</Text>

        {status === "loading" && (
          <View className="py-4 items-center">
            <ActivityIndicator />
          </View>
        )}

        {modeParam === "resetPassword" && status === "ready" && (
          <View className="gap-4">
            {resetEmail && (
              <Text className="text-sm text-slate-500 dark:text-slate-400">
                {resetEmail}
              </Text>
            )}
            <TextInput
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry={!showPassword}
              placeholder={t("authAction.newPasswordPlaceholder")}
              placeholderTextColor="#94a3b8"
              className="
                rounded-full py-4 px-5
                bg-white dark:bg-slate-900/60
                border border-slate-300 dark:border-slate-700/70
                text-slate-900 dark:text-white
              "
            />
            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showPassword}
              placeholder={t("authAction.confirmPasswordPlaceholder")}
              placeholderTextColor="#94a3b8"
              className="
                rounded-full py-4 px-5
                bg-white dark:bg-slate-900/60
                border border-slate-300 dark:border-slate-700/70
                text-slate-900 dark:text-white
              "
            />
            <Pressable
              onPress={() => setShowPassword((prev) => !prev)}
              className="self-start"
            >
              <Text className="text-sky-600 dark:text-sky-400 font-medium">
                {showPassword
                  ? t("authAction.hidePasswords")
                  : t("authAction.showPasswords")}
              </Text>
            </Pressable>

            <Pressable onPress={onSubmitReset} className="mt-2">
              <View className="bg-sky-600 rounded-2xl py-4 items-center">
                <Text className="text-white font-semibold">
                  {t("authAction.updatePassword")}
                </Text>
              </View>
            </Pressable>
          </View>
        )}

        {status === "success" && (
          <Pressable onPress={() => router.replace("/login")} className="mt-4">
            <View className="bg-emerald-600 rounded-2xl py-4 items-center">
              <Text className="text-white font-semibold">
                {t("authAction.goToLogin")}
              </Text>
            </View>
          </Pressable>
        )}

        {status === "error" && (
          <Pressable onPress={() => router.replace("/login")} className="mt-4">
            <View className="bg-slate-900 rounded-2xl py-4 items-center">
              <Text className="text-white font-semibold">
                {t("authAction.backToLogin")}
              </Text>
            </View>
          </Pressable>
        )}
      </View>
    </View>
  );
}
