import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "যোগাযোগ",
  description: "মেসেঞ্জার, হোয়াটসঅ্যাপ বা ফোনে তোহফায়ের সাথে যোগাযোগ করুন। আমরা সম্পূর্ণ অনলাইন-ভিত্তিক।",
  alternates: { canonical: "/contact-us" },
  openGraph: { title: "যোগাযোগ", description: "মেসেঞ্জার, হোয়াটসঅ্যাপ বা ফোনে তোহফায়ের সাথে যোগাযোগ করুন। আমরা সম্পূর্ণ অনলাইন-ভিত্তিক।", url: "/contact-us" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
