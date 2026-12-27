import {
  useAssessmentDetail,
  useUpdateAssessment,
} from "@/skill_assessment/hooks/developer/useSkillAssessments";
import {
  editAssessmentSchema,
  publishEditAssessmentSchema,
  type EditAssessmentFormData,
} from "@/skill_assessment/schemas/developer/editAssessmentSchema";
import type { UpdateAssessmentRequest } from "@/skill_assessment/types/developer/skillAssessmentTypes";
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
  Target,
  Text,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFieldArray, useForm, type Resolver } from "react-hook-form";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";

type AnswerOption = "A" | "B" | "C";

type AssessmentStatus = "DRAFT" | "PUBLISHED";

export default function EditAssessmentPage() {
  const { id } = useParams<{ id: string }>();

  const navigate = useNavigate();

  const {
    data: assessment,
    isLoading,
    isError,
  } = useAssessmentDetail(id ?? "");

  const updateAssessmentMutation = useUpdateAssessment();

  const activeSchemaRef = useRef<
    typeof editAssessmentSchema | typeof publishEditAssessmentSchema
  >(editAssessmentSchema);

  const dynamicResolver: Resolver<EditAssessmentFormData> = (
    values,
    context,
    options,
  ) => {
    return zodResolver(activeSchemaRef.current)(values, context, options);
  };

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<EditAssessmentFormData>({
    resolver: dynamicResolver,
    defaultValues: {
      title: "",
      description: "",
      skillName: "",
      badgeName: "",
      badgeFile: null,
      existingBadgeIconUrl: null,
      removeBadge: false,
      questions: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "questions",
    keyName: "fieldId",
  });

  const badgeFile = watch("badgeFile");
  const existingBadgeIconUrl = watch("existingBadgeIconUrl");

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

    setValue("removeBadge", false, {
      shouldDirty: true,
    });
  };

  const watchedQuestions = watch("questions") ?? [];

  const [expandedQuestions, setExpandedQuestions] = useState<string[]>([]);

  const [assessmentStatus, setAssessmentStatus] =
    useState<AssessmentStatus>("DRAFT");

  useEffect(() => {
    if (!assessment) return;

    reset({
      title: assessment.title,
      description: assessment.description,
      skillName: assessment.skillName,
      badgeName: assessment.badgeName ?? "",
      badgeFile: null,
      existingBadgeIconUrl: assessment.badgeIconUrl,
      removeBadge: false,

      questions: assessment.assessmentQuestions.map((question) => ({
        id: question.id,
        questionText: question.questionText,

        options: {
          A: {
            id: question.assessmentOptions.find(
              (option) => option.label === "A",
            )?.id,
            optionText:
              question.assessmentOptions.find((option) => option.label === "A")
                ?.optionText ?? "",
          },
          B: {
            id: question.assessmentOptions.find(
              (option) => option.label === "B",
            )?.id,
            optionText:
              question.assessmentOptions.find((option) => option.label === "B")
                ?.optionText ?? "",
          },
          C: {
            id: question.assessmentOptions.find(
              (option) => option.label === "C",
            )?.id,
            optionText:
              question.assessmentOptions.find((option) => option.label === "C")
                ?.optionText ?? "",
          },
        },

        correctAnswer:
          question.assessmentOptions.find((option) => option.isCorrect)
            ?.label ?? "",
      })),
    });

    setExpandedQuestions([]);

    setAssessmentStatus(assessment.status);
  }, [assessment, reset]);

  // Question Completion
  const isQuestionComplete = (
    question: EditAssessmentFormData["questions"][number],
  ) => {
    return (
      question.questionText.trim() !== "" &&
      question.options.A.optionText.trim() !== "" &&
      question.options.B.optionText.trim() !== "" &&
      question.options.C.optionText.trim() !== "" &&
      question.correctAnswer !== ""
    );
  };

  const completedQuestions = watchedQuestions.filter(isQuestionComplete).length;

  // Add Question
  const handleAddQuestion = () => {
    if (fields.length >= 25) return;

    append({
      id: "",
      questionText: "",
      options: {
        A: { optionText: "" },
        B: { optionText: "" },
        C: { optionText: "" },
      },
      correctAnswer: "",
    });
  };

  // Delete Question
  const handleDeleteQuestion = (index: number) => {
    remove(index);
  };

  // Toggle Question
  const toggleQuestion = (fieldId: string) => {
    setExpandedQuestions((prev) =>
      prev.includes(fieldId)
        ? prev.filter((id) => id !== fieldId)
        : [...prev, fieldId],
    );
  };

  // Save Changes
  const handleSaveChanges = () => {
    activeSchemaRef.current =
      assessmentStatus === "PUBLISHED"
        ? publishEditAssessmentSchema
        : editAssessmentSchema;

    handleSubmit((formData) => {
      if (!id) return;

      const { existingBadgeIconUrl, ...formValues } = formData;

      const data: UpdateAssessmentRequest = {
        ...formValues,
        status: assessmentStatus,
        questions: formValues.questions.map(({ id, ...question }) => ({
          ...question,
          ...(id ? { id } : {}),
        })),
      };

      updateAssessmentMutation.mutate({
        id,
        data,
      });
    })();
  };

  // Update & Publish
  const handlePublish = () => {
    activeSchemaRef.current = publishEditAssessmentSchema;

    handleSubmit((formData) => {
      if (!id) return;

      const { existingBadgeIconUrl, ...formValues } = formData;

      const data: UpdateAssessmentRequest = {
        ...formValues,
        status: "PUBLISHED",
        questions: formValues.questions.map(({ id, ...question }) => ({
          ...question,
          ...(id ? { id } : {}),
        })),
      };

      updateAssessmentMutation.mutate({
        id,
        data,
      });
    })();
  };

  // Cancel
  const handleCancel = () => {
    navigate("/list-assessment");
    toast.info("Changes discarded.");
  };

  if (isLoading) {
    return <div className="p-8">Loading assessment...</div>;
  }

  if (isError || !assessment) {
    return <div className="p-8">Failed to load assessment.</div>;
  }

  return (
    <main className="min-w-0 bg-paper p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-225">
        {/* Page Heading */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-ink sm:text-2xl">
            Edit Assessment
          </h1>

          <p className="mt-1 text-sm leading-relaxed text-ink-3">
            Update assessment information, badge configuration, and questions.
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
                  Update the basic details of your skill assessment.
                </p>
              </div>

              <div className="space-y-5">
                {/* Assessment Title */}
                <div>
                  <label
                    htmlFor="assessment-title"
                    className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink"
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
                    className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink"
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
                    className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink"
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
                  Update the badge awarded to users who pass this assessment.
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
                    {!badgeFile && !existingBadgeIconUrl && (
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
                      </label>
                    )}

                    {/* Existing Badge File */}
                    {existingBadgeIconUrl && !badgeFile && (
                      <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-paper p-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ink">
                            {existingBadgeIconUrl}
                          </p>

                          <p className="mt-1 text-xs text-ink-3">
                            Existing badge icon
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setValue("existingBadgeIconUrl", null, {
                              shouldDirty: true,
                              shouldValidate: true,
                            });

                            setValue("removeBadge", true, {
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

                    {/* Newly Uploaded Badge */}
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
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                          }}
                          className="shrink-0 rounded-lg p-2 text-ink-3 transition-colors hover:bg-accent-soft hover:text-accent-ink"
                          title="Remove uploaded file"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    )}

                    <input
                      id="badge-upload"
                      type="file"
                      accept="image/png,image/jpeg,image/svg+xml"
                      className="hidden"
                      onChange={(e) => {
                        handleBadgeUpload(e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                    {errors.badgeFile && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.badgeFile.message}
                      </p>
                    )}
                  </div>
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
                  Update the multiple-choice questions for this assessment.
                </p>
              </div>

              {/* Assessment Question Rules */}
              <div>
                <h3 className="mb-4 text-sm font-semibold text-ink">
                  Assessment Question Rules
                </h3>

                <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {/* Total Questions */}
                  <div className="flex items-center gap-3 rounded-xl border border-line bg-paper p-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-ink">
                      <ClipboardList size={17} />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-ink">25 Questions</p>
                      <p className="text-xs text-ink-3">Total Questions</p>
                    </div>
                  </div>

                  {/* Duration */}
                  <div className="flex items-center gap-3 rounded-xl border border-line bg-paper p-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-ink">
                      <Clock size={17} />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-ink">30 Minutes</p>
                      <p className="text-xs text-ink-3">Duration</p>
                    </div>
                  </div>

                  {/* Passing Score */}
                  <div className="flex items-center gap-3 rounded-xl border border-line bg-paper p-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-ink">
                      <Target size={17} />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-ink">75 Points</p>
                      <p className="text-xs text-ink-3">Passing Score</p>
                    </div>
                  </div>

                  {/* Points */}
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

                <div className="flex items-center gap-2">
                  <div className="rounded-lg bg-accent-soft px-3 py-2 text-xs font-bold text-accent-ink">
                    {fields.length} / 25 Questions
                  </div>

                  <div className="rounded-lg bg-paper px-3 py-2 text-xs font-medium text-ink-3">
                    {completedQuestions} Complete
                  </div>
                </div>
              </div>

              {/* Question Cards */}
              <div className="space-y-3">
                {fields.map((question, index) => {
                  const currentQuestion = watchedQuestions[index];

                  const isExpanded = expandedQuestions.includes(
                    question.fieldId,
                  );
                  const isComplete = isQuestionComplete(currentQuestion);

                  return (
                    <div
                      key={question.fieldId}
                      className="overflow-hidden rounded-xl border border-line bg-sheet transition-colors hover:border-accent/50"
                    >
                      {/* Question Header */}
                      <div className="flex items-center gap-3 bg-paper p-4">
                        <button
                          type="button"
                          onClick={() => toggleQuestion(question.fieldId)}
                          className="flex min-w-0 flex-1 items-center gap-3 text-left"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-sheet text-sm font-bold text-ink">
                            {index + 1}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-ink">
                              {watchedQuestions[index].questionText.trim() ||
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
                          className="shrink-0 rounded-lg p-2 text-ink-3 transition-colors hover:bg-red-500/10 hover:text-red-500"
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
                                  <div key={option} className="space-y-1">
                                    <div className="flex items-center gap-3">
                                      <label
                                        htmlFor={`option-${question.fieldId}-${option}`}
                                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-sm font-bold text-accent-ink"
                                      >
                                        {option}
                                      </label>

                                      <input
                                        id={`option-${question.fieldId}-${option}`}
                                        type="text"
                                        {...register(
                                          `questions.${index}.options.${option}.optionText`,
                                        )}
                                        placeholder={`Enter answer option ${option}`}
                                        className="min-w-0 flex-1 rounded-xl border border-line bg-sheet px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-accent"
                                      />
                                    </div>
                                    {errors.questions?.[index]?.options?.[
                                      option
                                    ]?.optionText && (
                                      <p className="ml-12 text-xs text-red-500">
                                        {
                                          errors.questions[index]?.options?.[
                                            option
                                          ]?.optionText?.message
                                        }
                                      </p>
                                    )}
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
                                      currentQuestion.correctAnswer === option
                                        ? "border-accent bg-accent-soft text-accent-ink"
                                        : "border-line bg-sheet text-ink-2 hover:bg-paper"
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      value={option}
                                      {...register(
                                        `questions.${index}.correctAnswer`,
                                      )}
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

              {(errors.questions?.message ||
                errors.questions?.root?.message) && (
                <p className="mt-2 text-xs text-red-500">
                  {errors.questions?.message || errors.questions?.root?.message}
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
            {/* Cancel */}
            <button
              type="button"
              onClick={handleCancel}
              className="w-full rounded-xl border border-line bg-sheet px-5 py-3 text-sm font-semibold text-ink-2 transition-colors hover:bg-paper sm:w-auto"
            >
              Cancel
            </button>

            {/* Save Changes, Update, & Publish */}
            {assessmentStatus === "DRAFT" ? (
              <>
                <button
                  type="button"
                  onClick={handleSaveChanges}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-sheet px-5 py-3 text-sm font-semibold text-ink-2 transition-colors hover:bg-paper sm:w-auto"
                >
                  Save Changes
                </button>

                <button
                  type="button"
                  onClick={handlePublish}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-accent bg-accent px-4 py-3 text-sm font-semibold text-ink shadow-sm transition-all duration-200 hover:bg-accent/80 hover:shadow-md active:scale-[0.98]"
                >
                  Update & Publish
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleSaveChanges}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-accent bg-accent px-4 py-3 text-sm font-semibold text-ink shadow-sm transition-all duration-200 hover:bg-accent/80 hover:shadow-md active:scale-[0.98]"
              >
                Update Assessment
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
