import { z } from "zod";

export const reviewSchema = z
  .object({
    culture: z.number().int().min(1, "Please select a rating").max(5),
    workLife: z.number().int().min(1, "Please select a rating").max(5),
    facilities: z.number().int().min(1, "Please select a rating").max(5),
    career: z.number().int().min(1, "Please select a rating").max(5),

    salaryMin: z
      .string()
      .min(1, "Minimum salary is required")
      .regex(/^\d+$/, "Enter a valid minimum salary"),

    salaryMax: z
      .string()
      .min(1, "Maximum salary is required")
      .regex(/^\d+$/, "Enter a valid maximum salary"),

    experience: z.string().trim().min(1, "Work experience review is required"),

    suggestions: z
      .string()
      .trim()
      .min(1, "Management suggestions are required"),
  })
  .refine(
    (data) =>
      Number(data.salaryMin.replace(/\./g, "")) <
      Number(data.salaryMax.replace(/\./g, "")),
    {
      message: "Maximum salary must be greater than minimum salary",
      path: ["salaryMax"],
    },
  );

export type ReviewFormData = z.infer<typeof reviewSchema>;
