import { useCallback, useState } from "react";
import { USE_MOCK, isDemo, uploadImages } from "../api";
import { compressImage, fileToDataUrl } from "../utils/imageCompress";

export const MAX_PHOTOS = 3;

/** Photos picked on this device: shrunk at once, uploaded when asked. */
export default function usePhotos() {
  const [photos, setPhotos] = useState([]);

  const add = useCallback(async (files) => {
    const images = [...files].filter((file) => file.type.startsWith("image/"));
    const ready = await Promise.all(
      images.slice(0, MAX_PHOTOS).map(async (file, index) => {
        const small = await compressImage(file);
        return { id: `${Date.now()}-${index}`, file: small, preview: await fileToDataUrl(small) };
      })
    );
    setPhotos((now) => [...now, ...ready].slice(0, MAX_PHOTOS));
  }, []);

  const remove = useCallback((id) => setPhotos((now) => now.filter((photo) => photo.id !== id)), []);
  const clear = useCallback(() => setPhotos([]), []);

  const upload = useCallback(async () => {
    if (!photos.length) return [];
    if (USE_MOCK || isDemo() || !navigator.onLine) return photos.map((photo) => photo.preview);
    return uploadImages(photos.map((photo) => photo.file));
  }, [photos]);

  return { photos, add, remove, clear, upload, isFull: photos.length >= MAX_PHOTOS };
}
