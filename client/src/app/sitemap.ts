import type { MetadataRoute } from "next";
import { SITE_URL } from "@/utils/siteConfig";
import { validURLConvert } from "@/utils/validURLConvart";
import { apiGet } from "@/lib/serverApi";

// Rebuilt at most hourly, so new products and posts show up without a deploy.
export const revalidate = 3600;

const STATIC_ROUTES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
    { path: "/", priority: 1, changeFrequency: "daily" },
    { path: "/products", priority: 0.9, changeFrequency: "daily" },
    { path: "/corporate", priority: 0.6, changeFrequency: "monthly" },
    { path: "/faq", priority: 0.6, changeFrequency: "monthly" },
    { path: "/delivery", priority: 0.5, changeFrequency: "monthly" },
    { path: "/about", priority: 0.5, changeFrequency: "yearly" },
    { path: "/contact-us", priority: 0.5, changeFrequency: "yearly" },
    { path: "/blog", priority: 0.5, changeFrequency: "weekly" },
    { path: "/refund-policy", priority: 0.3, changeFrequency: "yearly" },
    { path: "/privacy-policy", priority: 0.3, changeFrequency: "yearly" },
    { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map((r) => ({
        url: `${SITE_URL}${r.path === "/" ? "" : r.path}`,
        changeFrequency: r.changeFrequency,
        priority: r.priority,
    }));

    // Active products, up to 5 pages of 100.
    for (let page = 1; page <= 5; page++) {
        const res = await apiGet<{ data?: any[]; totalNoPage?: number }>("/api/products/search", { page, limit: 100 });
        for (const p of res?.data ?? []) {
            entries.push({
                url: `${SITE_URL}/product/${validURLConvert(p.title)}_${p.id}`,
                lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined,
                changeFrequency: "weekly",
                priority: 0.8,
            });
        }
        if (!res || page >= (res.totalNoPage ?? 1)) break;
    }

    const blogs = await apiGet<{ data?: any[] }>("/api/blogs/all", { page: 1, limit: 100 });
    for (const b of blogs?.data ?? []) {
        if (!b.slug) continue;
        entries.push({
            url: `${SITE_URL}/blog/${b.slug}`,
            lastModified: b.updatedAt ? new Date(b.updatedAt) : undefined,
            changeFrequency: "monthly",
            priority: 0.5,
        });
    }

    return entries;
}
