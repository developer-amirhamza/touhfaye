import type { Metadata } from "next";
import { apiPost } from "@/lib/serverApi";
import { validURLConvert } from "@/utils/validURLConvart";

// Product title, description and photo for search results and for link
// previews on Facebook/Messenger/WhatsApp. The page itself stays a client
// component; this only adds the <head> tags.
export async function generateMetadata({ params }: { params: Promise<{ product: string }> }): Promise<Metadata> {
  const { product: slug } = await params;
  const id = decodeURIComponent(slug).split("_").slice(-1)[0];
  const res = await apiPost<{ success?: boolean; data?: any }>("/api/products/get-details", { id });
  const p = res?.success ? res.data : null;
  if (!p) return { title: "পণ্য" };

  const name = p.titleBn?.trim() || p.title;
  const plain = (s?: string | null) => (s || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const description = (plain(p.descriptionBn) || plain(p.description) || `${name} — তোহফায়ে`).slice(0, 160);
  const path = `/product/${validURLConvert(p.title)}_${p.id}`;
  const image = Array.isArray(p.images) && p.images[0] ? [{ url: p.images[0], alt: name }] : undefined;

  return {
    title: p.titleBn?.trim() && p.titleBn.trim() !== p.title ? `${p.titleBn.trim()} · ${p.title}` : p.title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", title: name, description, url: path, images: image },
  };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
