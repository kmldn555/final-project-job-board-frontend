import { useRef, useState } from "react";
import { useSaveAssessmentAnswer } from "./useSkillAssessment";

type SaveStatus = "saving" | "saved" | "failed";

interface FailedAnswer {
  questionId: string;
  optionId: string;
}

export const useSaveAssessmentQueue = (attemptId: string) => {
  const saveMutation = useSaveAssessmentAnswer();

  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");

  const pendingSaveRef = useRef<Promise<void>>(Promise.resolve());

  const failedAnswerRef = useRef<FailedAnswer | null>(null);

  const saveAnswer = (questionId: string, optionId: string) => {
    setSaveStatus("saving");

    const request = pendingSaveRef.current
      .catch(() => undefined)
      .then(async () => {
        await saveMutation.mutateAsync({
          attemptId,
          questionId,
          data: {
            selectedOptionId: optionId,
          },
        });

        failedAnswerRef.current = null;
        setSaveStatus("saved");
      })
      .catch(() => {
        failedAnswerRef.current = { questionId, optionId };
        setSaveStatus("failed");
      });

    pendingSaveRef.current = request;

    return request;
  };

  const retrySave = () => {
    const failedAnswer = failedAnswerRef.current;

    if (!failedAnswer) return;

    return saveAnswer(failedAnswer.questionId, failedAnswer.optionId);
  };

  return {
    saveAnswer,
    retrySave,
    saveStatus,
  };
};
