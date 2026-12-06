import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { SeoHead } from '@/components/common/SeoHead';
import { EmptyState } from '@/components/common/EmptyState';
import { fetchActiveCollections } from '@/services/collectionService';

export function CollectionsPage() {
  const { data: collections = [], isLoading } = useQuery({
    queryKey: ['collections-active'],
    queryFn: fetchActiveCollections,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <SeoHead title="Collections" canonicalPath="/collections" />
      <h1 className="font-display text-4xl sm:text-5xl uppercase mb-8">Collections</h1>

      {isLoading ? (
        <div className="font-mono text-xs uppercase">Loading collections...</div>
      ) : !collections.length ? (
        <EmptyState
          title="No Active Collections"
          description="Check back soon for new curated edits."
          actionLabel="Shop All"
          actionTo="/shop"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {collections.map((col) => (
            <Link
              key={col.id}
              to={`/collections/${col.slug}`}
              className="group border-2 border-[#101010] bg-white overflow-hidden brutal-shadow-sm"
            >
              <div className="aspect-[16/9] bg-[#E9E6DD] overflow-hidden">
                {col.banner_path && (
                  <img
                    src={col.banner_path}
                    alt={col.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                )}
              </div>
              <div className="p-5 border-t border-[#101010]">
                <h2 className="font-display text-2xl uppercase">{col.name}</h2>
                <p className="text-sm text-[#737373] mt-1">{col.description}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
