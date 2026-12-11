import type { LanguageCode } from "./languages";

// Standard Bangla → regional dialect word rules.
//
// AI best-effort approximation, NOT verified by native speakers: each map
// swaps well-documented dialect markers (pronouns, common verbs and a few
// everyday words) and leaves every other word in standard Bangla. The same
// rules generate the dialect UI dictionaries (./translations/{code}.ts) and
// convert admin-written Bangla content (product, blog, FAQ…) at display
// time, so both read the same way. To improve a dialect, edit its map here.
export type DialectCode = Exclude<LanguageCode, "bn" | "en">;

export const DIALECT_WORDS: Record<DialectCode, Record<string, string>> = {
    ctg: {
        "আমি": "আঁই", "আমার": "আঁর", "আমাদের": "আঁরার",
        "আপনি": "আন্নে", "আপনার": "আন্নের", "আপনাকে": "আন্নেরে",
        "তুমি": "তুঁই", "তোমার": "তোঁয়ার",
        "করুন": "গরেন", "দেখুন": "দেহেন", "করে": "গরি",
        "হয়েছে": "অইছে", "হচ্ছে": "অইতাছে", "যায়নি": "যায় নাই",
        "হয়": "অয়", "হবে": "অইবো", "নেই": "নাই",
        "সব": "হকল", "নতুন": "নয়া", "ভাষা": "বুলি", "ভাষায়": "বুলিয়ে",
        "অনেক": "বউত", "খুব": "বউত", "ভালো": "গম", "এখন": "এহন",
        "জন্য": "লাই", "সাথে": "লগে", "দিয়ে": "দি",
    },
    syl: {
        "আপনি": "আপনে", "আপনাকে": "আপনেরে",
        "করুন": "করইন", "দেখুন": "দেখইন", "করে": "করি",
        "হয়েছে": "অইছে", "হচ্ছে": "অইতাছে", "যায়নি": "যায় নাই",
        "হয়": "অয়", "হবে": "অইবো", "নেই": "নাই",
        "নতুন": "নয়া", "কি": "কিতা", "না": "নায়",
        "অনেক": "বাক্কা", "ভালো": "বালা", "এখন": "অখন",
        "জন্য": "লাগি", "সাথে": "লগে", "দিয়ে": "দিয়া",
    },
    nob: {
        "আমি": "আঁই", "আমার": "আঁর", "আমাদের": "আঁরার",
        "আপনি": "আফনে", "আপনার": "আফনের", "আপনাকে": "আফনেরে",
        "তুমি": "তুই", "তোমার": "তোর",
        "করুন": "গরেন", "দেখুন": "দেহেন", "করে": "করি",
        "হয়েছে": "অইছে", "হচ্ছে": "অইতাছে", "যায়নি": "যায় নাই",
        "হয়": "অয়", "হবে": "অইবো", "নেই": "নাই",
        "সব": "হগল", "নতুন": "নয়া", "ভাষা": "বুলি", "ভাষায়": "বুলিয়ে",
        "অনেক": "মেলা", "ভালো": "বালা", "এখন": "এহন",
        "জন্য": "লাই", "সাথে": "লগে", "দিয়ে": "দি",
    },
    brs: {
        "আপনি": "আফনে", "আপনার": "আফনের", "আপনাকে": "আফনেরে",
        "করুন": "করেন", "দেখুন": "দেখেন", "করে": "কইরা",
        "হয়েছে": "হইছে", "হচ্ছে": "হইতেছে", "যায়নি": "যায় নাই",
        "হবে": "হইবে", "নেই": "নাই",
        "নতুন": "নয়া", "অনেক": "মেলা", "ভালো": "ভালা", "এখন": "এহন",
        "জন্য": "লইগ্গা", "সাথে": "লগে", "দিয়ে": "দিয়া",
    },
    rkp: {
        "আমি": "মুই", "আমার": "মোর", "আমাদের": "হামার",
        "করুন": "করেন", "দেখুন": "দেখেন", "করে": "করি",
        "হয়েছে": "হইছে", "হচ্ছে": "হইতেছে", "যায়নি": "যায় নাই",
        "হবে": "হইবে", "নেই": "নাই",
        "নতুন": "নৌতুন", "অনেক": "মেলা", "এখন": "এলা",
        "জন্য": "জইন্যে", "সাথে": "সাথত", "দিয়ে": "দিয়া",
    },
};

// A run of Bengali-script letters/marks (incl. ZWJ/ZWNJ). Matching words
// this way only touches Bangla text, so HTML tags, URLs, English words and
// punctuation pass through untouched.
const BANGLA_WORD = /[ঀ-৿‌‍]+/g;

export const isDialect = (language: string): language is DialectCode =>
    Object.prototype.hasOwnProperty.call(DIALECT_WORDS, language);

const cache = new Map<string, string>();

export const toDialect = (text: string, language: LanguageCode): string => {
    if (!text || !isDialect(language)) return text;
    const key = `${language}\u0000${text}`;
    const hit = cache.get(key);
    if (hit !== undefined) return hit;
    const map = DIALECT_WORDS[language];
    const convert = (part: string) =>
        part.replace(BANGLA_WORD, (word) =>
            Object.prototype.hasOwnProperty.call(map, word) ? map[word] : word
        );
    // Rich-text content is HTML: convert only the text between tags so
    // attribute values (links, image alts used as keys…) stay intact.
    const out = text.includes("<")
        ? text.split(/(<[^>]*>)/).map((part, i) => (i % 2 ? part : convert(part))).join("")
        : convert(text);
    if (cache.size > 2000) cache.clear();
    cache.set(key, out);
    return out;
};
