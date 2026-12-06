import { useQuery } from '@tanstack/react-query';
import { SeoHead } from '@/components/common/SeoHead';
import { ProductCard } from '@/components/product/ProductCard';
import { EmptyState } from '@/components/common/EmptyState';
import { useWishlistStore } from '@/features/wishlist/wishlistStore';
import { fetchProductsByIds } from '@/services/productService';

export function WishlistPage() {
  const { productIds, clearWishlist } = useWishlistStore();

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['wishlist-products', productIds],
    queryFn: () => fetchProductsByIds(productIds),
    enabled: productIds.length > 0,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <SeoHead title="Wishlist" canonicalPath="/wishlist" />
      <div className="flex items-end justify-between gap-4 pb-6 border-b border-[#101010] mb-8">
        <div>
          <p className="font-mono text-xs uppercase text-[#2455FF]">Saved Pieces</p>
          <h1 className="font-display text-4xl sm:text-5xl uppercase">Your Wishlist</h1>
        </div>
        {productIds.length > 0 && (
          <button
            type="button"
            onClick={clearWishlist}
            className="px-4 py-2 border border-[#101010] bg-white font-mono text-xs uppercase hover:bg-[#DC2626] hover:text-white"
          >
            Clear All
          </button>
        )}
      </div>

      {!productIds.length ? (
        <EmptyState
          title="Wishlist Is Empty"
          description="Tap the heart icon on any piece to save it here without creating an account."
          actionLabel="Explore Drops"
          actionTo="/shop"
        />
      ) : isLoading ? (
        <div className="font-mono text-xs uppercase">Loading saved pieces...</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
