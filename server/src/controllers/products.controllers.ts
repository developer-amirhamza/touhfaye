import { Request, Response } from "express";
import { optionalText, textList } from "../utils/optionalText";
import { Prisma } from "@prisma/client";
import { errorHandler } from "../utils/errorHandler";
import { prisma } from "../lib/prisma";
import { attachDisplayPrices, attachRatings } from "../services/pricing";
import { parseFiniteNumber, parseNonNegativeInteger, parsePagination } from "../utils/validation";
import { PRODUCT_COLLECTION_TAGS } from "../constants/productCollections";

interface AuthRequest extends Request {
    userId?: string;
}

const isValidCollectionTag = (value: unknown): value is (typeof PRODUCT_COLLECTION_TAGS)[number] =>
    typeof value === "string" && (PRODUCT_COLLECTION_TAGS as readonly string[]).includes(value);

const generateSlug = (title: string): string => {
    return title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
};

// Purely the human-readable URL prefix — /product/[product] always resolves
// by the id suffix (see idFromSlug client-side), so this can be freely
// regenerated/edited without ever breaking an existing shared link.
const buildUniqueProductSlug = async (source: string, excludeId?: string) => {
    const base = generateSlug(source) || "product";
    let finalSlug = base;
    let counter = 1;
    while (await prisma.product.findFirst({ where: { slug: finalSlug, ...(excludeId ? { NOT: { id: excludeId } } : {}) } })) {
        finalSlug = `${base}-${counter++}`;
    }
    return finalSlug;
};

// Validates the admin form's variants payload (an array of {label, price}
// rows for the SIZE picker — different sizes/weights/pack options, each
// independently priced) before it's ever written to the database. Returns
// null for "no variants sent" (leave/clear, handled by the caller) or throws
// a plain string message for the first row that doesn't make sense.
const parseVariantsInput = (raw: unknown): { label: string; price: number; stock?: number }[] | null => {
    if (raw === undefined || raw === null) return null;
    if (!Array.isArray(raw)) throw new Error("Variants must be a list of {label, price} rows");
    return raw.map((v: any, idx: number) => {
        const label = typeof v?.label === "string" ? v.label.trim() : "";
        if (!label) throw new Error(`Variant #${idx + 1} needs a label (e.g. "180g" or "Set of 3")`);
        const price = parseFiniteNumber(v?.price);
        if (price === null || price <= 0) throw new Error(`Variant "${label}" needs a price greater than 0`);
        const hasStock = v?.stock !== undefined && v?.stock !== null && v?.stock !== "";
        const parsedStock = hasStock ? parseNonNegativeInteger(v.stock) : undefined;
        if (hasStock && parsedStock === null) {
            throw new Error(`Variant "${label}"'s stock must be a non-negative whole number`);
        }
        return parsedStock !== undefined && parsedStock !== null ? { label, price, stock: parsedStock } : { label, price };
    });
};

// Validates the admin form's swatches payload (an array of {name, image}
// rows for the image-based COLOR/FLAVOR picker) before it's ever written to
// the database. Same null-means-"not sent" / throws-a-message-on-bad-row
// contract as parseVariantsInput above.
const parseSwatchesInput = (raw: unknown): { name: string; image: string }[] | null => {
    if (raw === undefined || raw === null) return null;
    if (!Array.isArray(raw)) throw new Error("Swatches must be a list of {name, image} rows");
    return raw.map((s: any, idx: number) => {
        const name = typeof s?.name === "string" ? s.name.trim() : "";
        if (!name) throw new Error(`Swatch #${idx + 1} needs a name (e.g. "Red" or "Vanilla")`);
        const image = typeof s?.image === "string" ? s.image.trim() : "";
        if (!image) throw new Error(`Swatch "${name}" needs an image`);
        return { name, image };
    });
};

export const createProduct = async (req: Request, res: Response) => {
    try {
        const { title, price, description, longDescription, colors, sizes, discount, more_details, category, stock, images, videos, categoryId, subcategoryId, variants, swatchLabel, swatches, slug: requestedSlug, metaTitle, metaDescription, collectionTag, keyFeatures, titleBn, descriptionBn, longDescriptionBn, keyFeaturesBn, pack, absorbency, pricingNotes, isActive, packBn, absorbencyBn, pricingNotesBn, swatchLabelBn } = req.body;
        if (typeof title !== "string" || !title.trim() || price === undefined || price === null || price === "") {
            return errorHandler(res, 400, "Please provide the required fields", true)
        }
        // Reject NaN/negative price or discount — a bad value here corrupts
        // every quote/order total downstream (they'd all silently become NaN).
        const priceNum = parseFiniteNumber(price);
        const discountNum = discount === undefined || discount === null || discount === "" ? 0 : parseFiniteNumber(discount);
        const stockNum = parseNonNegativeInteger(stock ?? 0);
        if (priceNum === null || priceNum <= 0) {
            return errorHandler(res, 400, "Price must be a valid number greater than 0", true)
        }
        if (discountNum === null || discountNum < 0 || discountNum > 100) {
            return errorHandler(res, 400, "Discount must be a valid number between 0 and 100", true)
        }
        if (stockNum === null) {
            return errorHandler(res, 400, "Stock must be a non-negative whole number", true)
        }
        if (collectionTag && !isValidCollectionTag(collectionTag)) {
            return errorHandler(res, 400, `Collection tag must be one of: ${PRODUCT_COLLECTION_TAGS.join(", ")}`, true)
        }
        let variantRows: { label: string; price: number; stock?: number }[] | null;
        try {
            variantRows = parseVariantsInput(variants);
        } catch (e: any) {
            return errorHandler(res, 400, e.message, true);
        }
        let swatchRows: { name: string; image: string }[] | null;
        try {
            swatchRows = parseSwatchesInput(swatches);
        } catch (e: any) {
            return errorHandler(res, 400, e.message, true);
        }
        const swatchLabelTrimmed = typeof swatchLabel === "string" ? swatchLabel.trim() : "";
        if (swatchLabelTrimmed && (!swatchRows || swatchRows.length === 0)) {
            return errorHandler(res, 400, "Add at least one swatch, or clear the Color/Flavor label", true);
        }
        if (!swatchLabelTrimmed && swatchRows && swatchRows.length > 0) {
            return errorHandler(res, 400, "Name this picker (e.g. Color or Flavor) before adding swatches", true);
        }

        const slug = await buildUniqueProductSlug(typeof requestedSlug === "string" && requestedSlug.trim() ? requestedSlug.trim() : title.trim());

        // New products append to the end of the manual sort order rather than
        // all defaulting to 0, so they don't jump to the front of every list.
        const { _max } = await prisma.product.aggregate({ _max: { position: true } });
        const position = (_max.position ?? -1) + 1;

        const newProduct = await prisma.product.create({
            data: {
                title: title.trim(), price: priceNum, description, longDescription, colors, sizes, discount: discountNum, more_details, category, stock: stockNum, images, videos: videos || [], categoryId, subcategoryId, slug, metaTitle: metaTitle || null, metaDescription: metaDescription || null, collectionTag: collectionTag || null,
                variants: variantRows && variantRows.length > 0 ? variantRows : undefined,
                swatchLabel: swatchLabelTrimmed || null,
                swatches: swatchRows && swatchRows.length > 0 ? swatchRows : undefined,
                position,
                keyFeatures: textList(keyFeatures) ?? [],
                pack: optionalText(pack) ?? null,
                absorbency: optionalText(absorbency) ?? null,
                pricingNotes: optionalText(pricingNotes) ?? null,
                isActive: typeof isActive === "boolean" ? isActive : undefined,
                titleBn: optionalText(titleBn) ?? null,
                descriptionBn: optionalText(descriptionBn) ?? null,
                longDescriptionBn: optionalText(longDescriptionBn) ?? null,
                keyFeaturesBn: textList(keyFeaturesBn) ?? [],
                packBn: optionalText(packBn) ?? null,
                absorbencyBn: optionalText(absorbencyBn) ?? null,
                pricingNotesBn: optionalText(pricingNotesBn) ?? null,
                swatchLabelBn: optionalText(swatchLabelBn) ?? null,
            }
        });
        return errorHandler(res, 200, "Tha product has been created successfully!", false, newProduct)
    } catch (error: any) {
        return errorHandler(res, 500, error.message || "Internal server error!", true);
    }
};


export const updateProduct = async (req: Request, res: Response) => {
  try {
    const { id, title, price, description, longDescription, colors, sizes, discount,
            more_details, categoryId, subcategoryId, stock, images, videos, isActive, variants,
            swatchLabel, swatches,
            slug: requestedSlug, metaTitle, metaDescription, collectionTag,
            keyFeatures, titleBn, descriptionBn, longDescriptionBn, keyFeaturesBn,
            pack, absorbency, pricingNotes, packBn, absorbencyBn, pricingNotesBn, swatchLabelBn } = req.body;

    if (typeof id !== "string" || !id.trim()) return errorHandler(res, 400, "Product id is required", true);
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return errorHandler(res, 404, "Product not found");

    // Same guard as create — only reject when the caller actually sent a
    // price/discount; omitted fields (undefined) leave the existing value.
    if (price !== undefined) {
      const priceNum = parseFiniteNumber(price);
      if (priceNum === null || priceNum <= 0) {
        return errorHandler(res, 400, "Price must be a valid number greater than 0", true)
      }
    }
    if (discount !== undefined) {
      const discountNum = parseFiniteNumber(discount);
      if (discountNum === null || discountNum < 0 || discountNum > 100) {
        return errorHandler(res, 400, "Discount must be a valid number between 0 and 100", true)
      }
    }
    if (stock !== undefined && parseNonNegativeInteger(stock) === null) {
      return errorHandler(res, 400, "Stock must be a non-negative whole number", true);
    }
    if (isActive !== undefined && typeof isActive !== "boolean") {
      return errorHandler(res, 400, "isActive must be a boolean", true);
    }
    if (title !== undefined && (typeof title !== "string" || !title.trim())) {
      return errorHandler(res, 400, "Title cannot be blank", true);
    }
    // Empty string/null clears the tag; anything else must be a known value.
    if (collectionTag !== undefined && collectionTag && !isValidCollectionTag(collectionTag)) {
      return errorHandler(res, 400, `Collection tag must be one of: ${PRODUCT_COLLECTION_TAGS.join(", ")}`, true);
    }
    // undefined = leave untouched; null/[] = clear; anything else validated below.
    let variantRows: { label: string; price: number; stock?: number }[] | null | undefined;
    try {
      variantRows = variants !== undefined ? parseVariantsInput(variants) : undefined;
    } catch (e: any) {
      return errorHandler(res, 400, e.message, true);
    }
    let swatchRows: { name: string; image: string }[] | null | undefined;
    try {
      swatchRows = swatches !== undefined ? parseSwatchesInput(swatches) : undefined;
    } catch (e: any) {
      return errorHandler(res, 400, e.message, true);
    }
    // Validate the label+swatches pair stays consistent, accounting for
    // whichever half of the pair this request actually touches.
    const swatchLabelProvided = swatchLabel !== undefined;
    const newSwatchLabelTrimmed = swatchLabelProvided ? (typeof swatchLabel === "string" ? swatchLabel.trim() : "") : undefined;
    const effectiveSwatchLabel = swatchLabelProvided ? newSwatchLabelTrimmed : (existing.swatchLabel || "");
    const effectiveSwatches = swatchRows !== undefined ? swatchRows : (Array.isArray(existing.swatches) ? existing.swatches as any[] : null);
    if (effectiveSwatchLabel && (!effectiveSwatches || effectiveSwatches.length === 0)) {
      return errorHandler(res, 400, "Add at least one swatch, or clear the Color/Flavor label", true);
    }
    if (!effectiveSwatchLabel && effectiveSwatches && effectiveSwatches.length > 0) {
      return errorHandler(res, 400, "Name this picker (e.g. Color or Flavor) before adding swatches", true);
    }

    // Slug only changes when the admin explicitly edits it — unlike the
    // title, it's never silently regenerated, since a live product link
    // may already be shared/indexed with the current text.
    const slug = typeof requestedSlug === "string" && requestedSlug.trim()
      ? await buildUniqueProductSlug(requestedSlug.trim(), id)
      : undefined;

    const updated = await prisma.product.update({
      where: { id },
      data: {
        title: typeof title === "string" ? title.trim() : undefined,
        price: price !== undefined ? parseFiniteNumber(price) as number : undefined,
        description,
        longDescription,
        colors,
        sizes,
        discount: discount !== undefined ? parseFiniteNumber(discount) as number : undefined,
        more_details,
        categoryId,
        subcategoryId,
        stock: stock !== undefined ? parseNonNegativeInteger(stock) as number : undefined,
        images,
        videos,
        isActive,
        slug,
        collectionTag: collectionTag !== undefined ? (collectionTag || null) : undefined,
        variants: variantRows !== undefined ? (variantRows && variantRows.length > 0 ? variantRows : Prisma.JsonNull) : undefined,
        swatchLabel: swatchLabelProvided ? (newSwatchLabelTrimmed || null) : undefined,
        swatches: swatchRows !== undefined ? (swatchRows && swatchRows.length > 0 ? swatchRows : Prisma.JsonNull) : undefined,
        metaTitle: metaTitle !== undefined ? (metaTitle || null) : undefined,
        metaDescription: metaDescription !== undefined ? (metaDescription || null) : undefined,
        keyFeatures: textList(keyFeatures),
        pack: optionalText(pack),
        absorbency: optionalText(absorbency),
        pricingNotes: optionalText(pricingNotes),
        titleBn: optionalText(titleBn),
        descriptionBn: optionalText(descriptionBn),
        longDescriptionBn: optionalText(longDescriptionBn),
        keyFeaturesBn: textList(keyFeaturesBn),
        packBn: optionalText(packBn),
        absorbencyBn: optionalText(absorbencyBn),
        pricingNotesBn: optionalText(pricingNotesBn),
        swatchLabelBn: optionalText(swatchLabelBn),
      },
    });
    return errorHandler(res, 200, "Product updated successfully", false, updated);
  } catch (error: any) {
    return errorHandler(res, 500, error.message);
  }
};



export const deleteProduct = async (req: Request, res: Response) => {
    try {
        const { id } = req.body;
        if (!id) return errorHandler(res, 404, "Product id is required!");
        const existingProduct = await prisma.product.findUnique({ where: { id: id } });
        if (!existingProduct) return errorHandler(res, 404, "The product not found!");

        // Soft delete only — a hard delete would violate foreign key
        // constraints from any existing OrderItem/CartItem/Reviews rows, and
        // break every part of the pricing engine and order history that still
        // references this product. The rest of the app already filters on
        // deletedAt/isActive (trade catalogue, order builders, etc).
        const product = await prisma.product.update({
            where: { id },
            data: { deletedAt: new Date(), isActive: false },
        });
        return errorHandler(res, 200, "The product has been deleted!", false, product);
    } catch (error: any) {
        return errorHandler(res, 500, error.message || "Internal server error!", true);
    }
};
export const duplicateProduct = async (req: Request, res: Response) => {
    try {
        const { id } = req.body;
        if (typeof id !== "string" || !id.trim()) return errorHandler(res, 400, "Product id is required", true);

        const source = await prisma.product.findUnique({ where: { id } });
        if (!source) return errorHandler(res, 404, "Product not found");

        const title = `${source.title} (Copy)`;
        const slug = await buildUniqueProductSlug(title);
        const { _max } = await prisma.product.aggregate({ _max: { position: true } });
        const position = (_max.position ?? -1) + 1;

        const duplicate = await prisma.product.create({
            data: {
                title,
                images: source.images,
                videos: source.videos,
                description: source.description,
                longDescription: source.longDescription,
                titleBn: source.titleBn,
                descriptionBn: source.descriptionBn,
                longDescriptionBn: source.longDescriptionBn,
                keyFeaturesBn: source.keyFeaturesBn,
                packBn: source.packBn,
                absorbencyBn: source.absorbencyBn,
                pricingNotesBn: source.pricingNotesBn,
                swatchLabelBn: source.swatchLabelBn,
                price: source.price,
                discount: source.discount,
                stock: source.stock,
                colors: source.colors,
                categoryId: source.categoryId,
                // Starts inactive so the duplicate can be reviewed/edited
                // before it appears alongside the original in the storefront.
                isActive: false,
                sizes: source.sizes,
                subcategoryId: source.subcategoryId,
                absorbency: source.absorbency,
                keyFeatures: source.keyFeatures,
                pack: source.pack,
                pricingNotes: source.pricingNotes,
                more_details: source.more_details as any,
                slug,
                metaTitle: source.metaTitle,
                metaDescription: source.metaDescription,
                collectionTag: source.collectionTag,
                variants: source.variants as any,
                swatchLabel: source.swatchLabel,
                swatches: source.swatches as any,
                position,
            },
        });

        return errorHandler(res, 200, "Product duplicated successfully!", false, duplicate);
    } catch (error: any) {
        return errorHandler(res, 500, error.message || "Internal server error!", true);
    }
};

// The storefront only ever sees active products; the admin panel also needs
// inactive ones so they can be opened, edited and re-activated.
const productDetailsHandler = (includeInactive: boolean) => async (req: AuthRequest, res: Response) => {
    try {
        // ✅ Extract id from req.query (not req.params, not req.query alone)
        const { id } = req.body;

        console.log("Extracted id:", id, "type:", typeof id);

        if (!id || typeof id !== 'string') {
            return errorHandler(res, 400, "Valid product id is required");
        }

        const existingProduct = await prisma.product.findFirst({
            where: { id, deletedAt: null, ...(includeInactive ? {} : { isActive: true }) },
            include: { category: true, subcategory: true },
        });

        if (!existingProduct) {
            return errorHandler(res, 404, "Product not found");
        }

        const [withPrice] = attachDisplayPrices([existingProduct]);
        return errorHandler(res, 200, "Product retrieved successfully", false, withPrice);
    } catch (error: any) {
        console.error("Product details error:", error);
        return errorHandler(res, 500, error.message || "Internal server error", true);
    }
};

export const getProductDetails = productDetailsHandler(false);
export const getProductDetailsAdmin = productDetailsHandler(true);


export const getProductsBySubcategory = async (req: AuthRequest, res: Response) => {
  try {
    const { subcategoryId } = req.body;
    if (!subcategoryId) return errorHandler(res, 400, "Subcategory ID required");

    const products = await prisma.product.findMany({
      where: { subcategoryId, isActive: true, deletedAt: null },
      orderBy: [{ position: "asc" }, { createdAt: "desc" }],
      include: { category: true, subcategory: true },
    });
    const withPrices = await attachRatings(attachDisplayPrices(products));
    return errorHandler(res, 200, "Products fetched", false, withPrices);
  } catch (error: any) {
    return errorHandler(res, 500, error.message || "internal server error");
  }
};


export const getAllProductDetails = async (req: AuthRequest, res: Response) => {
    try {
        const allProducts = await prisma.product.findMany({
            where: { isActive: true, deletedAt: null },
            orderBy: [{ position: "asc" }, { createdAt: "desc" }],
        });
        if (!allProducts) return errorHandler(res, 404, "Products not found!");
        const withPrices = await attachRatings(attachDisplayPrices(allProducts));
        return errorHandler(res, 200, "The product got successfully!", false, withPrices);
    } catch (error: any) {
        return errorHandler(res, 500, error.message || "Internal server error!", true);
    }
};

// Admin product list: every product that hasn't been deleted, active or not.
export const getAllProductsAdmin = async (req: AuthRequest, res: Response) => {
    try {
        const allProducts = await prisma.product.findMany({
            where: { deletedAt: null },
            include: { category: { select: { id: true, title: true } } },
            orderBy: [{ position: "asc" }, { createdAt: "desc" }],
        });
        return errorHandler(res, 200, "Products fetched successfully", false, attachDisplayPrices(allProducts));
    } catch (error: any) {
        return errorHandler(res, 500, error.message || "Internal server error!", true);
    }
};

export const getAllProducts = async (req: Request, res: Response) => {
  const { category, search, minPrice, maxPrice, sort, page = 1, limit = 20 } = req.query;
  const pagination = parsePagination(page, limit);
  if (!pagination) return errorHandler(res, 400, "page and limit must be positive whole numbers (limit 100 max)", true);
  const parsedMin = minPrice === undefined ? null : parseFiniteNumber(minPrice);
  const parsedMax = maxPrice === undefined ? null : parseFiniteNumber(maxPrice);
  if ((minPrice !== undefined && (parsedMin === null || parsedMin < 0)) ||
      (maxPrice !== undefined && (parsedMax === null || parsedMax < 0)) ||
      (parsedMin !== null && parsedMax !== null && parsedMin > parsedMax)) {
    return errorHandler(res, 400, "Invalid price range", true);
  }
  const where: any = { isActive: true, deletedAt: null };
  if (category) where.category = { slug: category };
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }
  if (minPrice || maxPrice) {
    where.price = {};
    if (parsedMin !== null) where.price.gte = parsedMin;
    if (parsedMax !== null) where.price.lte = parsedMax;
  }

  let orderBy: any = [{ position: 'asc' }, { createdAt: 'desc' }];
  if (sort === 'price_asc') orderBy = { price: 'asc' };
  if (sort === 'price_desc') orderBy = { price: 'desc' };
  if (sort === 'popular') orderBy = { soldCount: 'desc' }; // if you have that field

  const products = await prisma.product.findMany({
    where,
    orderBy,
    skip: pagination.skip,
    take: pagination.limit,
    include: { category: true },
  });
  const totalCount = await prisma.product.count({ where });
  res.json({ success: true, data: products, totalCount });
};


export const searchProducts = async (req: AuthRequest, res: Response) => {
  try {
    const {
      q, category, subcategory, minPrice, maxPrice, inStock, absorbency,
      collectionTag,
      sort,
      page = "1", limit = "20"
    } = req.query;

    const pagination = parsePagination(page, limit);
    if (!pagination) return errorHandler(res, 400, "page and limit must be positive whole numbers (limit 100 max)", true);
    const { skip, limit: take } = pagination;

    const parsedMin = minPrice === undefined ? null : parseFiniteNumber(minPrice);
    const parsedMax = maxPrice === undefined ? null : parseFiniteNumber(maxPrice);
    if ((minPrice !== undefined && (parsedMin === null || parsedMin < 0)) ||
        (maxPrice !== undefined && (parsedMax === null || parsedMax < 0)) ||
        (parsedMin !== null && parsedMax !== null && parsedMin > parsedMax)) {
      return errorHandler(res, 400, "Invalid price range", true);
    }

    let where: any = { isActive: true, deletedAt: null };

    // Search on title and description
    if (q && typeof q === "string") {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } }
      ];
    }

    // Category filter — `category` is the Category id, or its slug so links
    // like /products?category=candles work.
    if (category && typeof category === "string") {
      where.category = { is: { OR: [{ id: category }, { slug: category }] } };
    }

    // Subcategory filter — `subcategory` is the Subcategory id.
    if (subcategory && typeof subcategory === "string") {
      where.subcategoryId = subcategory;
    }

    // Absorbency filter — free-text field on Product, matched exactly.
    if (absorbency && typeof absorbency === "string") {
      where.absorbency = absorbency;
    }

    // Collection tag filter — powers the home page's New Arrivals / Best
    // Seller / Combo Package strips and their "explore" links.
    if (collectionTag && typeof collectionTag === "string" && isValidCollectionTag(collectionTag)) {
      where.collectionTag = collectionTag;
    }

    // Price range
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (parsedMin !== null) where.price.gte = parsedMin;
      if (parsedMax !== null) where.price.lte = parsedMax;
    }

    // In stock
    if (inStock === "true") {
      where.stock = { gt: 0 };
    }

    // Sorting
    let orderBy: any = [{ position: "asc" }, { createdAt: "desc" }];
    const sortValue = sort as string;
    if (sortValue === "price_asc") orderBy = { price: "asc" };
    if (sortValue === "price_desc") orderBy = { price: "desc" };
    if (sortValue === "oldest") orderBy = { createdAt: "asc" };
    if (sortValue === "newest") orderBy = { createdAt: "desc" };

    const [products, totalCount] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip,
        take,
        include: { category: true, subcategory: true } // include for frontend
      }),
      prisma.product.count({ where })
    ]);

    const totalNoPage = Math.ceil(totalCount / take);
    const withPrices = await attachRatings(attachDisplayPrices(products));

    res.json({
      success: true,
      data: withPrices,
      totalNoPage,
      totalCount
    });
  } catch (error: any) {
    console.error("Search error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getProductsByCategory = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.body;
        if (!id) return errorHandler(res, 400, "Category ID required");

        const products = await prisma.product.findMany({
            where: { categoryId: id, isActive: true, deletedAt: null },
            orderBy: [{ position: "asc" }, { createdAt: "desc" }],
        });
        const withPrices = await attachRatings(attachDisplayPrices(products));
        return errorHandler(res, 200, "Products fetched", false, withPrices);
    } catch (error: any) {
        return errorHandler(res, 500, error.message);
    }
};

// Admin only: persists the product list's drag-and-drop order. Takes the
// full list of ids in their new order and assigns each one a position equal
// to its index — simplest correct approach, since the admin list always
// sends every row it has (no partial reorders).
export const reorderProducts = async (req: Request, res: Response) => {
    try {
        const { ids } = req.body;
        if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string" || !id.trim())) {
            return errorHandler(res, 400, "ids must be a list of product ids", true);
        }
        await prisma.$transaction(
            ids.map((id: string, index: number) =>
                prisma.product.update({ where: { id }, data: { position: index } })
            )
        );
        return errorHandler(res, 200, "Product order updated", false, { count: ids.length });
    } catch (error: any) {
        return errorHandler(res, 500, error.message || "Internal server error!", true);
    }
};