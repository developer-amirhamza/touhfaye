// Supported languages for the regional language selector.
// `code` is the persisted value (see languageSlice.ts) and the key used to
// look up a dictionary in translations/index.ts. `nativeName` is what's
// shown in the selector itself; `englishName` is a secondary label only.
export interface LanguageOption {
    code: LanguageCode;
    nativeName: string;
    englishName: string;
    // Dialects without a native-speaker-reviewed dictionary yet use an
    // AI best-effort approximation instead (see the header comment in each
    // of translations/{ctg,syl,nob,rkp,brs}.ts) rather than fabricated text
    // presented as verified. This flag lets the UI mark them as such.
    reviewed: boolean;
}

export type LanguageCode = "bn" | "en" | "ctg" | "syl" | "nob" | "rkp" | "brs";

export const DEFAULT_LANGUAGE: LanguageCode = "bn";

export const LANGUAGES: LanguageOption[] = [
    { code: "bn", nativeName: "বাংলা", englishName: "Bangla", reviewed: true },
    { code: "en", nativeName: "English", englishName: "English", reviewed: true },
    { code: "ctg", nativeName: "চাটগাঁইয়া", englishName: "Chittagonian", reviewed: false },
    { code: "syl", nativeName: "সিলেটি", englishName: "Sylheti", reviewed: false },
    { code: "nob", nativeName: "নোয়াখাইল্লা", englishName: "Noakhali", reviewed: false },
    { code: "rkp", nativeName: "রংপুরী", englishName: "Rangpuri", reviewed: false },
    { code: "brs", nativeName: "বরিশাইল্লা", englishName: "Barisal", reviewed: false },
];

export const isLanguageCode = (value: unknown): value is LanguageCode =>
    typeof value === "string" && LANGUAGES.some((l) => l.code === value);
