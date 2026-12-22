import type { Metadata } from "next";
import InfoPageView from "../../components/info/InfoPageView";
import { INFO_PAGES } from "@/config/infoPages";

const page = INFO_PAGES["about"];

export const metadata: Metadata = {
  title: `${page.titleBn} · ${page.title}`,
  description: page.metaDescription,
  alternates: { canonical: "/about" },
  openGraph: { title: page.titleBn, description: page.metaDescription, url: "/about" },
};

export default function Page() {
  return (
    <InfoPageView slug="about" />
  );
}
