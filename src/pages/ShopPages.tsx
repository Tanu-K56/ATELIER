import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Heart, Search, SlidersHorizontal, Sparkles, Star, X } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { SafeImage } from '../components/GarmentVisual';
import { ProductCard } from '../components/ProductCard';
import { useAtelier } from '../context/AtelierContext';
import { COLLECTIONS, FABRICS, formatINR, GARMENT_MODEL_IMAGES, IMAGES } from '../data/atelierData';
import type { CategoryId, FabricId, StandardSize } from '../types/atelier';

export function ShopPage() {
  const { products } = useAtelier();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCat = (searchParams.get('category') as CategoryId | 'all') || 'all';
  const initialQ = searchParams.get('q') || '';

  const [search, setSearch] = useState(initialQ);
  const [category, setCategory] = useState<CategoryId | 'all'>(initialCat);
  const [fabricFilter, setFabricFilter] = useState<FabricId | 'all'>('all');
  const [maxPrice, setMaxPrice] = useState<number>(6500);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');

  useEffect(() => {
    const q = searchParams.get('q') || '';
    const cat = (searchParams.get('category') as CategoryId | 'all') || 'all';
    setSearch(q);
    setCategory(cat);
  }, [searchParams]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => {
        if (category !== 'all' && p.category !== category) return false;
        if (fabricFilter !== 'all' && p.fabricId !== fabricFilter) return false;
        if (p.price > maxPrice) return false;
        if (q) {
          const hay = `${p.name} ${p.subtitle} ${p.description} ${p.category}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        return 0;
      });
  }, [products, search, category, fabricFilter, maxPrice, sortBy]);

  const resetFilters = () => {
    setSearch('');
    setCategory('all');
    setFabricFilter('all');
    setMaxPrice(6500);
    setSortBy('featured');
    setSearchParams({});
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E6DDD1]">
        <div>
          <p className="text-xs tracking-[0.16em] uppercase text-[#752230] font-medium mb-2">
            ATELIER Catalogue
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-normal">
            Curated Couture & Ready-to-Tailor
          </h1>
        </div>
        <p className="text-sm text-[#6E625B] tabular-nums">
          Showing {filtered.length} of {products.length} pieces
        </p>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="py-6 border-b border-[#E6DDD1] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['all', 'All'],
              ['traditional', 'Traditional'],
              ['western', 'Western'],
              ['indo-western', 'Indo-Western'],
              ['party', 'Party & Gala'],
              ['casual', 'Casual'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setCategory(id)}
              className={`px-3.5 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap ${
                category === id
                  ? 'bg-[#2A2220] text-[#FAF7F2] border-[#2A2220]'
                  : 'bg-[#FDFBF8] text-[#6E625B] border-[#E6DDD1] hover:text-[#2A2220]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 text-[#6E625B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search silhouettes..."
              className="w-full bg-[#FDFBF8] border border-[#E6DDD1] pl-8 pr-7 py-2 text-xs text-[#2A2220] focus:outline-none focus:border-[#752230]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6E625B]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            aria-label="Filter by fabric"
            value={fabricFilter}
            onChange={(e) => setFabricFilter(e.target.value as FabricId | 'all')}
            className="bg-[#FDFBF8] border border-[#E6DDD1] px-3 py-2 text-xs text-[#2A2220]"
          >
            <option value="all">All Fabrics</option>
            {FABRICS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>

          <label className="flex items-center gap-2 text-xs text-[#6E625B] bg-[#FDFBF8] border border-[#E6DDD1] px-3 py-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="tabular-nums">Up to {formatINR(maxPrice)}</span>
            <input
              type="range"
              min={1500}
              max={6500}
              step={100}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-24 accent-[#752230]"
            />
          </label>

          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="bg-[#FDFBF8] border border-[#E6DDD1] px-3 py-2 text-xs text-[#2A2220]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Product Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="py-24 text-center bg-[#FDFBF8] border border-[#E6DDD1] mt-8 px-6">
          <p className="font-editorial text-3xl text-[#2A2220]">No garments match your current filters.</p>
          <p className="text-sm text-[#6E625B] mt-2">
            Reset your filters or bring your exact idea into our AI Design Studio.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={resetFilters}
              className="px-6 py-2.5 bg-[#2A2220] text-[#FAF7F2] text-xs font-medium"
            >
              Reset All Filters
            </button>
            <Link
              to="/studio"
              className="px-6 py-2.5 border border-[#752230] text-[#752230] text-xs font-medium"
            >
              Create Custom Design
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 mt-8">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export function CollectionsPage() {
  const { updateDesignDraft } = useAtelier();

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-14">
      <div className="max-w-2xl mb-12">
        <p className="text-xs tracking-[0.16em] uppercase text-[#752230] font-medium mb-2">
          House Archives & Silhouettes
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-normal">
          Collections & Categories
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#6E625B] leading-relaxed">
          Each ATELIER collection balances heritage handcraft with fluid modern draping—available ready-to-tailor or as a starting canvas in our AI Studio.
        </p>
      </div>

      <div className="space-y-12">
        {COLLECTIONS.map((col, idx) => (
          <section
            key={col.id}
            className="grid grid-cols-1 lg:grid-cols-12 border border-[#E6DDD1] bg-[#FDFBF8] overflow-hidden"
          >
            <div className={`lg:col-span-5 aspect-[4/3] lg:aspect-auto bg-[#F2ECE3] ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
              <SafeImage
                src={col.image}
                alt={col.name}
                fallbackTitle={col.name}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="lg:col-span-7 p-8 sm:p-12 lg:p-16 flex flex-col justify-center">
              <p className="text-xs text-[#752230] font-medium">
                0{idx + 1}. {col.pieceCount > 1 ? `${col.pieceCount} Curated Silhouettes` : 'Infinite Bespoke Possibilities'}
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-normal mt-2">{col.name}</h2>
              <p className="font-editorial italic text-xl text-[#6E625B] mt-1">{col.tagline}</p>
              <p className="mt-4 text-sm text-[#6E625B] leading-relaxed max-w-lg">{col.description}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to={col.id === 'custom' ? '/studio' : `/shop?category=${col.id}`}
                  className="px-6 py-3 bg-[#2A2220] text-[#FAF7F2] text-xs font-medium flex items-center gap-2 hover:bg-[#752230] transition-colors"
                >
                  {col.id === 'custom' ? 'Open AI Studio' : `Shop ${col.name}`}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/studio"
                  onClick={() => updateDesignDraft({ garmentType: col.featuredGarment })}
                  className="px-6 py-3 border border-[#E6DDD1] text-xs font-medium text-[#2A2220] hover:border-[#752230]"
                >
                  Customize This Silhouette
                </Link>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export function ProductDetailPage({ productId }: { productId: string }) {
  const { products, addToCart, toggleWishlist, isWishlisted, updateDesignDraft } = useAtelier();
  const navigate = useNavigate();

  const product = products.find((p) => p.id === productId) ?? products[0];
  const fabric = FABRICS.find((f) => f.id === product.fabricId) ?? FABRICS[0];

  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [selectedSize, setSelectedSize] = useState<StandardSize | 'Custom Fit'>('M');
  const [qty, setQty] = useState(1);
  const [activeInfoTab, setActiveInfoTab] = useState<'craft' | 'care' | 'reviews'>('craft');

  useEffect(() => {
    setSelectedColor(product.colors[0]);
    setSelectedSize(product.sizes.includes('M') ? 'M' : product.sizes[0]);
  }, [product]);

  const handleCustomizeIn3D = () => {
    updateDesignDraft({
      title: `Custom ${product.name}`,
      garmentType: product.garmentType,
      fabricId: product.fabricId,
      primaryColor: selectedColor,
    });
    navigate('/preview-3d');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-10 md:py-14">
      <div className="text-xs text-[#6E625B] mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-[#2A2220]">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-[#2A2220]">Shop</Link>
        <span>/</span>
        <span className="text-[#2A2220]">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Sticky Editorial Gallery Left */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[3/4] bg-[#F2ECE3] border border-[#E6DDD1] overflow-hidden">
            <SafeImage
              src={product.image || GARMENT_MODEL_IMAGES[product.garmentType]}
              alt={product.name}
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="aspect-[4/3] border border-[#E6DDD1] bg-[#FDFBF8] overflow-hidden relative">
              <SafeImage
                src={IMAGES.fabrics}
                alt={`${fabric.name} swatch detail`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-[#2A2220]/80 text-[#FAF7F2] px-4 py-2.5 text-xs">
                {fabric.name} · {fabric.origin}
              </div>
            </div>
            <div className="aspect-[4/3] border border-[#E6DDD1] bg-[#FDFBF8] p-6 flex flex-col justify-between">
              <div>
                <span className="text-xs text-[#752230] font-medium">3D Fitting Room</span>
                <h3 className="font-editorial text-2xl mt-1">Inspect drape & color in 360°</h3>
                <p className="text-xs text-[#6E625B] mt-2">
                  Rotate front and back views or test alternative silk and velvet finishes before ordering.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCustomizeIn3D}
                className="mt-4 py-2.5 px-4 border border-[#2A2220] text-xs font-medium text-[#2A2220] hover:bg-[#2A2220] hover:text-[#FAF7F2] transition-colors flex items-center justify-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Open in 3D Preview
              </button>
            </div>
          </div>
        </div>

        {/* Sticky Purchase Module Right */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 bg-[#FDFBF8] border border-[#E6DDD1] p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex items-center justify-between text-xs text-[#6E625B]">
              <span className="capitalize">{product.category.replace('-', ' ')} · {product.sku}</span>
              <span className="flex items-center gap-1 tabular-nums text-[#2A2220]">
                <Star className="w-3.5 h-3.5 text-[#B68D40] fill-[#B68D40]" />
                {product.rating.toFixed(1)} ({product.reviewCount} reviews)
              </span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-normal mt-2">{product.name}</h1>
            <p className="text-sm text-[#6E625B] mt-1">{product.subtitle}</p>

            <div className="mt-4 flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-semibold text-[#2A2220]">{formatINR(product.price)}</span>
              {product.originalPrice && (
                <>
                  <span className="text-base text-[#6E625B] line-through">{formatINR(product.originalPrice)}</span>
                  <span className="text-xs font-medium text-[#752230]">Save {product.discountPercent}%</span>
                </>
              )}
            </div>
          </div>

          <p className="text-sm text-[#6E625B] leading-relaxed border-t border-[#E6DDD1] pt-5">
            {product.description}
          </p>

          {/* Color Selector */}
          <div>
            <div className="text-xs font-medium mb-2.5">
              Color: <span className="text-[#6E625B] font-normal">{selectedColor.name}</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedColor(c)}
                  aria-label={`Select color ${c.name}`}
                  className={`w-7 h-7 rounded-full border transition-transform ${
                    selectedColor.name === c.name
                      ? 'ring-2 ring-offset-2 ring-[#752230] scale-110'
                      : 'border-[#2A2220]/25'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          {/* Size Selector */}
          <div>
            <div className="flex items-center justify-between text-xs mb-2.5">
              <span className="font-medium">Select Size</span>
              <Link to="/size-guide" className="text-[#752230] underline underline-offset-2">
                Size & Measurement Guide
              </Link>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`py-2 text-xs font-medium border transition-colors ${
                    selectedSize === size
                      ? 'bg-[#2A2220] text-[#FAF7F2] border-[#2A2220]'
                      : 'bg-[#FAF7F2] text-[#2A2220] border-[#E6DDD1] hover:border-[#2A2220]'
                  }`}
                >
                  {size}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSelectedSize('Custom Fit')}
                className={`col-span-2 py-2 text-xs font-medium border transition-colors ${
                  selectedSize === 'Custom Fit'
                    ? 'bg-[#752230] text-[#FAF7F2] border-[#752230]'
                    : 'bg-[#FAF7F2] text-[#752230] border-[#E6DDD1] hover:border-[#752230]'
                }`}
              >
                Custom Measurements
              </button>
            </div>
            {selectedSize === 'Custom Fit' && (
              <p className="mt-2 text-xs text-[#6E625B]">
                Tailored to your saved profile measurements, or refine exact inches in the{' '}
                <Link to="/customize" className="underline text-[#752230]">
                  Dress Customizer
                </Link>.
              </p>
            )}
          </div>

          {/* Quantity & Actions */}
          <div className="flex items-center gap-3 pt-2">
            <div className="flex items-center border border-[#E6DDD1] bg-[#FAF7F2]">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-3 py-3 text-sm hover:bg-[#F2ECE3]"
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="px-3 text-xs font-medium tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="px-3 py-3 text-sm hover:bg-[#F2ECE3]"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                addToCart({
                  kind: 'catalog',
                  productId: product.id,
                  name: product.name,
                  subtitle: `${selectedColor.name} · ${fabric.name}`,
                  image: product.image || GARMENT_MODEL_IMAGES[product.garmentType],
                  garmentType: product.garmentType,
                  color: selectedColor,
                  sizeLabel: selectedSize === 'Custom Fit' ? 'Custom Profile Fit' : `${selectedSize} (Standard)`,
                  fabricName: fabric.name,
                  unitPrice: product.price,
                  quantity: qty,
                })
              }
              className="flex-1 py-3.5 bg-[#752230] text-[#FAF7F2] text-xs font-medium hover:bg-[#5B1925] transition-colors"
            >
              Add to Bag — {formatINR(product.price * qty)}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Toggle wishlist"
              className={`p-3.5 border transition-colors ${
                isWishlisted(product.id)
                  ? 'border-[#752230] bg-[#752230] text-[#FAF7F2]'
                  : 'border-[#E6DDD1] text-[#2A2220] hover:border-[#752230]'
              }`}
            >
              <Heart className="w-4 h-4" fill={isWishlisted(product.id) ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div className="text-xs text-[#6E625B] flex items-center justify-between pt-2 border-t border-[#E6DDD1]">
            <span>Stock status: {product.stock > 0 ? `${product.stock} ready for pattern cut` : 'Made to order'}</span>
            <span>Ships in 4–7 days</span>
          </div>

          {/* Craft / Care / Reviews Tabs */}
          <div className="pt-2">
            <div className="flex border-b border-[#E6DDD1] gap-5 text-xs font-medium">
              {(
                [
                  ['craft', 'Craftsmanship'],
                  ['care', 'Fabric & Care'],
                  ['reviews', `Reviews (${product.reviews.length})`],
                ] as const
              ).map(([tab, label]) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveInfoTab(tab)}
                  className={`pb-2.5 border-b-2 transition-colors ${
                    activeInfoTab === tab
                      ? 'border-[#752230] text-[#752230]'
                      : 'border-transparent text-[#6E625B] hover:text-[#2A2220]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="pt-4 text-xs text-[#6E625B] leading-relaxed">
              {activeInfoTab === 'craft' && (
                <ul className="space-y-2">
                  {product.craftDetails.map((detail) => (
                    <li key={detail} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#752230] shrink-0 mt-0.5" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              )}
              {activeInfoTab === 'care' && (
                <div className="space-y-2">
                  <p><strong className="text-[#2A2220]">Textile:</strong> {fabric.name} ({fabric.origin})</p>
                  <p><strong className="text-[#2A2220]">Drape:</strong> {fabric.drapeNote}</p>
                  <p><strong className="text-[#2A2220]">Care:</strong> {fabric.careNote}</p>
                </div>
              )}
              {activeInfoTab === 'reviews' && (
                <div className="space-y-4">
                  {product.reviews.length === 0 ? (
                    <p>No client reviews published yet for this piece.</p>
                  ) : (
                    product.reviews.map((r) => (
                      <div key={r.id} className="pb-3 border-b border-[#E6DDD1]/60 last:border-none">
                        <div className="flex items-center justify-between text-[#2A2220] font-medium">
                          <span>{r.author} · {r.location}</span>
                          <span className="tabular-nums">{r.rating}.0 / 5</span>
                        </div>
                        <p className="mt-1">{r.comment}</p>
                        <p className="mt-1 text-[11px] text-[#6E625B]">{r.verifiedSize} · {r.date}</p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
