import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { SeoHead } from '@/components/common/SeoHead';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductGridSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { useDebounce } from '@/hooks/useDebounce';
import { fetchProducts, fetchSearchSuggestions } from '@/services/productService';
import { formatINR } from '@/utils/currency';

export function SearchPage() {
  const [query, setQuery] = useState('');
  const debounced = useDebounce(query, 300);

  const { data: suggestions = [] } = useQuery({
    queryKey: ['search-suggestions', debounced],
    queryFn: () => fetchSearchSuggestions(debounced),
    enabled: debounced.trim().length >= 2,
  });

  const { data: results, isLoading } = useQuery({
    queryKey: ['search-results', debounced],
    queryFn: () => fetchProducts({ search: debounced, pageSize: 20 }),
    enabled: debounced.trim().length >= 1,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <SeoHead title="Search" canonicalPath="/search" />
      <h1 className="font-display text-4xl sm:text-5xl uppercase">Search Archive</h1>

      <div className="relative max-w-2xl">
        <div className="flex border-2 border-[#101010] bg-white">
          <span className="p-3.5 text-[#737373]">
            <Search className="w-5 h-5" />
          </span>
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product name, brand, SKU, or style..."
            className="flex-1 py-3 pr-4 text-sm outline-none"
          />
        </div>

        {suggestions.length > 0 && (
          <div className="mt-2 border border-[#101010] bg-white divide-y divide-[#D9D9D9]">
            {suggestions.map((s) => (
              <Link
                key={s.id}
                to={`/product/${s.slug}`}
                className="flex items-center justify-between px-4 py-2.5 text-sm hover:bg-[#C4FF45]"
              >
                <span className="font-heading font-medium">{s.name}</span>
                <span className="font-mono text-xs">{formatINR(s.price)}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {!debounced.trim() ? (
        <p className="font-mono text-xs uppercase text-[#737373]">
          Type at least 2 characters to search published drops.
        </p>
      ) : isLoading ? (
        <ProductGridSkeleton count={4} />
      ) : !results?.items.length ? (
        <EmptyState
          title="No Matching Pieces"
          description={`Nothing matched "${debounced}". Try another keyword or browse all drops.`}
          actionLabel="Browse Shop"
          actionTo="/shop"
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {results.items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
