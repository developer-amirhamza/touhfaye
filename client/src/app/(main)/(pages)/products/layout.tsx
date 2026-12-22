import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "সব পণ্য · সুগন্ধি মোমবাতি ও গিফট সেট",
  description: "সুগন্ধি মোমবাতি, গিফট সেট আর কম্বো অফার — ফ্রি গিফট র‍্যাপ, ক্যাশ অন ডেলিভারি, সারা বাংলাদেশে ডেলিভারি।",
  alternates: { canonical: "/products" },
  openGraph: { title: "সব পণ্য · সুগন্ধি মোমবাতি ও গিফট সেট", description: "সুগন্ধি মোমবাতি, গিফট সেট আর কম্বো অফার — ফ্রি গিফট র‍্যাপ, ক্যাশ অন ডেলিভারি, সারা বাংলাদেশে ডেলিভারি।", url: "/products" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
