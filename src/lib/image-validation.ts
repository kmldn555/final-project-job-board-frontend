export const MAX_IMAGE_SIZE = 1024 * 1024; // 1 MB

const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png"];
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png"];

/**
 * Validasi foto di frontend: ekstensi, MIME type, dan ukuran.
 * Backend tetap memvalidasi ulang (termasuk magic bytes).
 */
export const validateImageFile = (file: File): string | null => {
  const dotIndex = file.name.lastIndexOf(".");
  const extension =
    dotIndex >= 0 ? file.name.slice(dotIndex).toLowerCase() : "";

  if (
    !ALLOWED_EXTENSIONS.includes(extension) ||
    !ALLOWED_MIME_TYPES.includes(file.type)
  ) {
    return "Foto harus berformat JPG, JPEG, atau PNG.";
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return "Ukuran foto maksimal 1 MB.";
  }

  return null;
};
