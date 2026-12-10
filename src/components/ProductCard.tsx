import React, { useState } from 'react';
import { Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAtelier } from '../context/AtelierContext';
import { FABRICS, formatINR, GARMENT_MODEL_IMAGES } from '../data/atelierData';
import type { Product } from '../types/atelier';
import { SafeImage } from './GarmentVisual';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted, setQuickViewProduct } = useAtelier();
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const wishlisted = isWishlisted(product.id);
  const fabric = FABRICS.find((f) => f.id === product.fabricId);
  const displayImage = product.image || GARMENT_MODEL_IMAGES[product.garmentType];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      kind: 'catalog',
      productId: product.id,
      name: product.name,
      subtitle: `${selectedColor.name} · ${fabric?.name ?? 'Atelier Textile'}`,
      image: displayImage,
      garmentType: product.garmentType,
      color: selectedColor,
      sizeLabel: `${product.sizes.includes('M') ? 'M' : product.sizes[0]} (Standard)`,
      fabricName: fabric?.name ?? 'Atelier Silk',
      unitPrice: product.price,
      quantity: 1,
    });
  };

  return (
    <article className="group flex flex-col bg-[#FDFBF8] border border-[#E6DDD1] transition-all duration-300 atelier-ease hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(42,34,32,0.06)]">
      {/* Visual container */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[#F2ECE3]">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <SafeImage
            src={displayImage}
            alt={product.name}
            fallbackTitle={product.name}
            fallbackColor={selectedColor.hex}
            className="w-full h-full object-cover object-top transition-transform duration-500 atelier-ease group-hover:scale-[1.03]"
          />
        </Link>

        {/* Top-right subtle wishlist & quick-view triggers */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist(product.id);
            }}
            aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            className={`w-9 h-9 flex items-center justify-center rounded-full border transition-colors ${
              wishlisted
                ? 'bg-[#752230] text-[#FAF7F2] border-[#752230]'
                : 'bg-[#FDFBF8]/95 text-[#2A2220] border-[#E6DDD1] hover:border-[#752230] hover:text-[#752230]'
            }`}
          >
            <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} strokeWidth={1.6} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setQuickViewProduct(product);
            }}
            aria-label={`Quick view ${product.name}`}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-[#FDFBF8]/95 text-[#2A2220] border border-[#E6DDD1] hover:border-[#752230] hover:text-[#752230] transition-colors"
          >
            <Eye className="w-4 h-4" strokeWidth={1.6} />
          </button>
        </div>

        {/* Bottom quick-add bar on hover / touch */}
        <div className="absolute inset-x-3 bottom-3 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 hidden md:block">
          <button
            type="button"
            onClick={handleQuickAdd}
            className="w-full py-2.5 px-4 bg-[#2A2220] text-[#FAF7F2] text-xs font-medium tracking-wide flex items-center justify-center gap-2 hover:bg-[#752230] transition-colors whitespace-nowrap"
          >
            <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.6} />
            Quick Add to Bag
          </button>
        </div>
      </div>

      {/* Editorial Metadata & Pricing */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#6E625B] mb-1.5">
            <span className="truncate capitalize">
              {product.category.replace('-', ' ')} · {fabric?.name.split(' ')[0] ?? 'Silk'}
            </span>
            <span className="flex items-center gap-1 tabular-nums shrink-0 text-[#2A2220]">
              <Star className="w-3 h-3 text-[#B68D40] fill-[#B68D40]" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <Link
            to={`/product/${product.id}`}
            className="font-editorial text-xl font-medium text-[#2A2220] hover:text-[#752230] transition-colors line-clamp-1"
          >
            {product.name}
          </Link>
          <p className="text-xs text-[#6E625B] line-clamp-1 mt-0.5">{product.subtitle}</p>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#E6DDD1]/70">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-sm font-semibold text-[#2A2220]">{formatINR(product.price)}</span>
            {product.originalPrice && (
              <>
                <span className="text-xs text-[#6E625B] line-through">{formatINR(product.originalPrice)}</span>
                <span className="text-xs text-[#752230] font-medium">-{product.discountPercent}%</span>
              </>
            )}
          </div>

          {/* Interactive Color Swatches */}
          <div className="flex items-center gap-1.5" role="group" aria-label="Color options">
            {product.colors.slice(0, 4).map((color) => {
              const active = selectedColor.name === color.name;
              return (
                <button
                  key={color.name}
                  type="button"
                  title={color.name}
                  onClick={() => setSelectedColor(color)}
                  aria-label={`Select color ${color.name}`}
                  className={`w-4 h-4 rounded-full border transition-transform ${
                    active ? 'ring-1 ring-offset-2 ring-[#752230] scale-110 border-[#2A2220]/30' : 'border-[#2A2220]/20 hover:scale-105'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              );
            })}
          </div>
        </div>

        {/* Mobile Quick Add */}
        <button
          type="button"
          onClick={handleQuickAdd}
          className="md:hidden w-full py-2 px-3 bg-[#2A2220] text-[#FAF7F2] text-xs font-medium flex items-center justify-center gap-2"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          Add to Bag
        </button>
      </div>
    </article>
  );
}
