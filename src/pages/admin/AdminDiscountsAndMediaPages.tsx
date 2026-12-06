import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { fetchDiscountsAdmin, upsertDiscountAdmin } from '@/services/adminService';
import { uploadCompressedImage } from '@/services/storageService';
import { rupeesToPaise } from '@/utils/currency';

export function AdminDiscountsPage() {
  const queryClient = useQueryClient();
  const [code, setCode] = useState('');
  const [type, setType] = useState<'percentage' | 'fixed'>('percentage');
  const [value, setValue] = useState(10);

  const { data: discounts = [] } = useQuery({
    queryKey: ['admin-discounts'],
    queryFn: fetchDiscountsAdmin,
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await upsertDiscountAdmin({
        code: code.trim().toUpperCase(),
        discount_type: type,
        discount_value: type === 'fixed' ? rupeesToPaise(value) : value,
        is_active: true,
      });
      toast.success('Discount code saved');
      setCode('');
      queryClient.invalidateQueries({ queryKey: ['admin-discounts'] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="font-display text-3xl uppercase">Discounts</h1>
      <form onSubmit={handleCreate} className="border border-[#101010] bg-white p-5 flex flex-wrap gap-3">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="CODE (e.g. DROP10)"
          required
          className="px-3 py-2 border border-[#101010] font-mono text-xs uppercase"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value as 'percentage' | 'fixed')}
          className="px-3 py-2 border border-[#101010] font-mono text-xs"
        >
          <option value="percentage">Percentage (%)</option>
          <option value="fixed">Fixed Amount (₹)</option>
        </select>
        <input
          type="number"
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
          className="w-24 px-3 py-2 border border-[#101010] font-mono text-xs"
        />
        <button type="submit" className="px-5 py-2 bg-[#101010] text-[#C4FF45] font-heading text-xs uppercase">
          Create Code
        </button>
      </form>

      <div className="border border-[#101010] bg-white divide-y divide-[#D9D9D9]">
        {discounts.map((d) => (
          <div key={d.id} className="p-4 flex justify-between items-center font-mono text-xs">
            <span>
              <strong>{d.code}</strong> · {d.discount_type === 'percentage' ? `${d.discount_value}%` : `₹${d.discount_value / 100}`} · Used: {d.usage_count}
            </span>
            <span className={d.is_active ? 'text-[#16A34A]' : 'text-[#737373]'}>
              {d.is_active ? 'ACTIVE' : 'INACTIVE'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminMediaPage() {
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);

  const handleUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    for (const f of Array.from(files)) {
      try {
        const res = await uploadCompressedImage(f, 'brand-assets', 'media');
        setUploadedUrls((prev) => [res.publicUrl, ...prev]);
        toast.success(`Compressed & uploaded (${Math.round(res.sizeBytes / 1024)} KB)`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Upload failed');
      }
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="font-display text-3xl uppercase">Media Library</h1>
      <div className="border border-[#101010] bg-white p-6 space-y-3">
        <p className="text-sm text-[#737373]">
          Upload promotional banners or lookbook assets. Images are automatically resized and
          converted to WebP.
        </p>
        <input type="file" accept="image/*" multiple onChange={(e) => handleUpload(e.target.files)} className="text-xs" />
      </div>
      {uploadedUrls.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {uploadedUrls.map((url) => (
            <div key={url} className="border border-[#101010] bg-white p-2 space-y-2">
              <img src={url} alt="" className="aspect-square object-cover w-full" />
              <input readOnly value={url} className="w-full text-[10px] font-mono border p-1" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
