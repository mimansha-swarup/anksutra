import type { Metadata, Viewport } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { fontClasses } from "@/app/fonts";
import { routing } from "@/i18n/routing";
import "../globals.css";

export const metadata: Metadata = { title: "AnkSutra" };
export const viewport: Viewport = { themeColor: "#0b0817", colorScheme: "dark" };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <html lang={locale} className={fontClasses(locale)}>
      <body>{children}</body>
    </html>
  );
}
