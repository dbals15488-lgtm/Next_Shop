import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { storage } from "@/lib/firebase";

const MAX_WIDTH = 1200;
const MAX_HEIGHT = 1200;
const QUALITY = 0.85;

function resizeImage(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;

      if (width <= MAX_WIDTH && height <= MAX_HEIGHT) {
        resolve(file);
        return;
      }

      const ratio = Math.min(MAX_WIDTH / width, MAX_HEIGHT / height);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("리사이즈 실패"))),
        "image/webp",
        QUALITY,
      );
    };
    img.onerror = () => reject(new Error("이미지 로드 실패"));
    img.src = URL.createObjectURL(file);
  });
}

export async function uploadProductImage(
  productId: string,
  file: File
): Promise<string> {
  const resized = await resizeImage(file);
  const fileName = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}.webp`;
  const storageRef = ref(storage, `products/${productId}/${fileName}`);
  await uploadBytes(storageRef, resized);
  return getDownloadURL(storageRef);
}

export async function uploadReviewImage(
  productId: string,
  file: File
): Promise<string> {
  const resized = await resizeImage(file);
  const fileName = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}.webp`;
  const storageRef = ref(storage, `reviews/${productId}/${fileName}`);
  await uploadBytes(storageRef, resized);
  return getDownloadURL(storageRef);
}

export async function uploadBannerImage(
  type: "pc" | "mobile",
  file: File
): Promise<string> {
  const fileName = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}.webp`;
  const storageRef = ref(storage, `banners/${type}/${fileName}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export async function deleteProductImage(imageUrl: string): Promise<void> {
  const storageRef = ref(storage, imageUrl);
  await deleteObject(storageRef);
}
