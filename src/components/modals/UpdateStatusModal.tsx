// [FE] src/components/modals/UpdateStatusModal.tsx
import { useEffect, useState } from "react";
import { STATUS_LABELS, type ApplicationStatus, type JobApplicationItem } from "@/types/applicant.types";

type NextStatus = Exclude<
  ApplicationStatus,
  "PENDING" | "PENDING_TEST" | "WITHDRAWN"
>;

interface UpdateStatusModalProps {
  application: JobApplicationItem | null;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirmStatus: (applicationId: string, status: NextStatus, rejectionReason?: string) => Promise<unknown>;
}

const NEXT_STATUSES: NextStatus[] = ["PROCESSED", "INTERVIEW", "ACCEPTED", "REJECTED"];

export const UpdateStatusModal = ({
  application,
  isSubmitting,
  onClose,
  onConfirmStatus,
}: UpdateStatusModalProps) => {
  const [status, setStatus] = useState<NextStatus>("PROCESSED");
  const [rejectionReason, setRejectionReason] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!application) return;
    const currentStatus: NextStatus =
      application.status === "PENDING" ||
      application.status === "PENDING_TEST" ||
      application.status === "WITHDRAWN"
        ? "PROCESSED"
        : application.status;
    setStatus(currentStatus);
    setRejectionReason(application.rejectionReason ?? "");
    setErrorMsg(null);
  }, [application]);

  if (!application) return null;
  const fullName = application.user.fullName || application.user.email;

  const handleSubmit = async () => {
    if (status === "REJECTED" && rejectionReason.trim().length < 5) {
      return setErrorMsg("Rejection reason (minimum 5 characters) is required.");
    }
    setErrorMsg(null);
    await onConfirmStatus(application.id, status, status === "REJECTED" ? rejectionReason.trim() : undefined);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div onClick={() => !isSubmitting && onClose()} className="fixed inset-0 bg-ink/50 backdrop-blur-xs" />
      <div className="relative z-10 w-full max-w-md space-y-4 rounded-2xl border border-line bg-sheet p-6 shadow-xl">
        <div>
          <h2 className="text-lg font-bold text-ink">Confirm Status Update</h2>
          <p className="mt-1 text-xs text-ink-3">
            Update recruitment stage for <strong className="text-ink">{fullName}</strong>.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {NEXT_STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatus(st)}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                status === st ? "border-ink bg-ink text-white" : "border-line bg-paper text-ink hover:border-ink"
              }`}
            >
              {STATUS_LABELS[st]}
            </button>
          ))}
        </div>

        {status === "REJECTED" && (
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">Rejection Reason *</label>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Provide constructive feedback or reason for rejection..."
              className="w-full rounded-xl border border-line bg-sheet px-3.5 py-2 text-xs text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none"
            />
          </div>
        )}

        {errorMsg && <p className="text-xs font-medium text-rose-600">{errorMsg}</p>}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button type="button" disabled={isSubmitting} onClick={onClose} className="rounded-xl border border-line bg-sheet px-4 py-2 text-xs font-semibold text-ink hover:bg-paper cursor-pointer disabled:opacity-50">
            Cancel
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSubmit}
            className={`rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50 ${
              status === "REJECTED" ? "bg-rose-600 hover:bg-rose-700" : "bg-ink hover:bg-ink-2"
            }`}
          >
            {isSubmitting ? "Saving..." : "Confirm Update"}
          </button>
        </div>
      </div>
    </div>
  );
};