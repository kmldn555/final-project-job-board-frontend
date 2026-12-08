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

type AnswerOption = "A" | "B" | "C";

type AssessmentQuestion = {
  id: number;
  questionText: string;
  options: Record<AnswerOption, string>;
  correctAnswer: AnswerOption | "";
};

type AssessmentStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

type AssessmentData = {
  title: string;
  description: string;
  skillName: string;
  badgeName: string;
  badgeFileName: string;
  status: AssessmentStatus;
  questions: AssessmentQuestion[];
};

const initialAssessment: AssessmentData = {
  title: "Frontend Development Fundamentals",
  description:
    "Evaluate fundamental frontend development knowledge, including HTML, CSS, JavaScript, and React basics.",
  skillName: "Frontend Development",
  badgeName: "Frontend Explorer",
  badgeFileName: "frontend-badge.svg",
  status: "PUBLISHED",
  questions: [
    {
      id: 1,
      questionText: "What is the primary purpose of HTML?",
      options: {
        A: "To structure content on a web page",
        B: "To manage database connections",
        C: "To handle server-side authentication",
      },
      correctAnswer: "A",
    },
    {
      id: 2,
      questionText: "Which CSS property controls the text color?",
      options: {
        A: "font-style",
        B: "color",
        C: "background-color",
      },
      correctAnswer: "B",
    },
    {
      id: 3,
      questionText: "Which keyword declares a block-scoped variable?",
      options: {
        A: "var",
        B: "const",
        C: "Both let and const",
      },
      correctAnswer: "C",
    },
  ],
};

const createEmptyQuestion = (id: number): AssessmentQuestion => ({
  id,
  questionText: "",
  options: {
    A: "",
    B: "",
    C: "",
  },
  correctAnswer: "",
});

export default function EditAssessmentPage() {
  const [title, setTitle] = useState(initialAssessment.title);
  const [description, setDescription] = useState(initialAssessment.description);
  const [skillName, setSkillName] = useState(initialAssessment.skillName);

  const [badgeName, setBadgeName] = useState(initialAssessment.badgeName);
  const [badgeFile, setBadgeFile] = useState<File | null>(null);
  const [existingBadgeFileName, setExistingBadgeFileName] = useState(
    initialAssessment.badgeFileName,
  );

  const [questions, setQuestions] = useState<AssessmentQuestion[]>(
    initialAssessment.questions,
  );

  const [expandedQuestions, setExpandedQuestions] = useState<number[]>([1]);

  const [assessmentStatus, setAssessmentStatus] = useState<AssessmentStatus>(
    initialAssessment.status,
  );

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

    setBadgeFile(file);
    setExistingBadgeFileName("");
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

  const completedQuestions = questions.filter(isQuestionComplete).length;

  // Add Question
  const handleAddQuestion = () => {
    if (questions.length >= 25) return;

    const newId = Date.now();

    setQuestions((prev) => [...prev, createEmptyQuestion(newId)]);

    setExpandedQuestions((prev) => [...prev, newId]);
  };

  // Update Question
  const updateQuestion = (
    id: number,
    field: "questionText" | "correctAnswer",
    value: string,
  ) => {
    setQuestions((prev) =>
      prev.map((question) =>
        question.id === id ? { ...question, [field]: value } : question,
      ),
    );
  };

  // Update Answer Option
  const updateOption = (id: number, option: AnswerOption, value: string) => {
    setQuestions((prev) =>
      prev.map((question) =>
        question.id === id
          ? {
              ...question,
              options: {
                ...question.options,
                [option]: value,
              },
            }
          : question,
      ),
    );
  };

  // Delete Question
  const handleDeleteQuestion = (id: number) => {
    setQuestions((prev) => prev.filter((question) => question.id !== id));

    setExpandedQuestions((prev) =>
      prev.filter((questionId) => questionId !== id),
    );
  };

  // Toggle Question
  const toggleQuestion = (id: number) => {
    setExpandedQuestions((prev) =>
      prev.includes(id)
        ? prev.filter((questionId) => questionId !== id)
        : [...prev, id],
    );
  };

  // Form Data
  const getFormData = () => ({
    title,
    description,
    skillName,
    badgeName,
    badgeFile,
    existingBadgeFileName,
    questions,
  });

  // Save Changes
  const handleSaveChanges = () => {
    console.log({
      ...getFormData(),
      status: assessmentStatus,
    });

    alert("Assessment changes saved!");
  };

  // Update & Publish
  const handlePublish = () => {
    const basicInfoComplete =
      title.trim() !== "" &&
      skillName.trim() !== "" &&
      badgeName.trim() !== "" &&
      (badgeFile !== null || existingBadgeFileName !== "");

    const questionsComplete =
      questions.length === 25 && questions.every(isQuestionComplete);

    if (!basicInfoComplete) {
      alert("Please complete all required information.");
      return;
    }

    if (!questionsComplete) {
      alert("Please complete all 25 questions.");
      return;
    }

    setAssessmentStatus("PUBLISHED");

    console.log({
      ...getFormData(),
      status: "PUBLISHED",
    });

    alert("Assessment updated and published!");
  };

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
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Frontend Development Fundamentals"
                    className="w-full rounded-xl border border-line bg-sheet px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-accent"
                  />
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
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe what users will learn or demonstrate through this assessment..."
                    className="w-full resize-y rounded-xl border border-line bg-sheet px-4 py-3 text-sm leading-relaxed text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-accent"
                  />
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
                    value={skillName}
                    onChange={(e) => setSkillName(e.target.value)}
                    placeholder="e.g. React.js"
                    className="w-full rounded-xl border border-line bg-sheet px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-accent"
                  />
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
                    value={badgeName}
                    onChange={(e) => setBadgeName(e.target.value)}
                    placeholder="e.g. Basic React"
                    className="w-full rounded-xl border border-line bg-sheet px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-accent"
                  />
                </div>

                {/* Badge Icon */}
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
                    <Image size={16} className="text-accent-ink" />
                    Badge Icon
                  </label>

                  <div>
                    {!badgeFile && !existingBadgeFileName && (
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
                    {existingBadgeFileName && !badgeFile && (
                      <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-paper p-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ink">
                            {existingBadgeFileName}
                          </p>

                          <p className="mt-1 text-xs text-ink-3">
                            Existing badge icon
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setExistingBadgeFileName("")}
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
                            setBadgeFile(null);
                            setExistingBadgeFileName("");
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
                    {questions.length} / 25 Questions
                  </div>

                  <div className="rounded-lg bg-paper px-3 py-2 text-xs font-medium text-ink-3">
                    {completedQuestions} Complete
                  </div>
                </div>
              </div>

              {/* Question Cards */}
              <div className="space-y-3">
                {questions.map((question, index) => {
                  const isExpanded = expandedQuestions.includes(question.id);

                  const isComplete = isQuestionComplete(question);

                  return (
                    <div
                      key={question.id}
                      className="overflow-hidden rounded-xl border border-line bg-sheet transition-colors hover:border-accent/50"
                    >
                      {/* Question Header */}
                      <div className="flex items-center gap-3 bg-paper p-4">
                        <button
                          type="button"
                          onClick={() => toggleQuestion(question.id)}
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
                          onClick={() => handleDeleteQuestion(question.id)}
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
                              value={question.questionText}
                              onChange={(e) =>
                                updateQuestion(
                                  question.id,
                                  "questionText",
                                  e.target.value,
                                )
                              }
                              placeholder="Enter your question..."
                              className="w-full resize-y rounded-xl border border-line bg-sheet px-4 py-3 text-sm leading-relaxed text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-accent"
                            />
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
                                    className="flex items-center gap-3"
                                  >
                                    <label
                                      htmlFor={`option-${question.id}-${option}`}
                                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-sm font-bold text-accent-ink"
                                    >
                                      {option}
                                    </label>

                                    <input
                                      id={`option-${question.id}-${option}`}
                                      type="text"
                                      value={question.options[option]}
                                      onChange={(e) =>
                                        updateOption(
                                          question.id,
                                          option,
                                          e.target.value,
                                        )
                                      }
                                      placeholder={`Enter answer option ${option}`}
                                      className="min-w-0 flex-1 rounded-xl border border-line bg-sheet px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-accent"
                                    />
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
                                      name={`correct-answer-${question.id}`}
                                      value={option}
                                      checked={
                                        question.correctAnswer === option
                                      }
                                      onChange={() =>
                                        updateQuestion(
                                          question.id,
                                          "correctAnswer",
                                          option,
                                        )
                                      }
                                      className="sr-only"
                                    />

                                    {option}
                                  </label>
                                ),
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Add Question */}
              <button
                type="button"
                onClick={handleAddQuestion}
                disabled={questions.length >= 25}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-sheet px-4 py-3 text-sm font-semibold text-ink-2 transition-colors hover:border-accent hover:bg-accent-soft/30 hover:text-accent-ink disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={17} />

                {questions.length >= 25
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
              className="w-full rounded-xl border border-line bg-sheet px-5 py-3 text-sm font-semibold text-ink-2 transition-colors hover:bg-paper sm:w-auto"
            >
              Cancel
            </button>

            {/* Save Changes */}
            <button
              type="button"
              onClick={handleSaveChanges}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-sheet px-5 py-3 text-sm font-semibold text-ink-2 transition-colors hover:bg-paper sm:w-auto"
            >
              <Save size={16} />
              Save Changes
            </button>

            {/* Update & Publish */}
            <button
              type="button"
              onClick={handlePublish}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-ink shadow-sm transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-auto"
            >
              <Check size={16} />
              Update & Publish
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
