// Server-side reads of the public API for metadata and the sitemap. Never
// throws: on any failure it returns null so pages still render.
const API = (process.env.NEXT_PUBLIC_BACKEND_API_URL || "").replace(/\/+$/, "");

export async function apiGet<T = any>(path: string, params?: Record<string, string | number>): Promise<T | null> {
    if (!API) return null;
    try {
        const qs = params ? `?${new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]))}` : "";
        const res = await fetch(`${API}${path}${qs}`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
        if (!res.ok) return null;
        return (await res.json()) as T;
    } catch {
        return null;
    }
}

export async function apiPost<T = any>(path: string, body: unknown): Promise<T | null> {
    if (!API) return null;
    try {
        const res = await fetch(`${API}${path}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
            next: { revalidate: 3600 },
            signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) return null;
        return (await res.json()) as T;
    } catch {
        return null;
    }
}
