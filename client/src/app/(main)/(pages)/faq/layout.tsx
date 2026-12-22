import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "সাধারণ জিজ্ঞাসা · FAQ",
  description: "অর্ডার, ডেলিভারি চার্জ, পেমেন্ট, গিফট র‍্যাপ আর রিটার্ন নিয়ে তোহফায়ের সাধারণ প্রশ্ন ও উত্তর।",
  alternates: { canonical: "/faq" },
  openGraph: { title: "সাধারণ জিজ্ঞাসা · FAQ", description: "অর্ডার, ডেলিভারি চার্জ, পেমেন্ট, গিফট র‍্যাপ আর রিটার্ন নিয়ে তোহফায়ের সাধারণ প্রশ্ন ও উত্তর।", url: "/faq" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
