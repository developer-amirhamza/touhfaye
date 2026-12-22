import type { Metadata } from "next";
import InfoPageView from "../../components/info/InfoPageView";
import { INFO_PAGES } from "@/config/infoPages";

const page = INFO_PAGES["delivery"];

export const metadata: Metadata = {
  title: `${page.titleBn} · ${page.title}`,
  description: page.metaDescription,
  alternates: { canonical: "/delivery" },
  openGraph: { title: page.titleBn, description: page.metaDescription, url: "/delivery" },
};

export default function Page() {
  return (
    <InfoPageView slug="delivery" />
  );
}
