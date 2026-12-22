"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import Axios from '@/utils/Axios';
import AxiosToastError from '@/utils/AxiosToastError';
import { SummeryApi } from '@/app/common/SummeryApi';
import { DisplayPriceInBdt } from '@/utils/DisplayPriceInBdt';
import { discountPercent, discountSavings, getDisplayPrice } from '@/utils/PriceWithDiscount';
import { validURLConvert } from '@/utils/validURLConvart';
import StarRating from '@/utils/StartRating';
import { fetchProductReviews, addReview, updateReview, deleteReview } from '@/redux/slices/reviewSlice';
import { RootState, AppDispatch } from '@/redux/store';
import FavoriteButton from '@/app/(main)/components/UI/FavoriteButton';
import FaqAccordion, { FaqItem } from '@/app/(main)/components/UI/FaqAccordion';
import { addToCart } from '@/redux/slices/cartSlice';
import { useTranslation } from '@/i18n/useTranslation';
import { FaFacebookMessenger, FaWhatsapp } from 'react-icons/fa';
import { IoCallOutline } from 'react-icons/io5';
import { DELIVERY_COST_DHAKA, DELIVERY_COST_OUTSIDE, FREE_DELIVERY_THRESHOLD, SHOP_MESSENGER_URL, SHOP_PHONE_TEL, SHOP_WHATSAPP } from '@/config/contact';
import { trackEvent } from '@/utils/metaPixel';


const ProductDetailsPage = () => {
    const { t, formatDate, localized, localizedList } = useTranslation();
    const params = useParams();
    const router = useRouter();
    // Standing gifting-policy accordion, shown on every product (not fetched).
    const infoAccordion: FaqItem[] = [
        { id: 'shipping', question: t('product.info.shippingQ'), answer: t('product.info.shippingA') },
        { id: 'returns', question: t('product.info.returnsQ'), answer: t('product.info.returnsA') },
        { id: 'giftwrap', question: t('product.info.giftwrapQ'), answer: t('product.info.giftwrapA') },
    ];
    const productSlug = params.product;
    const productId = (Array.isArray(productSlug) ? productSlug[0] : productSlug)?.split("_")?.slice(-1)[0];

    const [data, setData] = useState<any>({
        title: "",
        images: [],
        price: 0,
        discount: 0,
        description: "",
        more_details: {},
        stock: 0,
    });
    const [loading, setLoading] = useState(false);
    // Index into the combined images+videos gallery (see `media` below).
    const [mediaIndex, setMediaIndex] = useState(0);
    // Which Color/Flavor swatch is selected, or null for none/not applicable.
    // Pre-selecting the first swatch (like the SIZE variant below) also
    // swaps the main gallery photo to that swatch's own image.
    const [swatchIndex, setSwatchIndex] = useState<number | null>(null);
    // "" = the product's own base price (no variant picked/needed).
    const [selectedVariantLabel, setSelectedVariantLabel] = useState('');
    const [qty, setQty] = useState(1);
    const [addingToBag, setAddingToBag] = useState(false);

    const [faqs, setFaqs] = useState<FaqItem[]>([]);
    const [related, setRelated] = useState<any[]>([]);

    const [rating, setRating] = useState(0);
    const [reviewComment, setReviewComment] = useState("");
    const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
    const [editRating, setEditRating] = useState(0);
    const [editComment, setEditComment] = useState("");

    const dispatch = useDispatch<AppDispatch>();
    const user = useSelector((state: RootState) => state.userSlice?.user);
    const { reviews, averageRating, totalReviews, status: reviewStatus } = useSelector((state: RootState) => state.reviewSlice);

    const fetchProductDetails = async (id: string) => {
        if (!id) return;
        try {
            setLoading(true);
            const response = await Axios({
                ...SummeryApi.fetchProductDetails,
                data: { id },
            });
            if (response.data?.success) {
                const product = response.data?.data;
                setData(product);
                setSelectedVariantLabel(product?.variants?.[0]?.label ?? '');
                trackEvent('ViewContent', {
                    content_ids: [product.id],
                    content_name: product.title,
                    content_type: 'product',
                    value: Number(product.variants?.[0]?.price ?? getDisplayPrice(product)),
                });
                setSwatchIndex(response.data?.data?.swatches?.length ? 0 : null);
            }
        } catch (error) {
            AxiosToastError(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (productId) {
            fetchProductDetails(productId);
            dispatch(fetchProductReviews(productId));
        }
    }, [productId, dispatch]);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
    }, []);

    useEffect(() => {
        if (!productId) return;
        Axios({ ...SummeryApi.getFaqs, params: { surface: "PRODUCT_PAGE", productId } })
            .then((res) => {
                if (res.data?.success) setFaqs(res.data.data);
            })
            .catch(() => { /* embedded FAQs are optional — fail silently */ });
    }, [productId]);

    // "Gifts that go together" — other products in the same category.
    useEffect(() => {
        if (!data.categoryId) return;
        Axios({ ...SummeryApi.searchProduct, params: { category: data.categoryId, limit: 5 } })
            .then((res) => {
                const items = (res.data?.data || []).filter((p: any) => p.id !== productId);
                setRelated(items.slice(0, 4));
            })
            .catch(() => setRelated([]));
    }, [data.categoryId, productId]);

    // "Order now" adds to the bag and goes straight to checkout; "Add to bag"
    // stays on the page.
    const handleAddToBag = async (goToCheckout = false) => {
        if (addingToBag) return;
        setAddingToBag(true);
        try {
            const swatchName = swatchIndex !== null ? data.swatches?.[swatchIndex]?.name : undefined;
            const resultAction = await dispatch(addToCart({ productId: data.id, quantity: qty, variantLabel: selectedVariantLabel || undefined, swatchLabel: swatchName || undefined }));
            if (addToCart.fulfilled.match(resultAction)) {
                const variant = data.variants?.find((v: any) => v.label === selectedVariantLabel);
                trackEvent('AddToCart', {
                    content_ids: [data.id],
                    content_name: data.title,
                    content_type: 'product',
                    num_items: qty,
                    value: Number(variant ? variant.price : getDisplayPrice(data)) * qty,
                });
                if (goToCheckout) {
                    router.push('/checkout');
                } else {
                    toast.success(t('cart.addedToBag'));
                }
            } else {
                toast.error((resultAction.payload as string) || t('cart.addFailed'));
            }
        } finally {
            setAddingToBag(false);
        }
    };

    const handleAddReview = async () => {
        if (!user) {
            toast.error(t('product.loginToReview'));
            return;
        }
        if (rating === 0) {
            toast.error(t('product.selectRating'));
            return;
        }
        if (!reviewComment.trim()) {
            toast.error(t('product.writeComment'));
            return;
        }
        await dispatch(addReview({ productId: productId!, rating, comment: reviewComment }));
        setRating(0);
        setReviewComment("");
    };

    const startEdit = (review: any) => {
        setEditingReviewId(review.id);
        setEditRating(review.rating);
        setEditComment(review.comment || "");
    };

    const cancelEdit = () => {
        setEditingReviewId(null);
        setEditRating(0);
        setEditComment("");
    };

    const handleUpdateReview = async (reviewId: string) => {
        if (editRating === 0) {
            toast.error(t('product.selectRating'));
            return;
        }
        if (!editComment.trim()) {
            toast.error(t('product.writeComment'));
            return;
        }
        await dispatch(updateReview({ reviewId, rating: editRating, comment: editComment }));
        cancelEdit();
    };

    const handleDeleteReview = async (reviewId: string) => {
        if (window.confirm(t('product.confirmDeleteReview'))) {
            await dispatch(deleteReview(reviewId));
        }
    };

    if (loading) {
        return <div className="container mx-auto p-4">{t('common.loadingEllipsis')}</div>;
    }

    // The selected variant's own price if the product has one matching the
    // current selection, else the product's own discount-adjusted price.
    const activeVariant = data.variants?.find((v: any) => v.label === selectedVariantLabel);
    const finalPrice = activeVariant ? activeVariant.price : getDisplayPrice(data);

    // Prefilled WhatsApp message with everything the shop needs to take the order.
    const whatsappHref = (() => {
        const chosenSwatch = swatchIndex !== null ? data.swatches?.[swatchIndex]?.name : undefined;
        const option = [selectedVariantLabel, chosenSwatch].filter(Boolean).join(', ');
        const lines = [
            t('product.waGreeting'),
            `${t('product.waProduct')}: ${localized(data, 'title')}`,
            option ? `${t('product.waOption')}: ${option}` : '',
            `${t('common.qty')}: ${qty}`,
            `${t('product.waPrice')}: ${DisplayPriceInBdt(finalPrice * qty)}`,
            typeof window !== 'undefined' ? `${t('product.waLink')}: ${window.location.href}` : '',
        ].filter(Boolean);
        return `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
    })();

    // Gallery combines photos and videos into one thumbnail rail. A chosen
    // swatch's own photo takes over the main viewer regardless of which
    // thumbnail was last clicked — that's the whole point of giving each
    // Color/Flavor option its own image.
    const media: { type: 'image' | 'video'; src: string }[] = [
        ...(data.images || []).map((src: string) => ({ type: 'image' as const, src })),
        ...(data.videos || []).map((src: string) => ({ type: 'video' as const, src })),
    ];
    const selectedSwatch = swatchIndex !== null ? data.swatches?.[swatchIndex] : null;
    const activeMedia = selectedSwatch?.image
        ? { type: 'image' as const, src: selectedSwatch.image }
        : (media[mediaIndex] || media[0] || { type: 'image' as const, src: '' });

    // Specifications are built only from fields that actually have data —
    // nothing here is invented copy, unlike the design mock's fixed rows.
    const specs: { k: string; v: string }[] = [];
    if (data.absorbency) specs.push({ k: t('product.specAbsorbency'), v: localized(data, 'absorbency') });
    if (data.sizes?.length > 0) specs.push({ k: t('product.specSizes'), v: data.sizes.join(", ") });
    if (data.pack) specs.push({ k: t('product.specPack'), v: localized(data, 'pack') });
    if (data.colors?.length > 0) specs.push({ k: t('product.specColour'), v: data.colors.join(", ") });
    specs.push({ k: t('product.availability'), v: data.stock > 0 ? t('product.inStock') : t('product.outOfStock') });

    // Star distribution for the reviews section, computed from the real
    // reviews already loaded — not fabricated placeholder counts.
    const ratingBars = [5, 4, 3, 2, 1].map((star) => {
        const count = reviews.filter((r) => Math.round(r.rating) === star).length;
        const pct = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
        return { star, count, pct };
    });

    const familyLabel: string = localized(data.subcategory, 'title') || localized(data.category, 'title');
    const categoryLabel: string = localized(data.category, 'title') || t('footer.shopHeading');

    return (
        <main className="bg-background min-h-screen">
            <div className="max-w-[1240px] mx-auto px-7 pt-7 text-[10.5px] tracking-[.26em] text-accent">
                <Link href="/products" className="cursor-pointer">{t('header.shop')}</Link>
                {categoryLabel && <> / {categoryLabel.toUpperCase()}</>} / {localized(data, 'title').toUpperCase()}
            </div>

            <section className="max-w-[1240px] mx-auto px-7 pt-6.5 pb-19 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] gap-12 items-start">
                {/* Gallery */}
                <div>
                <div className={`grid ${media.length > 1 ? 'grid-cols-[62px_minmax(0,1fr)]' : 'grid-cols-1'} gap-3`}>
                    {media.length > 1 && (
                        <div className="flex flex-col gap-2.5">
                            {media.map((item, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => { setMediaIndex(idx); setSwatchIndex(null); }}
                                    aria-label={item.type === 'video' ? `${t('product.playVideo')} ${idx + 1}` : `${t('product.showImage')} ${idx + 1}`}
                                    className={`relative aspect-square bg-primary bg-cover bg-center overflow-hidden outline-offset-2 ${!selectedSwatch && idx === mediaIndex ? 'outline outline-2 outline-secondary' : ''}`}
                                    style={item.type === 'image' ? { backgroundImage: `url(${item.src})` } : undefined}
                                >
                                    {item.type === 'video' && (
                                        <>
                                            <video src={item.src} className="absolute inset-0 w-full h-full object-cover" muted playsInline />
                                            <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                                                <span className="w-5 h-5 rounded-full bg-white/90 flex items-center justify-center text-[8px] text-secondary">▶</span>
                                            </span>
                                        </>
                                    )}
                                </button>
                            ))}
                        </div>
                    )}
                    <div className="relative aspect-[4/5] bg-primary bg-cover bg-center overflow-hidden">
                        {activeMedia.src && activeMedia.type === 'image' && (
                            <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${activeMedia.src})` }} />
                        )}
                        {activeMedia.src && activeMedia.type === 'video' && (
                            <video src={activeMedia.src} controls playsInline className="absolute inset-0 w-full h-full object-cover" />
                        )}
                        {discountSavings(data) > 0 && (
                            <span className="absolute top-3.5 left-3.5 bg-secondary text-background text-sm font-semibold px-3.5 py-1.5">
                                {t('product.percentOffBadge').replace('{percent}', String(discountPercent(data)))}
                            </span>
                        )}
                    </div>
                </div>

                {localized(data, 'longDescription') && (
                    <div
                        className="mt-7 text-[#3F3A30] font-light text-[15px] leading-[1.85] [&>*+*]:mt-4.5 [&_a]:text-title [&_a]:no-underline [&_a:hover]:underline [&_h2]:font-secondary [&_h2]:text-title [&_h2]:text-xl [&_h2]:font-normal [&_h3]:font-secondary [&_h3]:text-title [&_h3]:text-lg [&_h3]:font-normal"
                        dangerouslySetInnerHTML={{ __html: localized(data, 'longDescription') }}
                    />
                )}
                </div>

                {/* Info */}
                <div>
                    {familyLabel && (
                        <div className="text-[10.5px] tracking-[.24em] text-accent">{familyLabel.toUpperCase()}</div>
                    )}
                    <h1 className="font-secondary text-4xl leading-[1.12] mt-3 text-title font-normal">{localized(data, 'title')}</h1>

                    {totalReviews > 0 && (
                        <div
                            role="button"
                            tabIndex={0}
                            onClick={() => document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' })}
                            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' })}
                            className="flex items-center gap-2.5 mt-3.5 cursor-pointer w-fit"
                        >
                            <StarRating rating={averageRating} readOnly size={16} />
                            <span className="text-paragraph text-[13px] font-light">{averageRating.toFixed(1)} · {totalReviews} {t('product.reviewsSuffix')}</span>
                        </div>
                    )}

                    <div className="flex items-baseline gap-3.5 mt-3.5 flex-wrap">
                        <div className="text-2xl text-title">{DisplayPriceInBdt(finalPrice)}</div>
                        {data.pack && <div className="text-xs text-accent font-light">{localized(data, 'pack')}</div>}
                    </div>
                    {data.pricingNotes && (
                        <p className="text-sm text-paragraph mt-1">{localized(data, 'pricingNotes')}</p>
                    )}

                    {localized(data, 'description') && (
                        <p className="text-[15px] leading-[1.8] text-paragraph font-light max-w-[46ch] mt-5.5">{localized(data, 'description')}</p>
                    )}

                    {localizedList(data, 'keyFeatures').length > 0 && (
                        <div className="flex flex-col gap-2 mt-4">
                            {localizedList(data, 'keyFeatures').map((feature: string, idx: number) => (
                                <div key={idx} className="flex gap-2.5 text-[13.5px] text-paragraph font-light leading-snug">
                                    <span className="text-secondary shrink-0">✓</span>
                                    {feature}
                                </div>
                            ))}
                        </div>
                    )}

                    {specs.length > 0 && (
                        <div className="flex gap-6 mt-6.5 py-4.5 border-t border-b border-primary-hover flex-wrap">
                            {specs.map((row) => (
                                <div key={row.k}>
                                    <div className="text-[9.5px] tracking-[.18em] text-accent">{row.k.toUpperCase()}</div>
                                    <div className="text-sm mt-1.5 font-light text-title">{row.v}</div>
                                </div>
                            ))}
                        </div>
                    )}

                    {data.swatches?.length > 0 && (
                        <div className="mt-6">
                            <div className="text-[11px] tracking-[.2em] text-title">
                                {(localized(data, 'swatchLabel') || t('product.optionLabel')).toUpperCase()}
                                {selectedSwatch && <span className="text-accent font-light normal-case tracking-normal"> — {selectedSwatch.name}</span>}
                            </div>
                            <div className="flex gap-2.5 mt-3 flex-wrap">
                                {data.swatches.map((swatch: { name: string; image: string }, idx: number) => (
                                    <button
                                        key={swatch.name + idx}
                                        onClick={() => setSwatchIndex(idx)}
                                        aria-label={swatch.name}
                                        title={swatch.name}
                                        className={`w-14 h-14 rounded-full overflow-hidden bg-primary bg-cover bg-center outline-offset-2 transition-shadow ${swatchIndex === idx ? 'outline outline-2 outline-secondary' : 'outline outline-1 outline-primary-hover'}`}
                                        style={{ backgroundImage: `url(${swatch.image})` }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {data.variants?.length > 0 ? (
                        <div className="mt-6">
                            {/* Variants can be sizes, scents or sets — the heading stays neutral. */}
                            <div className="text-[11px] tracking-[.2em] text-title">{t('product.chooseOption')}</div>
                            <div className="flex gap-2.5 mt-3 flex-wrap">
                                {data.variants.map((variant: any) => (
                                    <button
                                        key={variant.label}
                                        onClick={() => setSelectedVariantLabel(variant.label)}
                                        className={`border px-4.5 py-3 min-w-23 text-left transition-colors ${selectedVariantLabel === variant.label ? 'bg-secondary text-background border-secondary' : 'bg-transparent text-title border-primary-hover hover:border-secondary'}`}
                                    >
                                        <div className="text-[13.5px]">{variant.label}</div>
                                        <div className={`text-[11px] mt-0.5 ${selectedVariantLabel === variant.label ? 'text-background/70' : 'text-accent'}`}>
                                            {DisplayPriceInBdt(variant.price)}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : data.sizes?.length > 0 && (
                        <div className="mt-6">
                            <div className="text-[11px] tracking-[.2em] text-title">{t('product.size')}</div>
                            <div className="flex gap-2.5 mt-3 flex-wrap">
                                {data.sizes.map((size: string) => (
                                    <div key={size} className="border px-4.5 py-3 min-w-23 text-left bg-transparent text-title border-primary-hover">
                                        <div className="text-[13.5px]">{size}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="flex gap-3 mt-6.5 flex-wrap">
                        {data.stock === 0 ? (
                            <p className="text-red-600 font-semibold">{t('product.outOfStock')}</p>
                        ) : (
                            <>
                                <div className="flex items-center border border-[#BDB29A]">
                                    <button
                                        type="button"
                                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                                        className="w-10.5 h-12.5 flex items-center justify-center text-paragraph text-base"
                                        aria-label={t('product.decreaseQty')}
                                    >
                                        −
                                    </button>
                                    <span className="w-8 text-center text-sm">{qty}</span>
                                    <button
                                        type="button"
                                        onClick={() => setQty((q) => q + 1)}
                                        className="w-10.5 h-12.5 flex items-center justify-center text-paragraph text-base"
                                        aria-label={t('product.increaseQty')}
                                    >
                                        +
                                    </button>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleAddToBag(true)}
                                    disabled={addingToBag}
                                    className="flex-1 min-w-55 h-12.5 bg-secondary hover:bg-secondary-hover text-background flex items-center justify-center text-[13px] tracking-[.08em] transition-colors disabled:opacity-70"
                                >
                                    {addingToBag ? t('product.adding') : `${t('product.buyNow')} — ${DisplayPriceInBdt(finalPrice * qty)}`}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleAddToBag(false)}
                                    disabled={addingToBag}
                                    className="w-full h-12 border border-secondary text-secondary hover:bg-secondary/10 flex items-center justify-center text-[12.5px] tracking-[.08em] transition-colors disabled:opacity-70"
                                >
                                    {t('product.addToBag')}
                                </button>
                            </>
                        )}
                    </div>
                    <div className="grid grid-cols-3 gap-2.5 mt-3">
                        <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-12.5 px-2 py-2 bg-[#25D366] hover:bg-[#1EBE5A] text-white flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-[12px] sm:text-[13px] font-medium leading-tight transition-colors text-center"
                        >
                            <FaWhatsapp size={20} className="shrink-0" />
                            {t('product.orderOnWhatsapp')}
                        </a>
                        <a
                            href={SHOP_MESSENGER_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-12.5 px-2 py-2 bg-[#0866FF] hover:bg-[#0756d6] text-white flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-[12px] sm:text-[13px] font-medium leading-tight transition-colors text-center"
                        >
                            <FaFacebookMessenger size={18} className="shrink-0" />
                            {t('product.orderOnMessenger')}
                        </a>
                        <a
                            href={`tel:${SHOP_PHONE_TEL}`}
                            className="min-h-12.5 px-2 py-2 bg-accent hover:opacity-90 text-white flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-[12px] sm:text-[13px] font-medium leading-tight transition-colors text-center"
                        >
                            <IoCallOutline size={19} className="shrink-0" />
                            {t('product.callForOrder')}
                        </a>
                    </div>

                    {/* Delivery terms — same constants the checkout charges with. */}
                    <ul className="mt-4 border border-primary-hover bg-white/60 px-4 py-3.5 flex flex-col gap-1.5 text-[13px] text-paragraph font-light">
                        <li>🚚 {t('product.deliveryDhaka').replace('{price}', DisplayPriceInBdt(DELIVERY_COST_DHAKA))}</li>
                        <li>📦 {t('product.deliveryOutside').replace('{price}', DisplayPriceInBdt(DELIVERY_COST_OUTSIDE))}</li>
                        <li>💵 {t('product.codFreeWrap')}</li>
                        <li className="text-secondary font-normal">🎁 {t('product.freeDeliveryOver').replace('{amount}', DisplayPriceInBdt(FREE_DELIVERY_THRESHOLD))}</li>
                    </ul>

                    <div className="mt-7.5 border-t border-primary-hover pt-5">
                        <FaqAccordion faqs={infoAccordion} />
                    </div>
                </div>
            </section>

            {/* Trust strip */}
            <section className="bg-secondary text-[#E9DFC6] py-11 px-7">
                <div className="max-w-[1240px] mx-auto grid grid-cols-2 md:grid-cols-4 gap-7">
                    {[
                        { title: t('home.trust.item1Title'), note: t('product.trust.smallBatches') },
                        { title: t('product.trust.giftReady'), note: t('product.trust.wrapCardFree') },
                        { title: t('home.trust.item3Title'), note: t('product.trust.nationwide') },
                        { title: t('product.trust.returns7'), note: t('product.trust.unusedItems') },
                    ].map((item) => (
                        <div key={item.title}>
                            <div className="font-secondary text-[26px] text-accent-light">{item.title}</div>
                            <div className="text-[11px] tracking-[.18em] mt-2 text-[#A79E85]">{item.note}</div>
                        </div>
                    ))}
                </div>
            </section>

            <div className="max-w-[1240px] mx-auto px-7">
                <div id="reviews" className="mt-14 max-w-3xl scroll-mt-24">
                    <div className="flex items-center gap-9 flex-wrap mb-8">
                        <div>
                            <div className="font-secondary text-5xl leading-none text-title">{averageRating.toFixed(1)}</div>
                            <div className="mt-2"><StarRating rating={averageRating} readOnly size={18} /></div>
                            <div className="text-sm text-paragraph mt-1.5">{totalReviews} {t('product.verifiedReviews')}</div>
                        </div>
                        <div className="flex-1 min-w-60 flex flex-col gap-1.5">
                            {ratingBars.map((b) => (
                                <div key={b.star} className="flex items-center gap-3 text-sm text-paragraph">
                                    <span className="w-12 whitespace-nowrap">{b.star} {t('product.starLabel')}</span>
                                    <span className="flex-1 h-2 rounded-full bg-primary-hover overflow-hidden">
                                        <span className="block h-full rounded-full bg-secondary" style={{ width: `${b.pct}%` }} />
                                    </span>
                                    <span className="w-8 text-right">{b.count}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        {user ? (
                            <div className="bg-white border border-primary-hover rounded-2xl p-6 mb-6">
                                <h3 className="font-semibold text-text-hover mb-3">{editingReviewId ? t('product.editYourReview') : t('product.writeAReview')}</h3>
                                <div className="mb-3">
                                    <StarRating
                                        rating={editingReviewId ? editRating : rating}
                                        handleRatingChange={editingReviewId ? setEditRating : setRating}
                                    />
                                </div>
                                <textarea
                                    rows={3}
                                    className="w-full border border-primary-hover rounded-lg p-3 mb-3 outline-none focus:border-secondary"
                                    placeholder={t('product.reviewPlaceholder')}
                                    value={editingReviewId ? editComment : reviewComment}
                                    onChange={(e) => editingReviewId ? setEditComment(e.target.value) : setReviewComment(e.target.value)}
                                />
                                <div className="flex gap-2">
                                    {editingReviewId ? (
                                        <>
                                            <button onClick={() => handleUpdateReview(editingReviewId)} className="bg-secondary hover:bg-secondary-hover text-background px-4 py-2 rounded-full text-sm font-semibold transition-colors">{t('product.update')}</button>
                                            <button onClick={cancelEdit} className="bg-primary-hover px-4 py-2 rounded-full text-sm font-semibold">{t('product.cancel')}</button>
                                        </>
                                    ) : (
                                        <button onClick={handleAddReview} className="bg-secondary hover:bg-secondary-hover text-background px-5 py-2 rounded-full text-sm font-semibold transition-colors">{t('product.submitReview')}</button>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <p className="text-sm text-text mb-6">{t('product.pleaseLoginPrefix')} <a href="/signin" className="text-secondary font-semibold hover:underline">{t('product.loginLink')}</a> {t('product.loginSuffix')}</p>
                        )}

                        {reviewStatus === 'loading' && <p className="text-text">{t('product.loadingReviews')}</p>}
                        {reviews.length === 0 && reviewStatus !== 'loading' && (
                            <p className="text-text">{t('product.noReviews')}</p>
                        )}

                        <div className="flex flex-col gap-4">
                            {reviews.map((review) => (
                                <div key={review.id} className="bg-white border border-primary-hover rounded-2xl p-5">
                                    <div className="flex justify-between items-start gap-4 flex-wrap">
                                        <div>
                                            <StarRating rating={review.rating} readOnly size={16} />
                                            <p className="text-sm text-text mt-1">{formatDate(review.createdAt)}</p>
                                        </div>
                                        {user && (String(user.id) === review.userId || user.role === 'ADMIN') && !editingReviewId && (
                                            <div className="flex gap-3 text-sm">
                                                <button onClick={() => startEdit(review)} className="text-secondary font-semibold hover:underline">{t('product.edit')}</button>
                                                <button onClick={() => handleDeleteReview(review.id)} className="text-red-600 font-semibold hover:underline">{t('product.delete')}</button>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                                        <b className="text-text-hover">{review.user.name}</b>
                                    </div>
                                    <p className="text-text leading-relaxed mt-2">{review.comment}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {faqs.length > 0 && (
                    <div className="border-t border-primary-hover mt-12 pt-8 max-w-3xl">
                        <h2 className="font-secondary text-2xl text-text-hover mb-5">{t('faq.eyebrow')}</h2>
                        <FaqAccordion faqs={faqs} />
                    </div>
                )}

                {related.length > 0 && (
                    <div className="border-t border-primary-hover mt-14 pt-10 pb-8">
                        <div className="flex justify-between items-baseline gap-5 flex-wrap mb-6">
                            <h2 className="font-secondary text-2xl text-title">{t('product.relatedHeading')}</h2>
                            <Link href="/products" className="text-[11px] tracking-[.16em] border-b border-secondary text-secondary pb-1">
                                {t('product.viewAll')}
                            </Link>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            {related.map((p: any) => {
                                const rUrl = `/product/${validURLConvert(p.title)}_${p.id}`;
                                return (
                                    <div key={p.id} className="group">
                                        <div className="relative aspect-square bg-primary overflow-hidden">
                                            <Link href={rUrl} className="absolute inset-0">
                                                {p.images?.[0] && (
                                                    <img src={p.images[0]} alt={localized(p, 'title')} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                                )}
                                            </Link>
                                            <FavoriteButton
                                                product={p}
                                                size={15}
                                                className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/94 hover:bg-white flex items-center justify-center text-secondary shadow-sm transition-colors"
                                            />
                                        </div>
                                        <Link href={rUrl} className="flex justify-between gap-3 mt-3 items-baseline">
                                            <span className="font-secondary text-[15px] text-title leading-snug line-clamp-1">{localized(p, 'title')}</span>
                                            <span className="text-[13px] text-paragraph whitespace-nowrap">{DisplayPriceInBdt(getDisplayPrice(p))}</span>
                                        </Link>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
};

export default ProductDetailsPage;
