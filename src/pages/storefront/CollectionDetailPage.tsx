import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { SeoHead } from '@/components/common/SeoHead';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductGridSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { fetchCollectionBySlug } from '@/services/collectionService';
import { fetchProducts } from '@/services/productService';

export function CollectionDetailPage() {
  const { slug = '' } = useParams();

  const { data: collection, isLoading: colLoading } = useQuery({
    queryKey: ['collection', slug],
    queryFn: () => fetchCollectionBySlug(slug),
    enabled: Boolean(slug),
  });

  const { data: products, isLoading: prodLoading } = useQuery({
    queryKey: ['collection-products', slug],
    queryFn: () => fetchProducts({ collectionSlug: slug, pageSize: 24 }),
    enabled: Boolean(slug),
  });

  if (colLoading) {
    return <div className="max-w-7xl mx-auto px-4 py-12 font-mono text-xs">Loading...</div>;
  }

  if (!collection) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <EmptyState
          title="Collection Not Found"
          description="This collection may have been archived."
          actionLabel="View Collections"
          actionTo="/collections"
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <SeoHead
        title={collection.name}
        description={collection.description}
        canonicalPath={`/collections/${collection.slug}`}
      />
      <div className="border-b border-[#101010] pb-6 mb-8">
        <p className="font-mono text-xs uppercase text-[#2455FF] mb-1">Collection</p>
        <h1 className="font-display text-4xl sm:text-5xl uppercase">{collection.name}</h1>
        {collection.description && (
          <p className="text-sm text-[#737373] mt-2 max-w-2xl">{collection.description}</p>
        )}
      </div>

      {prodLoading ? (
        <ProductGridSkeleton count={8} />
      ) : !products?.items.length ? (
        <EmptyState
          title="No Pieces Yet"
          description="Products will appear here once assigned to this collection."
          actionLabel="Browse Shop"
          actionTo="/shop"
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
