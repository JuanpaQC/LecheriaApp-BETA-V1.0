import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { PopupModal } from "@/components/ui/popup";
import type { PopupAction, PopupVariant } from "@/components/ui/popup";
import { useI18n } from "@/src/providers/I18nProvider";

type PopupConfig = {
  variant: PopupVariant;
  title: string;
  message: string;
  primaryAction?: Partial<PopupAction>;
  secondaryAction?: Partial<PopupAction> | null;
  dismissible?: boolean;
};

type PopupContextValue = {
  showPopup: (config: PopupConfig) => void;
  hidePopup: () => void;
};

const PopupContext = createContext<PopupContextValue | undefined>(undefined);

export function PopupProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const [popup, setPopup] = useState<PopupConfig | null>(null);

  const showPopup = useCallback((config: PopupConfig) => {
    setPopup(config);
  }, []);

  const hidePopup = useCallback(() => {
    setPopup(null);
  }, []);

  const resolvedPopup = useMemo(() => {
    if (!popup) return null;

    const primaryLabel =
      popup.primaryAction?.label ||
      (popup.variant === "success"
        ? t("popup.continue")
        : popup.variant === "error"
          ? t("popup.tryAgain")
          : t("popup.confirm"));

    const showSecondary = popup.variant !== "success" && popup.secondaryAction !== null;

    return {
      ...popup,
      primaryAction: {
        label: primaryLabel,
        onPress: popup.primaryAction?.onPress,
      },
      secondaryAction: showSecondary
        ? {
            label: popup.secondaryAction?.label || t("popup.cancel"),
            onPress: popup.secondaryAction?.onPress,
          }
        : null,
    };
  }, [popup, t]);

  return (
    <PopupContext.Provider value={{ showPopup, hidePopup }}>
      {children}
      {resolvedPopup && (
        <PopupModal
          visible
          variant={resolvedPopup.variant}
          title={resolvedPopup.title}
          message={resolvedPopup.message}
          primaryAction={resolvedPopup.primaryAction as PopupAction}
          secondaryAction={resolvedPopup.secondaryAction as PopupAction | null}
          dismissible={resolvedPopup.dismissible ?? true}
          onRequestClose={hidePopup}
        />
      )}
    </PopupContext.Provider>
  );
}

export function usePopup() {
  const context = useContext(PopupContext);
  if (!context) {
    throw new Error("usePopup must be used within PopupProvider");
  }
  return context;
}
