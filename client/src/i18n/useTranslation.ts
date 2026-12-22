"use client";
import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { hydrateLanguage, loadLanguageFromStorage, setLanguage as setLanguageAction } from "@/redux/slices/languageSlice";
import { LanguageCode } from "./languages";
import { TRANSLATIONS, TranslationKey } from "./translations";
import { toDialect } from "./dialect";

// Single reusable entry point for translated text anywhere in the app:
//   const { t, language, setLanguage } = useTranslation();
//   <span>{t("header.home")}</span>
//
// Also hydrates the persisted language preference from localStorage on
// first use, mirroring the favorites-hydration pattern already used in
// Header.tsx — safe to call this hook from multiple components at once
// since the hydration effect is a no-op once `hydrated` is true.
export const useTranslation = () => {
    const dispatch = useDispatch<AppDispatch>();
    const { language, hydrated } = useSelector((state: RootState) => state.languageSlice);

    useEffect(() => {
        if (!hydrated) dispatch(hydrateLanguage(loadLanguageFromStorage()));
    }, [hydrated, dispatch]);

    // Keep <html lang> in step with the chosen language (screen readers,
    // search engines). Every Bangla dialect is written Bangla, so "bn".
    useEffect(() => {
        document.documentElement.lang = language === "en" ? "en" : "bn";
    }, [language]);

    const t = useCallback(
        (key: TranslationKey): string => TRANSLATIONS[language][key] ?? TRANSLATIONS.bn[key] ?? key,
        [language]
    );

    const setLanguage = useCallback(
        (code: LanguageCode) => dispatch(setLanguageAction(code)),
        [dispatch]
    );

    // Every language except English renders dates with Bangla month names.
    const locale = language === "en" ? "en-GB" : "bn-BD";
    const formatDate = useCallback(
        (value: string | number | Date, opts: { time?: boolean; month?: "short" | "long" } = {}) =>
            new Date(value).toLocaleString(locale, {
                day: "numeric",
                month: opts.month ?? "short",
                year: "numeric",
                ...(opts.time ? { hour: "numeric", minute: "2-digit" } : {}),
            }),
        [locale]
    );

    // Admin-authored text (product, blog, FAQ, category…) has an optional
    // Bangla twin stored as `<field>Bn`. Every non-English language shows it
    // when present — regional dialects get it converted on the fly with the
    // same word rules as the dialect UI dictionaries — otherwise the English
    // field is shown as-is.
    const localized = useCallback(
        (obj: any, field: string): string => {
            if (!obj) return "";
            if (language !== "en") {
                const bn = obj[`${field}Bn`];
                if (typeof bn === "string" && bn.trim()) return toDialect(bn, language);
            }
            return obj[field] ?? "";
        },
        [language]
    );

    const localizedList = useCallback(
        (obj: any, field: string): string[] => {
            const bn = obj?.[`${field}Bn`];
            if (language !== "en" && Array.isArray(bn) && bn.length > 0) return bn.map((v: string) => toDialect(v, language));
            return Array.isArray(obj?.[field]) ? obj[field] : [];
        },
        [language]
    );

    return { t, language, setLanguage, formatDate, localized, localizedList };
};
