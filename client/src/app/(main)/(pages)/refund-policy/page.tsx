import type { Metadata } from "next";
import InfoPageView from "../../components/info/InfoPageView";
import { INFO_PAGES } from "@/config/infoPages";

const page = INFO_PAGES["refund-policy"];

export const metadata: Metadata = {
  title: `${page.titleBn} · ${page.title}`,
  description: page.metaDescription,
  alternates: { canonical: "/refund-policy" },
  openGraph: { title: page.titleBn, description: page.metaDescription, url: "/refund-policy" },
};

export default function Page() {
  return (
    <InfoPageView slug="refund-policy" />
  );
}
