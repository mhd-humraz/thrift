import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { SeoHead } from '@/components/common/SeoHead';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductGridSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { fetchCategoryBySlug } from '@/services/categoryService';
import { fetchProducts } from '@/services/productService';

export function CategoryPage() {
  const { slug = '' } = useParams();

  const { data: category, isLoading: catLoading } = useQuery({
    queryKey: ['category', slug],
    queryFn: () => fetchCategoryBySlug(slug),
    enabled: Boolean(slug),
  });

  const { data: products, isLoading: prodLoading } = useQuery({
    queryKey: ['category-products', slug],
    queryFn: () => fetchProducts({ categorySlug: slug, pageSize: 24 }),
    enabled: Boolean(slug),
  });

  if (catLoading) {
    return <div className="max-w-7xl mx-auto px-4 py-12 font-mono text-xs">Loading...</div>;
  }

  if (!category) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <EmptyState
          title="Category Not Found"
          description="This category does not exist or is currently inactive."
          actionLabel="Back to Shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <SeoHead
        title={category.name}
        description={category.description}
        canonicalPath={`/category/${category.slug}`}
      />
      <div className="border-b border-[#101010] pb-6 mb-8">
        <p className="font-mono text-xs uppercase text-[#2455FF] mb-1">Category</p>
        <h1 className="font-display text-4xl sm:text-5xl uppercase">{category.name}</h1>
        {category.description && (
          <p className="text-sm text-[#737373] mt-2 max-w-2xl">{category.description}</p>
        )}
      </div>

      {prodLoading ? (
        <ProductGridSkeleton count={8} />
      ) : !products?.items.length ? (
        <EmptyState
          title="No Pieces In This Category"
          description="Check back soon for new drops."
          actionLabel="Shop All"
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
