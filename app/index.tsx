import { Redirect } from "expo-router";

import { useAuth } from "@/src/providers/AuthProvider";

export default function Index() {
  const { user, loading } = useAuth();

  if (loading) {
    return null;
  }

  const isVerified = !!user?.emailVerified;

  return <Redirect href={isVerified ? "/(tabs)" : "/login"} />;
}
