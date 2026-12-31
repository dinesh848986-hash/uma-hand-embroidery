/**
 * Client-side image compression for crisp, mobile-friendly hoop photo uploads.
 * Keeps uploads fast over mobile data and prevents localStorage quota issues
 * in Local Gift Preview mode.
 */

export function fileToCompressedDataUrl(
  file: File,
  maxDimension = 1280,
  quality = 0.84,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export async function fileToCompressedBlob(
  file: File,
  maxDimension = 1600,
  quality = 0.88,
): Promise<Blob> {
  const dataUrl = await fileToCompressedDataUrl(file, maxDimension, quality);
  const res = await fetch(dataUrl);
  return res.blob();
}

