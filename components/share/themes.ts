export const CARD_THEMES = ["gold", "rose", "teal"] as const;
export type CardTheme = (typeof CARD_THEMES)[number];

export const THEME_COLORS: Record<CardTheme, string> = {
  gold: "#f2b544",
  rose: "#f59bb0",
  teal: "#6fe0d2",
};
