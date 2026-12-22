import type { MetadataRoute } from "next";
import { SITE_URL } from "@/utils/siteConfig";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: "*",
                allow: "/",
                // Account, bag and checkout pages have nothing worth indexing.
                disallow: ["/admin", "/checkout", "/carts", "/order", "/signin", "/signup", "/forgot-password", "/reset-password", "/verify-email", "/my-profile", "/search"],
            },
        ],
        sitemap: `${SITE_URL}/sitemap.xml`,
        host: SITE_URL,
    };
}
