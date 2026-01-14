import { Redirect, Tabs } from "expo-router";
import React from "react";

import { MainTabBar } from "@/components/MainTabBar";
import { useAuth } from "@/src/providers/AuthProvider";
import { useI18n } from "@/src/providers/I18nProvider";

export default function TabLayout() {
  const { user, loading } = useAuth();
  const { t } = useI18n();

  if (loading) {
    return null;
  }

  if (!user || !user.emailVerified) {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
      }}
      tabBar={(props) => <MainTabBar {...props} />}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t("tabs.menu"),
        }}
      />
      <Tabs.Screen
        name="records"
        options={{
          title: t("tabs.records"),
        }}
      />
      <Tabs.Screen
        name="sync"
        options={{
          title: t("tabs.sync"),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t("tabs.settings"),
        }}
      />
    </Tabs>
  );
}
