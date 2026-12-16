import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

export default function robots() {
  // /report is left crawlable on purpose: crawlers must fetch it to see its noindex.
  return { rules: { userAgent: "*", allow: "/" }, sitemap: absoluteUrl("/sitemap.xml") } satisfies MetadataRoute.Robots;
}
