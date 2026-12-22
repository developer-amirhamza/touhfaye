import type { Metadata } from "next";
import InfoPageView from "../../components/info/InfoPageView";
import CorporateForm from "../../components/info/CorporateForm";
import { INFO_PAGES } from "@/config/infoPages";

const page = INFO_PAGES["corporate"];

export const metadata: Metadata = {
  title: `${page.titleBn} · ${page.title}`,
  description: page.metaDescription,
  alternates: { canonical: "/corporate" },
  openGraph: { title: page.titleBn, description: page.metaDescription, url: "/corporate" },
};

export default function Page() {
  return (
    <InfoPageView slug="corporate">
      <CorporateForm />
    </InfoPageView>
  );
}
