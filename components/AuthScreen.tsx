import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, {
  Extrapolate,
  FadeInDown,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import Constants from "expo-constants";
import * as WebBrowser from "expo-web-browser";
import { makeRedirectUri, ResponseType } from "expo-auth-session";
import * as Google from "expo-auth-session/providers/google";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";

import AuthHero from "@/components/AuthHero";
import { authActionSettings } from "@/src/lib/authActionSettings";
import { auth, db } from "@/src/lib/firebase";
import { useI18n } from "@/src/providers/I18nProvider";
import { usePopup } from "@/src/providers/PopupProvider";

type AuthMode = "login" | "register";

type AuthScreenProps = {
  initialMode?: AuthMode;
};

const HERO_BASE_HEIGHT = 360;

// Expo Go runs inside the Expo client, so native Google Sign-In is unavailable here.
// We use the AuthSession web OAuth flow and then exchange the token for Firebase credentials.
WebBrowser.maybeCompleteAuthSession();

export default function AuthScreen({ initialMode = "login" }: AuthScreenProps) {
  const { t } = useI18n();
  const { showPopup } = usePopup();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const isLogin = mode === "login";

  // Login form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Register form state
  const [fullName, setFullName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);

  const rawGoogleClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
  const googleClientId = rawGoogleClientId ?? "MISSING_GOOGLE_WEB_CLIENT_ID";
  const expoProjectFullName =
    process.env.EXPO_PUBLIC_EXPO_PROJECT_FULL_NAME ??
    (Constants.expoConfig?.owner && Constants.expoConfig?.slug
      ? `@${Constants.expoConfig.owner}/${Constants.expoConfig.slug}`
      : null);
  const proxyRedirectUri = expoProjectFullName
    ? `https://auth.expo.io/${expoProjectFullName}`
    : null;
  const returnUrl = makeRedirectUri();
  const googleScopes = ["openid", "profile", "email"];

  const [googleRequest] = Google.useAuthRequest({
    clientId: googleClientId,
    redirectUri: proxyRedirectUri ?? "https://auth.expo.io",
    scopes: googleScopes,
    responseType: ResponseType.IdToken,
  });

  const [googleStatus, setGoogleStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [googleError, setGoogleError] = useState<string | null>(null);

  const googleStatusMessage =
    googleStatus === "loading"
      ? t("auth.login.googleLoading")
      : googleStatus === "success"
        ? t("auth.login.googleSuccess")
        : googleStatus === "error"
          ? googleError ?? t("auth.login.googleError")
          : null;

  const onLogin = async () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      showPopup({
        variant: "warning",
        title: t("auth.alerts.missingInfoTitle"),
        message: t("auth.alerts.missingLoginMessage"),
      });
      return;
    }

    try {
      const credential = await signInWithEmailAndPassword(
        auth,
        trimmedEmail,
        password
      );

      if (!credential.user.emailVerified) {
        await sendEmailVerification(credential.user, authActionSettings);
        await signOut(auth);
        showPopup({
          variant: "warning",
          title: t("auth.alerts.verifyEmailTitle"),
          message: t("auth.alerts.verifyEmailLoginMessage"),
        });
        return;
      }

      router.replace("/(tabs)");
    } catch (error: any) {
      if (auth.currentUser && !auth.currentUser.emailVerified) {
        await signOut(auth);
      }
      showPopup({
        variant: "error",
        title: t("auth.alerts.loginErrorTitle"),
        message: error?.message ?? t("auth.alerts.genericErrorMessage"),
      });
    }
  };

  const onRegister = async () => {
    const trimmedEmail = regEmail.trim();
    const trimmedName = fullName.trim();

    if (!trimmedName || !trimmedEmail || !regPassword) {
      showPopup({
        variant: "warning",
        title: t("auth.alerts.missingInfoTitle"),
        message: t("auth.alerts.missingRegisterMessage"),
      });
      return;
    }

    if (regPassword !== confirmPassword) {
      showPopup({
        variant: "warning",
        title: t("auth.alerts.passwordMismatchTitle"),
        message: t("auth.alerts.passwordMismatchMessage"),
      });
      return;
    }

    try {
      const credential = await createUserWithEmailAndPassword(
        auth,
        trimmedEmail,
        regPassword
      );

      await setDoc(doc(db, "users", credential.user.uid), {
        fullName: trimmedName,
        email: credential.user.email,
        createdAt: serverTimestamp(),
      });

      await sendEmailVerification(credential.user, authActionSettings);
      await signOut(auth);

      showPopup({
        variant: "success",
        title: t("auth.alerts.verifyEmailTitle"),
        message: t("auth.alerts.verifyEmailRegisterMessage"),
      });
      router.replace("/login");
    } catch (error: any) {
      if (auth.currentUser && !auth.currentUser.emailVerified) {
        await signOut(auth);
      }
      showPopup({
        variant: "error",
        title: t("auth.alerts.registerErrorTitle"),
        message: error?.message ?? t("auth.alerts.genericErrorMessage"),
      });
    }
  };

  const onForgotPassword = async () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      showPopup({
        variant: "warning",
        title: t("auth.alerts.missingInfoTitle"),
        message: t("auth.alerts.resetMissingMessage"),
      });
      return;
    }

    try {
      await sendPasswordResetEmail(auth, trimmedEmail, authActionSettings);
      showPopup({
        variant: "success",
        title: t("auth.alerts.resetEmailSentTitle"),
        message: t("auth.alerts.resetEmailSentMessage"),
      });
    } catch (error: any) {
      showPopup({
        variant: "error",
        title: t("auth.alerts.resetErrorTitle"),
        message: error?.message ?? t("auth.alerts.genericErrorMessage"),
      });
    }
  };

  const onGoogleLogin = async () => {
    if (!rawGoogleClientId) {
      setGoogleStatus("error");
      setGoogleError(t("auth.alerts.googleConfigMessage"));
      showPopup({
        variant: "warning",
        title: t("auth.alerts.googleConfigTitle"),
        message: t("auth.alerts.googleConfigMessage"),
      });
      return;
    }

    if (!proxyRedirectUri) {
      setGoogleStatus("error");
      setGoogleError(t("auth.alerts.googleProxyMessage"));
      showPopup({
        variant: "warning",
        title: t("auth.alerts.googleProxyTitle"),
        message: t("auth.alerts.googleProxyMessage"),
      });
      return;
    }

    if (!googleRequest) {
      setGoogleStatus("error");
      setGoogleError(t("auth.login.googleError"));
      showPopup({
        variant: "error",
        title: t("auth.alerts.googleErrorTitle"),
        message: t("auth.alerts.googleErrorMessage"),
      });
      return;
    }

    setGoogleStatus("loading");
    setGoogleError(null);

    try {
      const authUrl =
        googleRequest.url ??
        (await googleRequest.makeAuthUrlAsync(Google.discovery));
      const startUrl = `${proxyRedirectUri}/start?${new URLSearchParams({
        authUrl,
        returnUrl,
      }).toString()}`;

      const result = await WebBrowser.openAuthSessionAsync(startUrl, returnUrl);

      if (result.type !== "success") {
        setGoogleStatus("idle");
        return;
      }

      const parsedResult = googleRequest.parseReturnUrl(result.url);
      if (parsedResult.type !== "success") {
        setGoogleStatus("error");
        setGoogleError(t("auth.alerts.googleErrorMessage"));
        showPopup({
          variant: "error",
          title: t("auth.alerts.googleErrorTitle"),
          message: t("auth.alerts.googleErrorMessage"),
        });
        return;
      }

      const idToken = parsedResult.params.id_token;
      const accessToken = parsedResult.params.access_token;

      if (!idToken && !accessToken) {
        setGoogleStatus("error");
        setGoogleError(t("auth.alerts.googleTokenMessage"));
        showPopup({
          variant: "error",
          title: t("auth.alerts.googleTokenTitle"),
          message: t("auth.alerts.googleTokenMessage"),
        });
        return;
      }

      const credential = GoogleAuthProvider.credential(
        idToken ?? undefined,
        accessToken ?? undefined
      );

      await signInWithCredential(auth, credential);
      setGoogleStatus("success");
      router.replace("/(tabs)");
    } catch (error: any) {
      setGoogleStatus("error");
      setGoogleError(t("auth.login.googleError"));
      showPopup({
        variant: "error",
        title: t("auth.alerts.googleErrorTitle"),
        message: error?.message ?? t("auth.alerts.googleErrorMessage"),
      });
    }
  };

  const goToRegister = () => setMode("register");
  const goToLogin = () => setMode("login");

  const scrollY = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const heroAnimatedStyle = useAnimatedStyle(() => {
    const height = interpolate(
      scrollY.value,
      [0, 260],
      [HERO_BASE_HEIGHT, HERO_BASE_HEIGHT * 0.28],
      Extrapolate.CLAMP
    );

    const radius = interpolate(scrollY.value, [0, 260], [48, 12], Extrapolate.CLAMP);

    return {
      height,
      borderBottomLeftRadius: radius,
      borderBottomRightRadius: radius,
    };
  });

  const heroContentStyle = useAnimatedStyle(() => {
    const scale = interpolate(scrollY.value, [0, 260], [1, 0.8], Extrapolate.CLAMP);
    const translateY = interpolate(scrollY.value, [0, 260], [0, -18], Extrapolate.CLAMP);

    return {
      transform: [{ scale }, { translateY }],
    };
  });

  // Limpia los valores cuando se cambia de modo para no mostrar texto precargado
  useEffect(() => {
    if (isLogin) {
      setEmail("");
      setPassword("");
      setShowPassword(false);
      setGoogleStatus("idle");
      setGoogleError(null);
    } else {
      setFullName("");
      setRegEmail("");
      setRegPassword("");
      setConfirmPassword("");
      setShowRegPassword(false);
      setShowRegConfirm(false);
    }
  }, [isLogin]);

  return (
    <View className="flex-1 bg-white dark:bg-slate-950">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View className="flex-1">
          <AuthHero
            containerStyle={[{ height: HERO_BASE_HEIGHT }, heroAnimatedStyle]}
            contentStyle={heroContentStyle}
          />

          <Animated.ScrollView
            className="flex-1"
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: 32 }}
            showsVerticalScrollIndicator={false}
            onScroll={onScroll}
            scrollEventThrottle={16}
          >
            <View className="px-6 pt-2">
              <Animated.View key={mode} entering={FadeInDown.duration(450)}>
                <Text className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                  {isLogin ? t("auth.login.title") : t("auth.register.title")}
                </Text>
                <Text className="text-slate-600 dark:text-slate-400 mb-6">
                  {isLogin
                    ? t("auth.login.subtitle")
                    : t("auth.register.subtitle")}
                </Text>
              </Animated.View>

              <Animated.View key={`${mode}-form`} entering={FadeInDown.duration(450).delay(60)}>
                {isLogin ? (
                  <>
                    {/* Email */}
                    <Text className="text-sm text-slate-700 dark:text-slate-300 mb-2 ml-1">
                      {t("auth.login.emailLabel")}
                    </Text>

                    <View className="mb-5">
                      <View
                        pointerEvents="none"
                        style={{ position: "absolute", left: 16, top: 18, zIndex: 1 }}
                      >
                        <MaterialIcons name="mail" size={20} color="#64748b" style={{ marginTop: -4 }} />
                      </View>

                      <TextInput
                        value={email}
                        onChangeText={setEmail}
                        placeholder={t("auth.placeholders.email")}
                        placeholderTextColor="#94a3b8"
                        className="
                        rounded-full py-4 pl-12 pr-4
                        bg-slate-100 dark:bg-slate-800/60
                        border border-slate-300 dark:border-slate-700/70
                        text-slate-900 dark:text-white
                      "
                      />
                    </View>

                    {/* Password */}
                    <Text className="text-sm text-slate-700 dark:text-slate-300 mb-2 ml-1">
                      {t("auth.login.passwordLabel")}
                    </Text>

                    <View className="mb-2">
                      <View
                        pointerEvents="none"
                        style={{ position: "absolute", left: 16, top: 18, zIndex: 1 }}
                      >
                        <MaterialIcons name="lock" size={20} color="#64748b" style={{ marginTop: -4 }} />
                      </View>

                      <TextInput
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry={!showPassword}
                        placeholder="••••••••"
                        placeholderTextColor="#94a3b8"
                        className="
                        rounded-full py-4 pl-12 pr-12
                        bg-slate-100 dark:bg-slate-800/60
                        border border-slate-300 dark:border-slate-700/70
                        text-slate-900 dark:text-white
                      "
                      />

                      <Pressable
                        onPress={() => setShowPassword((v) => !v)}
                        style={{ position: "absolute", right: 16, top: 16 }}
                      >
                        <MaterialIcons
                          name={showPassword ? "visibility-off" : "visibility"}
                          size={22}
                          color="#64748b"
                          style={{ marginTop: -4 }}
                        />
                      </Pressable>
                    </View>

                    <Pressable
                      style={{ alignSelf: "flex-end", marginBottom: 24 }}
                      onPress={onForgotPassword}
                    >
                      <Text className="text-sky-600 dark:text-sky-400 font-medium">
                        {t("auth.login.forgotPassword")}
                      </Text>
                    </Pressable>

                    <Pressable onPress={onLogin} style={{ marginTop: 8 }}>
                      <LinearGradient
                        colors={["#3B82F6", "#10B981"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={{
                          paddingVertical: 15,
                          borderRadius: 15,
                          alignItems: "center",
                          shadowColor: "#10B981",
                          shadowOpacity: 0.45,
                          shadowRadius: 20,
                          shadowOffset: { width: 0, height: 10 },
                          elevation: 12,
                        }}
                      >
                        <Text style={{ color: "white", fontSize: 15, fontWeight: "bold" }}>
                          {t("auth.login.button")}
                        </Text>
                      </LinearGradient>
                    </Pressable>

                    <View className="mt-8 mb-4 flex-row items-center">
                      <View className="flex-1 h-px bg-slate-300 dark:bg-slate-700" />
                      <Text className="mx-4 text-xs text-slate-500 tracking-widest">
                        {t("auth.login.continueWith")}
                      </Text>
                      <View className="flex-1 h-px bg-slate-300 dark:bg-slate-700" />
                    </View>

                    <Pressable
                      onPress={onGoogleLogin}
                      disabled={!rawGoogleClientId || !googleRequest || googleStatus === "loading"}
                      className={`bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl py-4 flex-row items-center justify-center gap-3 ${
                        !rawGoogleClientId || !googleRequest || googleStatus === "loading"
                          ? "opacity-60"
                          : ""
                      }`}
                    >
                      {googleStatus === "loading" ? (
                        <ActivityIndicator size="small" color="#64748b" />
                      ) : (
                        <Image
                          source={require("../assets/images/google-logo.png")}
                          style={{ width: 20, height: 20 }}
                          resizeMode="contain"
                        />
                      )}
                      <Text className="text-slate-900 dark:text-white font-medium">
                        {t("auth.login.googleButton")}
                      </Text>
                    </Pressable>

                    {googleStatusMessage ? (
                      <Text
                        className={`mt-2 text-xs ${
                          googleStatus === "success"
                            ? "text-emerald-600 dark:text-emerald-400"
                            : googleStatus === "error"
                              ? "text-rose-600 dark:text-rose-400"
                              : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {googleStatusMessage}
                      </Text>
                    ) : null}

                    <View className="items-center mt-6">
                      <Pressable onPress={goToRegister} hitSlop={10}>
                        <Text className="text-slate-600 dark:text-slate-400">
                          {t("auth.login.noAccount")}
                          <Text className="text-slate-950 dark:text-white font-bold">
                            {" "}
                            {t("auth.login.signUp")}
                          </Text>
                        </Text>
                      </Pressable>
                    </View>
                  </>
                ) : (
                  <>
                    {/* Full Name */}
                    <Text className="text-sm text-slate-700 dark:text-slate-300 mb-2 ml-1">
                      {t("auth.register.fullNameLabel")}
                    </Text>
                    <View className="mb-5">
                      <View
                        pointerEvents="none"
                        style={{ position: "absolute", left: 16, top: 18, zIndex: 1 }}
                      >
                        <MaterialIcons name="person" size={20} color="#64748b" style={{ marginTop: -4 }} />
                      </View>

                      <TextInput
                        value={fullName}
                        onChangeText={setFullName}
                        placeholder={t("auth.placeholders.fullName")}
                        placeholderTextColor="#94a3b8"
                        className="
                        rounded-full py-4 pl-12 pr-4
                        bg-slate-100 dark:bg-slate-800/60
                        border border-slate-300 dark:border-slate-700/70
                        text-slate-900 dark:text-white
                      "
                      />
                    </View>

                    {/* Email */}
                    <Text className="text-sm text-slate-700 dark:text-slate-300 mb-2 ml-1">
                      {t("auth.register.emailLabel")}
                    </Text>
                    <View className="mb-5">
                      <View
                        pointerEvents="none"
                        style={{ position: "absolute", left: 16, top: 18, zIndex: 1 }}
                      >
                        <MaterialIcons name="mail" size={20} color="#64748b" style={{ marginTop: -4 }} />
                      </View>

                      <TextInput
                        value={regEmail}
                        onChangeText={setRegEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        placeholder={t("auth.placeholders.email")}
                        placeholderTextColor="#94a3b8"
                        className="
                        rounded-full py-4 pl-12 pr-4
                        bg-slate-100 dark:bg-slate-800/60
                        border border-slate-300 dark:border-slate-700/70
                        text-slate-900 dark:text-white
                      "
                      />
                    </View>

                    {/* Password */}
                    <Text className="text-sm text-slate-700 dark:text-slate-300 mb-2 ml-1">
                      {t("auth.register.passwordLabel")}
                    </Text>
                    <View className="mb-5">
                      <View
                        pointerEvents="none"
                        style={{ position: "absolute", left: 16, top: 18, zIndex: 1 }}
                      >
                        <MaterialIcons name="lock" size={20} color="#64748b" style={{ marginTop: -4 }} />
                      </View>

                      <TextInput
                        value={regPassword}
                        onChangeText={setRegPassword}
                        secureTextEntry={!showRegPassword}
                        placeholder="••••••••"
                        placeholderTextColor="#94a3b8"
                        className="
                        rounded-full py-4 pl-12 pr-12
                        bg-slate-100 dark:bg-slate-800/60
                        border border-slate-300 dark:border-slate-700/70
                        text-slate-900 dark:text-white
                      "
                      />

                      <Pressable
                        onPress={() => setShowRegPassword((v) => !v)}
                        style={{ position: "absolute", right: 16, top: 16 }}
                        hitSlop={12}
                      >
                        <MaterialIcons
                          name={showRegPassword ? "visibility-off" : "visibility"}
                          size={22}
                          color="#64748b"
                          style={{ marginTop: -4 }}
                        />
                      </Pressable>
                    </View>

                    {/* Confirm Password */}
                    <Text className="text-sm text-slate-700 dark:text-slate-300 mb-2 ml-1">
                      {t("auth.register.confirmPasswordLabel")}
                    </Text>
                    <View className="mb-7">
                      <View
                        pointerEvents="none"
                        style={{ position: "absolute", left: 16, top: 18, zIndex: 1 }}
                      >
                        <MaterialIcons name="check-circle" size={20} color="#64748b" style={{ marginTop: -4 }} />
                      </View>

                      <TextInput
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry={!showRegConfirm}
                        placeholder="••••••••"
                        placeholderTextColor="#94a3b8"
                        className="
                        rounded-full py-4 pl-12 pr-12
                        bg-slate-100 dark:bg-slate-800/60
                        border border-slate-300 dark:border-slate-700/70
                        text-slate-900 dark:text-white
                      "
                      />

                      <Pressable
                        onPress={() => setShowRegConfirm((v) => !v)}
                        style={{ position: "absolute", right: 16, top: 16 }}
                        hitSlop={12}
                      >
                        <MaterialIcons
                          name={showRegConfirm ? "visibility-off" : "visibility"}
                          size={22}
                          color="#64748b"
                          style={{ marginTop: -4 }}
                        />
                      </Pressable>
                    </View>

                    <Pressable onPress={onRegister} style={{ marginTop: 4 }}>
                      <LinearGradient
                        colors={["#3B82F6", "#10B981"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={{
                          paddingVertical: 15,
                          borderRadius: 15,
                          alignItems: "center",
                          shadowColor: "#10B981",
                          shadowOpacity: 0.45,
                          shadowRadius: 20,
                          shadowOffset: { width: 0, height: 10 },
                          elevation: 12,
                        }}
                      >
                        <Text style={{ color: "white", fontSize: 15, fontWeight: "bold" }}>
                          {t("auth.register.button")}
                        </Text>
                      </LinearGradient>
                    </Pressable>

                    <View className="items-center mt-8">
                      <Pressable onPress={goToLogin} hitSlop={10}>
                        <Text className="text-slate-600 dark:text-slate-400">
                          {t("auth.register.haveAccount")}{" "}
                          <Text className="text-slate-950 dark:text-white font-bold">
                            {t("auth.register.logIn")}
                          </Text>
                        </Text>
                      </Pressable>
                    </View>
                  </>
                )}
              </Animated.View>
            </View>
          </Animated.ScrollView>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
