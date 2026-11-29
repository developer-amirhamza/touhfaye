"use client";
import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { hydrateLanguage, loadLanguageFromStorage, setLanguage as setLanguageAction } from "@/redux/slices/languageSlice";
import { LanguageCode } from "./languages";
import { TRANSLATIONS, TranslationKey } from "./translations";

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

    const t = useCallback(
        (key: TranslationKey): string => TRANSLATIONS[language][key] ?? TRANSLATIONS.bn[key] ?? key,
        [language]
    );

    const setLanguage = useCallback(
        (code: LanguageCode) => dispatch(setLanguageAction(code)),
        [dispatch]
    );

    return { t, language, setLanguage };
};
