export const ROLE_OPTIONS = [
  { value: "Farm Manager", key: "farmManager" },
  { value: "Evaluator", key: "evaluator" },
  { value: "Owner", key: "owner" },
  { value: "Veterinarian", key: "veterinarian" },
] as const;

export const DEFAULT_ROLE_VALUE = ROLE_OPTIONS[0].value;

export type RoleKey = (typeof ROLE_OPTIONS)[number]["key"];

export const ROLE_KEY_BY_VALUE = ROLE_OPTIONS.reduce(
  (acc, option) => {
    acc[option.value] = option.key;
    return acc;
  },
  {} as Partial<Record<string, RoleKey>>
);
