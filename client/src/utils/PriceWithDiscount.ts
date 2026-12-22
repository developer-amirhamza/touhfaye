
export const PriceWithDiscount = (
    price: number | string | undefined,
    discount: number | string | undefined
) => {
    const productPrice = Number(price ?? 0);
    const productDiscount = Number(discount ?? 0);

    if (productDiscount > 0) {
        const discountAmount = Math.ceil((productPrice * productDiscount) / 100);
        return productPrice - discountAmount;
    }

    return productPrice;
}

// The price to actually show for a product: the server already resolves
// `displayPrice` per viewer (their portal role's price if signed in and one
// is set, otherwise the main price — always the main price for a guest).
// Falls back to the plain retail-minus-discount math only for a response
// that predates this field, so nothing breaks on a stale cached response.
export const getDisplayPrice = (product: {
    displayPrice?: number | string | null;
    price?: number | string;
    discount?: number | string;
} | undefined | null): number => {
    if (!product) return 0;
    if (product.displayPrice !== undefined && product.displayPrice !== null) {
        const n = Number(product.displayPrice);
        if (Number.isFinite(n)) return n;
    }
    return PriceWithDiscount(product.price, product.discount);
};

// Taka saved by the product's percentage discount — shown on badges as
// "৳50 ছাড়", which shoppers read faster than "9% OFF". 0 when no discount.
// Products with variants are billed at the variant's own price (the server
// ignores `discount` for them), so they never show a discount badge.
export const discountSavings = (product: { price?: number | string; discount?: number | string; variants?: unknown } | null | undefined): number => {
    if (!product) return 0;
    if (Array.isArray(product.variants) && product.variants.length > 0) return 0;
    const price = Number(product.price ?? 0);
    const discount = Number(product.discount ?? 0);
    if (!(discount > 0) || !(price > 0)) return 0;
    return price - PriceWithDiscount(price, discount);
};

// The product's discount as a whole percentage for "10% ছাড়" badges — 0 when
// no discount actually applies (see discountSavings).
export const discountPercent = (product: { price?: number | string; discount?: number | string; variants?: unknown } | null | undefined): number =>
    discountSavings(product) > 0 ? Math.round(Number(product?.discount ?? 0)) : 0;
