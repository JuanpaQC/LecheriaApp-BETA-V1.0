import type { ActionCodeSettings } from "firebase/auth";

// TODO: Set EXPO_PUBLIC_AUTH_ACTION_URL to your hosted web page:
// e.g. https://YOUR_DOMAIN/auth-action
// TODO: Add that domain in Firebase Auth > Settings > Authorized domains.
const authActionUrl =
  process.env.EXPO_PUBLIC_AUTH_ACTION_URL ?? "https://YOUR_DOMAIN/auth-action";

export const authActionSettings: ActionCodeSettings = {
  url: authActionUrl,
  handleCodeInApp: false,
};
