import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { fetchAllCategoriesAdmin, upsertCategory } from '@/services/categoryService';
import { slugify } from '@/utils/slugify';
import { uploadCompressedImage } from '@/services/storageService';

export function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imagePath, setImagePath] = useState('');
  const [displayOrder, setDisplayOrder] = useState(0);

  const { data: categories = [] } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: fetchAllCategoriesAdmin,
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await upsertCategory({
        name: name.trim(),
        slug: slugify(name),
        description,
        image_path: imagePath,
        display_order: displayOrder,
        is_active: true,
      });
      toast.success('Category saved');
      setName('');
      setDescription('');
      setImagePath('');
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save category');
    }
  };

  const toggleActive = async (id: string, current: boolean, catName: string, catSlug: string) => {
    await upsertCategory({ id, name: catName, slug: catSlug, is_active: !current });
    toast.success('Category updated');
    queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="font-display text-3xl uppercase">Categories</h1>

      <form onSubmit={handleCreate} className="border border-[#101010] bg-white p-5 space-y-4">
        <h2 className="font-display text-xl uppercase">Add Category</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Category Name *"
            required
            className="px-3 py-2 border border-[#101010] text-sm"
          />
          <input
            type="number"
            value={displayOrder}
            onChange={(e) => setDisplayOrder(Number(e.target.value))}
            placeholder="Display Order"
            className="px-3 py-2 border border-[#101010] text-sm font-mono"
          />
        </div>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description"
          className="w-full px-3 py-2 border border-[#101010] text-sm"
        />
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const res = await uploadCompressedImage(file, 'brand-assets', 'categories');
              setImagePath(res.publicUrl);
              toast.success('Category image uploaded');
            }}
            className="text-xs"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#101010] text-[#C4FF45] font-heading text-xs uppercase"
          >
            Create Category
          </button>
        </div>
      </form>

      <div className="border border-[#101010] bg-white divide-y divide-[#D9D9D9]">
        {categories.map((c) => (
          <div key={c.id} className="p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {c.image_path && (
                <img src={c.image_path} alt={c.name} className="w-12 h-12 object-cover border" />
              )}
              <div>
                <p className="font-heading font-bold text-sm">{c.name}</p>
                <p className="font-mono text-xs text-[#737373]">/{c.slug} · Order: {c.display_order}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleActive(c.id, c.is_active, c.name, c.slug)}
              className={`px-3 py-1 border font-mono text-xs uppercase ${
                c.is_active ? 'bg-[#C4FF45] border-[#101010]' : 'bg-[#F5F3ED] border-[#737373]'
              }`}
            >
              {c.is_active ? 'Active' : 'Archived'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
