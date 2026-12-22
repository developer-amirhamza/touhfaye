"use client";
import React, { useEffect, useState } from 'react';
import { IoClose, IoTrashOutline } from "react-icons/io5";
import Link from 'next/link';
import { DisplayPriceInBdt } from '@/utils/DisplayPriceInBdt';
import { useDispatch, useSelector } from 'react-redux';
import AddToCartButton from './UI/AddToCartBtn';
import emptyCart from "@/assets/empty-cart.gif";
import Image from 'next/image';
import { AppDispatch, RootState } from '@/redux/store';
import { useRouter } from 'next/navigation';
import { deleteCartItem, fetchCart } from '@/redux/slices/cartSlice';
import Axios from '@/utils/Axios';
import { SummeryApi } from '@/app/common/SummeryApi';
import { getDisplayPrice } from '@/utils/PriceWithDiscount';
import { validURLConvert } from '@/utils/validURLConvart';
import toast from 'react-hot-toast';
import FreeDeliveryProgress from './UI/FreeDeliveryProgress';
import { motion } from 'framer-motion';
import { useTranslation } from '@/i18n/useTranslation';

interface Type {
    close: any;
}

const CartMenu: React.FC<Type> = ({ close }) => {
    const { t, localized } = useTranslation();
    const dispatch = useDispatch<AppDispatch>();
    const { cart, status } = useSelector((state: RootState) => state.cartSlice);
    const user = useSelector((state: RootState) => state.userSlice);
    const router = useRouter();

    useEffect(() => {
        if (status === "idle") {
            dispatch(fetchCart());
        }
    }, [status, dispatch]);

    // "Goes well with" — a couple of bestsellers that aren't already in the bag.
    const [suggestions, setSuggestions] = useState<any[]>([]);
    useEffect(() => {
        let cancelled = false;
        Axios({ ...SummeryApi.searchProduct, params: { collectionTag: 'BEST_SELLER', limit: 6 } })
            .then((res) => { if (!cancelled) setSuggestions(res.data?.success ? res.data.data : []); })
            .catch(() => { /* optional */ });
        return () => { cancelled = true; };
    }, []);
    const inBag = new Set((cart?.items ?? []).map((i: any) => i.product?.id));
    const upsell = suggestions.filter((p) => !inBag.has(p.id)).slice(0, 2);

    const removeItem = async (itemId: string) => {
        const result = await dispatch(deleteCartItem(itemId));
        if (deleteCartItem.fulfilled.match(result)) {
            toast.success(t('cart.itemRemoved'));
            dispatch(fetchCart());
        } else {
            toast.error((result.payload as string) || t('cart.updateFailed'));
        }
    };

    const redirectToCheckoutPage = () => {
        if (user) {
            router.push("/checkout");
            if (close) close();
        }
    };

    // Calculate totals — displayPrice is the server-resolved unit price for
    // each line (its own variant price, or the product's discount-adjusted
    // main price).
    let totalQty = 0;
    let grandTotal = 0;

    if (cart?.items?.length) {
        for (const item of cart.items) {
            const price = (item as any).displayPrice ?? item.product.price;
            totalQty += item.quantity;
            grandTotal += price * item.quantity;
        }
    }

    return (
        <motion.section onClick={close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="bg-neutral-900/90 top-0 z-1000 fixed bottom-0 left-0 right-0">
            <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", stiffness: 320, damping: 34 }}
                // Only a click on the dimmed backdrop closes the drawer.
                onClick={(e) => e.stopPropagation()}
                className="bg-primary w-full max-w-sm h-screen ml-auto flex flex-col">
                <div className="px-3 py-2 shadow-md flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-title">{t('cart.yourBag')}</h2>
                    {/* <Link href="/" className="text-2xl lg:hidden hover:bg-orange-600 border p-0.5 rounded hover:text-white text-neutral-700">
                        <IoClose />
                    </Link> */}
                    <div
                        onClick={close}
                        className="text-2xl block hover:bg-primary-hover border p-0.5 rounded hover:text-paragraph text-title"
                    >
                        <IoClose />
                    </div>
                </div>

                <div className="flex-1 overflow-y-scroll flex flex-col px-2">
                    {cart?.items?.[0] ? (
                        <div>
                            <div className="grid gap-4 overflow-y-auto p-4 flex-1">
                                {cart?.items?.map((item: any) => (
                                    <div key={item.id} className="flex w-full gap-2 bg-white rounded border-primary-hover items-center px-2 Border border justify-between">
                                        <div className="min-w-16 max-w-16 h-16 ">
                                            <img
                                                className="object-scale-down rounded-md"
                                                src={item.product?.images?.[0] || "/placeholder.png"}
                                                alt={localized(item.product, 'title')}
                                            />
                                        </div>
                                        <div className="w-full text-xs max-w-sm">
                                            <p className="text-ellipsis text-title line-clamp-2">{localized(item.product, 'title')}</p>
                                            {(item.variantLabel || item.swatchLabel) && (
                                                <p className="text-paragraph">
                                                    {[item.swatchLabel, item.variantLabel].filter(Boolean).join(' · ')}
                                                </p>
                                            )}
                                            <p className="font-semibold text-paragraph">
                                                {DisplayPriceInBdt((item as any).displayPrice ?? item.product.price)}
                                            </p>
                                        </div>
                                        <div className="flex flex-col items-end gap-1.5">
                                            <AddToCartButton data={item.product} variantLabel={item.variantLabel} swatchLabel={item.swatchLabel} />
                                            <button
                                                type="button"
                                                onClick={() => removeItem(item.id)}
                                                className="flex items-center gap-1 text-[11px] text-paragraph hover:text-red-600 transition-colors"
                                                aria-label={t('cart.remove')}
                                            >
                                                <IoTrashOutline size={13} /> {t('cart.remove')}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            {upsell.length > 0 && (
                                <div className="px-4 pb-4">
                                    <p className="text-[11px] tracking-[.16em] text-accent mb-2">{t('cart.youMayAlsoLike')}</p>
                                    <div className="grid gap-2">
                                        {upsell.map((p) => (
                                            <div key={p.id} className="flex items-center gap-2 bg-white/70 rounded border border-primary-hover px-2 py-1.5">
                                                <Link
                                                    href={`/product/${validURLConvert(p.title)}_${p.id}`}
                                                    onClick={close}
                                                    className="flex flex-1 min-w-0 items-center gap-2"
                                                >
                                                    <img src={p.images?.[0]} alt={localized(p, 'title')} className="w-11 h-11 object-cover rounded" />
                                                    <span className="min-w-0 text-xs">
                                                        <span className="block text-title line-clamp-1">{localized(p, 'title')}</span>
                                                        <span className="block text-paragraph">{DisplayPriceInBdt(getDisplayPrice(p))}</span>
                                                    </span>
                                                </Link>
                                                <AddToCartButton data={p} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex w-full flex-col items-center justify-center h-full">
                            <Image src={emptyCart} className="object-scale-down" alt={t('cart.emptyBag')} />
                            <Link
                                href="/"
                                onClick={close}
                                className="bg-secondary hover:bg-secondary-hover py-2 px-4 rounded text-background cursor-pointer font-semibold text-xl transition-colors"
                            >
                                {t('cart.shopNow')}
                            </Link>
                        </div>
                    )}
                </div>
                {cart?.items?.[0] && (
                    <div className="flex flex-col bg-primary-hover border-t-2 border-primary-hover  mx-auto mt-auto w-full">
                        <FreeDeliveryProgress subtotal={grandTotal} className="px-4 pt-3 pb-2" />
                        <div className="grid px-4 py-1  rounded">
                            <h2 className="font-semibold text-title">{t('cart.billDetails')}</h2>
                            <div className="flex items-center justify-between font-semibold">
                                <p className="text-paragraph text-sm">{t('cart.totalQuantity')}</p>
                                <p className="text-paragraph text-sm">{totalQty} {t('cart.items')}</p>
                            </div>
                            <div className="flex items-center justify-between font-semibold">
                                <p className="text-title">{t('cart.grandTotal')}</p>
                                <p className="text-title">{DisplayPriceInBdt(grandTotal)}</p>
                            </div>
                        </div>


                        <div onClick={redirectToCheckoutPage} className="flex cursor-pointer  items-center mx-auto rounded-full px-4 justify-center max-w-max gap-5 text-neutral-100 bg-secondary-hover py-3 ">
                            <div
                                className="flex items-center  justify-center gap-2"
                            >
                                <button className="cursor-pointer">{t('cart.checkout')}</button>
                                <div>{DisplayPriceInBdt(grandTotal)}</div>
                            </div>


                        </div>
                        <div className="text-paragraph mx-auto text-sm py-2 font-light">
                            {t('cart.giftWrapNote')}
                        </div>
                    </div>
                )}
            </motion.div>
        </motion.section>
    );
};

export default CartMenu;