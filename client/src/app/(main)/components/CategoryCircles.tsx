"use client";
import React from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { useTranslation } from '@/i18n/useTranslation';

const CategoryCircles = () => {
    const { t, localized } = useTranslation();
    const { categories } = useSelector((state: RootState) => state.categorySlice);

    if (categories.length === 0) return null;

    return (
        <section className="container mx-auto px-6 pt-16 pb-2">
            <div className="flex justify-between items-baseline gap-5 flex-wrap mb-7">
                <h2 className="font-secondary text-3xl text-title">{t('home.shopByCategory')}</h2>
                <Link href="/products" className="text-[11px] tracking-[.16em] border-b border-secondary text-secondary pb-1">
                    {t('home.allProductsLink')}
                </Link>
            </div>
            <div className="flex flex-wrap justify-center gap-6">
                {categories.map((cat) => (
                    <Link
                        key={cat.id}
                        href={`/products?category=${cat.id}`}
                        className="flex flex-col items-center text-center w-[calc(50%-12px)] sm:w-[calc(33.333%-16px)] md:w-[calc(25%-18px)] max-w-60 group"
                    >
                        <div className="w-full aspect-square rounded-full overflow-hidden border border-primary-hover p-2 bg-background">
                            <div
                                className="w-full h-full rounded-full bg-primary bg-cover bg-center transition-transform group-hover:scale-105"
                                style={cat.image ? { backgroundImage: `url(${cat.image})` } : undefined}
                            />
                        </div>
                        <div className="font-secondary text-lg text-title mt-4">{localized(cat, 'title')}</div>
                        {/* Counts only live, active products (server-side); an empty
                            category shows no "0 products" line. */}
                        {(cat.products?.length ?? 0) > 0 && (
                            <div className="text-[12px] text-accent font-light mt-1.5">
                                {cat.products!.length} {t('home.productsSuffix')}
                            </div>
                        )}
                    </Link>
                ))}
            </div>
        </section>
    );
};

export default CategoryCircles;
