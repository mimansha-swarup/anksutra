import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // /report is left crawlable on purpose: crawlers must fetch it to see its noindex.
  return { rules: { userAgent: "*", allow: ["/", "/api/og/"], disallow: "/api/" }, sitemap: absoluteUrl("/sitemap.xml") };
}
