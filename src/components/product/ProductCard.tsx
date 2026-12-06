import { Link } from 'react-router-dom';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import type { Product } from '@/types/domain';
import { CONDITION_META } from '@/constants/conditions';
import { calculateDiscountPercent, formatINR } from '@/utils/currency';
import { getPrimaryImage, getProductTotalStock } from '@/services/productService';
import { useCartStore } from '@/features/cart/cartStore';
import { useWishlistStore } from '@/features/wishlist/wishlistStore';
import { useUIStore } from '@/stores/uiStore';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUIStore((s) => s.openCart);
  const openQuickView = useUIStore((s) => s.openQuickView);
  const { toggleWishlist, hasProduct } = useWishlistStore();

  const totalStock = getProductTotalStock(product);
  const isSoldOut = totalStock <= 0;
  const primaryImage = getPrimaryImage(product);
  const firstInStockVariant =
    product.variants?.find((v) => v.stock_quantity > 0) ?? product.variants?.[0];
  const availableSizes = Array.from(
    new Set((product.variants ?? []).filter((v) => v.stock_quantity > 0).map((v) => v.size))
  );
  const discountPct = calculateDiscountPercent(product.price, product.original_price);
  const isWishlisted = hasProduct(product.id);
  const condition = CONDITION_META[product.condition];

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSoldOut || !firstInStockVariant) {
      toast.error('This piece is currently sold out.');
      return;
    }
    addItem({
      productId: product.id,
      variantId: firstInStockVariant.id,
      slug: product.slug,
      name: product.name,
      sku: firstInStockVariant.sku,
      size: firstInStockVariant.size,
      colour: firstInStockVariant.colour,
      price: firstInStockVariant.price_override ?? product.price,
      image: primaryImage,
      quantity: 1,
      maxStock: firstInStockVariant.stock_quantity,
    });
    toast.success(`Added ${product.name} to bag`);
    openCart();
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
    toast.success(isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist');
  };

  return (
    <motion.article
      whileHover={shouldReduceMotion ? undefined : { y: -3 }}
      transition={{ duration: 0.18 }}
      className="group border border-[#101010] bg-white flex flex-col justify-between relative"
    >
      <Link to={`/product/${product.slug}`} className="block relative overflow-hidden bg-[#E9E6DD]">
        <div className="aspect-[3/4] w-full overflow-hidden">
          <img
            src={primaryImage}
            alt={product.name}
            loading="lazy"
            className={`w-full h-full object-cover transition-transform duration-500 ${
              isSoldOut ? 'opacity-50 grayscale' : 'group-hover:scale-105'
            }`}
          />
        </div>

        {/* Top Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
          {isSoldOut ? (
            <span className="px-2 py-0.5 bg-[#DC2626] text-white font-mono text-[10px] uppercase tracking-wider font-semibold">
              SOLD OUT
            </span>
          ) : (
            <>
              {product.is_new_arrival && (
                <span className="px-2 py-0.5 bg-[#C4FF45] text-[#101010] border border-[#101010] font-mono text-[10px] uppercase tracking-wider font-semibold">
                  NEW DROP
                </span>
              )}
              {discountPct > 0 && (
                <span className="px-2 py-0.5 bg-[#2455FF] text-white font-mono text-[10px] uppercase tracking-wider font-semibold">
                  -{discountPct}%
                </span>
              )}
            </>
          )}
        </div>

        {/* Wishlist & Quick View */}
        <div className="absolute top-2 right-2 flex flex-col gap-1.5 z-10">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`p-2 border border-[#101010] transition-colors ${
              isWishlisted
                ? 'bg-[#101010] text-[#C4FF45]'
                : 'bg-white/95 text-[#101010] hover:bg-[#C4FF45]'
            }`}
          >
            <Heart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              openQuickView(product.slug);
            }}
            aria-label={`Quick view ${product.name}`}
            className="p-2 bg-white/95 border border-[#101010] text-[#101010] hover:bg-[#101010] hover:text-white transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </Link>

      <div className="p-3 flex flex-col flex-1 justify-between gap-2">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#737373] truncate">
              {product.brand}
            </span>
            <span
              className={`px-1.5 py-0.5 border font-mono text-[9px] uppercase tracking-wider ${condition.badgeClass}`}
            >
              {condition.label}
            </span>
          </div>

          <Link to={`/product/${product.slug}`} className="block">
            <h3 className="font-heading font-semibold text-sm leading-snug line-clamp-2 hover:text-[#2455FF] transition-colors">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="font-mono font-semibold text-sm text-[#101010]">
                {formatINR(product.price)}
              </span>
              {product.original_price && product.original_price > product.price && (
                <span className="font-mono text-xs text-[#737373] line-through">
                  {formatINR(product.original_price)}
                </span>
              )}
            </div>
            <span className="font-mono text-[11px] text-[#737373]">
              {availableSizes.length > 0 ? `SIZE: ${availableSizes.join(', ')}` : 'NO STOCK'}
            </span>
          </div>

          <button
            type="button"
            disabled={isSoldOut}
            onClick={handleAddToCart}
            className={`w-full py-2 px-3 font-heading text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 border border-[#101010] transition-colors ${
              isSoldOut
                ? 'bg-[#D9D9D9] text-[#737373] cursor-not-allowed border-[#D9D9D9]'
                : 'bg-[#101010] text-[#F5F3ED] hover:bg-[#2455FF] hover:border-[#2455FF]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {isSoldOut ? 'Sold Out' : 'Add to Bag'}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
