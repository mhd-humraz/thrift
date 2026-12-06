import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { fetchAllCollectionsAdmin, upsertCollection } from '@/services/collectionService';
import { slugify } from '@/utils/slugify';
import { uploadCompressedImage } from '@/services/storageService';

export function AdminCollectionsPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [bannerPath, setBannerPath] = useState('');

  const { data: collections = [] } = useQuery({
    queryKey: ['admin-collections'],
    queryFn: fetchAllCollectionsAdmin,
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await upsertCollection({
        name: name.trim(),
        slug: slugify(name),
        description,
        banner_path: bannerPath,
        is_active: true,
        is_featured: true,
      });
      toast.success('Collection created');
      setName('');
      setDescription('');
      setBannerPath('');
      queryClient.invalidateQueries({ queryKey: ['admin-collections'] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="font-display text-3xl uppercase">Collections</h1>

      <form onSubmit={handleCreate} className="border border-[#101010] bg-white p-5 space-y-4">
        <h2 className="font-display text-xl uppercase">New Collection</h2>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Collection Name *"
          required
          className="w-full px-3 py-2 border border-[#101010] text-sm"
        />
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Collection description"
          className="w-full px-3 py-2 border border-[#101010] text-sm"
        />
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const res = await uploadCompressedImage(file, 'brand-assets', 'collections');
              setBannerPath(res.publicUrl);
              toast.success('Banner uploaded');
            }}
            className="text-xs"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#101010] text-[#C4FF45] font-heading text-xs uppercase"
          >
            Save Collection
          </button>
        </div>
      </form>

      <div className="border border-[#101010] bg-white divide-y divide-[#D9D9D9]">
        {collections.map((c) => (
          <div key={c.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-heading font-bold text-sm">{c.name}</p>
              <p className="font-mono text-xs text-[#737373]">/{c.slug}</p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await upsertCollection({ id: c.id, name: c.name, slug: c.slug, is_active: !c.is_active });
                queryClient.invalidateQueries({ queryKey: ['admin-collections'] });
              }}
              className={`px-3 py-1 border font-mono text-xs uppercase ${
                c.is_active ? 'bg-[#C4FF45] border-[#101010]' : 'bg-[#F5F3ED]'
              }`}
            >
              {c.is_active ? 'Active' : 'Hidden'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
