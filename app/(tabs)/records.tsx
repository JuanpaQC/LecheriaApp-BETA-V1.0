import { View, Text } from "react-native";

import { useI18n } from "@/src/providers/I18nProvider";

export default function RecordsScreen() {
  const { t } = useI18n();

  return (
    <View className="flex-1 bg-white dark:bg-slate-950 items-center justify-center">
      <Text className="text-slate-900 dark:text-white text-lg font-bold">
        {t("records.title")}
      </Text>
      <Text className="text-slate-500 dark:text-slate-400 mt-2">
        {t("records.empty")}
      </Text>
    </View>
  );
}
