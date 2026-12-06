import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { SeoHead } from '@/components/common/SeoHead';
import { EmptyState } from '@/components/common/EmptyState';
import { useCartStore } from '@/features/cart/cartStore';
import { formatINR } from '@/utils/currency';
import { useStoreSettings } from '@/hooks/useStoreSettings';

export function CartPage() {
  const { items, removeItem, updateQuantity, getSubtotal } = useCartStore();
  const { data: settings } = useStoreSettings();

  const subtotal = getSubtotal();
  const flatShipping = settings?.shipping?.flat_rate_paise ?? 0;
  const freeAbove = settings?.shipping?.free_above_paise ?? 0;
  const shipping =
    subtotal === 0 ? 0 : freeAbove > 0 && subtotal >= freeAbove ? 0 : flatShipping;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <SeoHead title="Shopping Bag" canonicalPath="/cart" />
      <h1 className="font-display text-4xl sm:text-5xl uppercase mb-8">Shopping Bag</h1>

      {items.length === 0 ? (
        <EmptyState
          title="Your Bag Is Empty"
          description="Add curated vintage pieces or wholesale bundles to get started."
          actionLabel="Shop The Drop"
          actionTo="/shop"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-3">
            {items.map((item) => (
              <div
                key={item.variantId}
                className="border border-[#101010] bg-white p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-24 h-28 object-cover border border-[#D9D9D9]"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item.slug}`}
                    className="font-heading font-bold text-base hover:text-[#2455FF]"
                  >
                    {item.name}
                  </Link>
                  <p className="font-mono text-xs text-[#737373] mt-0.5">
                    SKU: {item.sku} · Size: {item.size} · Colour: {item.colour}
                  </p>
                  <p className="font-mono text-sm font-semibold mt-2">{formatINR(item.price)}</p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="inline-flex items-center border border-[#101010]">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                      className="p-2 hover:bg-[#F5F3ED]"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-4 font-mono text-xs">{item.quantity}</span>
                    <button
                      type="button"
                      disabled={item.quantity >= item.maxStock}
                      onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                      className="p-2 hover:bg-[#F5F3ED] disabled:opacity-40"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.variantId)}
                    aria-label="Remove item"
                    className="p-2 text-[#737373] hover:text-[#DC2626]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 border-2 border-[#101010] bg-white p-6 space-y-4 h-fit brutal-shadow-sm">
            <h2 className="font-display text-2xl uppercase">Order Summary</h2>
            <div className="space-y-2 text-sm border-b border-[#D9D9D9] pb-4">
              <div className="flex justify-between">
                <span className="text-[#737373]">Subtotal</span>
                <span className="font-mono font-semibold">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#737373]">Estimated Shipping</span>
                <span className="font-mono font-semibold">
                  {shipping === 0 ? 'FREE / TBD' : formatINR(shipping)}
                </span>
              </div>
            </div>
            <div className="flex justify-between font-bold text-base">
              <span>Estimated Total</span>
              <span className="font-mono">{formatINR(subtotal + shipping)}</span>
            </div>
            <Link
              to="/checkout"
              className="block w-full py-3.5 bg-[#101010] text-[#C4FF45] font-heading font-bold text-sm uppercase tracking-wider text-center hover:bg-[#2455FF] hover:text-white transition-colors"
            >
              Proceed to Checkout
            </Link>
            <Link
              to="/shop"
              className="block w-full py-2.5 border border-[#101010] font-heading text-xs uppercase tracking-wider text-center hover:bg-[#F5F3ED]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
