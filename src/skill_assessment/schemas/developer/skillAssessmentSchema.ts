import { z } from "zod";

const questionSchema = z.object({
  questionText: z.string(),

  options: z.object({
    A: z.string(),
    B: z.string(),
    C: z.string(),
  }),

  correctAnswer: z.enum(["A", "B", "C"]).or(z.literal("")),
});

// Validasi dasar untuk Draft
export const assessmentSchema = z.object({
  title: z.string().trim().min(1, "Assessment title is required"),

  description: z
    .string()
    .trim()
    .min(1, "Description is required")
    .max(500, "Description must not exceed 500 characters"),

  skillName: z.string().trim().min(1, "Skill name is required"),

  badgeName: z.string().trim(),

  badgeFile: z
    .instanceof(File)
    .nullable()
    .refine(
      (file) =>
        file === null ||
        ["image/png", "image/jpeg", "image/svg+xml"].includes(file.type),
      "Only PNG, JPEG, or SVG files are allowed",
    )
    .refine(
      (file) => file === null || file.size <= 2 * 1024 * 1024,
      "Badge image must not exceed 2MB",
    ),

  questions: z.array(questionSchema).max(25, "Maximum 25 questions allowed"),
});

// Validasi tambahan untuk Publish
export const publishAssessmentSchema = assessmentSchema.extend({
  badgeName: z.string().trim().min(1, "Badge name is required"),

  badgeFile: z
    .instanceof(File, { message: "Badge image is required" })
    .refine(
      (file) =>
        ["image/png", "image/jpeg", "image/svg+xml"].includes(file.type),
      "Only PNG, JPEG, or SVG files are allowed",
    )
    .refine(
      (file) => file.size <= 2 * 1024 * 1024,
      "Badge image must not exceed 2MB",
    ),

  questions: z
    .array(
      questionSchema.superRefine((question, ctx) => {
        if (!question.questionText.trim()) {
          ctx.addIssue({
            code: "custom",
            message: "Question is required",
            path: ["questionText"],
          });
        }

        (["A", "B", "C"] as const).forEach((option) => {
          if (!question.options[option].trim()) {
            ctx.addIssue({
              code: "custom",
              message: `Option ${option} is required`,
              path: ["options", option],
            });
          }
        });

        if (!question.correctAnswer) {
          ctx.addIssue({
            code: "custom",
            message: "Please select the correct answer",
            path: ["correctAnswer"],
          });
        }
      }),
    )
    .length(25, "Assessment must contain exactly 25 questions"),
});

export type PublishAssessmentFormData = z.infer<typeof publishAssessmentSchema>;

export type AssessmentFormData = z.infer<typeof assessmentSchema>;
