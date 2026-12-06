import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Heart, MessageCircle, Share2, ShoppingBag, ZoomIn } from 'lucide-react';
import { toast } from 'sonner';
import { SeoHead } from '@/components/common/SeoHead';
import { EmptyState } from '@/components/common/EmptyState';
import { ProductCard } from '@/components/product/ProductCard';
import { CONDITION_META } from '@/constants/conditions';
import { calculateDiscountPercent, formatINR } from '@/utils/currency';
import { buildWhatsAppUrl } from '@/utils/whatsapp';
import {
  fetchProductBySlug,
  fetchRelatedProducts,
  getPrimaryImage,
  getProductTotalStock,
} from '@/services/productService';
import { useCartStore } from '@/features/cart/cartStore';
import { useWishlistStore } from '@/features/wishlist/wishlistStore';
import { useUIStore } from '@/stores/uiStore';
import { useStoreSettings } from '@/hooks/useStoreSettings';

export function ProductDetailPage() {
  const { slug = '' } = useParams();
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [quantity, setQuantity] = useState(1);

  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUIStore((s) => s.openCart);
  const { toggleWishlist, hasProduct } = useWishlistStore();
  const { data: settings } = useStoreSettings();

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => fetchProductBySlug(slug),
    enabled: Boolean(slug),
  });

  const { data: related = [] } = useQuery({
    queryKey: ['related-products', product?.id],
    queryFn: () => fetchRelatedProducts(product!, 4),
    enabled: Boolean(product?.id),
  });

  useEffect(() => {
    setActiveImgIdx(0);
    setQuantity(1);
    if (product?.variants?.length) {
      const firstInStock = product.variants.find((v) => v.stock_quantity > 0) ?? product.variants[0];
      setSelectedVariantId(firstInStock.id);
    }
  }, [product]);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 font-mono text-xs uppercase text-center">
        Loading piece...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <EmptyState
          title="Piece Not Found"
          description="This item may have been sold out or removed."
          actionLabel="Browse Shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  const images =
    product.images && product.images.length > 0
      ? [...product.images].sort((a, b) => a.display_order - b.display_order)
      : [{ id: 'fallback', storage_path: getPrimaryImage(product), alt_text: product.name, display_order: 0, is_primary: true, product_id: product.id }];

  const totalStock = getProductTotalStock(product);
  const isSoldOut = totalStock <= 0;
  const selectedVariant =
    product.variants?.find((v) => v.id === selectedVariantId) ?? product.variants?.[0];
  const unitPrice = selectedVariant?.price_override ?? product.price;
  const discountPct = calculateDiscountPercent(unitPrice, product.original_price);
  const condition = CONDITION_META[product.condition];
  const isWishlisted = hasProduct(product.id);
  const whatsappNumber = settings?.contact?.whatsapp_number || '919000000000';

  const handleAddToCart = () => {
    if (!selectedVariant || selectedVariant.stock_quantity <= 0) {
      toast.error('Selected size is out of stock');
      return;
    }
    addItem({
      productId: product.id,
      variantId: selectedVariant.id,
      slug: product.slug,
      name: product.name,
      sku: selectedVariant.sku,
      size: selectedVariant.size,
      colour: selectedVariant.colour,
      price: unitPrice,
      image: images[0].storage_path,
      quantity,
      maxStock: selectedVariant.stock_quantity,
    });
    toast.success(`Added ${product.name} to bag`);
    openCart();
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, url: shareUrl });
        return;
      } catch {
        // User cancelled share
      }
    }
    await navigator.clipboard.writeText(shareUrl);
    toast.success('Product link copied');
  };

  const whatsappDirectUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Hello Thrift Brands! I would like to buy:\nProduct: ${product.name}\nSKU: ${
      selectedVariant?.sku ?? product.sku
    }\nSize: ${selectedVariant?.size ?? 'Standard'}\nPrice: ${formatINR(unitPrice)}\nLink: ${
      window.location.href
    }`
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 pb-24 lg:pb-12">
      <SeoHead
        title={product.name}
        description={product.description}
        canonicalPath={`/product/${product.slug}`}
        ogImage={images[0]?.storage_path}
        structuredData={[
          {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: product.name,
            image: images.map((i) => i.storage_path),
            description: product.description,
            sku: product.sku,
            brand: { '@type': 'Brand', name: product.brand },
            offers: {
              '@type': 'Offer',
              priceCurrency: 'INR',
              price: Math.round(unitPrice / 100),
              availability: isSoldOut
                ? 'https://schema.org/OutOfStock'
                : 'https://schema.org/InStock',
              url: window.location.href,
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/` },
              { '@type': 'ListItem', position: 2, name: 'Shop', item: `${window.location.origin}/shop` },
              { '@type': 'ListItem', position: 3, name: product.name, item: window.location.href },
            ],
          },
        ]}
      />

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="font-mono text-xs text-[#737373] mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-[#101010]">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-[#101010]">Shop</Link>
        {product.category && (
          <>
            <span>/</span>
            <Link to={`/category/${product.category.slug}`} className="hover:text-[#101010]">
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[#101010] truncate">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Image Gallery */}
        <div className="lg:col-span-6 space-y-3">
          <div className="relative border-2 border-[#101010] bg-white aspect-[3/4] overflow-hidden">
            <img
              src={images[activeImgIdx]?.storage_path}
              alt={images[activeImgIdx]?.alt_text || product.name}
              onClick={() => setZoomed((z) => !z)}
              className={`w-full h-full object-cover cursor-zoom-in transition-transform duration-300 ${
                zoomed ? 'scale-150' : 'scale-100'
              }`}
            />
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              aria-label="Toggle image zoom"
              className="absolute bottom-3 right-3 p-2 bg-white/90 border border-[#101010]"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveImgIdx((i) => (i - 1 + images.length) % images.length)}
                  aria-label="Previous image"
                  className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-white/90 border border-[#101010]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveImgIdx((i) => (i + 1) % images.length)}
                  aria-label="Next image"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-white/90 border border-[#101010]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImgIdx(idx)}
                  className={`w-20 h-24 shrink-0 border-2 overflow-hidden ${
                    idx === activeImgIdx ? 'border-[#2455FF]' : 'border-[#101010] opacity-70'
                  }`}
                >
                  <img src={img.storage_path} alt={img.alt_text || product.name} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2 border-b border-[#D9D9D9] pb-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs uppercase tracking-wider text-[#2455FF] font-semibold">
                {product.brand} · SKU: {selectedVariant?.sku || product.sku}
              </span>
              <span className={`px-2 py-0.5 border font-mono text-xs uppercase ${condition.badgeClass}`}>
                Condition: {condition.label}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl uppercase leading-tight">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 pt-1">
              <span className="font-mono text-2xl sm:text-3xl font-bold">{formatINR(unitPrice)}</span>
              {product.original_price && product.original_price > unitPrice && (
                <>
                  <span className="font-mono text-base text-[#737373] line-through">
                    {formatINR(product.original_price)}
                  </span>
                  <span className="px-2 py-0.5 bg-[#C4FF45] border border-[#101010] font-mono text-xs font-bold">
                    SAVE {discountPct}%
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Variants */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-wider font-semibold">
                Available Size & Stock
              </span>
              <Link to="/size-guide" className="font-mono text-xs underline text-[#2455FF]">
                Size Guide
              </Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {(product.variants ?? []).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  disabled={v.stock_quantity <= 0}
                  onClick={() => {
                    setSelectedVariantId(v.id);
                    setQuantity(1);
                  }}
                  className={`px-4 py-2 border border-[#101010] font-mono text-xs uppercase transition-colors ${
                    selectedVariantId === v.id
                      ? 'bg-[#101010] text-[#C4FF45]'
                      : v.stock_quantity <= 0
                      ? 'opacity-40 line-through cursor-not-allowed bg-white'
                      : 'bg-white hover:bg-[#C4FF45]'
                  }`}
                >
                  {v.size} · {v.colour} ({v.stock_quantity} left)
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={isSoldOut || !selectedVariant || selectedVariant.stock_quantity <= 0}
                onClick={handleAddToCart}
                className="flex-1 py-4 bg-[#101010] text-[#C4FF45] font-heading font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#2455FF] hover:text-white disabled:bg-[#D9D9D9] disabled:text-[#737373] transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                {isSoldOut ? 'Sold Out' : 'Add to Bag'}
              </button>

              <button
                type="button"
                onClick={() => {
                  toggleWishlist(product.id);
                  toast.success(isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist');
                }}
                aria-label="Toggle wishlist"
                className={`px-4 border border-[#101010] ${
                  isWishlisted ? 'bg-[#101010] text-[#C4FF45]' : 'bg-white hover:bg-[#C4FF45]'
                }`}
              >
                <Heart className="w-5 h-5" fill={isWishlisted ? 'currentColor' : 'none'} />
              </button>

              <button
                type="button"
                onClick={handleShare}
                aria-label="Share product"
                className="px-4 border border-[#101010] bg-white hover:bg-[#C4FF45]"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>

            {!isSoldOut && (
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3.5 border-2 border-[#101010] bg-[#C4FF45] text-[#101010] font-heading font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#16A34A] hover:text-white transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Buy via WhatsApp
              </a>
            )}
          </div>

          {/* Details & Thrift Condition Grading */}
          <div className="border border-[#101010] bg-white divide-y divide-[#D9D9D9]">
            <div className="p-4 space-y-1">
              <h2 className="font-heading text-xs uppercase tracking-wider font-bold">
                Description
              </h2>
              <p className="text-sm text-[#101010] leading-relaxed">{product.description}</p>
            </div>

            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="font-mono uppercase text-[#737373] block">Material</span>
                <span className="font-medium">{product.material || 'Not specified'}</span>
              </div>
              <div>
                <span className="font-mono uppercase text-[#737373] block">Measurements</span>
                <span className="font-medium">{product.measurements || 'See Size Guide'}</span>
              </div>
            </div>

            <div className="p-4 space-y-1">
              <span className="font-mono text-xs uppercase text-[#737373] block">
                Condition Grading ({condition.label})
              </span>
              <p className="text-xs text-[#101010]">{condition.description}</p>
              {product.defects_info && (
                <p className="text-xs text-[#DC2626] font-mono pt-1">
                  Wear Note: {product.defects_info}
                </p>
              )}
            </div>

            <div className="p-4 text-xs text-[#737373] space-y-1">
              <p>
                <strong className="text-[#101010]">Shipping:</strong>{' '}
                {settings?.shipping?.coverage || 'Confirmed during WhatsApp checkout.'}
              </p>
              <p>
                <strong className="text-[#101010]">Returns:</strong>{' '}
                <Link to="/return-policy" className="underline text-[#2455FF]">
                  View Return Policy
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 pt-10 border-t border-[#101010]">
          <h2 className="font-display text-3xl uppercase mb-6">You Might Also Like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Mobile Add to Bag Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 lg:hidden bg-[#F5F3ED] border-t-2 border-[#101010] p-3 flex items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-[#737373] truncate max-w-[160px]">{product.name}</p>
          <p className="font-mono font-bold text-base">{formatINR(unitPrice)}</p>
        </div>
        <button
          type="button"
          disabled={isSoldOut}
          onClick={handleAddToCart}
          className="px-6 py-3 bg-[#101010] text-[#C4FF45] font-heading text-xs uppercase tracking-wider font-bold disabled:opacity-40"
        >
          {isSoldOut ? 'Sold Out' : 'Add to Bag'}
        </button>
      </div>
    </div>
  );
}
