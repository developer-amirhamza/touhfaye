// Canonical site origin, used for absolute URLs (sitemap, canonical links,
// Open Graph, JSON-LD). Override with NEXT_PUBLIC_SITE_URL if the domain changes.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://touhfaye.com").replace(/\/+$/, "");
