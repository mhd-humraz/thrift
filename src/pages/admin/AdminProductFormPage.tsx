import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Camera, Plus, Star, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { productFormSchema, type ProductFormValues } from '@/schemas/productSchema';
import { fetchAllCategoriesAdmin } from '@/services/categoryService';
import { fetchAllCollectionsAdmin } from '@/services/collectionService';
import { deleteStorageFile, uploadCompressedImage } from '@/services/storageService';
import { supabase } from '@/lib/supabase/client';
import { slugify } from '@/utils/slugify';
import { paiseToRupees, rupeesToPaise } from '@/utils/currency';

interface UploadedImg {
  id?: string;
  publicUrl: string;
  storagePath: string;
  isPrimary: boolean;
}

export function AdminProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [images, setImages] = useState<UploadedImg[]>([]);
  const [uploading, setUploading] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: fetchAllCategoriesAdmin,
  });

  const { data: collections = [] } = useQuery({
    queryKey: ['admin-collections'],
    queryFn: fetchAllCollectionsAdmin,
  });

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: '',
      slug: '',
      sku: `TB-${Date.now().toString().slice(-5)}`,
      brand: 'Thrift Brands',
      category_id: '',
      description: '',
      price_rupees: 399,
      condition: 'excellent',
      status: 'published',
      is_featured: false,
      is_new_arrival: true,
      is_wholesale: false,
      minimum_order_quantity: 1,
      collection_ids: [],
      variants: [{ sku: `TB-${Date.now().toString().slice(-5)}-L`, size: 'L', colour: 'Black', stock_quantity: 1 }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'variants' });

  useEffect(() => {
    if (!id) return;
    supabase
      .from('products')
      .select('*, images:product_images(*), variants:product_variants(*), collection_products(collection_id)')
      .eq('id', id)
      .single()
      .then(({ data }) => {
        if (!data) return;
        reset({
          name: data.name,
          slug: data.slug,
          sku: data.sku,
          brand: data.brand,
          category_id: data.category_id ?? '',
          description: data.description,
          price_rupees: paiseToRupees(data.price),
          original_price_rupees: data.original_price ? paiseToRupees(data.original_price) : null,
          wholesale_price_rupees: data.wholesale_price ? paiseToRupees(data.wholesale_price) : null,
          condition: data.condition,
          material: data.material ?? '',
          measurements: data.measurements ?? '',
          defects_info: data.defects_info ?? '',
          tags_csv: (data.tags ?? []).join(', '),
          status: data.status,
          is_featured: data.is_featured,
          is_new_arrival: data.is_new_arrival,
          is_wholesale: data.is_wholesale,
          minimum_order_quantity: data.minimum_order_quantity,
          collection_ids: ((data.collection_products as Array<{ collection_id: string }>) ?? []).map(
            (c) => c.collection_id
          ),
          variants: (data.variants ?? []).map((v: Record<string, unknown>) => ({
            id: String(v.id),
            sku: String(v.sku),
            size: String(v.size),
            colour: String(v.colour),
            stock_quantity: Number(v.stock_quantity),
            price_override_rupees: v.price_override ? paiseToRupees(Number(v.price_override)) : null,
          })),
        });
        setImages(
          ((data.images as Array<Record<string, unknown>>) ?? []).map((img) => ({
            id: String(img.id),
            publicUrl: String(img.storage_path),
            storagePath: String(img.storage_path),
            isPrimary: Boolean(img.is_primary),
          }))
        );
      });
  }, [id, reset]);

  const watchedName = watch('name');
  const watchedPrice = watch('price_rupees');

  const handleFileUpload = async (fileList: FileList | null) => {
    if (!fileList?.length) return;
    setUploading(true);
    try {
      for (const file of Array.from(fileList)) {
        const res = await uploadCompressedImage(file, 'product-images', 'products');
        setImages((prev) => [
          ...prev,
          { publicUrl: res.publicUrl, storagePath: res.publicUrl, isPrimary: prev.length === 0 },
        ]);
        toast.success(`Uploaded ${file.name} (${Math.round(res.sizeBytes / 1024)} KB WebP)`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = async (idx: number) => {
    const target = images[idx];
    setImages((prev) => prev.filter((_, i) => i !== idx));
    if (target?.storagePath && !target.id) {
      await deleteStorageFile(target.storagePath);
    }
  };

  const onSubmit = async (values: ProductFormValues) => {
    try {
      const payload = {
        name: values.name,
        slug: values.slug,
        sku: values.sku,
        brand: values.brand,
        category_id: values.category_id,
        description: values.description,
        price: rupeesToPaise(values.price_rupees),
        original_price: values.original_price_rupees ? rupeesToPaise(values.original_price_rupees) : null,
        wholesale_price: values.wholesale_price_rupees ? rupeesToPaise(values.wholesale_price_rupees) : null,
        condition: values.condition,
        material: values.material ?? '',
        measurements: values.measurements ?? '',
        defects_info: values.defects_info ?? '',
        tags: (values.tags_csv ?? '').split(',').map((t) => t.trim()).filter(Boolean),
        status: values.status,
        is_featured: values.is_featured,
        is_new_arrival: values.is_new_arrival,
        is_wholesale: values.is_wholesale,
        minimum_order_quantity: values.minimum_order_quantity,
        published_at: values.status === 'published' ? new Date().toISOString() : null,
      };

      let productId = id;
      if (isEdit && id) {
        const { error } = await supabase.from('products').update(payload).eq('id', id);
        if (error) throw error;
      } else {
        const { data, error } = await supabase.from('products').insert(payload).select().single();
        if (error) throw error;
        productId = data.id;
      }

      if (!productId) throw new Error('Missing product ID');

      // Sync variants
      await supabase.from('product_variants').delete().eq('product_id', productId);
      await supabase.from('product_variants').insert(
        values.variants.map((v) => ({
          product_id: productId,
          sku: v.sku,
          size: v.size,
          colour: v.colour,
          stock_quantity: v.stock_quantity,
          price_override: v.price_override_rupees ? rupeesToPaise(v.price_override_rupees) : null,
        }))
      );

      // Sync images
      await supabase.from('product_images').delete().eq('product_id', productId);
      if (images.length) {
        await supabase.from('product_images').insert(
          images.map((img, idx) => ({
            product_id: productId,
            storage_path: img.publicUrl,
            alt_text: values.name,
            display_order: idx,
            is_primary: img.isPrimary,
          }))
        );
      }

      // Sync collections
      await supabase.from('collection_products').delete().eq('product_id', productId);
      if (values.collection_ids.length) {
        await supabase.from('collection_products').insert(
          values.collection_ids.map((cid) => ({ collection_id: cid, product_id: productId }))
        );
      }

      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success(isEdit ? 'Product updated' : 'Product created');
      navigate('/admin/products');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    }
  };

  return (
    <div className="max-w-5xl space-y-6">
      <h1 className="font-display text-3xl uppercase">
        {isEdit ? 'Edit Product' : 'Post New Drop'}
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {/* Mobile-First Image Upload */}
          <div className="border-2 border-[#101010] bg-white p-5 space-y-4">
            <h2 className="font-display text-xl uppercase">1. Photos (Auto WebP Compressed)</h2>
            <div className="flex flex-wrap gap-3">
              <label className="px-4 py-3 bg-[#101010] text-[#C4FF45] font-heading text-xs uppercase cursor-pointer inline-flex items-center gap-2">
                <Camera className="w-4 h-4" /> Take Photo
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => handleFileUpload(e.target.files)}
                  className="hidden"
                />
              </label>
              <label className="px-4 py-3 border border-[#101010] bg-white font-heading text-xs uppercase cursor-pointer inline-flex items-center gap-2 hover:bg-[#C4FF45]">
                <Upload className="w-4 h-4" /> Upload Gallery
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => handleFileUpload(e.target.files)}
                  className="hidden"
                />
              </label>
              {uploading && <span className="font-mono text-xs self-center">Compressing & Uploading...</span>}
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {images.map((img, idx) => (
                  <div key={idx} className="border border-[#101010] relative aspect-[3/4]">
                    <img src={img.publicUrl} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setImages((prev) => prev.map((im, i) => ({ ...im, isPrimary: i === idx })))
                      }
                      className={`absolute top-1 left-1 p-1 border border-[#101010] ${
                        img.isPrimary ? 'bg-[#C4FF45]' : 'bg-white'
                      }`}
                      title="Set as cover image"
                    >
                      <Star className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-1 right-1 p-1 bg-[#DC2626] text-white"
                      title="Remove image"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Core Details */}
          <div className="border border-[#101010] bg-white p-5 space-y-4">
            <h2 className="font-display text-xl uppercase">2. Piece Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-mono text-xs uppercase block mb-1">Product Name *</label>
                <input
                  {...register('name')}
                  onBlur={(e) => {
                    if (!isEdit) setValue('slug', slugify(e.target.value));
                  }}
                  className="w-full px-3 py-2 border border-[#101010] text-sm"
                />
                {errors.name && <p className="text-xs text-[#DC2626]">{errors.name.message}</p>}
              </div>
              <div>
                <label className="font-mono text-xs uppercase block mb-1">Slug *</label>
                <input {...register('slug')} className="w-full px-3 py-2 border border-[#101010] text-sm font-mono" />
              </div>
              <div>
                <label className="font-mono text-xs uppercase block mb-1">SKU *</label>
                <input {...register('sku')} className="w-full px-3 py-2 border border-[#101010] text-sm font-mono" />
              </div>
              <div>
                <label className="font-mono text-xs uppercase block mb-1">Brand *</label>
                <input {...register('brand')} className="w-full px-3 py-2 border border-[#101010] text-sm" />
              </div>
              <div>
                <label className="font-mono text-xs uppercase block mb-1">Category *</label>
                <select {...register('category_id')} className="w-full px-3 py-2 border border-[#101010] text-sm">
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                {errors.category_id && <p className="text-xs text-[#DC2626]">{errors.category_id.message}</p>}
              </div>
              <div>
                <label className="font-mono text-xs uppercase block mb-1">Condition *</label>
                <select {...register('condition')} className="w-full px-3 py-2 border border-[#101010] text-sm">
                  <option value="like_new">Like New</option>
                  <option value="excellent">Excellent</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                </select>
              </div>
              <div>
                <label className="font-mono text-xs uppercase block mb-1">Selling Price (₹) *</label>
                <input type="number" {...register('price_rupees')} className="w-full px-3 py-2 border border-[#101010] text-sm font-mono" />
              </div>
              <div>
                <label className="font-mono text-xs uppercase block mb-1">Original Price (₹)</label>
                <input type="number" {...register('original_price_rupees')} className="w-full px-3 py-2 border border-[#101010] text-sm font-mono" />
              </div>
            </div>

            <div>
              <label className="font-mono text-xs uppercase block mb-1">Description *</label>
              <textarea rows={3} {...register('description')} className="w-full px-3 py-2 border border-[#101010] text-sm" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-mono text-xs uppercase block mb-1">Measurements</label>
                <input {...register('measurements')} placeholder='Chest: 23" | Length: 29"' className="w-full px-3 py-2 border border-[#101010] text-sm" />
              </div>
              <div>
                <label className="font-mono text-xs uppercase block mb-1">Defects / Wear Note</label>
                <input {...register('defects_info')} className="w-full px-3 py-2 border border-[#101010] text-sm" />
              </div>
            </div>
          </div>

          {/* Variants */}
          <div className="border border-[#101010] bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl uppercase">3. Sizes & Stock</h2>
              <button
                type="button"
                onClick={() =>
                  append({ sku: `TB-${Date.now().toString().slice(-4)}`, size: 'M', colour: 'Black', stock_quantity: 1 })
                }
                className="px-3 py-1.5 border border-[#101010] font-mono text-xs uppercase inline-flex items-center gap-1 hover:bg-[#C4FF45]"
              >
                <Plus className="w-3.5 h-3.5" /> Add Size
              </button>
            </div>
            {fields.map((field, idx) => (
              <div key={field.id} className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-end border-b pb-3">
                <div>
                  <label className="font-mono text-[10px] uppercase block">Size</label>
                  <input {...register(`variants.${idx}.size`)} className="w-full px-2 py-1.5 border border-[#101010] text-xs" />
                </div>
                <div>
                  <label className="font-mono text-[10px] uppercase block">Colour</label>
                  <input {...register(`variants.${idx}.colour`)} className="w-full px-2 py-1.5 border border-[#101010] text-xs" />
                </div>
                <div>
                  <label className="font-mono text-[10px] uppercase block">Stock</label>
                  <input type="number" {...register(`variants.${idx}.stock_quantity`)} className="w-full px-2 py-1.5 border border-[#101010] text-xs font-mono" />
                </div>
                <div>
                  <label className="font-mono text-[10px] uppercase block">Variant SKU</label>
                  <input {...register(`variants.${idx}.sku`)} className="w-full px-2 py-1.5 border border-[#101010] text-xs font-mono" />
                </div>
                <button
                  type="button"
                  disabled={fields.length <= 1}
                  onClick={() => remove(idx)}
                  className="py-1.5 px-2 border border-[#101010] text-[#DC2626] text-xs disabled:opacity-30"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right Sidebar: Status & Live Preview */}
        <div className="lg:col-span-4 space-y-6">
          <div className="border-2 border-[#101010] bg-white p-5 space-y-4">
            <h2 className="font-display text-xl uppercase">Publishing</h2>
            <select {...register('status')} className="w-full px-3 py-2 border border-[#101010] text-sm">
              <option value="published">Published (Live on Store)</option>
              <option value="draft">Draft (Hidden)</option>
              <option value="archived">Archived</option>
            </select>

            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" {...register('is_new_arrival')} /> Mark as New Arrival
            </label>
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" {...register('is_featured')} /> Featured Product
            </label>
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" {...register('is_wholesale')} /> Wholesale Bundle
            </label>

            {collections.length > 0 && (
              <div>
                <p className="font-mono text-xs uppercase mb-1">Collections</p>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {collections.map((c) => (
                    <label key={c.id} className="flex items-center gap-2 text-xs">
                      <input type="checkbox" value={c.id} {...register('collection_ids')} /> {c.name}
                    </label>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-[#101010] text-[#C4FF45] font-heading font-bold text-sm uppercase tracking-wider hover:bg-[#2455FF] hover:text-white"
            >
              {isSubmitting ? 'Saving...' : isEdit ? 'Update Product' : 'Publish Drop'}
            </button>
          </div>

          <div className="border border-[#101010] bg-white p-4 space-y-2">
            <p className="font-mono text-[10px] uppercase text-[#737373]">Live Card Preview</p>
            <div className="aspect-[3/4] bg-[#E9E6DD] overflow-hidden border border-[#D9D9D9]">
              {images[0] && <img src={images[0].publicUrl} alt="Preview" className="w-full h-full object-cover" />}
            </div>
            <p className="font-heading font-bold text-sm">{watchedName || 'Product Name'}</p>
            <p className="font-mono text-sm">₹{watchedPrice || 0}</p>
          </div>
        </div>
      </form>
    </div>
  );
}
