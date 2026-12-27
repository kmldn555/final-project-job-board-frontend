
import { useCreateAssessment } from "@/skill_assessment/hooks/developer/useSkillAssessments";
import {
  assessmentSchema,
  publishAssessmentSchema,
  type AssessmentFormData,
} from "@/skill_assessment/schemas/developer/skillAssessmentSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Award,
  Brain,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Clock,
  FileText,
  Image,
  Info,
  Medal,
  Plus,
  Save,
  Target,
  Text,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";

type AnswerOption = "A" | "B" | "C";

type AssessmentQuestion = AssessmentFormData["questions"][number];

const transformQuestions = (questions: AssessmentQuestion[]) => {
  return questions.map((question) => ({
    questionText: question.questionText,
    options: {
      A: question.options.A,
      B: question.options.B,
      C: question.options.C,
    },
    correctAnswer: question.correctAnswer,
  }));
};

export default function CreateAssessmentPage() {
  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    watch,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<AssessmentFormData>({
    resolver: zodResolver(assessmentSchema),
    defaultValues: {
      title: "",
      description: "",
      skillName: "",
      badgeName: "",
      badgeFile: null,
      questions: [],
    },
  });

  const { mutate: createAssessment, isPending } = useCreateAssessment();

  const navigate = useNavigate();

  // Cancel
  const handleCancel = () => {
    navigate("/list-assessment");
    toast.info("Changes discarded.");
  };

  const { fields, append, remove } = useFieldArray({
    control,
    name: "questions",
  });

  const [expandedQuestions, setExpandedQuestions] = useState<string[]>([]);

  const badgeFile = watch("badgeFile");
  const questions = watch("questions");

  // Badge Upload
  const handleBadgeUpload = (file?: File) => {
    if (!file) return;

    const allowedTypes = ["image/png", "image/jpeg", "image/svg+xml"];

    if (!allowedTypes.includes(file.type)) {
      alert("Please upload PNG, JPG, or SVG image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Maximum file size is 2 MB.");
      return;
    }

    setValue("badgeFile", file, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  // Question Completion
  const isQuestionComplete = (question: AssessmentQuestion) => {
    return (
      question.questionText.trim() !== "" &&
      question.options.A.trim() !== "" &&
      question.options.B.trim() !== "" &&
      question.options.C.trim() !== "" &&
      question.correctAnswer !== ""
    );
  };

  // Add Question
  const handleAddQuestion = () => {
    if (fields.length >= 25) return;

    append({
      questionText: "",
      options: {
        A: "",
        B: "",
        C: "",
      },
      correctAnswer: "",
    });

    if (fields.length + 1 === 25) {
      clearErrors("root.questionCount");
    }
  };

  // Delete Question
  const handleDeleteQuestion = (index: number) => {
    remove(index);
  };

  // Toggle Question
  const toggleQuestion = (id: string) => {
    setExpandedQuestions((prev) =>
      prev.includes(id)
        ? prev.filter((questionId) => questionId !== id)
        : [...prev, id],
    );
  };

  // Save Draft
  const handleSaveDraft = handleSubmit((draftData) => {
    createAssessment({
      title: draftData.title,
      description: draftData.description,
      skillName: draftData.skillName,
      badgeName: draftData.badgeName,
      badgeFile: draftData.badgeFile,
      status: "DRAFT",
      questions: transformQuestions(draftData.questions),
    });
  });

  // Publish
  const handlePublish = () => {
    const formData = getValues();
    const result = publishAssessmentSchema.safeParse(formData);

    // set for errors
    if (!result.success) {
      // Handle basic information errors
      const basicFields = ["title", "description", "skillName"] as const;

      basicFields.forEach((field) => {
        const fieldError = result.error.issues.find(
          (issue) => issue.path[0] === field,
        );

        if (fieldError) {
          setError(field, {
            type: "validation",
            message: fieldError.message,
          });
        }
      });

      // handle badgeName
      const badgeNameError = result.error.issues.find(
        (issue) => issue.path[0] === "badgeName",
      );

      if (badgeNameError) {
        setError("badgeName", {
          type: "validation",
          message: badgeNameError.message,
        });
      }

      //handle badge file
      const badgeFileError = result.error.issues.find(
        (issue) => issue.path[0] === "badgeFile",
      );

      if (badgeFileError) {
        setError("badgeFile", {
          type: "validation",
          message: badgeFileError.message,
        });
      }

      // handle error total questions
      const questionCountError = result.error.issues.find(
        (issue) => issue.path[0] === "questions" && issue.path.length === 1,
      );

      if (questionCountError) {
        setError("root.questionCount", {
          type: "validation",
          message: questionCountError.message,
        });
      }

      console.log("Publish Validation Errors:", result.error.issues);
      return;
    }

    clearErrors();

    createAssessment({
      title: result.data.title,
      description: result.data.description,
      skillName: result.data.skillName,
      badgeName: result.data.badgeName,
      badgeFile: result.data.badgeFile,
      status: "PUBLISHED",
      questions: transformQuestions(result.data.questions),
    });
  };

  return (
    <main className="min-w-0 bg-paper sm:p-6 lg:p-8">
      <div className="mx-auto max-w-225">
        {/* Page Heading */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-ink sm:text-2xl">
            Create Assessment
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-ink-3">
            Create a new skill assessment for users on your platform.
          </p>
        </div>

        {/* Main Form Card */}
        <div className="overflow-hidden rounded-2xl border border-line bg-sheet shadow-card">
          <div className="space-y-8 p-4 sm:p-6 lg:p-8">
            {/* Section 01 - Basic Information */}
            <section>
              <div className="mb-5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold tracking-widest text-accent-ink">
                    01 /
                  </span>

                  <h2 className="text-sm font-bold tracking-wide text-ink sm:text-base">
                    BASIC INFORMATION
                  </h2>
                </div>

                <p className="mt-1 text-xs text-ink-3 sm:text-sm">
                  Provide the basic details of your skill assessment.
                </p>
              </div>

              <div className="space-y-5">
                {/* Assessment Title */}
                <div>
                  <label
                    htmlFor="assessment-title"
                    className="mb-2 flex gap-2 items-center text-sm font-semibold text-ink"
                  >
                    <FileText size={16} className="text-accent-ink" />
                    Assessment Title
                  </label>

                  <input
                    id="assessment-title"
                    type="text"
                    {...register("title")}
                    placeholder="e.g. Frontend Development Fundamentals"
                    className="w-full rounded-xl border border-line bg-sheet px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-accent"
                  />

                  {errors.title && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.title.message}
                    </p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label
                    htmlFor="assessment-description"
                    className="flex gap-2 items-center mb-2 text-sm font-semibold text-ink"
                  >
                    <Text size={16} className="text-accent-ink" />
                    Description
                  </label>

                  <textarea
                    id="assessment-description"
                    rows={4}
                    {...register("description")}
                    placeholder="Describe what users will learn or demonstrate through this assessment..."
                    className="w-full resize-y rounded-xl border border-line bg-sheet px-4 py-3 text-sm leading-relaxed text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-accent"
                  />

                  {errors.description && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.description.message}
                    </p>
                  )}
                </div>

                {/* Skill Name */}
                <div>
                  <label
                    htmlFor="assessment-skill-name"
                    className="mb-2 flex gap-2 items-center text-sm font-semibold text-ink"
                  >
                    <Brain size={16} className="text-accent-ink" />
                    Skill Name
                  </label>

                  <input
                    id="assessment-skill-name"
                    type="text"
                    {...register("skillName")}
                    placeholder="e.g. React.js"
                    className="w-full rounded-xl border border-line bg-sheet px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-accent"
                  />

                  {errors.skillName && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.skillName.message}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Section 02 - Badge Configuration */}
            <section>
              <div className="mb-5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold tracking-widest text-accent-ink">
                    02 /
                  </span>

                  <h2 className="text-sm font-bold tracking-wide text-ink sm:text-base">
                    BADGE CONFIGURATION
                  </h2>
                </div>

                <p className="mt-1 text-xs text-ink-3 sm:text-sm">
                  Configure the badge awarded to users who pass this assessment.
                </p>
              </div>

              <div className="space-y-5">
                {/* Badge Name */}
                <div>
                  <label
                    htmlFor="badge-name"
                    className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink"
                  >
                    <Medal size={16} className="text-accent-ink" />
                    Badge Name
                  </label>

                  <input
                    id="badge-name"
                    type="text"
                    {...register("badgeName")}
                    placeholder="e.g. Basic React"
                    className="w-full rounded-xl border border-line bg-sheet px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-accent"
                  />

                  {errors.badgeName && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.badgeName.message}
                    </p>
                  )}
                </div>

                {/* Badge Icon */}
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
                    <Image size={16} className="text-accent-ink" />
                    Badge Icon
                  </label>

                  <div>
                    {!badgeFile && (
                      <label
                        htmlFor="badge-upload"
                        className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-line bg-paper px-5 py-8 text-center transition-colors hover:border-accent hover:bg-accent-soft/30"
                      >
                        <Upload size={22} className="mb-3 text-accent-ink" />

                        <span className="text-sm font-semibold text-ink">
                          Click to upload badge icon
                        </span>

                        <span className="mt-1 text-xs text-ink-3">
                          PNG, JPG, or SVG (Max. 2 MB)
                        </span>

                        <input
                          id="badge-upload"
                          type="file"
                          accept="image/png,image/jpeg,image/svg+xml"
                          className="hidden"
                          onChange={(e) =>
                            handleBadgeUpload(e.target.files?.[0])
                          }
                        />
                      </label>
                    )}

                    {badgeFile && (
                      <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-line bg-paper p-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ink">
                            {badgeFile.name}
                          </p>

                          <p className="mt-1 text-xs text-ink-3">
                            {(badgeFile.size / 1024).toFixed(0)} KB
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setValue("badgeFile", null, {
                              shouldValidate: true,
                              shouldDirty: true,
                            });
                          }}
                          className="shrink-0 rounded-lg p-2 text-ink-3 transition-colors hover:bg-accent-soft hover:text-accent-ink"
                          title="Remove file"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    )}
                  </div>

                  {errors.badgeFile && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.badgeFile.message}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Section 03 - Assessment Questions */}
            <section>
              <div className="mb-5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold tracking-widest text-accent-ink">
                    03 /
                  </span>

                  <h2 className="text-sm font-bold tracking-wide text-ink sm:text-base">
                    ASSESSMENT QUESTIONS
                  </h2>
                </div>

                <p className="mt-1 text-xs text-ink-3 sm:text-sm">
                  Create multiple-choice questions for this assessment.
                </p>
              </div>

              {/* Assessment Question Rules */}
              <div>
                <h3 className="text-sm font-semibold text-ink mb-4">
                  Assessment Question Rules
                </h3>

                <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-4">
                  <div className="flex items-center gap-3 rounded-xl border border-line bg-paper p-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-ink">
                      <ClipboardList size={17} />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-ink">25 Questions</p>
                      <p className="text-xs text-ink-3">Total Questions</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl border border-line bg-paper p-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-ink">
                      <Clock size={17} />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-ink">30 Minutes</p>
                      <p className="text-xs text-ink-3">Duration</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl border border-line bg-paper p-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-ink">
                      <Target size={17} />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-ink">75 Points</p>
                      <p className="text-xs text-ink-3">Passing Score</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl border border-line bg-paper p-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-ink">
                      <Award size={17} />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-ink">4 Points</p>
                      <p className="text-xs text-ink-3">Per Question</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Question Counter */}
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="text-sm font-semibold text-ink">
                  Question List
                </h3>

                <div className="rounded-lg bg-accent-soft px-3 py-2 text-xs font-bold text-accent-ink">
                  {fields.length} / 25 Questions
                </div>
              </div>

              {/* Empty State */}
              {fields.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-paper px-6 py-10 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
                    <FileText size={22} />
                  </div>

                  <h3 className="text-sm font-semibold text-ink">
                    No questions added yet
                  </h3>

                  <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-3">
                    Start building your assessment by adding your first
                    question.
                  </p>
                </div>
              )}

              {/* Question Cards */}
              <div className="space-y-3">
                {fields.map((field, index) => {
                  const question = questions[index];

                  const isExpanded = expandedQuestions.includes(field.id);
                  const isComplete = isQuestionComplete(question);

                  return (
                    <div
                      key={field.id}
                      className="overflow-hidden rounded-xl border border-line bg-sheet transition-colors hover:border-accent/50"
                    >
                      {/* Question Header */}
                      <div className="flex items-center gap-3 bg-paper p-4">
                        <button
                          type="button"
                          onClick={() => toggleQuestion(field.id)}
                          className="flex min-w-0 flex-1 items-center gap-3 text-left"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-sheet text-sm font-bold text-ink">
                            {index + 1}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-ink">
                              {question.questionText.trim() ||
                                `Question ${index + 1}`}
                            </p>

                            <div className="mt-1">
                              {isComplete ? (
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-accent-ink">
                                  <Check size={13} />
                                  Complete
                                </span>
                              ) : (
                                <span className="text-xs text-ink-3">
                                  Incomplete
                                </span>
                              )}
                            </div>
                          </div>

                          {isExpanded ? (
                            <ChevronUp
                              size={17}
                              className="shrink-0 text-ink-3"
                            />
                          ) : (
                            <ChevronDown
                              size={17}
                              className="shrink-0 text-ink-3"
                            />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteQuestion(index)}
                          className="shrink-0 rounded-lg p-2 text-ink-3 transition-colors hover:bg-accent-soft hover:text-accent-ink"
                          title="Delete question"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      {/* Question Body */}
                      {isExpanded && (
                        <div className="space-y-5 border-t border-line p-4 sm:p-5">
                          {/* Question Text */}
                          <div>
                            <label className="mb-2 block text-sm font-semibold text-ink">
                              Question Text
                            </label>
                            {/* Perlu ditambahkan richtext */}
                            <textarea
                              rows={3}
                              {...register(`questions.${index}.questionText`)}
                              placeholder="Enter your question..."
                              className="w-full resize-y rounded-xl border border-line bg-sheet px-4 py-3 text-sm leading-relaxed text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-accent"
                            />

                            {errors.questions?.[index]?.questionText && (
                              <p className="mt-1 text-xs text-red-500">
                                {errors.questions[index]?.questionText?.message}
                              </p>
                            )}
                          </div>

                          {/* Answer Options */}
                          <div>
                            <label className="mb-3 block text-sm font-semibold text-ink">
                              Answer Options
                            </label>

                            <div className="space-y-3">
                              {(["A", "B", "C"] as AnswerOption[]).map(
                                (option) => (
                                  <div
                                    key={option}
                                    className="flex items-start gap-3"
                                  >
                                    <label
                                      htmlFor={`option-${field.id}-${option}`}
                                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-sm font-bold text-accent-ink"
                                    >
                                      {option}
                                    </label>

                                    <div className="min-w-0 flex-1">
                                      <input
                                        id={`option-${field.id}-${option}`}
                                        type="text"
                                        {...register(
                                          `questions.${index}.options.${option}`,
                                        )}
                                        placeholder={`Enter answer option ${option}`}
                                        className="min-w-0 flex-1 rounded-xl border border-line bg-sheet px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-accent"
                                      />
                                      {errors.questions?.[index]?.options?.[
                                        option
                                      ] && (
                                        <p className="mt-1 text-xs text-red-500">
                                          {
                                            errors.questions[index]?.options?.[
                                              option
                                            ]?.message
                                          }
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                ),
                              )}
                            </div>
                          </div>

                          {/* Correct Answer */}
                          <div>
                            <label className="mb-3 block text-sm font-semibold text-ink">
                              Correct Answer
                            </label>

                            <div className="grid grid-cols-3 gap-2">
                              {(["A", "B", "C"] as AnswerOption[]).map(
                                (option) => (
                                  <label
                                    key={option}
                                    className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-medium transition-colors ${
                                      question.correctAnswer === option
                                        ? "border-accent bg-accent-soft text-accent-ink"
                                        : "border-line bg-sheet text-ink-2 hover:bg-paper"
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      {...register(
                                        `questions.${index}.correctAnswer`,
                                      )}
                                      value={option}
                                      className="sr-only"
                                    />
                                    {option}
                                  </label>
                                ),
                              )}
                            </div>
                            {errors.questions?.[index]?.correctAnswer && (
                              <p className="mt-1 text-xs text-red-500">
                                {
                                  errors.questions[index]?.correctAnswer
                                    ?.message
                                }
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {errors.root?.questionCount?.message && (
                <p className="mt-2 text-xs text-red-500">
                  {errors.root.questionCount.message}
                </p>
              )}

              {/* Add Question */}
              <button
                type="button"
                onClick={handleAddQuestion}
                disabled={fields.length >= 25}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-sheet px-4 py-3 text-sm font-semibold text-ink-2 transition-colors hover:border-accent hover:bg-accent-soft/30 hover:text-accent-ink disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={17} />

                {fields.length >= 25
                  ? "Maximum 25 Questions Reached"
                  : "Add Question"}
              </button>

              {/* Question Helper */}
              <div className="mt-4 flex items-start gap-2 rounded-lg bg-paper p-3">
                <Info size={15} className="mt-0.5 shrink-0 text-accent-ink" />

                <p className="text-xs leading-relaxed text-ink-3">
                  Each question has 3 answer options (A, B, C) and exactly one
                  correct answer. Every question is worth 4 points. Add exactly
                  25 complete questions to publish this assessment.
                </p>
              </div>
            </section>
          </div>

          {/* Form Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-line bg-paper p-4 sm:flex-row sm:justify-end sm:p-6">
            <button
              type="button"
              onClick={handleCancel}
              className="w-full rounded-xl border border-line bg-sheet px-5 py-3 text-sm font-semibold text-ink-2 transition-colors hover:bg-paper sm:w-auto"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={isPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-sheet px-5 py-3 text-sm font-semibold text-ink-2 transition-colors hover:bg-paper disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <Save size={16} />
              {isPending ? "Saving..." : "Save as Draft"}
            </button>

            <button
              type="button"
              onClick={handlePublish}
              disabled={isPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-ink shadow-sm transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <Check size={16} />
              {isPending ? "Publishing..." : "Publish Assessment"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
