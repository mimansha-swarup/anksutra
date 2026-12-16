import type { routing } from "@/i18n/routing";
import type en from "@/messages/en.json";

// Makes message keys and locales type-checked everywhere.
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof en;
  }
}
