import { z } from "zod";

const MAX_BANNER_SIZE = 1 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/jpg", "image/png"];
const ALLOWED_EXTENSIONS = /\.(jpg|jpeg|png)$/i;

export const validateBannerFile = (file?: File | null): string | null => {
  if (!file) return null;
  const isValidType =
    ALLOWED_MIME_TYPES.includes(file.type) && ALLOWED_EXTENSIONS.test(file.name);
  if (!isValidType) return "Format gambar hanya mendukung .jpg, .jpeg, atau .png";
  if (file.size > MAX_BANNER_SIZE) return "Ukuran gambar banner maksimal 1MB";
  return null;
};

export const jobFormSchema = z
  .object({
    jobTitle: z.string().trim().min(3, "Judul lowongan minimal 3 karakter"),
    category: z.string().trim().min(2, "Kategori wajib dipilih"),
    city: z.string().trim().min(2, "Kota penempatan wajib diisi"),
    province: z.string().trim().optional(),
    deadline: z.string().min(1, "Batas waktu lamaran wajib diisi"),
    salaryMin: z.string().optional(),
    salaryMax: z.string().optional(),
    tagsInput: z.string().trim().min(2, "Masukkan minimal 1 tag (pisahkan dengan koma)"),
    description: z.string().trim().min(10, "Deskripsi lowongan minimal 10 karakter"),
    isPublished: z.boolean(),
    hasPreSelectionTest: z.boolean(),
  })
  .refine(
    (data) =>
      !data.salaryMin ||
      !data.salaryMax ||
      Number(data.salaryMax) >= Number(data.salaryMin),
    {
      message: "Gaji maksimal harus lebih besar atau sama dengan gaji minimal",
      path: ["salaryMax"],
    }
  );

export type JobFormValues = z.infer<typeof jobFormSchema>;