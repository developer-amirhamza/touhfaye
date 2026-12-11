"use client";
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { AppDispatch, RootState } from '@/redux/store';
import Axios from '@/utils/Axios';
import { SummeryApi } from '@/app/common/SummeryApi';
import AxiosToastError from '@/utils/AxiosToastError';
import toast from 'react-hot-toast';
import { fetchCategories } from '@/redux/slices/categorySlice';
import ImageUploader from '../../components/ImageUploader';
import VideoUploader from '../../components/VideoUploader';
import { PRODUCT_COLLECTION_OPTIONS } from '@/app/common/productCollections';

const RichTextEditor = dynamic(() => import('@/app/(main)/components/UI/RichTextEditor'), { ssr: false });

interface MoreDetails {
    [key: string]: string;
}

interface Subcategory {
    id: string;
    title: string;
    slug: string;
}

interface Variant {
    label: string;
    price: string;
}

interface Swatch {
    name: string;
    image: string;
}

const ProductCreatePage = () => {
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter();
    const { categories } = useSelector((state: RootState) => state.categorySlice);

    // Form state
    const [title, setTitle] = useState('');
    const [price, setPrice] = useState('');
    const [description, setDescription] = useState('');
    const [longDescription, setLongDescription] = useState('');
    // Optional Bangla versions, shown on the storefront for every non-English language.
    const [titleBn, setTitleBn] = useState('');
    const [descriptionBn, setDescriptionBn] = useState('');
    const [longDescriptionBn, setLongDescriptionBn] = useState('');
    const [keyFeaturesBn, setKeyFeaturesBn] = useState<string[]>([]);
    const [featureBnInput, setFeatureBnInput] = useState('');
    const [packBn, setPackBn] = useState('');
    const [absorbencyBn, setAbsorbencyBn] = useState('');
    const [pricingNotesBn, setPricingNotesBn] = useState('');
    const [swatchLabelBn, setSwatchLabelBn] = useState('');
    const [swatchLabel, setSwatchLabel] = useState('');
    const [swatches, setSwatches] = useState<Swatch[]>([]);
    const [swatchNameInput, setSwatchNameInput] = useState('');
    const [sizes, setSizes] = useState<string[]>([]);
    const [sizeInput, setSizeInput] = useState('');
    const [discount, setDiscount] = useState('');
    const [variants, setVariants] = useState<Variant[]>([]);
    const [variantLabelInput, setVariantLabelInput] = useState('');
    const [variantPriceInput, setVariantPriceInput] = useState('');
    const [moreDetails, setMoreDetails] = useState<MoreDetails>({});
    const [detailKey, setDetailKey] = useState('');
    const [detailValue, setDetailValue] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [subcategoryId, setSubcategoryId] = useState('');
    const [collectionTag, setCollectionTag] = useState('');
    const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
    const [loadingSubcategories, setLoadingSubcategories] = useState(false);
    const [stock, setStock] = useState('');
    const [images, setImages] = useState<string[]>([]);
    const [videos, setVideos] = useState<string[]>([]);
    const [isActive, setIsActive] = useState(true);
    const [loading, setLoading] = useState(false);

    // Optional detail fields
    const [pack, setPack] = useState('');
    const [absorbency, setAbsorbency] = useState('');
    const [pricingNotes, setPricingNotes] = useState('');
    const [keyFeatures, setKeyFeatures] = useState<string[]>([]);
    const [featureInput, setFeatureInput] = useState('');

    // Fetch categories on mount
    useEffect(() => {
        if (categories.length === 0) {
            dispatch(fetchCategories());
        }
    }, [dispatch, categories.length]);

    // Fetch subcategories when category changes
    useEffect(() => {
        if (categoryId) {
            const fetchSubcategories = async () => {
                try {
                    setLoadingSubcategories(true);
                    const response = await Axios({
                        ...SummeryApi.fetchSubcategoriesByCategory,
                        data: { categoryId },
                    });
                    if (response.data?.success) {
                        setSubcategories(response.data?.data);
                    } else {
                        setSubcategories([]);
                    }
                } catch (error) {
                    console.error('Failed to fetch subcategories', error);
                    setSubcategories([]);
                } finally {
                    setLoadingSubcategories(false);
                }
            };
            fetchSubcategories();
            // Reset subcategory selection when category changes
            setSubcategoryId('');
        } else {
            setSubcategories([]);
            setSubcategoryId('');
        }
    }, [categoryId]);

    // ---- Handlers for arrays ----
    const addSwatch = (url: string) => {
        if (!swatchNameInput.trim()) {
            toast.error('Give this option a name first (e.g. "Red" or "Vanilla")');
            return;
        }
        setSwatches([...swatches, { name: swatchNameInput.trim(), image: url }]);
        setSwatchNameInput('');
    };
    const removeSwatch = (index: number) => {
        setSwatches(swatches.filter((_, i) => i !== index));
    };

    const addVideo = (url: string) => {
        if (!videos.includes(url)) {
            setVideos([...videos, url]);
        }
    };
    const removeVideo = (url: string) => {
        setVideos(videos.filter(v => v !== url));
    };

    const addSize = () => {
        if (sizeInput.trim() && !sizes.includes(sizeInput.trim())) {
            setSizes([...sizes, sizeInput.trim()]);
            setSizeInput('');
        }
    };
    const removeSize = (size: string) => {
        setSizes(sizes.filter(s => s !== size));
    };

    const addVariant = () => {
        const label = variantLabelInput.trim();
        const price = variantPriceInput.trim();
        if (!label || !price || Number(price) <= 0) return;
        if (variants.some(v => v.label === label)) return;
        setVariants([...variants, { label, price }]);
        setVariantLabelInput('');
        setVariantPriceInput('');
    };
    const removeVariant = (label: string) => {
        setVariants(variants.filter(v => v.label !== label));
    };

    const addMoreDetail = () => {
        if (detailKey.trim() && detailValue.trim()) {
            setMoreDetails({ ...moreDetails, [detailKey.trim()]: detailValue.trim() });
            setDetailKey('');
            setDetailValue('');
        }
    };
    const removeMoreDetail = (key: string) => {
        const newDetails = { ...moreDetails };
        delete newDetails[key];
        setMoreDetails(newDetails);
    };

    const addFeature = () => {
        if (featureInput.trim() && !keyFeatures.includes(featureInput.trim())) {
            setKeyFeatures([...keyFeatures, featureInput.trim()]);
            setFeatureInput('');
        }
    };
    const removeFeature = (feature: string) => {
        setKeyFeatures(keyFeatures.filter(f => f !== feature));
    };
    const addFeatureBn = () => {
        if (featureBnInput.trim() && !keyFeaturesBn.includes(featureBnInput.trim())) {
            setKeyFeaturesBn([...keyFeaturesBn, featureBnInput.trim()]);
            setFeatureBnInput('');
        }
    };
    const removeFeatureBn = (feature: string) => {
        setKeyFeaturesBn(keyFeaturesBn.filter(f => f !== feature));
    };

    const addImage = (url: string) => {
        if (!images.includes(url)) {
            setImages([...images, url]);
        }
    };
    const removeImage = (url: string) => {
        setImages(images.filter(img => img !== url));
    };

    // Submit
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !price || !categoryId) {
            toast.error('Title, price, and category are required');
            return;
        }
        if (swatchLabel.trim() && swatches.length === 0) {
            toast.error('Add at least one swatch image, or clear the Color/Flavor label');
            return;
        }

        const productData = {
            title,
            price: parseFloat(price),
            description: description || undefined,
            longDescription: longDescription || undefined,
            sizes: sizes.length ? sizes : undefined,
            discount: discount ? parseFloat(discount) : 0,
            more_details: Object.keys(moreDetails).length ? moreDetails : undefined,
            categoryId,
            subcategoryId: subcategoryId || undefined,   // <-- include subcategory if selected
            stock: stock ? parseInt(stock) : 0,
            images: images.length ? images : [],
            videos: videos.length ? videos : [],
            swatchLabel: swatchLabel.trim() || undefined,
            swatches: swatches.length ? swatches : undefined,
            isActive,
            pack: pack || undefined,
            absorbency: absorbency || undefined,
            pricingNotes: pricingNotes || undefined,
            keyFeatures: keyFeatures.length ? keyFeatures : undefined,
            titleBn: titleBn || undefined,
            descriptionBn: descriptionBn || undefined,
            longDescriptionBn: longDescriptionBn || undefined,
            keyFeaturesBn: keyFeaturesBn.length ? keyFeaturesBn : undefined,
            packBn: packBn || undefined,
            absorbencyBn: absorbencyBn || undefined,
            pricingNotesBn: pricingNotesBn || undefined,
            swatchLabelBn: swatchLabelBn || undefined,
            variants: variants.length ? variants.map(v => ({ label: v.label, price: parseFloat(v.price) })) : undefined,
            collectionTag: collectionTag || undefined,
        };

        try {
            setLoading(true);
            const response = await Axios({
                ...SummeryApi.createProduct,
                data: productData,
            });
            if (response.data?.success) {
                toast.success('Product created successfully!');
                router.push('/admin/products');
            } else {
                toast.error(response.data?.message || 'Failed to create product');
            }
        } catch (error) {
            AxiosToastError(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto p-4 py-12 max-w-4xl">
            <h1 className="text-2xl font-bold mb-6">Create New Product</h1>
            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Title *</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full border rounded px-3 py-2"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Price * (BDT)</label>
                        <input
                            type="number"
                            step="0.01"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            className="w-full border rounded px-3 py-2"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Discount (%)</label>
                        <input
                            type="number"
                            step="0.01"
                            value={discount}
                            onChange={(e) => setDiscount(e.target.value)}
                            className="w-full border rounded px-3 py-2"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Stock</label>
                        <input
                            type="number"
                            value={stock}
                            onChange={(e) => setStock(e.target.value)}
                            className="w-full border rounded px-3 py-2"
                        />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium mb-1">Description</label>
                        <textarea
                            rows={4}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full border rounded px-3 py-2"
                        />
                    </div>
                </div>

                {/* Long description — shown on the product page below the gallery */}
                <div>
                    <label className="block text-sm font-medium mb-1">Long description (optional)</label>
                    <p className="text-xs text-neutral-500 mb-2">
                        A fuller write-up with headings, lists or links — shown on the product page below the photos.
                    </p>
                    <RichTextEditor value={longDescription} onChange={setLongDescription} />
                </div>

                {/* Priced options — the product page's SIZE picker */}
                <div>
                    <label className="block text-sm font-medium mb-1">Priced options (optional)</label>
                    <p className="text-xs text-neutral-500 mb-2">
                        Different sizes, weights, or pack/combo/bundle options, each with its own price
                        (e.g. &quot;180g&quot; ৳250, &quot;120g&quot; ৳155, &quot;Set of 3&quot; ৳650). Leave empty for a single-price product.
                    </p>
                    <div className="flex gap-2 mb-2">
                        <input
                            type="text"
                            value={variantLabelInput}
                            onChange={(e) => setVariantLabelInput(e.target.value)}
                            placeholder="e.g., 180g or Set of 3"
                            className="flex-1 border rounded px-3 py-2"
                        />
                        <input
                            type="number"
                            step="0.01"
                            value={variantPriceInput}
                            onChange={(e) => setVariantPriceInput(e.target.value)}
                            placeholder="Price"
                            className="w-32 border rounded px-3 py-2"
                        />
                        <button type="button" onClick={addVariant} className="bg-blue-600 text-white px-4 rounded">Add</button>
                    </div>
                    <div className="space-y-1">
                        {variants.map((v) => (
                            <div key={v.label} className="bg-gray-50 p-2 rounded flex justify-between items-center">
                                <span><strong>{v.label}</strong> — {v.price}</span>
                                <button type="button" onClick={() => removeVariant(v.label)} className="text-red-500">✕</button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Category */}
                <div>
                    <label className="block text-sm font-medium mb-1">Category *</label>
                    <select
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                        className="w-full border rounded px-3 py-2"
                        required
                    >
                        <option value="">Select Category</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>{cat.title}</option>
                        ))}
                    </select>
                </div>

                {/* Subcategory (optional) */}
                {categoryId && (
                    <div>
                        <label className="block text-sm font-medium mb-1">Subcategory (optional)</label>
                        {loadingSubcategories ? (
                            <p className="text-sm text-neutral-500">Loading subcategories...</p>
                        ) : subcategories.length > 0 ? (
                            <select
                                value={subcategoryId}
                                onChange={(e) => setSubcategoryId(e.target.value)}
                                className="w-full border rounded px-3 py-2"
                            >
                                <option value="">-- No subcategory (optional) --</option>
                                {subcategories.map((sub) => (
                                    <option key={sub.id} value={sub.id}>{sub.title}</option>
                                ))}
                            </select>
                        ) : (
                            <p className="text-sm text-neutral-500">No subcategories available for this category.</p>
                        )}
                    </div>
                )}

                {/* Home page collection strip (optional) */}
                <div>
                    <label className="block text-sm font-medium mb-1">Home page collection (optional)</label>
                    <select
                        value={collectionTag}
                        onChange={(e) => setCollectionTag(e.target.value)}
                        className="w-full border rounded px-3 py-2"
                    >
                        <option value="">-- Not featured in a collection --</option>
                        {PRODUCT_COLLECTION_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                    <p className="text-xs text-neutral-500 mt-1">Shows this product in that section on the home page.</p>
                </div>

                {/* Color / Flavor swatches */}
                <div>
                    <label className="block text-sm font-medium mb-1">Color / Flavor picker (optional)</label>
                    <p className="text-xs text-neutral-500 mb-2">
                        Name the picker (e.g. &quot;Color&quot; or &quot;Flavor&quot;), then give each option a name and
                        a photo. Customers choose by clicking the photo on the product page.
                    </p>
                    <input
                        type="text"
                        value={swatchLabel}
                        onChange={(e) => setSwatchLabel(e.target.value)}
                        placeholder="Picker name, e.g. Color or Flavor"
                        className="w-full border rounded px-3 py-2 mb-3"
                    />
                    <div className="flex gap-2 mb-2">
                        <input
                            type="text"
                            value={swatchNameInput}
                            onChange={(e) => setSwatchNameInput(e.target.value)}
                            placeholder="Option name, e.g. Red or Vanilla"
                            className="flex-1 border rounded px-3 py-2"
                        />
                        <ImageUploader onUploaded={addSwatch} label="Upload photo" />
                    </div>
                    <div className="flex flex-wrap gap-3">
                        {swatches.map((swatch, idx) => (
                            <div key={swatch.name + idx} className="relative group">
                                <img src={swatch.image} alt={swatch.name} className="w-16 h-16 object-cover rounded border" />
                                <div className="text-xs text-center mt-1 max-w-16 truncate">{swatch.name}</div>
                                <button
                                    type="button"
                                    onClick={() => removeSwatch(idx)}
                                    className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition"
                                >✕</button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Sizes */}
                <div>
                    <label className="block text-sm font-medium mb-1">Sizes</label>
                    <div className="flex gap-2 mb-2">
                        <input
                            type="text"
                            value={sizeInput}
                            onChange={(e) => setSizeInput(e.target.value)}
                            placeholder="e.g., S, M, L, XL"
                            className="flex-1 border rounded px-3 py-2"
                        />
                        <button type="button" onClick={addSize} className="bg-blue-600 text-white px-4 rounded">Add</button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {sizes.map((size) => (
                            <span key={size} className="bg-gray-100 px-2 py-1 rounded flex items-center gap-1">
                                {size}
                                <button type="button" onClick={() => removeSize(size)} className="text-red-500">✕</button>
                            </span>
                        ))}
                    </div>
                </div>

                {/* Optional shop-page details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Pack (optional)</label>
                        <input
                            type="text"
                            value={pack}
                            onChange={(e) => setPack(e.target.value)}
                            placeholder="e.g., Pack of 20"
                            className="w-full border rounded px-3 py-2"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Absorbency (optional)</label>
                        <input
                            type="text"
                            value={absorbency}
                            onChange={(e) => setAbsorbency(e.target.value)}
                            placeholder="e.g., Heavy · Overnight"
                            className="w-full border rounded px-3 py-2"
                        />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium mb-1">Pricing notes (optional)</label>
                        <textarea
                            rows={2}
                            value={pricingNotes}
                            onChange={(e) => setPricingNotes(e.target.value)}
                            placeholder="e.g., Priced by size: S ৳350, M ৳380, L ৳410, XL ৳440"
                            className="w-full border rounded px-3 py-2"
                        />
                    </div>
                </div>

                {/* Key features */}
                <div>
                    <label className="block text-sm font-medium mb-1">Key features (optional)</label>
                    <div className="flex gap-2 mb-2">
                        <input
                            type="text"
                            value={featureInput}
                            onChange={(e) => setFeatureInput(e.target.value)}
                            placeholder="e.g., Elastic leg cuffs for a firm seal"
                            className="flex-1 border rounded px-3 py-2"
                        />
                        <button type="button" onClick={addFeature} className="bg-blue-600 text-white px-4 rounded">Add</button>
                    </div>
                    <div className="space-y-1">
                        {keyFeatures.map((feature) => (
                            <div key={feature} className="bg-gray-50 p-2 rounded flex justify-between items-center">
                                <span>{feature}</span>
                                <button type="button" onClick={() => removeFeature(feature)} className="text-red-500">✕</button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bangla version — shown on the storefront for বাংলা and every regional dialect */}
                <div className="border rounded p-4 space-y-4 bg-gray-50">
                    <div>
                        <h2 className="font-semibold">Bangla version (optional)</h2>
                        <p className="text-xs text-neutral-500 mt-1">
                            Shown to customers who pick বাংলা or any regional language. Leave a field empty to show the English text instead.
                        </p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Title (বাংলা)</label>
                        <input
                            type="text"
                            value={titleBn}
                            onChange={(e) => setTitleBn(e.target.value)}
                            className="w-full border rounded px-3 py-2 bg-white"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Pack (বাংলা)</label>
                        <input
                            type="text"
                            value={packBn}
                            onChange={(e) => setPackBn(e.target.value)}
                            placeholder="e.g. ৩০টির প্যাক"
                            className="w-full border rounded px-3 py-2 bg-white"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Absorbency (বাংলা)</label>
                        <input
                            type="text"
                            value={absorbencyBn}
                            onChange={(e) => setAbsorbencyBn(e.target.value)}
                            className="w-full border rounded px-3 py-2 bg-white"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Pricing notes (বাংলা)</label>
                        <input
                            type="text"
                            value={pricingNotesBn}
                            onChange={(e) => setPricingNotesBn(e.target.value)}
                            className="w-full border rounded px-3 py-2 bg-white"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Swatch label (বাংলা)</label>
                        <input
                            type="text"
                            value={swatchLabelBn}
                            onChange={(e) => setSwatchLabelBn(e.target.value)}
                            placeholder="e.g. রঙ"
                            className="w-full border rounded px-3 py-2 bg-white"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Description (বাংলা)</label>
                        <textarea
                            rows={4}
                            value={descriptionBn}
                            onChange={(e) => setDescriptionBn(e.target.value)}
                            className="w-full border rounded px-3 py-2 bg-white"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Long description (বাংলা)</label>
                        <RichTextEditor value={longDescriptionBn} onChange={setLongDescriptionBn} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Key features (বাংলা)</label>
                        <div className="flex gap-2 mb-2">
                            <input
                                type="text"
                                value={featureBnInput}
                                onChange={(e) => setFeatureBnInput(e.target.value)}
                                className="flex-1 border rounded px-3 py-2 bg-white"
                            />
                            <button type="button" onClick={addFeatureBn} className="bg-blue-600 text-white px-4 rounded">Add</button>
                        </div>
                        <div className="space-y-1">
                            {keyFeaturesBn.map((feature) => (
                                <div key={feature} className="bg-white p-2 rounded flex justify-between items-center">
                                    <span>{feature}</span>
                                    <button type="button" onClick={() => removeFeatureBn(feature)} className="text-red-500">✕</button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* More Details (key-value pairs) */}
                <div>
                    <label className="block text-sm font-medium mb-1">More Details (optional)</label>
                    <div className="flex gap-2 mb-2">
                        <input
                            type="text"
                            placeholder="Key (e.g., Material)"
                            value={detailKey}
                            onChange={(e) => setDetailKey(e.target.value)}
                            className="flex-1 border rounded px-3 py-2"
                        />
                        <input
                            type="text"
                            placeholder="Value (e.g., Cotton)"
                            value={detailValue}
                            onChange={(e) => setDetailValue(e.target.value)}
                            className="flex-1 border rounded px-3 py-2"
                        />
                        <button type="button" onClick={addMoreDetail} className="bg-blue-600 text-white px-4 rounded">Add</button>
                    </div>
                    <div className="space-y-1">
                        {Object.entries(moreDetails).map(([key, value]) => (
                            <div key={key} className="bg-gray-50 p-2 rounded flex justify-between items-center">
                                <span><strong>{key}:</strong> {value}</span>
                                <button type="button" onClick={() => removeMoreDetail(key)} className="text-red-500">✕</button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Images */}
                <div>
                    <label className="block text-sm font-medium mb-1">Images</label>
                    <div className="mb-2">
                        <ImageUploader onUploaded={addImage} label="Upload image" />
                    </div>
                    <div className="grid grid-cols-4 gap-2 mt-2">
                        {images.map((url, idx) => (
                            <div key={idx} className="relative group">
                                <img src={url} alt={`Preview ${idx}`} className="w-full h-20 object-cover rounded border" />
                                <button
                                    type="button"
                                    onClick={() => removeImage(url)}
                                    className="absolute top-0 right-0 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition"
                                >✕</button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Videos */}
                <div>
                    <label className="block text-sm font-medium mb-1">Videos (optional)</label>
                    <div className="mb-2">
                        <VideoUploader onUploaded={addVideo} label="Upload video" />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                        {videos.map((url, idx) => (
                            <div key={idx} className="relative group">
                                <video src={url} controls className="w-full h-32 object-cover rounded border bg-black" />
                                <button
                                    type="button"
                                    onClick={() => removeVideo(url)}
                                    className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition"
                                >✕</button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Active status */}
                <div className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        id="isActive"
                        checked={isActive}
                        onChange={(e) => setIsActive(e.target.checked)}
                        className="w-4 h-4"
                    />
                    <label htmlFor="isActive" className="text-sm font-medium">Product Active (visible in store)</label>
                </div>

                {/* Submit */}
                <div className="flex gap-4">
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 disabled:bg-gray-400"
                    >
                        {loading ? 'Creating...' : 'Create Product'}
                    </button>
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="bg-gray-300 px-6 py-2 rounded hover:bg-gray-400"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ProductCreatePage;