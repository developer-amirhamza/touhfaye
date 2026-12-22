"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Axios from '@/utils/Axios';
import { SummeryApi } from '@/app/common/SummeryApi';
import { DisplayPriceInBdt } from '@/utils/DisplayPriceInBdt';
import { discountPercent, discountSavings, getDisplayPrice } from '@/utils/PriceWithDiscount';
import { validURLConvert } from '@/utils/validURLConvart';
import FavoriteButton from './UI/FavoriteButton';
import { useTranslation } from '@/i18n/useTranslation';
import { TranslationKey } from '@/i18n/translations';

// The home page's curated collection strips — set per product from the admin
// form's "Home page collection" field (Product.collectionTag). Mirrors the
// design mock's Bestsellers/Combo Packages/New Arrivals sections, using only
// products an admin has actually tagged rather than fabricated demo picks.
// Copy keys point at the i18n dictionary (home.section.*) instead of raw
// English strings so this static chrome follows the selected language.
const SECTIONS = [
    {
        tag: 'NEW_ARRIVAL',
        eyebrowKey: 'home.section.newArrival.eyebrow' as TranslationKey,
        titleKey: 'home.section.newArrival.title' as TranslationKey,
        descKey: 'home.section.newArrival.desc' as TranslationKey,
        ctaKey: 'home.section.newArrival.cta' as TranslationKey,
        bg: '#F6F1E9',
    },
    {
        tag: 'BEST_SELLER',
        eyebrowKey: 'home.section.bestSeller.eyebrow' as TranslationKey,
        titleKey: 'home.section.bestSeller.title' as TranslationKey,
        descKey: 'home.section.bestSeller.desc' as TranslationKey,
        ctaKey: 'home.section.bestSeller.cta' as TranslationKey,
        bg: '#FBF7F0',
    },
    {
        tag: 'COMBO_PACKAGE',
        eyebrowKey: 'home.section.comboPackage.eyebrow' as TranslationKey,
        titleKey: 'home.section.comboPackage.title' as TranslationKey,
        descKey: 'home.section.comboPackage.desc' as TranslationKey,
        ctaKey: 'home.section.comboPackage.cta' as TranslationKey,
        bg: '#F6F1E9',
    },
] as const;

// Real, data-driven stand-in for the mock's "N sizes/colours available" line
// — never invented copy, unlike the mock's fixed demo text.
const variantLine = (
    p: any,
    t: ReturnType<typeof useTranslation>['t'],
    localized: ReturnType<typeof useTranslation>['localized'],
): string | null => {
    if (p.sizes?.length > 0) return `${p.sizes.length} ${t(p.sizes.length === 1 ? 'shop.sizeAvailable' : 'shop.sizesAvailable')}`;
    if (p.colors?.length > 0) return `${p.colors.length} ${t(p.colors.length === 1 ? 'shop.colourAvailable' : 'shop.coloursAvailable')}`;
    return localized(p, 'pack') || null;
};

interface FeaturedCollectionsProps {
    // Restricts which collection strips this instance renders — lets the
    // home page place New Arrivals ahead of Shop-by-category while keeping
    // Bestsellers/Combo Packages in their original spot, without fetching
    // or rendering the same tag twice.
    tags?: Array<(typeof SECTIONS)[number]['tag']>;
    // Cards per strip (the home page shows a tight row of 4).
    limit?: number;
}

const FeaturedCollections: React.FC<FeaturedCollectionsProps> = ({ tags, limit = 8 }) => {
    const { t, localized } = useTranslation();
    const [byTag, setByTag] = useState<Record<string, any[]>>({});
    const sections = tags ? SECTIONS.filter((s) => tags.includes(s.tag)) : SECTIONS;

    useEffect(() => {
        let cancelled = false;
        Promise.all(
            sections.map((s) =>
                Axios({ ...SummeryApi.searchProduct, params: { collectionTag: s.tag, limit } })
                    .then((res) => [s.tag, res.data?.success ? res.data.data : []] as const)
                    .catch(() => [s.tag, []] as const)
            )
        ).then((results) => {
            if (cancelled) return;
            setByTag(Object.fromEntries(results));
        });
        return () => { cancelled = true; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tags?.join(','), limit]);

    const sectionsWithProducts = sections.filter((s) => (byTag[s.tag]?.length ?? 0) > 0);
    if (sectionsWithProducts.length === 0) return null;

    return (
        <>
            {sectionsWithProducts.map((section) => {
                const items = byTag[section.tag];
                return (
                    <section key={section.tag} style={{ backgroundColor: section.bg }} className="py-18 px-6">
                        <div className="max-w-[1240px] mx-auto">
                            <div className="text-center max-w-[680px] mx-auto">
                                <div className="text-[11.5px] tracking-[.2em] text-title font-medium">{t(section.eyebrowKey)}</div>
                                <h2 className="font-secondary text-4xl md:text-5xl leading-[1.1] mt-4 text-title">{t(section.titleKey)}</h2>
                                <p className="text-[15px] leading-[1.8] text-foreground font-light mt-4">{t(section.descKey)}</p>
                            </div>

                            <div className="flex flex-wrap justify-center gap-6 md:gap-8 mt-11">
                                {items.map((p: any) => {
                                    const url = `/product/${validURLConvert(p.title)}_${p.id}`;
                                    const finalPrice = getDisplayPrice(p);
                                    const hasDiscount = discountSavings(p) > 0;
                                    const variant = variantLine(p, t, localized);
                                    return (
                                        <div key={p.id} className="w-[calc(50%-12px)] md:w-[calc(25%-24px)] flex flex-col items-center text-center bg-white shadow-[0_1px_2px_rgba(18,40,28,.06),0_8px_24px_rgba(18,40,28,.08)] hover:shadow-[0_2px_4px_rgba(18,40,28,.08),0_16px_36px_rgba(18,40,28,.14)] hover:-translate-y-0.5 transition-all pb-5">
                                            <div className="relative w-full aspect-square bg-primary overflow-hidden">
                                                <Link href={url} className="absolute inset-0">
                                                    {p.images?.[0] && (
                                                        <img src={p.images[0]} alt={localized(p, 'title')} className="w-full h-full object-cover" />
                                                    )}
                                                </Link>
                                                {hasDiscount && (
                                                    <span className="absolute top-3 left-3 bg-secondary text-background text-[10.5px] tracking-[.04em] font-medium px-1.75 py-1">
                                                        {t('product.percentOffBadge').replace('{percent}', String(discountPercent(p)))}
                                                    </span>
                                                )}
                                                <FavoriteButton product={p} size={20} className="absolute top-2.5 right-2.5 text-secondary" />
                                            </div>
                                            <Link href={url} className="text-[15.5px] leading-snug text-title mt-4.5 w-full px-4 line-clamp-2 min-h-[2.75em]">
                                                {localized(p, 'title')}
                                            </Link>
                                            <div className="flex gap-2.5 items-baseline justify-center mt-2 text-[15.5px] text-title">
                                                <span>{DisplayPriceInBdt(finalPrice)}</span>
                                                {hasDiscount && (
                                                    <span className="text-[#8E968C] line-through font-light">{DisplayPriceInBdt(Number(p.price))}</span>
                                                )}
                                            </div>
                                            {variant && (
                                                <div className="text-[13.5px] text-foreground font-light mt-2">{variant}</div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="flex justify-center mt-11">
                                <Link
                                    href={`/products?collectionTag=${section.tag}`}
                                    className="bg-secondary hover:bg-secondary-hover text-background px-9 py-4 text-[12.5px] tracking-[.2em] font-medium transition-colors"
                                >
                                    {t(section.ctaKey)} →
                                </Link>
                            </div>
                        </div>
                    </section>
                );
            })}
        </>
    );
};

export default FeaturedCollections;
