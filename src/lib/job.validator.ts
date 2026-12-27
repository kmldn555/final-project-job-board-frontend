// [FE] src/lib/validators.ts
import { z } from "zod";
import { JOB_CATEGORY_IDS } from "@/types/job.types";

const MAX_BANNER_SIZE = 1 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/jpg", "image/png"];
const ALLOWED_EXTENSIONS = /\.(jpg|jpeg|png)$/i;

export const validateBannerFile = (file?: File | null): string | null => {
  if (!file) return null;
  const isValid = ALLOWED_MIME_TYPES.includes(file.type) && ALLOWED_EXTENSIONS.test(file.name);
  if (!isValid) return "Only .jpg, .jpeg, or .png image files are supported";
  if (file.size > MAX_BANNER_SIZE) return "Banner image size must not exceed 1MB";
  return null;
};

export const jobFormSchema = z
  .object({
    jobTitle: z.string().trim().min(3, "Job title must be at least 3 characters"),
    category: z.enum(JOB_CATEGORY_IDS, {
      message: "Category is required",
    }),
    province: z.string().trim().min(2, "Province is required"),
    city: z.string().trim().min(2, "City is required"),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
    deadline: z.string().min(1, "Application deadline is required"),
    salaryMin: z.string().optional(),
    salaryMax: z.string().optional(),
    tagsInput: z.string().trim().min(2, "Enter at least 1 skill tag (comma-separated)"),
    description: z.string().trim().min(10, "Job description must be at least 10 characters"),
    employmentType: z.enum(["Full-time", "Part-time", "Contract", "Internship"], {
      message: "Employment type is required",
    }),
    workMode: z.enum(["On-site", "Hybrid", "Remote"], {
      message: "Work mode is required",
    }),
    isPublished: z.boolean(),
    hasPreSelectionTest: z.boolean(),
    isFeatured: z.boolean(),
  })
  .refine(
    (d) => !d.salaryMin || !d.salaryMax || Number(d.salaryMax) >= Number(d.salaryMin),
    { message: "Maximum salary must be greater than or equal to minimum salary", path: ["salaryMax"] }
  );

export type JobFormValues = z.infer<typeof jobFormSchema>;