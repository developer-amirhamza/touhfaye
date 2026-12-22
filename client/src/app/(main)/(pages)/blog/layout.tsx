import type { Metadata } from "next";

// Applies to /blog and, until a post page sets its own, to posts too — so no
// canonical URL here (it would mark every post as a copy of /blog).

export const metadata: Metadata = {
  title: "ব্লগ · মোমবাতির যত্ন ও উপহারের টিপস",
  description: "মোমবাতির যত্ন, উপহার বাছাইয়ের টিপস আর তোহফায়ের খবর।",
  openGraph: { title: "ব্লগ · মোমবাতির যত্ন ও উপহারের টিপস", description: "মোমবাতির যত্ন, উপহার বাছাইয়ের টিপস আর তোহফায়ের খবর।" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
