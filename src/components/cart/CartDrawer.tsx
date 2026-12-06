import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useUIStore } from '@/stores/uiStore';
import { useCartStore } from '@/features/cart/cartStore';
import { formatINR } from '@/utils/currency';
import { useStoreSettings } from '@/hooks/useStoreSettings';

export function CartDrawer() {
  const shouldReduceMotion = useReducedMotion();
  const { isCartOpen, closeCart } = useUIStore();
  const { items, removeItem, updateQuantity, getSubtotal } = useCartStore();
  const { data: settings } = useStoreSettings();

  const subtotal = getSubtotal();
  const flatShipping = settings?.shipping?.flat_rate_paise ?? 0;
  const freeAbove = settings?.shipping?.free_above_paise ?? 0;
  const shipping =
    subtotal === 0 ? 0 : freeAbove > 0 && subtotal >= freeAbove ? 0 : flatShipping;
  const total = subtotal + shipping;

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/50"
          />

          <motion.aside
            initial={shouldReduceMotion ? undefined : { x: '100%' }}
            animate={shouldReduceMotion ? undefined : { x: 0 }}
            exit={shouldReduceMotion ? undefined : { x: '100%' }}
            transition={{ type: 'tween', duration: 0.24 }}
            className="relative z-10 w-full max-w-md bg-[#F5F3ED] border-l-2 border-[#101010] h-full flex flex-col"
          >
            <div className="p-4 border-b border-[#101010] flex items-center justify-between bg-white">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" />
                <h2 className="font-display text-xl uppercase">Your Bag ({items.length})</h2>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close shopping bag"
                className="p-1.5 border border-[#101010] hover:bg-[#101010] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {items.length === 0 ? (
                <div className="py-16 text-center space-y-4">
                  <p className="font-mono text-xs uppercase text-[#737373]">Your bag is empty.</p>
                  <Link
                    to="/shop"
                    onClick={closeCart}
                    className="inline-block px-5 py-2.5 bg-[#101010] text-[#F5F3ED] font-heading text-xs uppercase tracking-wider"
                  >
                    Shop The Drop
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.variantId}
                    className="border border-[#101010] bg-white p-3 flex gap-3"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-24 object-cover border border-[#D9D9D9]"
                    />
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between gap-2">
                          <Link
                            to={`/product/${item.slug}`}
                            onClick={closeCart}
                            className="font-heading text-sm font-semibold truncate hover:text-[#2455FF]"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item.variantId)}
                            aria-label={`Remove ${item.name}`}
                            className="text-[#737373] hover:text-[#DC2626]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="font-mono text-[11px] text-[#737373]">
                          SIZE: {item.size} · SKU: {item.sku}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div className="inline-flex items-center border border-[#101010]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 hover:bg-[#F5F3ED]"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-3 font-mono text-xs">{item.quantity}</span>
                          <button
                            type="button"
                            disabled={item.quantity >= item.maxStock}
                            onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 hover:bg-[#F5F3ED] disabled:opacity-40"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="font-mono text-sm font-semibold">
                          {formatINR(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-4 border-t border-[#101010] bg-white space-y-3">
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#737373]">Subtotal</span>
                    <span className="font-mono font-medium">{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#737373]">Estimated Shipping</span>
                    <span className="font-mono font-medium">
                      {shipping === 0 ? 'FREE / TBD' : formatINR(shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#D9D9D9] font-semibold">
                    <span>Estimated Total</span>
                    <span className="font-mono text-base">{formatINR(total)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/cart"
                    onClick={closeCart}
                    className="py-3 text-center border border-[#101010] font-heading text-xs uppercase tracking-wider hover:bg-[#F5F3ED]"
                  >
                    View Bag
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={closeCart}
                    className="py-3 text-center bg-[#101010] text-[#C4FF45] font-heading text-xs uppercase tracking-wider hover:bg-[#2455FF] hover:text-white"
                  >
                    Checkout
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
