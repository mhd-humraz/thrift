import { z } from 'zod';

export const variantSchema = z.object({
  id: z.string().optional(),
  sku: z.string().trim().min(2, 'Variant SKU required'),
  size: z.string().trim().min(1, 'Size required'),
  colour: z.string().trim().min(1, 'Colour required'),
  stock_quantity: z.coerce.number().int().min(0, 'Stock cannot be negative'),
  price_override_rupees: z.coerce.number().min(0).nullable().optional(),
});

export const productFormSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required'),
  slug: z.string().trim().min(2, 'Slug is required'),
  sku: z.string().trim().min(2, 'SKU is required'),
  brand: z.string().trim().min(1, 'Brand is required'),
  category_id: z.string().min(1, 'Category is required'),
  description: z.string().trim().min(5, 'Description is required'),
  price_rupees: z.coerce.number().min(1, 'Selling price must be at least ₹1'),
  original_price_rupees: z.coerce.number().min(0).nullable().optional(),
  wholesale_price_rupees: z.coerce.number().min(0).nullable().optional(),
  condition: z.enum(['like_new', 'excellent', 'good', 'fair']),
  material: z.string().trim().optional(),
  measurements: z.string().trim().optional(),
  defects_info: z.string().trim().optional(),
  tags_csv: z.string().optional(),
  status: z.enum(['draft', 'published', 'archived']),
  is_featured: z.boolean().default(false),
  is_new_arrival: z.boolean().default(true),
  is_wholesale: z.boolean().default(false),
  minimum_order_quantity: z.coerce.number().int().min(1).default(1),
  collection_ids: z.array(z.string()).default([]),
  variants: z.array(variantSchema).min(1, 'At least one size/stock variant is required'),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;
