"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import Axios from "@/utils/Axios";
import { SummeryApi } from "@/app/common/SummeryApi";
import FaqAccordion, { FaqItem } from "./UI/FaqAccordion";
import { useTranslation } from "@/i18n/useTranslation";
import { DEFAULT_FAQS } from "@/config/defaultFaqs";

// The four questions that most often stop someone from ordering, right on
// the home page; the full list lives on /faq.
const HomeFaq = () => {
    const { t } = useTranslation();
    const [faqs, setFaqs] = useState<FaqItem[]>(DEFAULT_FAQS.slice(0, 4));

    useEffect(() => {
        let cancelled = false;
        Axios({ ...SummeryApi.getFaqs, params: { surface: "FAQ_PAGE" } })
            .then((res) => {
                const fromAdmin: FaqItem[] = res.data?.success ? res.data.data || [] : [];
                if (!cancelled && fromAdmin.length > 0) setFaqs(fromAdmin.slice(0, 4));
            })
            .catch(() => { /* keep the built-in answers */ });
        return () => { cancelled = true; };
    }, []);

    return (
        <section className="bg-background py-16 px-6">
            <div className="max-w-3xl mx-auto">
                <div className="text-center mb-8">
                    <p className="text-[11px] tracking-[.2em] text-accent">{t("faq.eyebrow")}</p>
                    <h2 className="font-secondary text-3xl md:text-4xl text-title mt-3">{t("faq.title")}</h2>
                </div>
                <FaqAccordion faqs={faqs} />
                <div className="text-center mt-8">
                    <Link href="/faq" className="text-[12px] tracking-[.14em] border-b border-secondary text-secondary pb-1">
                        {t("home.allFaqsLink")} →
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default HomeFaq;
