// [FE] src/components/modals/CvPreviewModal.tsx
import { ExternalLink, Mail, Phone, MapPin, GraduationCap, Award } from "lucide-react";
import {
  STATUS_LABELS,
  calculateAgeFromBirthDate,
  formatIdr,
  type JobApplicationItem,
} from "@/types/applicant.types";
import { useApplicationDetailQuery } from "@/hooks/useApplicants";

interface CvPreviewModalProps {
  application: JobApplicationItem | null;
  mode: "cv" | "detail";
  onClose: () => void;
}

export const CvPreviewModal = ({ application, mode, onClose }: CvPreviewModalProps) => {
  const { data: detail, isLoading } = useApplicationDetailQuery(
    mode === "detail" && application ? application.id : null
  );

  if (!application) return null;
  const profile = application.user.userProfile;
  const age = calculateAgeFromBirthDate(profile?.birthDate);
  const fullName = application.user.fullName || application.user.email;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div onClick={onClose} className="fixed inset-0 bg-ink/50 backdrop-blur-xs" />
      <div className="relative z-10 max-h-[88vh] w-full max-w-3xl space-y-4 overflow-y-auto rounded-2xl border border-line bg-sheet p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-ink">
            {mode === "cv" ? `CV Preview — ${fullName}` : `Applicant Detail — ${fullName}`}
          </h2>
          <span className="rounded-full border border-accent/30 bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-ink">
            {STATUS_LABELS[application.status]}
          </span>
        </div>

        <p className="text-xs text-ink-3">
          Expected Salary: <strong className="text-ink">{formatIdr(application.expectedSalary)}</strong>
          {application.testScore != null && (
            <> &middot; Pre-Test Score: <strong className="text-ink">{application.testScore} / 100</strong></>
          )}
        </p>

        <div className="grid grid-cols-1 gap-2 rounded-xl border border-line bg-paper p-3.5 text-xs text-ink-3 sm:grid-cols-2">
          <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-ink" /> {application.user.email}</span>
          <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-ink" /> {application.user.phone || "-"}</span>
          <span className="flex items-center gap-1.5"><GraduationCap className="h-3.5 w-3.5 text-ink" /> {profile?.educationLevel || "-"} ({age !== null ? `${age} yrs` : "N/A"})</span>
          <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-ink" /> {profile?.city || "-"}</span>
        </div>

        {application.rejectionReason && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            <strong>Rejection Reason:</strong> {application.rejectionReason}
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-ink">Curriculum Vitae (PDF Preview)</span>
            <a href={application.cvUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-accent-ink hover:underline">
              Open in New Tab <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <iframe src={application.cvUrl} title={`CV ${fullName}`} className="h-72 w-full rounded-xl border border-line bg-paper" />
        </div>

        {mode === "detail" && (
          <div className="space-y-2 border-t border-line pt-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <Award className="h-4 w-4 text-accent-ink" /> Pre-Selection Test Answer Breakdown
            </p>
            {isLoading ? (
              <p className="text-xs text-ink-3">Loading test answers...</p>
            ) : detail && detail.testAnswers.length > 0 ? (
              <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1 text-xs">
                {detail.testAnswers.map((ans, idx) => (
                  <div key={ans.id} className="flex items-center justify-between rounded-lg bg-paper px-3 py-2">
                    <span className="truncate pr-2 text-ink">{idx + 1}. {ans.question.questionText}</span>
                    <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${ans.option.isCorrect ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-rose-200 bg-rose-50 text-rose-700"}`}>
                      {ans.option.isCorrect ? "Correct" : "Incorrect"}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-ink-3">No pre-selection test answers recorded for this application.</p>
            )}
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button type="button" onClick={onClose} className="rounded-xl bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink-2 cursor-pointer">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};