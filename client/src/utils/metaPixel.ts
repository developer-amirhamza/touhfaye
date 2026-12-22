// Conversion tracking for ads: Meta (Facebook/Instagram) Pixel and Google
// Analytics 4. Both are off until their ID is set at build time:
//   NEXT_PUBLIC_META_PIXEL_ID  – Meta Events Manager → Data sources → Pixel ID
//   NEXT_PUBLIC_GA_ID          – GA4 measurement ID (G-XXXXXXX)
// The loader scripts live in components/Analytics.tsx; this module only sends events.

export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "";

type StandardEvent = "ViewContent" | "AddToCart" | "InitiateCheckout" | "Purchase" | "Contact" | "Lead";

export interface EventParams {
    value?: number;
    currency?: string;
    content_ids?: string[];
    content_name?: string;
    content_type?: string;
    num_items?: number;
}

declare global {
    interface Window {
        fbq?: (...args: unknown[]) => void;
        gtag?: (...args: unknown[]) => void;
    }
}

// Meta standard event → GA4 recommended event.
const GA_EVENT: Record<StandardEvent, string> = {
    ViewContent: "view_item",
    AddToCart: "add_to_cart",
    InitiateCheckout: "begin_checkout",
    Purchase: "purchase",
    Contact: "contact",
    Lead: "generate_lead",
};

export const trackEvent = (event: StandardEvent, params: EventParams = {}) => {
    if (typeof window === "undefined") return;
    const withCurrency = params.value !== undefined ? { currency: "BDT", ...params } : params;
    try {
        window.fbq?.("track", event, withCurrency);
        window.gtag?.("event", GA_EVENT[event], {
            ...(withCurrency.value !== undefined && { value: withCurrency.value, currency: withCurrency.currency }),
            ...(params.content_ids && { items: params.content_ids.map((id) => ({ item_id: id, item_name: params.content_name })) }),
        });
    } catch {
        // Tracking must never break the shop.
    }
};
