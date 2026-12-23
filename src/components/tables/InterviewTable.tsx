// [FE] src/components/tables/InterviewTable.tsx
import { Calendar, CheckCircle2, Clock, Link2, Pencil, Trash2 } from "lucide-react";
import type { InterviewScheduleItem } from "@/types/interview.types";
import { useConfirmStore } from "../stores/useConfirmStore";

interface InterviewTableProps {
  interviews: InterviewScheduleItem[];
  isLoading: boolean;
  onEdit: (item: InterviewScheduleItem) => void;
  onDelete: (id: string) => Promise<unknown>;
}

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export const InterviewTable = ({ interviews, isLoading, onEdit, onDelete }: InterviewTableProps) => {
  const openConfirm = useConfirmStore((s) => s.openConfirm);

  const confirmDelete = (item: InterviewScheduleItem) =>
    openConfirm({
      title: "Cancel Interview Schedule?",
      description: `Delete interview slot for "${item.application.user.fullName || item.application.user.email}"?`,
      confirmLabel: "Yes, Cancel Interview",
      variant: "danger",
      onConfirm: async () => {
        await onDelete(item.id);
      },
    });

  if (isLoading) return <div className="rounded-2xl border border-line bg-sheet p-10 text-center text-sm text-ink-3">Loading interview schedules...</div>;
  if (interviews.length === 0) return <div className="rounded-2xl border border-line bg-sheet p-10 text-center text-sm text-ink-3">No interview schedules match your filters.</div>;

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-sheet shadow-[var(--shadow-card)]">
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-line bg-paper text-xs font-bold uppercase tracking-wider text-ink-3">
            <tr>
              <th className="px-4 py-3.5">Candidate</th>
              <th className="px-4 py-3.5">Job Position</th>
              <th className="px-4 py-3.5">Schedule</th>
              <th className="px-4 py-3.5">Location / Link</th>
              <th className="px-4 py-3.5">H-1 Reminder</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line bg-sheet">
            {interviews.map((item) => {
              const user = item.application.user;
              const name = user.fullName || user.email;
              return (
                <tr key={item.id} className="transition-colors hover:bg-paper/60">
                  <td className="px-4 py-3.5 align-middle">
                    <div className="flex items-center gap-3">
                      {user.profilePic ? (
                        <img src={user.profilePic} alt={name} className="h-9 w-9 shrink-0 rounded-full border border-line object-cover" />
                      ) : (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-accent">
                          {name[0]?.toUpperCase() || "U"}
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-ink">{name}</p>
                        <p className="text-xs text-ink-3">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 align-middle">
                    <p className="font-semibold text-ink">{item.application.jobPosting.jobTitle}</p>
                    <p className="text-xs text-ink-3">{item.application.jobPosting.city}</p>
                  </td>
                  <td className="px-4 py-3.5 align-middle text-xs font-medium text-ink">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-ink-3" /> {formatDateTime(item.scheduledAt)}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 align-middle text-xs text-ink-3">
                    <span className="inline-flex items-center gap-1">
                      <Link2 className="h-3.5 w-3.5 text-accent-ink" /> {item.locationOrLink}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 align-middle">
                    {item.isSent ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" /> Sent
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                        <Clock className="h-3 w-3" /> Pending
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 align-middle">
                    <div className="flex items-center justify-end gap-1.5">
                      <button type="button" onClick={() => onEdit(item)} className="rounded-xl p-2 text-ink-3 hover:bg-paper hover:text-ink cursor-pointer" title="Edit">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => confirmDelete(item)} className="rounded-xl p-2 text-rose-600 hover:bg-rose-50 cursor-pointer" title="Cancel">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};