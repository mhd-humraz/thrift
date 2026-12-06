import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useCartStore } from '@/features/cart/cartStore';
import { useWishlistStore } from '@/features/wishlist/wishlistStore';
import { useUIStore } from '@/stores/uiStore';
import { useStoreSettings } from '@/hooks/useStoreSettings';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'New Drops', to: '/new-drops' },
  { label: 'Collections', to: '/collections' },
  { label: 'Wholesale', to: '/wholesale' },
];

export function Navbar() {
  const shouldReduceMotion = useReducedMotion();
  const { isMobileMenuOpen, openMobileMenu, closeMobileMenu, openCart } = useUIStore();
  const totalItems = useCartStore((s) => s.getTotalItems());
  const wishlistCount = useWishlistStore((s) => s.productIds.length);
  const { data: settings } = useStoreSettings();

  const brandName = settings?.brand?.name || 'THRIFT BRANDS';
  const logoPath = settings?.brand?.logo_path;

  return (
    <header className="sticky top-0 z-40 bg-[#F5F3ED]/95 backdrop-blur-sm border-b border-[#101010]">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openMobileMenu}
            aria-label="Open menu"
            className="lg:hidden p-2 border border-[#101010] bg-white hover:bg-[#C4FF45]"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link to="/" className="flex items-center gap-2">
            {logoPath ? (
              <img src={logoPath} alt={brandName} className="h-9 w-auto object-contain" />
            ) : (
              <span className="font-display text-2xl md:text-3xl tracking-wide uppercase text-[#101010]">
                {brandName}
              </span>
            )}
          </Link>
        </div>

        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `font-heading text-xs uppercase tracking-wider transition-colors ${
                  isActive
                    ? 'text-[#2455FF] font-bold underline underline-offset-4'
                    : 'text-[#101010] hover:text-[#2455FF]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/search"
            aria-label="Search products"
            className="p-2 border border-[#101010] bg-white hover:bg-[#C4FF45] transition-colors"
          >
            <Search className="w-4 h-4" />
          </Link>

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative p-2 border border-[#101010] bg-white hover:bg-[#C4FF45] transition-colors"
          >
            <Heart className="w-4 h-4" />
            {wishlistCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-[#2455FF] text-white font-mono text-[10px] flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={openCart}
            aria-label="Open shopping bag"
            className="relative px-3 py-2 border border-[#101010] bg-[#101010] text-[#F5F3ED] hover:bg-[#2455FF] hover:border-[#2455FF] transition-colors flex items-center gap-2"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="font-mono text-xs font-semibold">{totalItems}</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMobileMenu}
              className="fixed inset-0 bg-black/50"
            />
            <motion.div
              initial={shouldReduceMotion ? undefined : { x: '-100%' }}
              animate={shouldReduceMotion ? undefined : { x: 0 }}
              exit={shouldReduceMotion ? undefined : { x: '-100%' }}
              transition={{ type: 'tween', duration: 0.22 }}
              className="relative z-10 w-72 bg-[#F5F3ED] border-r-2 border-[#101010] h-full p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#101010]">
                  <span className="font-display text-2xl uppercase">{brandName}</span>
                  <button
                    type="button"
                    onClick={closeMobileMenu}
                    aria-label="Close menu"
                    className="p-1.5 border border-[#101010] bg-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <nav className="mt-6 flex flex-col gap-3">
                  {NAV_LINKS.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      end={link.to === '/'}
                      onClick={closeMobileMenu}
                      className={({ isActive }) =>
                        `py-2 px-3 border font-heading text-sm uppercase tracking-wider ${
                          isActive
                            ? 'bg-[#101010] text-[#C4FF45] border-[#101010]'
                            : 'bg-white border-[#101010] text-[#101010]'
                        }`
                      }
                    >
                      {link.label}
                    </NavLink>
                  ))}
                  <Link
                    to="/search"
                    onClick={closeMobileMenu}
                    className="py-2 px-3 border border-[#101010] bg-white font-heading text-sm uppercase tracking-wider"
                  >
                    Search
                  </Link>
                  <Link
                    to="/wishlist"
                    onClick={closeMobileMenu}
                    className="py-2 px-3 border border-[#101010] bg-white font-heading text-sm uppercase tracking-wider"
                  >
                    Wishlist ({wishlistCount})
                  </Link>
                </nav>
              </div>

              <div className="pt-4 border-t border-[#D9D9D9] font-mono text-[11px] text-[#737373]">
                NOT NEW. STILL ICONIC.
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
