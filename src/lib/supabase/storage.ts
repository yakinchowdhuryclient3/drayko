import { createClient } from "@/lib/supabase/client";

type Bucket = "product-images" | "category-images" | "slides" | "size-guides";

// ============ COMPRESS IMAGE (client-side, canvas) ============
async function compressImage(file: File): Promise<File> {
  // Small files (< 200KB) — direct upload
  if (file.size < 200 * 1024) return file;

  // GIF — animate thake, compress korle nosto hoy
  if (file.type === "image/gif") return file;

  return new Promise((resolve) => {
    const img = new Image();
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    img.onload = () => {
      // Max 1200px width/height
      const maxDim = 1200;
      let { width, height } = img;

      if (width > height && width > maxDim) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else if (height > maxDim) {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }

      canvas.width = width;
      canvas.height = height;
      ctx?.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          // Same filename, JPEG type
          const baseName = file.name.replace(/\.[^.]+$/, "");
          const newFile = new File([blob], `${baseName}.jpg`, {
            type: "image/jpeg",
          });
          resolve(newFile);
        },
        "image/jpeg",
        0.82 // quality 82%
      );
    };

    img.onerror = () => resolve(file);
    img.src = URL.createObjectURL(file);
  });
}

// ============ UPLOAD IMAGE ============
export async function uploadImage(
  file: File,
  bucket: Bucket,
  folder: string = ""
): Promise<{ url: string | null; error: string | null }> {
  try {
    const supabase = createClient();

    // ⭐ Compress before upload
    const compressed = await compressImage(file);

    const ext = compressed.name.split(".").pop() || "jpg";
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(7);
    const fileName = `${timestamp}-${random}.${ext}`;

    const filePath = folder ? `${folder}/${fileName}` : fileName;

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(filePath, compressed, {
        cacheControl: "31536000", // 1 year cache — egress bachay
        upsert: false,
      });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      return { url: null, error: uploadError.message };
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(bucket).getPublicUrl(filePath);

    return { url: publicUrl, error: null };
  } catch (error) {
    console.error("Upload exception:", error);
    return {
      url: null,
      error: error instanceof Error ? error.message : "Upload failed",
    };
  }
}

// ============ DELETE IMAGE ============
export async function deleteImage(
  url: string,
  bucket: Bucket
): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = createClient();

    const urlParts = url.split(`/${bucket}/`);
    if (urlParts.length < 2) {
      return { success: false, error: "Invalid URL format" };
    }

    const filePath = urlParts[1];

    const { error } = await supabase.storage.from(bucket).remove([filePath]);

    if (error) {
      console.error("Delete error:", error);
      return { success: false, error: error.message };
    }

    return { success: true, error: null };
  } catch (error) {
    console.error("Delete exception:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Delete failed",
    };
  }
}

// ============ VALIDATE IMAGE ============
export function validateImage(file: File): {
  valid: boolean;
  error: string | null;
} {
  const MAX_SIZE = 5 * 1024 * 1024;
  const ALLOWED_TYPES = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/gif",
  ];

  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: "Only JPG, PNG, WebP, GIF allowed",
    };
  }

  if (file.size > MAX_SIZE) {
    return {
      valid: false,
      error: "File size must be under 5MB",
    };
  }

  return { valid: true, error: null };
}