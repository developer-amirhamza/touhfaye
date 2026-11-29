import en from "./en";
import bn from "./bn";
import ctg from "./ctg";
import syl from "./syl";
import nob from "./nob";
import rkp from "./rkp";
import type { LanguageCode } from "../languages";

// The English dictionary's keys are the canonical shape every language
// (including the dialect placeholders) must satisfy.
export type TranslationKey = keyof typeof en;
export type TranslationDictionary = Record<TranslationKey, string>;

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
    bn,
    en,
    ctg,
    syl,
    nob,
    rkp,
};
