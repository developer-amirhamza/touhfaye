"use client";
import { useEffect, useMemo, useState } from "react";
import Axios from "@/utils/Axios";
import { SummeryApi } from "@/app/common/SummeryApi";
import AxiosToastError from "@/utils/AxiosToastError";
import Loader from "@/app/(main)/components/UI/Loader";
import Breadcrumb from "@/app/(main)/components/UI/Breadcrumb";
import FaqAccordion, { FaqItem } from "@/app/(main)/components/UI/FaqAccordion";
import { useTranslation } from "@/i18n/useTranslation";
import { DEFAULT_FAQS } from "@/config/defaultFaqs";

export default function FaqPage() {
  const { t } = useTranslation();
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<string | null>(null);

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const res = await Axios({ ...SummeryApi.getFaqs, params: { surface: "FAQ_PAGE" } });
        // Fall back to the built-in answers until FAQs are added in admin.
        const fromAdmin: FaqItem[] = res.data?.success ? res.data.data || [] : [];
        setFaqs(fromAdmin.length > 0 ? fromAdmin : DEFAULT_FAQS);
      } catch (error) {
        AxiosToastError(error);
        setFaqs(DEFAULT_FAQS);
      } finally {
        setLoading(false);
      }
    };
    fetchFaqs();
  }, []);

  // Every category actually in use, derived from the fetched FAQs
  // themselves — there's no separate taxonomy to keep in sync.
  const categories = useMemo(
    () => Array.from(new Set(faqs.map((f) => f.category).filter(Boolean))) as string[],
    [faqs]
  );
  const visibleFaqs = category ? faqs.filter((f) => f.category === category) : faqs;

  return (
    <section className="w-full bg-background py-14 lg:py-20">
      <div className="container mx-auto px-6 max-w-3xl">
        <Breadcrumb items={[{ label: t('common.homeBreadcrumb'), href: "/" }, { label: t('header.faq') }]} />

        <div className="text-center mt-6 mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-secondary mb-3">
            {t('faq.eyebrow')}
          </p>
          <h1 className="font-secondary text-3xl md:text-4xl text-text-hover mb-4">
            {t('faq.title')}
          </h1>
          <p className="text-text text-sm md:text-base leading-relaxed">
            {t('faq.subtitle')}
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader />
          </div>
        ) : faqs.length === 0 ? (
          <p className="text-center text-text py-12">
            {t('faq.comingSoon')}{" "}
            <a href="/contact-us" className="text-secondary font-semibold underline underline-offset-2">
              {t('faq.getInTouch')}
            </a>{" "}
            {t('faq.answerDirectly')}
          </p>
        ) : (
          <>
            {categories.length > 0 && (
              <div className="flex gap-2.5 flex-wrap justify-center mb-8">
                <button
                  onClick={() => setCategory(null)}
                  className={`font-semibold rounded-full px-5 py-2 text-sm border transition-colors ${
                    category === null
                      ? "bg-secondary text-background border-secondary"
                      : "bg-white text-text-hover border-primary-hover hover:border-secondary"
                  }`}
                >
                  {t('shop.all')}
                </button>
                {categories.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCategory(c)}
                    className={`font-semibold rounded-full px-5 py-2 text-sm border transition-colors ${
                      category === c
                        ? "bg-secondary text-background border-secondary"
                        : "bg-white text-text-hover border-primary-hover hover:border-secondary"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}
            <FaqAccordion faqs={visibleFaqs} />
          </>
        )}
      </div>
    </section>
  );
}
