import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Instagram, Leaf, MessageCircle, ShieldCheck, Sparkles, Tag } from 'lucide-react';
import { SeoHead } from '@/components/common/SeoHead';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductGridSkeleton } from '@/components/ui/Skeleton';
import { MARQUEE_TEXT } from '@/constants/design';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { fetchActiveCategories } from '@/services/categoryService';
import { fetchActiveCollections } from '@/services/collectionService';
import { fetchProducts } from '@/services/productService';
import { fetchActiveInstagramGallery } from '@/services/adminService';
import { buildWhatsAppUrl } from '@/utils/whatsapp';

export function HomePage() {
  const shouldReduceMotion = useReducedMotion();
  const { data: settings } = useStoreSettings();

  const { data: categories = [] } = useQuery({
    queryKey: ['categories-active'],
    queryFn: fetchActiveCategories,
  });

  const { data: freshDrops, isLoading: dropsLoading } = useQuery({
    queryKey: ['home-fresh-drops'],
    queryFn: () => fetchProducts({ pageSize: 8, sortBy: 'latest', isWholesale: false }),
  });

  const { data: collections = [] } = useQuery({
    queryKey: ['collections-active'],
    queryFn: fetchActiveCollections,
  });

  const { data: igGallery = [] } = useQuery({
    queryKey: ['instagram-gallery'],
    queryFn: fetchActiveInstagramGallery,
  });

  const heroHeading = settings?.hero?.heading || 'NOT NEW.\nSTILL ICONIC.';
  const heroSubtext =
    settings?.hero?.subtext ||
    'Discover curated streetwear, vintage finds and affordable fashion.';
  const heroImage =
    settings?.hero?.image_url ||
    'https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1600&q=80';
  const budgetRanges = settings?.budget_ranges ?? [
    { label: 'Under ₹299', max_paise: 29900 },
    { label: 'Under ₹499', max_paise: 49900 },
    { label: 'Under ₹999', max_paise: 99900 },
    { label: 'Premium Finds', min_paise: 100000 },
  ];
  const whatsappNumber = settings?.contact?.whatsapp_number || '919000000000';
  const instagramUrl =
    settings?.brand?.instagram_url || 'https://www.instagram.com/thriftbrand.s_/';

  return (
    <>
      <SeoHead
        title="NOT NEW. STILL ICONIC."
        description="Curated streetwear, vintage clothing, and wholesale thrift bundles. Thrift More. Waste Less."
        canonicalPath="/"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: settings?.brand?.name || 'Thrift Brands',
          url: window.location.origin,
          sameAs: [instagramUrl],
        }}
      />

      {/* 1. Editorial Hero Section */}
      <section className="border-b-2 border-[#101010] bg-[#101010] text-[#F5F3ED] relative overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-14 flex flex-col justify-between gap-8 z-10">
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 bg-[#C4FF45] text-[#101010] font-mono text-xs uppercase font-semibold border border-[#101010]">
              <Sparkles className="w-3.5 h-3.5" />
              Curated Streetwear & Vintage
            </div>

            <motion.div
              initial={shouldReduceMotion ? undefined : { opacity: 0, y: 18 }}
              animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="space-y-5"
            >
              <h1 className="font-display text-5xl sm:text-7xl lg:text-8xl uppercase leading-[0.95] whitespace-pre-line">
                {heroHeading}
              </h1>
              <p className="text-base sm:text-lg text-[#D9D9D9] max-w-xl">{heroSubtext}</p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/shop"
                  className="px-7 py-4 bg-[#C4FF45] text-[#101010] font-heading font-bold text-sm uppercase tracking-wider hover:bg-[#2455FF] hover:text-white transition-colors inline-flex items-center gap-2"
                >
                  {settings?.hero?.primary_cta || 'SHOP THE DROP'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/wholesale"
                  className="px-7 py-4 border border-[#F5F3ED] text-[#F5F3ED] font-heading font-bold text-sm uppercase tracking-wider hover:bg-white hover:text-[#101010] transition-colors"
                >
                  {settings?.hero?.secondary_cta || 'EXPLORE WHOLESALE'}
                </Link>
              </div>
            </motion.div>

            <div className="flex flex-wrap gap-6 font-mono text-xs text-[#A3A3A3] uppercase">
              <span>Second Hand. First Class.</span>
              <span>•</span>
              <span>Old School. New Rules.</span>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[320px] border-t-2 lg:border-t-0 lg:border-l-2 border-[#101010]">
            <img
              src={heroImage}
              alt="Thrift Brands curated streetwear lookbook"
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-4 left-4 bg-[#101010]/90 border border-[#C4FF45] px-3 py-2 font-mono text-xs text-[#C4FF45] uppercase">
              Thrift More. Waste Less.
            </div>
          </div>
        </div>
      </section>

      {/* 2. Trending Marquee */}
      <div className="bg-[#C4FF45] border-b-2 border-[#101010] py-2.5 overflow-hidden whitespace-nowrap">
        <div className="inline-flex animate-marquee">
          <span className="font-display text-lg sm:text-xl uppercase tracking-wider text-[#101010] mx-4">
            {MARQUEE_TEXT} — {MARQUEE_TEXT} —
          </span>
          <span className="font-display text-lg sm:text-xl uppercase tracking-wider text-[#101010] mx-4">
            {MARQUEE_TEXT} — {MARQUEE_TEXT} —
          </span>
        </div>
      </div>

      {/* 3. Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#2455FF] mb-1">
              Browse Archive
            </p>
            <h2 className="font-display text-3xl sm:text-5xl uppercase">Shop by Category</h2>
          </div>
          <Link
            to="/shop"
            className="font-heading text-xs uppercase tracking-wider underline underline-offset-4 hover:text-[#2455FF]"
          >
            View All
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className="group border border-[#101010] bg-white overflow-hidden relative"
            >
              <div className="aspect-[4/3] bg-[#E9E6DD] overflow-hidden">
                {cat.image_path && (
                  <img
                    src={cat.image_path}
                    alt={cat.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                )}
              </div>
              <div className="p-3 border-t border-[#101010] flex items-center justify-between gap-2 bg-white group-hover:bg-[#C4FF45] transition-colors">
                <span className="font-heading text-xs sm:text-sm font-bold uppercase truncate">
                  {cat.name}
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Fresh Drops */}
      <section className="max-w-7xl mx-auto px-4 py-10 border-t border-[#D9D9D9]">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#2455FF] mb-1">
              Just Landed
            </p>
            <h2 className="font-display text-3xl sm:text-5xl uppercase">Fresh Drops</h2>
          </div>
          <Link
            to="/new-drops"
            className="px-4 py-2 border border-[#101010] bg-white font-heading text-xs uppercase tracking-wider hover:bg-[#101010] hover:text-[#C4FF45] transition-colors"
          >
            See All Drops
          </Link>
        </div>

        {dropsLoading ? (
          <ProductGridSkeleton count={8} />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {(freshDrops?.items ?? []).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 5. Featured Collections */}
      {collections.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12 border-t border-[#D9D9D9]">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#2455FF] mb-1">
                Curated Edits
              </p>
              <h2 className="font-display text-3xl sm:text-5xl uppercase">Featured Collections</h2>
            </div>
            <Link
              to="/collections"
              className="font-heading text-xs uppercase tracking-wider underline underline-offset-4 hover:text-[#2455FF]"
            >
              All Collections
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {collections.slice(0, 3).map((col) => (
              <Link
                key={col.id}
                to={`/collections/${col.slug}`}
                className="group border border-[#101010] bg-[#101010] text-[#F5F3ED] relative overflow-hidden aspect-[16/10] flex items-end"
              >
                {col.banner_path && (
                  <img
                    src={col.banner_path}
                    alt={col.name}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover opacity-65 group-hover:scale-105 transition-transform duration-500"
                  />
                )}
                <div className="relative z-10 p-5 bg-gradient-to-t from-black/90 via-black/50 to-transparent w-full">
                  <h3 className="font-display text-2xl uppercase">{col.name}</h3>
                  <p className="text-xs text-[#D9D9D9] line-clamp-2 mt-1">{col.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 6. Shop by Budget */}
      <section className="max-w-7xl mx-auto px-4 py-12 border-t border-[#D9D9D9]">
        <div className="mb-6">
          <p className="font-mono text-xs uppercase tracking-widest text-[#2455FF] mb-1">
            Wear Different
          </p>
          <h2 className="font-display text-3xl sm:text-5xl uppercase">Shop by Budget</h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {budgetRanges.map((range) => {
            const params = new URLSearchParams();
            if (range.max_paise) params.set('maxPrice', String(range.max_paise));
            if (range.min_paise) params.set('minPrice', String(range.min_paise));
            return (
              <Link
                key={range.label}
                to={`/shop?${params.toString()}`}
                className="border-2 border-[#101010] bg-white p-6 hover:bg-[#C4FF45] transition-colors brutal-shadow-sm flex items-center justify-between"
              >
                <div>
                  <Tag className="w-5 h-5 mb-2" />
                  <span className="font-display text-2xl uppercase block">{range.label}</span>
                </div>
                <ArrowRight className="w-5 h-5" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* 7. Wholesale Banner */}
      <section className="bg-[#2455FF] text-white border-y-2 border-[#101010] py-14 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <span className="inline-block px-3 py-1 bg-[#C4FF45] text-[#101010] font-mono text-xs font-bold uppercase">
              Resellers & Thrift Store Owners
            </span>
            <h2 className="font-display text-4xl sm:text-6xl uppercase leading-[0.95]">
              BUY BULK.
              <br />
              BUILD YOUR BUSINESS.
            </h2>
            <p className="text-sm sm:text-base text-white/90 max-w-xl">
              Explore curated wholesale bales, mixed-size vintage bundles, and low minimum order
              quantities built for college pop-ups and independent resellers.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
            <Link
              to="/wholesale"
              className="px-6 py-4 bg-[#101010] text-[#C4FF45] font-heading font-bold text-sm uppercase tracking-wider text-center hover:bg-white hover:text-[#101010] transition-colors"
            >
              Explore Wholesale
            </Link>
            <a
              href={buildWhatsAppUrl(
                whatsappNumber,
                'Hello Thrift Brands! I am interested in wholesale bundles.'
              )}
              target="_blank"
              rel="noreferrer"
              className="px-6 py-4 bg-white text-[#101010] font-heading font-bold text-sm uppercase tracking-wider text-center inline-flex items-center justify-center gap-2 hover:bg-[#C4FF45] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Enquiry
            </a>
          </div>
        </div>
      </section>

      {/* 8. Why Thrift Brands? */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <h2 className="font-display text-3xl sm:text-4xl uppercase mb-8">Why Thrift Brands?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border border-[#101010] bg-white p-6 space-y-2">
            <Leaf className="w-6 h-6 text-[#16A34A]" />
            <h3 className="font-heading font-bold text-lg uppercase">Thrift More. Waste Less.</h3>
            <p className="text-sm text-[#737373]">
              Every pre-loved garment kept in rotation extends clothing lifecycles and reduces
              textile waste.
            </p>
          </div>
          <div className="border border-[#101010] bg-white p-6 space-y-2">
            <ShieldCheck className="w-6 h-6 text-[#2455FF]" />
            <h3 className="font-heading font-bold text-lg uppercase">Honest Condition Grading</h3>
            <p className="text-sm text-[#737373]">
              Each piece lists transparent condition grades, measurements, and any visible wear
              before you order.
            </p>
          </div>
          <div className="border border-[#101010] bg-white p-6 space-y-2">
            <MessageCircle className="w-6 h-6 text-[#101010]" />
            <h3 className="font-heading font-bold text-lg uppercase">Direct WhatsApp Checkout</h3>
            <p className="text-sm text-[#737373]">
              Confirm real-time availability, shipping details, and payment directly with our team
              on WhatsApp.
            </p>
          </div>
        </div>
      </section>

      {/* 9. Instagram Section */}
      {igGallery.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12 border-t border-[#D9D9D9]">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#2455FF] mb-1">
                @thriftbrand.s_
              </p>
              <h2 className="font-display text-3xl sm:text-4xl uppercase">As Seen On Instagram</h2>
            </div>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 border border-[#101010] bg-white font-heading text-xs uppercase tracking-wider hover:bg-[#C4FF45]"
            >
              <Instagram className="w-4 h-4" /> Follow Us
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {igGallery.map((item) => (
              <a
                key={item.id}
                href={item.post_url || instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="group border border-[#101010] aspect-square overflow-hidden bg-white"
              >
                <img
                  src={item.image_path}
                  alt="Thrift Brands Instagram post"
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </a>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
