"use client";

import type { ComponentProps } from "react";
import { LanguageNav } from "@/components/site/language-nav";
import { reportHref } from "@/lib/report-link";
import { useReport } from "./use-report";

/** Keeps the profile when the language changes. */
export function ReportLanguageNav(props: Omit<ComponentProps<typeof LanguageNav>, "href">) {
  const report = useReport();
  return <LanguageNav {...props} href={(code) => (report ? reportHref(code, report, { seen: true }) : `/${code}/report`)} />;
}
