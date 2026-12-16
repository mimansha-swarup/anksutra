import type { Locale } from "@/i18n/routing";
import { JsonLd } from "./json-ld";

type Props = { locale: Locale; title: string; headingClass: string; items: { q: string; a: string }[] };

/** Questions on the page, and the same ones as structured data for search engines. */
export function Faq({ locale, title, headingClass, items }: Props) {
  return (
    <div className="max-w-[65ch]">
      <JsonLd
        data={{
          "@type": "FAQPage",
          inLanguage: `${locale}-IN`,
          mainEntity: items.map(({ q, a }) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: a },
          })),
        }}
      />
      <h2 className={headingClass}>{title}</h2>
      <dl className="mt-5 flex flex-col gap-6">
        {items.map(({ q, a }) => (
          <div key={q}>
            <dt className="font-semibold">{q}</dt>
            <dd className="mt-1.5 text-mist">{a}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
