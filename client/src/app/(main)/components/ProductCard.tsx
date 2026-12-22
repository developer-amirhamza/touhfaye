"use client"
import React from 'react';
import { useRouter } from 'next/navigation';

import { DisplayPriceInBdt } from '@/utils/DisplayPriceInBdt';
import { discountPercent, discountSavings, getDisplayPrice } from '@/utils/PriceWithDiscount';
import { validURLConvert } from '@/utils/validURLConvart';
import AddToCartButton from './UI/AddToCartBtn';
import FavoriteButton from './UI/FavoriteButton';
import StarRating from '@/utils/StartRating';
import { useTranslation } from '@/i18n/useTranslation';


interface Type { data: any }

const ProductCard: React.FC<Type> = ({ data }) => {
    const { t, localized } = useTranslation();
    const router = useRouter();
    const url = `/product/${validURLConvert(data.title)}_${data.id}`;

    const discount = Number(data?.discount ?? 0);
    const finalPrice = getDisplayPrice(data);
    const hasDiscount = discountSavings(data) > 0;
    const isBestseller = data?.isFeatured;
    const isSale = hasDiscount;
    // Per-product review summary from the listing API; no stars until a
    // product actually has reviews.
    const reviewCount = Number(data?.reviewCount ?? 0);
    const averageRating = Number(data?.averageRating ?? 0);

    return (
        <div
            onClick={() => router.push(url)}
            className="group flex flex-col bg-white rounded-[18px] hover:scale-[1.02] transition-all shadow-lg hover:shadow-2xl overflow-hidden cursor-pointer   duration-300"
        >
            {/* Image */}
            <div className="relative bg-[#d6cdc4] overflow-hidden" style={{ aspectRatio: '3/3.5' }}>
                <img
                    src={data?.images?.[0]}
                    alt={localized(data, 'title')}
                    className="w-full h-full object-center group-hover:scale-[1.05] transition-transform duration-500"
                />

                {/* Badge pills — top left */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                    {isSale && (
                        <span className="px-2.5 py-0.75 rounded-full bg-white/90 text-gray-800 text-[11px] font-semibold leading-none shadow-sm">
                            {t('product.percentOffBadge').replace('{percent}', String(discountPercent(data)))}
                        </span>
                    )}
                    {isBestseller && (
                        <span className="px-2.5 py-0.75 rounded-full bg-white/90 text-gray-800 text-[11px] font-semibold leading-none shadow-sm">
                            {t('product.bestseller')}
                        </span>
                    )}
                </div>

                <FavoriteButton
                    product={data}
                    size={16}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center text-secondary shadow-sm transition-colors"
                />
            </div>

            {/* Content */}
            <div className="flex flex-col p-4 gap-0.5">
                {localized(data, 'absorbency') && (
                    <span className="self-start bg-primary text-secondary text-[11px] font-semibold rounded-full px-2.5 py-1 mb-1">
                        {localized(data, 'absorbency')}
                    </span>
                )}
                <h3 className="text-[14px] font-semibold text-secondary leading-snug line-clamp-2">
                    {localized(data, 'title')}
                </h3>

                {/* {data?.description && (
                    <p className="text-[12px] text-gray-400 line-clamp-1 mt-0.5">
                        {data.description}
                    </p>
                )} */}
                {reviewCount > 0 && (
                    <div className="flex gap-2 items-center mt-2">
                        <StarRating rating={averageRating} size={16} />
                        <span className="text-sm text-orange-500">{averageRating.toFixed(1)} ({reviewCount})</span>
                    </div>
                )}
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2 mt-2">
                        <span className="text-[14px] font-bold text-gray-900">
                            {DisplayPriceInBdt(finalPrice)}
                        </span>
                        {/* {hasDiscount && (
                            <span className="text-[13px] text-gray-400 line-through">
                                {DisplayPriceInBdt(Number(data?.price ?? 0))}
                            </span>
                        )} */}
                        {localized(data, 'pack') && (
                            <span className="text-[11px] text-gray-400">{localized(data, 'pack')}</span>
                        )}
                    </div>
                    <AddToCartButton data={data} />
                </div>
            </div>
        </div>
    );
};

export default ProductCard;