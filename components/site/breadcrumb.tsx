import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { absoluteUrl } from "@/lib/site";
import { JsonLd } from "./json-ld";

/** `trail` is everything after Home. The last entry is this page, so it has no address. */
type Props = { locale: Locale; trail: { name: string; path?: string }[] };

export async function Breadcrumb({ locale, trail }: Props) {
  const t = await getTranslations({ locale, namespace: "meaningPage" });
  const items = [{ name: t("home"), path: "" }, ...trail];
  return (
    <>
      <JsonLd
        data={{
          "@type": "BreadcrumbList",
          itemListElement: items.map(({ name, path }, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name,
            ...(path !== undefined && { item: absoluteUrl(`/${locale}${path}`) }),
          })),
        }}
      />
      <nav aria-label={t("breadcrumb")} className="pt-2 text-sm text-dim">
        <ol className="flex flex-wrap items-center gap-x-2">
          {items.map(({ name, path }, i) => (
            <li key={name} className="flex items-center gap-2" aria-current={path === undefined ? "page" : undefined}>
              {i > 0 && <span aria-hidden="true">/</span>}
              {path === undefined ? (
                name
              ) : (
                <a href={`/${locale}${path}`} className="link inline-flex min-h-11 items-center">
                  {name}
                </a>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
