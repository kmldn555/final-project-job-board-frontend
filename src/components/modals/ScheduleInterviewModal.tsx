// [FE] src/components/modals/ScheduleInterviewModal.tsx
import { useEffect, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import type {
  BatchInterviewSlotDraft,
  EligibleCandidateItem,
  InterviewScheduleItem,
} from "@/types/interview.types";
import { useConfirmStore } from "../stores/useConfirmStore";

interface ScheduleInterviewModalProps {
  open: boolean;
  editingItem: InterviewScheduleItem | null;
  candidates: EligibleCandidateItem[];
  isSubmitting: boolean;
  onClose: () => void;
  onCreateBatch: (items: BatchInterviewSlotDraft[]) => Promise<unknown>;
  onUpdateSingle: (payload: {
    id: string;
    scheduledAt: string;
    locationOrLink: string;
    notes?: string;
  }) => Promise<unknown>;
}

const createEmptySlot = (offsetHours = 20): BatchInterviewSlotDraft => ({
  applicationId: "",
  scheduledAt: new Date(Date.now() + offsetHours * 3600 * 1000).toISOString().slice(0, 16),
  locationOrLink: "https://meet.google.com/interview-room",
  notes: "Technical & Culture Fit Interview",
});

const INPUT_CLS =
  "w-full rounded-xl border border-line bg-sheet px-3 py-2 text-xs text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none";

export const ScheduleInterviewModal = ({
  open,
  editingItem,
  candidates,
  isSubmitting,
  onClose,
  onCreateBatch,
  onUpdateSingle,
}: ScheduleInterviewModalProps) => {
  const openConfirm = useConfirmStore((s) => s.openConfirm);
  const [slots, setSlots] = useState<BatchInterviewSlotDraft[]>([createEmptySlot(20)]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    if (editingItem) {
      setSlots([
        {
          applicationId: editingItem.applicationId,
          scheduledAt: new Date(editingItem.scheduledAt).toISOString().slice(0, 16),
          locationOrLink: editingItem.locationOrLink,
          notes: editingItem.notes || "",
        },
      ]);
    } else {
      setSlots([createEmptySlot(20)]);
    }
  }, [editingItem, open]);

  if (!open) return null;

  const updateSlot = (idx: number, patch: Partial<BatchInterviewSlotDraft>) =>
    setSlots((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));

  const handleConfirm = () => {
    if (slots.some((s) => !s.applicationId || !s.scheduledAt || s.locationOrLink.trim().length < 3)) {
      return setError("Please fill candidate, date/time, and location/link for every slot.");
    }
    if (new Set(slots.map((s) => new Date(s.scheduledAt).getTime())).size !== slots.length) {
      return setError("Each candidate in a batch must have a distinct date & time slot.");
    }
    setError(null);
    openConfirm({
      title: editingItem ? "Update Interview Schedule?" : `Schedule ${slots.length} Interview(s)?`,
      description: "Invitation emails will be sent immediately to the selected candidate(s).",
      confirmLabel: editingItem ? "Update & Notify" : "Schedule & Send Emails",
      onConfirm: async () => {
        if (editingItem) await onUpdateSingle({ id: editingItem.id, ...slots[0] });
        else await onCreateBatch(slots);
        onClose();
      },
    });
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
      <div onClick={() => !isSubmitting && onClose()} className="fixed inset-0 bg-ink/50 backdrop-blur-xs" />
      <div className="relative z-10 max-h-[88vh] w-full max-w-3xl space-y-4 overflow-y-auto rounded-2xl border border-line bg-sheet p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <h2 className="text-lg font-bold text-ink">
            {editingItem ? "Edit Interview Schedule" : "Schedule Candidate Interviews (Batch)"}
          </h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-ink-3 hover:text-ink cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">{error}</div>}

        <div className="space-y-3">
          {slots.map((slot, idx) => (
            <div key={idx} className="space-y-3 rounded-xl border border-line bg-paper p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-accent-ink">Interview Slot #{idx + 1}</span>
                {!editingItem && slots.length > 1 && (
                  <button type="button" onClick={() => setSlots((prev) => prev.filter((_, i) => i !== idx))} className="inline-flex items-center gap-1 text-xs text-rose-600 hover:underline cursor-pointer">
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {!editingItem ? (
                  <select value={slot.applicationId} onChange={(e) => updateSlot(idx, { applicationId: e.target.value })} className={`${INPUT_CLS} cursor-pointer`}>
                    <option value="">Select candidate...</option>
                    {candidates.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.user.fullName || c.user.email} — {c.jobPosting.jobTitle} ({c.status})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input disabled value={editingItem.application.user.fullName || editingItem.application.user.email} className={`${INPUT_CLS} opacity-70`} />
                )}
                <input type="datetime-local" value={slot.scheduledAt} onChange={(e) => updateSlot(idx, { scheduledAt: e.target.value })} className={INPUT_CLS} />
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <input value={slot.locationOrLink} onChange={(e) => updateSlot(idx, { locationOrLink: e.target.value })} placeholder="Google Meet / Zoom URL or Office Room *" className={INPUT_CLS} />
                <input value={slot.notes} onChange={(e) => updateSlot(idx, { notes: e.target.value })} placeholder="Optional interview notes..." className={INPUT_CLS} />
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          {!editingItem ? (
            <button type="button" onClick={() => setSlots((prev) => [...prev, createEmptySlot(20 + prev.length)])} className="inline-flex items-center gap-1.5 rounded-xl bg-accent-soft px-3 py-2 text-xs font-bold text-accent-ink hover:brightness-95 cursor-pointer">
              <Plus className="h-3.5 w-3.5" /> Add Candidate Slot
            </button>
          ) : <div />}

          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="rounded-xl border border-line bg-sheet px-4 py-2 text-xs font-semibold text-ink hover:bg-paper cursor-pointer">
              Cancel
            </button>
            <button type="button" disabled={isSubmitting} onClick={handleConfirm} className="rounded-xl bg-ink px-4 py-2 text-xs font-semibold text-white hover:bg-ink-2 cursor-pointer disabled:opacity-50">
              {isSubmitting ? "Processing..." : editingItem ? "Update Schedule" : "Confirm & Schedule"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};