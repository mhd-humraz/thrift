import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { X, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { useUIStore } from '@/stores/uiStore';
import { fetchProductBySlug, getPrimaryImage } from '@/services/productService';
import { formatINR } from '@/utils/currency';
import { CONDITION_META } from '@/constants/conditions';
import { useCartStore } from '@/features/cart/cartStore';

export function ProductQuickViewModal() {
  const { quickViewProductSlug, closeQuickView, openCart } = useUIStore();
  const addItem = useCartStore((s) => s.addItem);
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');

  const { data: product, isLoading } = useQuery({
    queryKey: ['quick-view', quickViewProductSlug],
    queryFn: () => fetchProductBySlug(quickViewProductSlug!),
    enabled: Boolean(quickViewProductSlug),
  });

  useEffect(() => {
    if (product?.variants?.length) {
      const firstInStock = product.variants.find((v) => v.stock_quantity > 0) ?? product.variants[0];
      setSelectedVariantId(firstInStock.id);
    }
  }, [product]);

  if (!quickViewProductSlug) return null;

  const selectedVariant = product?.variants?.find((v) => v.id === selectedVariantId);

  const handleAdd = () => {
    if (!product || !selectedVariant || selectedVariant.stock_quantity <= 0) return;
    addItem({
      productId: product.id,
      variantId: selectedVariant.id,
      slug: product.slug,
      name: product.name,
      sku: selectedVariant.sku,
      size: selectedVariant.size,
      colour: selectedVariant.colour,
      price: selectedVariant.price_override ?? product.price,
      image: getPrimaryImage(product),
      quantity: 1,
      maxStock: selectedVariant.stock_quantity,
    });
    closeQuickView();
    openCart();
    toast.success(`Added ${product.name} to bag`);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Product Quick View"
    >
      <div className="bg-[#F5F3ED] border-2 border-[#101010] max-w-2xl w-full relative brutal-shadow overflow-hidden">
        <button
          type="button"
          onClick={closeQuickView}
          aria-label="Close quick view"
          className="absolute top-3 right-3 z-10 p-2 bg-white border border-[#101010] hover:bg-[#101010] hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        {isLoading || !product ? (
          <div className="p-12 text-center font-mono text-xs uppercase">Loading Piece...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="aspect-[3/4] bg-[#E9E6DD]">
              <img
                src={getPrimaryImage(product)}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs uppercase text-[#737373]">
                    {product.brand}
                  </span>
                  <span
                    className={`px-2 py-0.5 border font-mono text-[10px] uppercase ${
                      CONDITION_META[product.condition].badgeClass
                    }`}
                  >
                    {CONDITION_META[product.condition].label}
                  </span>
                </div>
                <h2 className="font-display text-2xl uppercase leading-tight">{product.name}</h2>
                <p className="font-mono text-xl font-semibold">{formatINR(product.price)}</p>
                <p className="text-sm text-[#737373] line-clamp-3">{product.description}</p>

                <div>
                  <p className="font-mono text-xs uppercase text-[#737373] mb-1.5">Select Size</p>
                  <div className="flex flex-wrap gap-2">
                    {(product.variants ?? []).map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        disabled={v.stock_quantity <= 0}
                        onClick={() => setSelectedVariantId(v.id)}
                        className={`px-3 py-1.5 font-mono text-xs border border-[#101010] ${
                          selectedVariantId === v.id
                            ? 'bg-[#101010] text-[#C4FF45]'
                            : v.stock_quantity <= 0
                            ? 'opacity-40 line-through cursor-not-allowed'
                            : 'bg-white hover:bg-[#C4FF45]'
                        }`}
                      >
                        {v.size} ({v.stock_quantity})
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  disabled={!selectedVariant || selectedVariant.stock_quantity <= 0}
                  onClick={handleAdd}
                  className="w-full py-3 bg-[#101010] text-[#F5F3ED] font-heading text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#2455FF] disabled:opacity-40"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add to Bag
                </button>
                <Link
                  to={`/product/${product.slug}`}
                  onClick={closeQuickView}
                  className="block w-full py-2.5 text-center border border-[#101010] font-heading text-xs uppercase tracking-wider hover:bg-white"
                >
                  View Full Details
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
