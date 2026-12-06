import { supabase } from '@/lib/supabase/client';
import { compressImageToWebP } from '@/utils/imageCompression';

export type StorageBucket = 'product-images' | 'brand-assets';

export interface UploadedImageResult {
  publicUrl: string;
  storagePath: string;
  sizeBytes: number;
}

export async function uploadCompressedImage(
  file: File,
  bucket: StorageBucket = 'product-images',
  folder = 'uploads'
): Promise<UploadedImageResult> {
  const processed = await compressImageToWebP(file);
  const path = `${folder}/${processed.fileName}`;

  const { error } = await supabase.storage.from(bucket).upload(path, processed.blob, {
    contentType: 'image/webp',
    cacheControl: '31536000',
    upsert: false,
  });

  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return {
    publicUrl: data.publicUrl,
    storagePath: path,
    sizeBytes: processed.sizeBytes,
  };
}

export async function deleteStorageFile(storagePath: string, bucket: StorageBucket = 'product-images') {
  if (!storagePath || storagePath.startsWith('http')) return;
  await supabase.storage.from(bucket).remove([storagePath]);
}
