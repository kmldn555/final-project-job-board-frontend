// [FE] src/types/preTest.types.ts
export interface PreTestOptionDraft {
  id?: string;
  option: string;
  isCorrect: boolean;
}

export interface PreTestQuestionDraft {
  id?: string;
  questionText: string;
  options: PreTestOptionDraft[];
}

export interface AdminPreTestResponse {
  job: { id: string; jobTitle: string; category: string; city: string };
  test: {
    id: string;
    jobPostingId: string;
    passingScore: number;
    questions: PreTestQuestionDraft[];
  } | null;
}

export interface PublicPreTestResponse {
  id: string;
  jobPostingId: string;
  passingScore: number;
  jobPosting: { jobTitle: string; city: string; category: string };
  questions: {
    id: string;
    questionText: string;
    options: { id: string; option: string }[];
  }[];
}

export interface PreTestSubmitResult {
  applicationId: string;
  status: "PENDING";
  totalQuestions: number;
  correctCount: number;
  score: number;
  passingScore: number;
  passed: boolean;
}

export const createEmpty25Questions = (): PreTestQuestionDraft[] =>
  Array.from({ length: 25 }, () => ({
    questionText: "",
    options: [
      { option: "", isCorrect: true },
      { option: "", isCorrect: false },
      { option: "", isCorrect: false },
      { option: "", isCorrect: false },
    ],
  }));

export const createSample25Questions = (): PreTestQuestionDraft[] =>
  Array.from({ length: 25 }, (_, i) => ({
    questionText: `Sample Question #${i + 1}: Which practice best improves maintainable software delivery?`,
    options: [
      { option: "Writing modular, tested functions with clear responsibilities", isCorrect: true },
      { option: "Skipping code reviews to deploy faster", isCorrect: false },
      { option: "Hardcoding database credentials in source files", isCorrect: false },
      { option: "Ignoring validation errors in production", isCorrect: false },
    ],
  }));

export const isQuestionComplete = (q: PreTestQuestionDraft): boolean =>
  q.questionText.trim().length >= 5 &&
  q.options.length === 4 &&
  q.options.every((o) => o.option.trim().length > 0) &&
  q.options.filter((o) => o.isCorrect).length === 1;