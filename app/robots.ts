import type { MetadataRoute } from "next";
import { SITE_URL } from "./lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // /go and /resume only count clicks and redirect; crawlers would inflate the numbers
    rules: { userAgent: "*", allow: "/", disallow: ["/go/", "/resume/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
