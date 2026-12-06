const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'];
const MAX_RAW_SIZE_BYTES = 15 * 1024 * 1024; // 15MB raw upload limit
const TARGET_MAX_BYTES = 250 * 1024; // 250KB target compressed size
const MAX_DIMENSION = 1400;

export interface ProcessedImage {
  blob: Blob;
  fileName: string;
  width: number;
  height: number;
  sizeBytes: number;
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type) && !file.name.match(/\.(jpe?g|png|webp)$/i)) {
    return 'Unsupported file type. Please upload JPEG, PNG, or WebP images.';
  }
  if (file.size > MAX_RAW_SIZE_BYTES) {
    return 'Image is too large (max 15 MB).';
  }
  return null;
}

/**
 * Resizes oversized images, strips EXIF metadata via Canvas re-encoding,
 * converts to WebP, and compresses toward 100-250 KB while preserving product detail.
 */
export async function compressImageToWebP(file: File): Promise<ProcessedImage> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const img = await loadImageFromFile(file);
  let { width, height } = img;

  if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
    const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas for image compression.');
  }
  ctx.drawImage(img, 0, 0, width, height);

  let quality = 0.85;
  let blob = await canvasToWebP(canvas, quality);

  while (blob.size > TARGET_MAX_BYTES && quality > 0.45) {
    quality -= 0.1;
    blob = await canvasToWebP(canvas, quality);
  }

  const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9-_]/g, '-');
  return {
    blob,
    fileName: `${baseName}-${Date.now()}.webp`,
    width,
    height,
    sizeBytes: blob.size,
  };
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to decode image file.'));
    };
    img.src = url;
  });
}

function canvasToWebP(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('WebP conversion failed.'));
          return;
        }
        resolve(blob);
      },
      'image/webp',
      quality
    );
  });
}
