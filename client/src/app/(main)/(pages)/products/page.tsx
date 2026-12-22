"use client";
import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchCategories } from '@/redux/slices/categorySlice';
import { fetchSubcategoriesByCategory } from '@/redux/slices/subcategorySlice';
import Axios from '@/utils/Axios';
import { SummeryApi } from '@/app/common/SummeryApi';
import AxiosToastError from '@/utils/AxiosToastError';
import InfiniteScroll from 'react-infinite-scroll-component';
import Link from 'next/link';
import { DisplayPriceInBdt } from '@/utils/DisplayPriceInBdt';
import { discountPercent, discountSavings, getDisplayPrice } from '@/utils/PriceWithDiscount';
import { validURLConvert } from '@/utils/validURLConvart';
import AddToCartButton from '../../components/UI/AddToCartBtn';
import FavoriteButton from '../../components/UI/FavoriteButton';
import Loader from '../../components/UI/Loader';
import Breadcrumb from '../../components/UI/Breadcrumb';
import FaqAccordion, { FaqItem } from '../../components/UI/FaqAccordion';
import { useTranslation } from '@/i18n/useTranslation';
import { TranslationKey } from '@/i18n/translations';

interface Product {
    id: string;
    title: string;
    description?: string;
    price: number;
    images: string[];
    discount: number;
    stock: number;
    sizes?: string[];
    pack?: string | null;
    absorbency?: string | null;
    isFeatured?: boolean;
    category?: { id: string; title: string; slug: string };
}

const SORTS: { value: string; labelKey: TranslationKey }[] = [
    { value: 'newest', labelKey: 'shop.sortNewest' },
    { value: 'price_asc', labelKey: 'shop.sortPriceAsc' },
    { value: 'price_desc', labelKey: 'shop.sortPriceDesc' },
];

const ProductsContent = () => {
    const { t: translate, localized } = useTranslation();
    const searchParams = useSearchParams();
    const router = useRouter();
    const dispatch = useDispatch<AppDispatch>();
    const { categories } = useSelector((state: RootState) => state.categorySlice);
    const { subcategories } = useSelector((state: RootState) => state.subcategorySlice);

    // Filter values live in the URL, same as before — shareable/back-button-safe.
    const textSearch = searchParams.get('q') || '';
    const categoryId = searchParams.get('category') || '';
    const subcategoryId = searchParams.get('subcategory') || '';
    const absorbency = searchParams.get('absorbency') || '';
    const inStockOnly = searchParams.get('inStock') === 'true';
    const maxPrice = searchParams.get('maxPrice') || '';
    const collectionTag = searchParams.get('collectionTag') || '';
    const sort = searchParams.get('sort') || 'newest';

    const PRICE_CEILING = 3000;

    const [products, setProducts] = useState<Product[]>([]);
    // Starts true: the first paint is the skeleton, not "0 products / nothing matches".
    const [loading, setLoading] = useState(true);
    const [totalCount, setTotalCount] = useState<number | null>(null);
    const [page, setPage] = useState(1);
    const [totalPage, setTotalPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    // There's no dedicated absorbency taxonomy (unlike Category), so the real
    // option list is derived from the catalog itself — same approach used for
    // the blog page's category tabs.
    const [absorbencyOptions, setAbsorbencyOptions] = useState<string[]>([]);
    const [faqs, setFaqs] = useState<FaqItem[]>([]);

    const loadingArrayCard = new Array(9).fill(null);

    useEffect(() => {
        Axios({ ...SummeryApi.getFaqs, params: { surface: 'PRODUCT_LIST' } })
            .then((res) => {
                if (res.data?.success) setFaqs(res.data.data);
            })
            .catch(() => { /* embedded FAQs are optional — fail silently */ });
    }, []);

    useEffect(() => {
        if (categories.length === 0) {
            dispatch(fetchCategories());
        }
    }, [dispatch, categories.length]);

    // The "Collection" (subcategory) filter only makes sense drilled into a
    // single category — refetch whenever the chosen category changes.
    useEffect(() => {
        if (categoryId) {
            dispatch(fetchSubcategoriesByCategory(categoryId));
        }
    }, [dispatch, categoryId]);

    useEffect(() => {
        Axios({ ...SummeryApi.searchProduct, params: { page: 1, limit: 200 } })
            .then((res) => {
                const values = new Set<string>();
                (res.data?.data || []).forEach((p: Product) => {
                    if (p.absorbency) values.add(p.absorbency);
                });
                setAbsorbencyOptions(Array.from(values).sort());
            })
            .catch(() => {});
    }, []);

    // Single source of truth for the product list — category, absorbency,
    // stock and sort all flow through the same real search endpoint as text search.
    const fetchProducts = useCallback(async () => {
        setLoading(true);
        try {
            const params: any = { page, limit: 20 };
            if (textSearch) params.q = textSearch;
            if (categoryId) params.category = categoryId;
            if (subcategoryId) params.subcategory = subcategoryId;
            if (absorbency) params.absorbency = absorbency;
            if (inStockOnly) params.inStock = 'true';
            if (maxPrice) params.maxPrice = maxPrice;
            if (collectionTag) params.collectionTag = collectionTag;
            if (sort) params.sort = sort;

            const response = await Axios({ ...SummeryApi.searchProduct, params });

            const newProducts = response.data?.data || [];
            const totalPages = response.data?.totalNoPage || 1;

            if (page === 1) {
                setProducts(newProducts);
            } else {
                // Guards against react-infinite-scroll-component firing an
                // extra `next` call before `hasMore`/`loading` have settled
                // from the previous fetch, which would otherwise append the
                // same page's products a second time.
                setProducts((prev) => {
                    const seen = new Set(prev.map((p) => p.id));
                    return [...prev, ...newProducts.filter((p: Product) => !seen.has(p.id))];
                });
            }
            setTotalPage(totalPages);
            setHasMore(page < totalPages);
            setTotalCount(typeof response.data?.totalCount === 'number' ? response.data.totalCount : null);
        } catch (error) {
            AxiosToastError(error);
        } finally {
            setLoading(false);
        }
    }, [textSearch, categoryId, subcategoryId, absorbency, inStockOnly, maxPrice, collectionTag, sort, page]);

    // Reset pagination whenever a filter changes.
    useEffect(() => {
        setPage(1);
        setProducts([]);
        setHasMore(true);
    }, [textSearch, categoryId, subcategoryId, absorbency, inStockOnly, maxPrice, collectionTag, sort]);

    useEffect(() => {
        fetchProducts();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fetchProducts, page]);

    const updateFilters = (updates: Record<string, string | undefined>) => {
        const newParams = new URLSearchParams(searchParams.toString());
        Object.entries(updates).forEach(([key, value]) => {
            if (value) newParams.set(key, value);
            else newParams.delete(key);
        });
        router.push(`/products?${newParams.toString()}`);
    };

    const clearFilters = () => router.push('/products');

    const handleFetchMore = () => {
        if (hasMore && !loading) setPage((prev) => prev + 1);
    };

    const activeSort = SORTS.find((s) => s.value === sort) ?? SORTS[0];
    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => {
        document.body.style.overflow = showFilters ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [showFilters]);

    // Shared between the tablet/desktop sidebar and the mobile filter drawer.
    const filterPanel = (
        <>
            {categoryId && subcategories.length > 0 && (
                <div>
                    <div className="text-[11px] tracking-[.2em] text-title mb-3.5">{translate('shop.collectionHeading')}</div>
                    <div className="flex flex-col gap-1.5">
                        <button
                            onClick={() => updateFilters({ subcategory: undefined })}
                            className={`text-left text-[13.5px] flex items-center gap-2.5 py-1 ${!subcategoryId ? 'text-title font-medium' : 'text-foreground font-light'}`}
                        >
                            <span className={`w-3 h-3 border border-accent flex-none ${!subcategoryId ? 'bg-accent' : ''}`} />
                            {translate('shop.all')}
                        </button>
                        {subcategories.map((sub: any) => {
                            const on = subcategoryId === sub.id;
                            return (
                                <button
                                    key={sub.id}
                                    onClick={() => updateFilters({ subcategory: sub.id })}
                                    className={`text-left text-[13.5px] flex items-center gap-2.5 py-1 ${on ? 'text-title font-medium' : 'text-foreground font-light'}`}
                                >
                                    <span className={`w-3 h-3 border border-accent flex-none ${on ? 'bg-accent' : ''}`} />
                                    {localized(sub, 'title')}
                                    <span className="ml-auto text-accent text-[11px]">{sub.products?.length ?? ''}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            <div>
                <div className="text-[11px] tracking-[.2em] text-title mb-5.5">{translate('shop.priceHeading')}</div>
                <input
                    type="range"
                    min={0}
                    max={PRICE_CEILING}
                    step={50}
                    value={maxPrice ? Number(maxPrice) : PRICE_CEILING}
                    onChange={(e) => {
                        const v = Number(e.target.value);
                        updateFilters({ maxPrice: v >= PRICE_CEILING ? undefined : String(v) });
                    }}
                    className="w-full accent-accent"
                />
                <div className="flex justify-between text-[12px] text-foreground font-light mt-2">
                    <span>৳0</span>
                    <span>{maxPrice && Number(maxPrice) < PRICE_CEILING ? `${translate('shop.upTo')} ${DisplayPriceInBdt(Number(maxPrice))}` : `${DisplayPriceInBdt(PRICE_CEILING)}+`}</span>
                </div>
            </div>

            {absorbencyOptions.length > 0 && (
                <div>
                    <div className="font-bold text-lg text-text-hover mb-2.5">{translate('product.specAbsorbency')}</div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => updateFilters({ absorbency: undefined })}
                            className={`rounded-full px-4 py-1.5 text-sm font-semibold border transition-colors ${!absorbency ? 'bg-secondary text-background border-secondary' : 'bg-transparent text-text border-primary-hover'}`}
                        >
                            {translate('shop.all')}
                        </button>
                        {absorbencyOptions.map((a) => {
                            const on = absorbency === a;
                            return (
                                <button
                                    key={a}
                                    onClick={() => updateFilters({ absorbency: a })}
                                    className={`rounded-full px-4 py-1.5 text-sm font-semibold border transition-colors ${on ? 'bg-secondary text-background border-secondary' : 'bg-transparent text-text border-primary-hover'}`}
                                >
                                    {a}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            <div>
                <div className="text-[11px] tracking-[.2em] text-title mb-3.5">{translate('shop.availabilityHeading')}</div>
                <div className="flex flex-wrap gap-2">
                    {[
                        { label: translate('shop.all'), on: !inStockOnly, click: () => updateFilters({ inStock: undefined }) },
                        { label: translate('shop.inStockOnly'), on: inStockOnly, click: () => updateFilters({ inStock: 'true' }) },
                    ].map((o) => (
                        <button
                            key={o.label}
                            onClick={o.click}
                            className={`rounded-full px-4 py-1.5 text-sm font-semibold border transition-colors ${o.on ? 'bg-secondary text-background border-secondary' : 'bg-transparent text-text border-primary-hover'}`}
                        >
                            {o.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="p-5.5 bg-secondary text-background">
                <div className="font-secondary text-2xl leading-tight">{translate('shop.giftIdeaTitle')}</div>
                <p className="text-sm text-background/85 font-light leading-relaxed mt-2 mb-3.5">
                    {translate('shop.giftIdeaDesc')}
                </p>
                <Link
                    href="/contact-us"
                    className="block text-center font-medium py-2.5 text-sm bg-background text-secondary hover:bg-accent-light transition-colors"
                >
                    {translate('shop.messageUsLink')}
                </Link>
            </div>
        </>
    );

    return (
        <div className="bg-background min-h-screen">
            {/* Hero */}
            <section className="bg-secondary-light">
                <div className="max-w-310 mx-auto px-5 sm:px-7 pt-10 pb-9">
                    <Breadcrumb items={[{ label: translate('common.homeBreadcrumb'), href: '/' }, { label: translate('shop.shopAllBreadcrumb') }]} />
                    <h1 className="font-secondary text-4xl md:text-5xl leading-tight text-title mt-3 mb-2">
                        {translate('shop.heroTitle')}
                    </h1>
                    <p className="text-lg text-paragraph font-light leading-relaxed max-w-2xl">
                        {translate('shop.heroSubtitle')}
                    </p>
                    <div className="flex gap-2.5 mt-5 flex-wrap">
                        {[translate('shop.chipGiftWrap'), translate('shop.chipFreeOver'), translate('cart.paymentNote')].map((chipText) => (
                            <span key={chipText} className="bg-background text-accent rounded-full px-4 py-2 text-sm font-medium">
                                {chipText}
                            </span>
                        ))}
                    </div>
                </div>
            </section>

            {/* Category pills */}
            <div className="max-w-310 mx-auto px-5 sm:px-7 pt-7 flex gap-2 flex-wrap border-b border-primary-hover pb-6">
                <button
                    onClick={() => updateFilters({ category: undefined, subcategory: undefined })}
                    className={`px-4.5 py-2 text-[12px] tracking-[.05em] border transition-colors ${!categoryId ? 'bg-secondary text-background border-secondary' : 'bg-transparent text-paragraph border-primary-hover hover:border-secondary'}`}
                >
                    {translate('shop.all')}
                </button>
                {categories.map((cat: any) => {
                    const on = categoryId === cat.id;
                    return (
                        <button
                            key={cat.id}
                            onClick={() => updateFilters({ category: cat.id, subcategory: undefined })}
                            className={`px-4.5 py-2 text-[12px] tracking-[.05em] border transition-colors ${on ? 'bg-secondary text-background border-secondary' : 'bg-transparent text-paragraph border-primary-hover hover:border-secondary'}`}
                        >
                            {localized(cat, 'title')}
                        </button>
                    );
                })}
            </div>

            <section className="max-w-310 mx-auto px-5 sm:px-7 py-9 pb-16 grid grid-cols-1 md:grid-cols-[200px_1fr] lg:grid-cols-[244px_1fr] gap-10 items-start">
                {/* Sidebar — inline from tablet up; mobile uses the Filters drawer below instead. */}
                <aside className="hidden md:flex flex-col gap-6.5 lg:sticky lg:top-6">
                    {filterPanel}
                </aside>

                {/* Mobile filter drawer */}
                {showFilters && (
                    <>
                        <div onClick={() => setShowFilters(false)} className="fixed inset-0 bg-black/40 z-60 md:hidden" />
                        <div className="fixed inset-y-0 left-0 z-70 w-[82%] max-w-xs bg-background p-6 overflow-y-auto md:hidden">
                            <div className="flex items-center justify-between mb-5">
                                <span className="font-bold text-lg text-text-hover">{translate('shop.filters')}</span>
                                <button onClick={() => setShowFilters(false)} aria-label={translate('shop.closeFilters')} className="text-2xl text-text leading-none">×</button>
                            </div>
                            <div className="flex flex-col gap-6.5">{filterPanel}</div>
                        </div>
                    </>
                )}

                {/* Results */}
                <div>
                    <button
                        onClick={() => setShowFilters(true)}
                        className="md:hidden mb-4 flex items-center gap-2 rounded-full border border-primary-hover px-4 py-2 text-sm font-semibold text-text-hover"
                    >
                        ⚙ {translate('shop.filters')}
                    </button>
                    <div className="flex justify-between items-center gap-4 mb-5 flex-wrap">
                        <div className="text-base text-text">
                            {textSearch ? `${translate('shop.searchResultsFor')} "${textSearch}" — ` : ''}
                            {loading && page === 1
                                ? <span className="inline-block align-middle h-4 w-20 rounded bg-secondary-light animate-pulse" />
                                : <>{totalCount ?? products.length}{totalCount === null && totalPage > 1 ? '+' : ''} {translate('home.productsSuffix')}</>}
                        </div>
                        <div className="flex gap-2 items-center flex-wrap">
                            <span className="text-sm text-text">{translate('shop.sort')}</span>
                            {SORTS.map((s) => {
                                const on = activeSort.value === s.value;
                                return (
                                    <button
                                        key={s.value}
                                        onClick={() => updateFilters({ sort: s.value })}
                                        className={`rounded-full px-3.5 py-1.5 text-sm font-semibold border transition-colors ${on ? 'bg-secondary text-background border-secondary' : 'bg-transparent text-text border-primary-hover'}`}
                                    >
                                        {translate(s.labelKey)}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <InfiniteScroll
                        dataLength={products.length}
                        next={handleFetchMore}
                        hasMore={hasMore}
                        loader={<div className="text-center py-4 text-text">{translate('shop.loadingMoreProducts')}</div>}
                        endMessage={products.length > 0 ? <div className="text-center py-4 text-text">{translate('search.noMoreProducts')}</div> : null}
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                            {loading && page === 1
                                ? loadingArrayCard.map((_, idx) => (
                                    <div key={idx} className="flex flex-col pb-4 bg-white shadow-[0_1px_2px_rgba(18,40,28,0.06),0_8px_24px_rgba(18,40,28,0.08)] animate-pulse">
                                        <div className="bg-secondary-light" style={{ aspectRatio: '4/5' }} />
                                        <div className="flex flex-col gap-2.5 px-4 mt-3.75">
                                            <div className="h-4 rounded w-3/4 bg-secondary-light" />
                                            <div className="h-3 rounded w-1/3 bg-secondary-light" />
                                        </div>
                                    </div>
                                ))
                                : products.map((product) => {
                                    const url = `/product/${validURLConvert(product.title)}_${product.id}`;
                                    const discount = Number(product.discount ?? 0);
                                    const finalPrice = getDisplayPrice(product);
                                    const hasDiscount = discountSavings(product) > 0;
                                    const sub = product.sizes && product.sizes.length > 0
                                        ? (product.sizes.length > 1 ? `${product.sizes.length} ${translate('shop.sizesAvailable')}` : product.sizes[0])
                                        : (localized(product, 'pack') || localized(product, 'absorbency') || localized(product.category, 'title'));
                                    return (
                                        <div
                                            key={product.id}
                                            className="flex flex-col pb-4 bg-white shadow-[0_1px_2px_rgba(18,40,28,0.06),0_8px_24px_rgba(18,40,28,0.08)] hover:shadow-[0_2px_4px_rgba(18,40,28,0.08),0_16px_36px_rgba(18,40,28,0.14)] hover:-translate-y-0.5 transition-all duration-200"
                                        >
                                            {/* Image and title are their own links; AddToCartButton and
                                                FavoriteButton stay outside the <a> since they render their
                                                own <button>s and interactive content can't nest inside
                                                interactive content. */}
                                            <div className="relative bg-primary overflow-hidden" style={{ aspectRatio: '4/5' }}>
                                                <Link href={url} className="absolute inset-0 block">
                                                    <img
                                                        src={product.images?.[0]}
                                                        alt={localized(product, 'title')}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </Link>
                                                {(hasDiscount || product.isFeatured) && (
                                                    <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 pointer-events-none">
                                                        {hasDiscount && (
                                                            <span className="bg-background text-[9.5px] tracking-[.16em] px-2.25 py-1.5 text-accent">
                                                                {translate('product.percentOffBadge').replace('{percent}', String(discountPercent(product)))}
                                                            </span>
                                                        )}
                                                        {product.isFeatured && !hasDiscount && (
                                                            <span className="bg-background text-[9.5px] tracking-[.16em] px-2.25 py-1.5 text-accent">
                                                                {translate('product.bestseller').toUpperCase()}
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                                <FavoriteButton
                                                    product={product}
                                                    size={16}
                                                    className="absolute top-2.5 right-2.5 w-8.5 h-8.5 rounded-full bg-background/94 hover:bg-white flex items-center justify-center text-title shadow-sm transition-colors"
                                                />
                                            </div>

                                            <div className="flex justify-between items-baseline gap-2.5 mt-3.75 px-4">
                                                <Link href={url} className="font-secondary text-[16.5px] leading-tight text-title line-clamp-1">
                                                    {localized(product, 'title')}
                                                </Link>
                                                <span className="text-sm text-paragraph whitespace-nowrap">{DisplayPriceInBdt(finalPrice)}</span>
                                            </div>

                                            <div className="text-xs text-accent mt-1.25 font-light px-4 min-h-4">
                                                {product.stock === 0 ? (
                                                    <span className="text-red-600 font-medium">{translate('product.outOfStock')}</span>
                                                ) : sub}
                                            </div>

                                            <div className="px-4 mt-3.5">
                                                <AddToCartButton data={product} fullWidth />
                                            </div>
                                        </div>
                                    );
                                })}
                        </div>
                    </InfiniteScroll>

                    {!loading && products.length === 0 && (
                        <div className="text-center py-16 px-5 text-text">
                            <div className="text-4xl mb-3">◌</div>
                            <div className="font-secondary text-2xl text-text-hover mb-1.5">
                                {translate('shop.nothingMatchesFilters')}
                            </div>
                            <div className="text-lg">{translate('shop.tryClearing')}</div>
                            <button
                                onClick={clearFilters}
                                className="mt-5 rounded-full px-7 py-3 font-semibold text-background bg-secondary hover:bg-secondary-hover transition-colors"
                            >
                                {translate('shop.clearFilters')}
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {faqs.length > 0 && (
                <section className="max-w-310 mx-auto px-5 sm:px-7 pb-16">
                    <div className="border-t border-primary-hover pt-10">
                        <h2 className="font-secondary text-2xl text-text-hover mb-5">{translate('faq.eyebrow')}</h2>
                        <FaqAccordion faqs={faqs} />
                    </div>
                </section>
            )}
        </div>
    );
};

const ProductsPage = () => {
    return (
        <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><Loader /></div>}>
            <ProductsContent />
        </Suspense>
    );
};

export default ProductsPage;
