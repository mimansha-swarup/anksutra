import { getTranslations } from "next-intl/server";
import { ImageResponse } from "next/og";
import { getMeanings } from "@/i18n/meanings";
import { CARD_SIZES, isCardType, parseCardInput } from "@/lib/share-card";
import { SITE_URL } from "@/lib/site";
import { Card } from "./card";
import { loadCardFonts } from "./fonts";

type RouteContext = { params: Promise<{ type: string }> };

/** A day in browsers and a week in Cloudflare's cache, so a new design reaches people within about a week. */
const CACHE_CONTROL =
  process.env.NODE_ENV === "production" ? "public, max-age=86400, s-maxage=604800" : "no-store";

export async function GET(request: Request, { params }: RouteContext): Promise<Response> {
  const { type } = await params;
  if (!isCardType(type)) {
    return new Response("Unknown card type", { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const card = parseCardInput({
    name: searchParams.get("name"),
    number: searchParams.get("number"),
    theme: searchParams.get("theme"),
    lang: searchParams.get("lang"),
  });
  if (!card.ok) {
    return new Response(card.error, { status: 400 });
  }

  const { name, number, theme, locale } = card;
  const { width, height } = CARD_SIZES[type];
  const [meanings, t, fonts] = await Promise.all([
    getMeanings(locale),
    getTranslations({ locale, namespace: "share" }),
    loadCardFonts(),
  ]);

  const image = new ImageResponse(
    <Card
      type={type}
      name={name}
      number={number}
      theme={theme}
      meaning={meanings[number]}
      labels={{
        number: t("cardNumber", { number }),
        findYours: t("findYours", { host: new URL(SITE_URL).host }),
      }}
    />,
    { width, height, fonts },
  );

  // Finish drawing before answering, so a failure is a plain 500 and never a broken, cached picture.
  return new Response(await image.arrayBuffer(), {
    headers: { "Content-Type": "image/png", "Cache-Control": CACHE_CONTROL },
  });
}
