"use client";
import React from "react";
import { FaFacebookMessenger, FaWhatsapp } from "react-icons/fa";
import Breadcrumb from "../UI/Breadcrumb";
import { useTranslation } from "@/i18n/useTranslation";
import { INFO_PAGES, InfoPageSlug } from "@/config/infoPages";
import { SHOP_MESSENGER_URL, SHOP_WHATSAPP_URL } from "@/config/contact";

// Renders one of the static information pages from config/infoPages.ts in
// the selected language. `children` is shown after the text (e.g. the
// corporate request form).
const InfoPageView = ({ slug, children }: { slug: InfoPageSlug; children?: React.ReactNode }) => {
    const { t, localized, localizedList, formatDate } = useTranslation();
    const page = INFO_PAGES[slug];

    return (
        <section className="w-full bg-background py-14 lg:py-20">
            <div className="container mx-auto px-6 max-w-3xl">
                <Breadcrumb items={[{ label: t("common.homeBreadcrumb"), href: "/" }, { label: localized(page, "title") }]} />

                <header className="mt-6 mb-10">
                    <h1 className="font-secondary text-3xl md:text-4xl text-title leading-tight">{localized(page, "title")}</h1>
                    <p className="text-[16px] leading-relaxed text-paragraph font-light mt-4">{localized(page, "intro")}</p>
                    {page.updated && (
                        <p className="text-xs text-accent mt-3">
                            {t("info.lastUpdated")}: {formatDate(page.updated, { month: "long" })}
                        </p>
                    )}
                </header>

                <div className="flex flex-col gap-9">
                    {page.sections.map((section, i) => {
                        const paragraphs = localizedList(section, "paragraphs");
                        return (
                            <div key={i}>
                                {section.heading && (
                                    <h2 className="font-secondary text-2xl text-title mb-3">{localized(section, "heading")}</h2>
                                )}
                                {paragraphs.length > 1 ? (
                                    <ul className="flex flex-col gap-2 list-disc pl-5 marker:text-accent">
                                        {paragraphs.map((p, j) => (
                                            <li key={j} className="text-[15px] leading-[1.85] text-paragraph font-light">{p}</li>
                                        ))}
                                    </ul>
                                ) : (
                                    paragraphs.map((p, j) => (
                                        <p key={j} className="text-[15px] leading-[1.85] text-paragraph font-light">{p}</p>
                                    ))
                                )}
                            </div>
                        );
                    })}
                </div>

                {children}

                <div className="mt-12 border-t border-primary-hover pt-6 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                    <p className="text-sm text-paragraph font-light">{t("info.stillQuestions")}</p>
                    <div className="flex gap-2.5">
                        <a href={SHOP_MESSENGER_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-secondary text-secondary hover:bg-secondary/10 px-4 py-2 text-sm transition-colors">
                            <FaFacebookMessenger size={15} /> {t("contact.messenger")}
                        </a>
                        <a href={SHOP_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-secondary text-secondary hover:bg-secondary/10 px-4 py-2 text-sm transition-colors">
                            <FaWhatsapp size={15} /> {t("contact.whatsapp")}
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default InfoPageView;
