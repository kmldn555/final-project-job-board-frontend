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
    durationMinutes: number;
    isPublished: boolean;
    questions: PreTestQuestionDraft[];
  } | null;
}

export interface PublicPreTestResponse {
  id: string;
  jobPostingId: string;
  passingScore: number;
  durationMinutes: number;
  jobPosting: { jobTitle: string; city: string; category: string };
  questions: {
    id: string;
    questionText: string;
    options: { id: string; option: string }[];
  }[];
}

export interface PreTestSubmitResult {
  totalQuestions: number;
  correctCount: number;
  score: number;
  passingScore: number;
  passed: boolean;
}

export const createEmptyQuestion = (): PreTestQuestionDraft => ({
  questionText: "",
  options: [
    { option: "", isCorrect: true },
    { option: "", isCorrect: false },
    { option: "", isCorrect: false },
    { option: "", isCorrect: false },
  ],
});

export const isQuestionComplete = (q: PreTestQuestionDraft): boolean =>
  q.questionText.trim().length >= 5 &&
  q.options.length >= 2 &&
  q.options.every((o) => o.option.trim().length > 0) &&
  q.options.filter((o) => o.isCorrect).length === 1;