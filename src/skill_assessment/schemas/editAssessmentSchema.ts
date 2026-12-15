
import { z } from "zod";

const updateOptionSchema = z.object({
  id: z.string().optional(),
  optionText: z.string().trim(),
});

const updateQuestionSchema = z.object({
  id: z.string().optional(),
  questionText: z.string().trim(),

  options: z.object({
    A: updateOptionSchema,
    B: updateOptionSchema,
    C: updateOptionSchema,
  }),

  correctAnswer: z.enum(["A", "B", "C"]).or(z.literal("")),
});

const editBaseSchema = z.object({
  title: z.string().trim().min(1, "Assessment title is required"),

  description: z
    .string()
    .trim()
    .min(1, "Description is required")
    .max(500, "Description must not exceed 500 characters"),

  skillName: z.string().trim().min(1, "Skill name is required"),

  badgeName: z.string().trim(),

  // File baru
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

  // URL badge lama, hanya untuk kebutuhan frontend
  existingBadgeIconUrl: z.string().nullable(),

  // Penanda penghapusan badge lama
  removeBadge: z.boolean(),

  questions: z.array(updateQuestionSchema).max(
    25,
    "Maximum 25 questions allowed",
  ),
});

// Save as Draft
export const editAssessmentSchema = editBaseSchema;

// Update & Publish
export const publishEditAssessmentSchema = editBaseSchema
  .extend({
    badgeName: z.string().trim().min(1, "Badge name is required"),

    questions: z
      .array(
        updateQuestionSchema.superRefine((question, ctx) => {
          if (!question.questionText.trim()) {
            ctx.addIssue({
              code: "custom",
              message: "Question is required",
              path: ["questionText"],
            });
          }

          (["A", "B", "C"] as const).forEach((option) => {
            if (!question.options[option].optionText.trim()) {
              ctx.addIssue({
                code: "custom",
                message: `Option ${option} is required`,
                path: ["options", option, "optionText"],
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
  })
  .superRefine((data, ctx) => {
    const hasBadge = Boolean(
      data.badgeFile || data.existingBadgeIconUrl,
    );

    if (!hasBadge || data.removeBadge) {
      ctx.addIssue({
        code: "custom",
        message: "Badge image is required",
        path: ["badgeFile"],
      });
    }
  });

export type EditAssessmentFormData = z.infer<
  typeof editAssessmentSchema
>;

export type PublishEditAssessmentFormData = z.infer<
  typeof publishEditAssessmentSchema
>;
