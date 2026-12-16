import { ImageResponse } from "next/og";
import { getMeanings } from "@/i18n/meanings";
import { CARD_SIZES, isCardType, parseCardInput } from "@/lib/share-card";
import { SITE_URL } from "@/lib/site";
import { Card } from "./card";
import { loadCardFonts } from "./fonts";

type RouteContext = { params: Promise<{ type: string }> };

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
  });
  if (!card.ok) {
    return new Response(card.error, { status: 400 });
  }

  const { width, height } = CARD_SIZES[type];
  const [meanings, fonts] = await Promise.all([getMeanings("en"), loadCardFonts()]);

  return new ImageResponse(
    <Card
      type={type}
      name={card.name}
      number={card.number}
      theme={card.theme}
      meaning={meanings[card.number]}
      host={new URL(SITE_URL).host}
    />,
    { width, height, fonts },
  );
}
