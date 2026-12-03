-- Optional Bangla versions of product text for the storefront language switcher.
ALTER TABLE "Product"
ADD COLUMN IF NOT EXISTS "titleBn" TEXT,
ADD COLUMN IF NOT EXISTS "descriptionBn" TEXT,
ADD COLUMN IF NOT EXISTS "longDescriptionBn" TEXT,
ADD COLUMN IF NOT EXISTS "keyFeaturesBn" TEXT[] DEFAULT ARRAY[]::TEXT[];

ALTER TABLE "order_items"
ADD COLUMN IF NOT EXISTS "productNameBn" TEXT;
