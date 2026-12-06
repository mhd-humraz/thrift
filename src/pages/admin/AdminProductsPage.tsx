import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, Edit, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { fetchAllProductsAdmin } from '@/services/adminService';
import { getPrimaryImage, getProductTotalStock } from '@/services/productService';
import { formatINR } from '@/utils/currency';
import { supabase } from '@/lib/supabase/client';
import type { Product } from '@/types/domain';

export function AdminProductsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['admin-products'],
    queryFn: fetchAllProductsAdmin,
  });

  const filtered = products.filter((p) => {
    const matchSearch =
      !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const togglePublish = async (p: Product) => {
    const nextStatus = p.status === 'published' ? 'draft' : 'published';
    const { error } = await supabase
      .from('products')
      .update({
        status: nextStatus,
        published_at: nextStatus === 'published' ? new Date().toISOString() : p.published_at,
      })
      .eq('id', p.id);
    if (error) return toast.error(error.message);
    toast.success(`Product ${nextStatus}`);
    queryClient.invalidateQueries({ queryKey: ['admin-products'] });
  };

  const handleDuplicate = async (p: Product) => {
    const suffix = Date.now().toString().slice(-4);
    const { data: created, error } = await supabase
      .from('products')
      .insert({
        name: `${p.name} (Copy)`,
        slug: `${p.slug}-copy-${suffix}`,
        sku: `${p.sku}-C${suffix}`,
        description: p.description,
        brand: p.brand,
        category_id: p.category_id,
        price: p.price,
        original_price: p.original_price,
        wholesale_price: p.wholesale_price,
        condition: p.condition,
        material: p.material,
        measurements: p.measurements,
        defects_info: p.defects_info,
        tags: p.tags,
        status: 'draft',
        is_featured: false,
        is_new_arrival: p.is_new_arrival,
        is_wholesale: p.is_wholesale,
        minimum_order_quantity: p.minimum_order_quantity,
      })
      .select()
      .single();

    if (error || !created) return toast.error(error?.message || 'Duplicate failed');

    if (p.variants?.length) {
      await supabase.from('product_variants').insert(
        p.variants.map((v, idx) => ({
          product_id: created.id,
          sku: `${created.sku}-V${idx + 1}`,
          size: v.size,
          colour: v.colour,
          stock_quantity: v.stock_quantity,
          price_override: v.price_override,
        }))
      );
    }

    toast.success('Product duplicated as draft');
    queryClient.invalidateQueries({ queryKey: ['admin-products'] });
  };

  const handleDelete = async (p: Product) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    const { error } = await supabase.from('products').delete().eq('id', p.id);
    if (error) return toast.error(error.message);
    toast.success('Product deleted');
    queryClient.invalidateQueries({ queryKey: ['admin-products'] });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl uppercase">Products ({filtered.length})</h1>
        <Link
          to="/admin/products/new"
          className="px-4 py-2.5 bg-[#101010] text-[#C4FF45] font-heading text-xs uppercase tracking-wider inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Product
        </Link>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or SKU..."
          className="flex-1 min-w-[200px] px-3 py-2 border border-[#101010] bg-white text-sm"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-[#101010] bg-white font-mono text-xs uppercase"
        >
          <option value="all">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {isLoading ? (
        <div className="font-mono text-xs">Loading products...</div>
      ) : (
        <div className="border border-[#101010] bg-white overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#101010] text-[#F5F3ED] font-mono uppercase">
              <tr>
                <th className="p-3">Piece</th>
                <th className="p-3">SKU</th>
                <th className="p-3">Price</th>
                <th className="p-3">Stock</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D9D9D9]">
              {filtered.map((p) => {
                const stock = getProductTotalStock(p);
                return (
                  <tr key={p.id}>
                    <td className="p-3 flex items-center gap-3">
                      <img
                        src={getPrimaryImage(p)}
                        alt={p.name}
                        className="w-10 h-12 object-cover border border-[#D9D9D9]"
                      />
                      <span className="font-heading font-semibold">{p.name}</span>
                    </td>
                    <td className="p-3 font-mono">{p.sku}</td>
                    <td className="p-3 font-mono">{formatINR(p.price)}</td>
                    <td className="p-3 font-mono">
                      {stock <= 0 ? (
                        <span className="text-[#DC2626] font-bold">0 (Sold Out)</span>
                      ) : (
                        stock
                      )}
                    </td>
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={() => togglePublish(p)}
                        className={`px-2 py-1 border font-mono uppercase text-[10px] ${
                          p.status === 'published'
                            ? 'bg-[#C4FF45] border-[#101010]'
                            : 'bg-[#F5F3ED] border-[#737373]'
                        }`}
                      >
                        {p.status}
                      </button>
                    </td>
                    <td className="p-3 text-right space-x-2 whitespace-nowrap">
                      <Link
                        to={`/admin/products/${p.id}/edit`}
                        className="inline-flex p-1.5 border border-[#101010] hover:bg-[#C4FF45]"
                        aria-label="Edit"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDuplicate(p)}
                        className="inline-flex p-1.5 border border-[#101010] hover:bg-[#F5F3ED]"
                        aria-label="Duplicate"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        className="inline-flex p-1.5 border border-[#101010] text-[#DC2626] hover:bg-[#DC2626] hover:text-white"
                        aria-label="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
