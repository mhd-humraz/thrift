import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Filter, X } from 'lucide-react';
import { SeoHead } from '@/components/common/SeoHead';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductGridSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { fetchProducts, type ProductQueryParams } from '@/services/productService';
import { fetchActiveCategories } from '@/services/categoryService';
import type { ProductCondition } from '@/types/domain';
import { useDebounce } from '@/hooks/useDebounce';

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '30', '32', '34', '36'];
const CONDITIONS: Array<{ value: ProductCondition; label: string }> = [
  { value: 'like_new', label: 'Like New' },
  { value: 'excellent', label: 'Excellent' },
  { value: 'good', label: 'Good' },
  { value: 'fair', label: 'Fair' },
];

export function ShopPage({
  forcedNewArrivals = false,
  pageTitle = 'Shop All Drops',
}: {
  forcedNewArrivals?: boolean;
  pageTitle?: string;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [searchText, setSearchText] = useState(searchParams.get('q') ?? '');
  const debouncedSearch = useDebounce(searchText, 300);

  const page = Number(searchParams.get('page') ?? '1');
  const categorySlug = searchParams.get('category') ?? '';
  const size = searchParams.get('size') ?? '';
  const condition = (searchParams.get('condition') ?? '') as ProductCondition | '';
  const sortBy = (searchParams.get('sort') ?? 'latest') as ProductQueryParams['sortBy'];
  const minPrice = searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined;
  const maxPrice = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined;
  const inStockOnly = searchParams.get('inStock') === 'true';
  const retailOrWholesale = searchParams.get('type') ?? 'all';

  const { data: categories = [] } = useQuery({
    queryKey: ['categories-active'],
    queryFn: fetchActiveCategories,
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [
      'shop-products',
      {
        page,
        debouncedSearch,
        categorySlug,
        size,
        condition,
        sortBy,
        minPrice,
        maxPrice,
        inStockOnly,
        retailOrWholesale,
        forcedNewArrivals,
      },
    ],
    queryFn: () =>
      fetchProducts({
        page,
        pageSize: 12,
        search: debouncedSearch || undefined,
        categorySlug: categorySlug || undefined,
        size: size || undefined,
        condition: condition || undefined,
        minPricePaise: minPrice,
        maxPricePaise: maxPrice,
        inStockOnly,
        isWholesale:
          retailOrWholesale === 'wholesale'
            ? true
            : retailOrWholesale === 'retail'
            ? false
            : undefined,
        isNewArrival: forcedNewArrivals || undefined,
        sortBy,
      }),
  });

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value) next.delete(key);
    else next.set(key, value);
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearchText('');
    setSearchParams({});
  };

  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / 12));

  const filterSidebar = (
    <div className="space-y-6">
      <div>
        <label className="font-mono text-xs uppercase tracking-wider block mb-2">
          Search Catalogue
        </label>
        <input
          type="search"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Name, brand, SKU..."
          className="w-full px-3 py-2 border border-[#101010] bg-white text-sm"
        />
      </div>

      <div>
        <p className="font-mono text-xs uppercase tracking-wider mb-2">Category</p>
        <select
          value={categorySlug}
          onChange={(e) => updateParam('category', e.target.value || null)}
          className="w-full px-3 py-2 border border-[#101010] bg-white text-sm"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <p className="font-mono text-xs uppercase tracking-wider mb-2">Size</p>
        <div className="flex flex-wrap gap-1.5">
          {SIZES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => updateParam('size', size === s ? null : s)}
              className={`px-2.5 py-1 border border-[#101010] font-mono text-xs ${
                size === s ? 'bg-[#101010] text-[#C4FF45]' : 'bg-white hover:bg-[#C4FF45]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="font-mono text-xs uppercase tracking-wider mb-2">Condition</p>
        <select
          value={condition}
          onChange={(e) => updateParam('condition', e.target.value || null)}
          className="w-full px-3 py-2 border border-[#101010] bg-white text-sm"
        >
          <option value="">Any Condition</option>
          {CONDITIONS.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <p className="font-mono text-xs uppercase tracking-wider mb-2">Type</p>
        <select
          value={retailOrWholesale}
          onChange={(e) => updateParam('type', e.target.value === 'all' ? null : e.target.value)}
          className="w-full px-3 py-2 border border-[#101010] bg-white text-sm"
        >
          <option value="all">Retail & Wholesale</option>
          <option value="retail">Retail Pieces Only</option>
          <option value="wholesale">Wholesale Bundles Only</option>
        </select>
      </div>

      <label className="flex items-center gap-2 text-sm cursor-pointer">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : null)}
          className="w-4 h-4 accent-[#101010]"
        />
        In-stock pieces only
      </label>

      <button
        type="button"
        onClick={clearFilters}
        className="w-full py-2 border border-[#101010] bg-white font-heading text-xs uppercase tracking-wider hover:bg-[#101010] hover:text-white"
      >
        Reset Filters
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <SeoHead
        title={pageTitle}
        description="Browse curated thrift streetwear, vintage tees, jackets, denim, and wholesale bundles."
        canonicalPath={forcedNewArrivals ? '/new-drops' : '/shop'}
      />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#101010] mb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#2455FF] mb-1">
            Catalogue
          </p>
          <h1 className="font-display text-4xl sm:text-5xl uppercase">{pageTitle}</h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden px-4 py-2 border border-[#101010] bg-white font-heading text-xs uppercase tracking-wider flex items-center gap-2"
          >
            <Filter className="w-4 h-4" /> Filters
          </button>

          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="px-3 py-2 border border-[#101010] bg-white font-mono text-xs uppercase"
          >
            <option value="latest">Latest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="featured">Featured</option>
            <option value="name_asc">Name: A–Z</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="hidden lg:block lg:col-span-3">{filterSidebar}</aside>

        <div className="lg:col-span-9">
          {isLoading ? (
            <ProductGridSkeleton count={8} />
          ) : isError ? (
            <EmptyState
              title="Could Not Load Products"
              description="Check your connection or Supabase configuration and try again."
              actionLabel="Retry"
              onAction={() => refetch()}
            />
          ) : !data?.items.length ? (
            <EmptyState
              title="No Pieces Found"
              description="No products match your current filters. Try clearing filters or searching another keyword."
              actionLabel="Reset Filters"
              onAction={clearFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {data.items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => updateParam('page', String(page - 1))}
                    className="px-4 py-2 border border-[#101010] bg-white font-mono text-xs disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <span className="font-mono text-xs px-3">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => updateParam('page', String(page + 1))}
                    className="px-4 py-2 border border-[#101010] bg-white font-mono text-xs disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative z-10 w-80 max-w-full bg-[#F5F3ED] border-r-2 border-[#101010] h-full p-5 overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#101010] mb-5">
              <h2 className="font-display text-2xl uppercase">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 border border-[#101010] bg-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {filterSidebar}
          </div>
        </div>
      )}
    </div>
  );
}
