// [FE] src/components/tables/JobTable.tsx
import { useNavigate } from "react-router";
import {
  Users,
  ClipboardCheck,
  Pencil,
  Trash2,
  MapPin,
  Calendar,
} from "lucide-react";
import { jobCategoryLabel, type JobPosting } from "@/types/job.types";
import { useConfirmStore } from "../stores/useConfirmStore";

interface JobTableProps {
  jobs: JobPosting[];
  isLoading: boolean;
  onEdit: (job: JobPosting) => void;
  onTogglePublish: (jobId: string) => Promise<unknown>;
  onDelete: (jobId: string) => Promise<unknown>;
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export const JobTable = ({
  jobs,
  isLoading,
  onEdit,
  onTogglePublish,
  onDelete,
}: JobTableProps) => {
  const navigate = useNavigate();
  const openConfirm = useConfirmStore((s) => s.openConfirm);

  const confirmPublishToggle = (job: JobPosting) =>
    openConfirm({
      title: job.isPublished ? "Move Job to Draft?" : "Publish Job Posting?",
      description: `Are you sure you want to ${job.isPublished ? "unpublish" : "publish"} "${job.jobTitle}"?`,
      confirmLabel: job.isPublished ? "Yes, Move to Draft" : "Yes, Publish",
      onConfirm: async () => {
        await onTogglePublish(job.id);
      },
    });

  const confirmSoftDelete = (job: JobPosting) =>
    openConfirm({
      title: "Delete Job Posting?",
      description: `"${job.jobTitle}" will be soft-deleted and hidden from all public and admin listings.`,
      confirmLabel: "Yes, Delete Job",
      variant: "danger",
      onConfirm: async () => {
        await onDelete(job.id);
      },
    });

  if (isLoading)
    return (
      <div className="rounded-2xl border border-line bg-sheet p-10 text-center text-sm text-ink-3">
        Loading job postings...
      </div>
    );
  if (jobs.length === 0)
    return (
      <div className="rounded-2xl border border-line bg-sheet p-10 text-center text-sm text-ink-3">
        No job postings match your current filters.
      </div>
    );

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-sheet shadow-[var(--shadow-card)]">
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-line bg-paper text-xs font-bold uppercase tracking-wider text-ink-3">
            <tr>
              <th className="px-4 py-3.5">Job & Location</th>
              <th className="px-4 py-3.5">Category</th>
              <th className="px-4 py-3.5">Deadline</th>
              <th className="px-4 py-3.5">Applicants</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line bg-sheet">
            {jobs.map((job) => (
              <tr key={job.id} className="transition-colors hover:bg-paper/60">
                <td className="px-4 py-3.5 align-middle">
                  <button
                    type="button"
                    onClick={() => navigate(`/admin/jobs/${job.id}`)}
                    className="text-left font-bold text-ink hover:text-accent-ink hover:underline cursor-pointer transition-colors"
                  >
                    {job.jobTitle}
                  </button>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-3">
                    <MapPin className="h-3 w-3" /> {job.city}
                    {job.province ? `, ${job.province}` : ""}
                  </p>
                </td>
                <td className="px-4 py-3.5 align-middle">
                  <span className="inline-flex rounded-full border border-line bg-sheet px-2.5 py-0.5 text-xs font-semibold text-ink-3">
                    {jobCategoryLabel(job.category)}
                  </span>
                  <p className="mt-1 text-[11px] font-medium text-ink-3">
                    {job.employmentType} · {job.workMode}
                    {job.isFeatured ? " · Featured" : ""}
                  </p>
                </td>
                <td className="px-4 py-3.5 align-middle text-xs text-ink-3">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />{" "}
                    {formatDate(job.deadline)}
                  </span>
                </td>
                <td className="px-4 py-3.5 align-middle">
                  <button
                    type="button"
                    onClick={() => navigate(`/admin/jobs/${job.id}`)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-bold text-accent-ink hover:brightness-95 cursor-pointer"
                  >
                    <Users className="h-3.5 w-3.5" /> {job._count.applications}{" "}
                    Applicants
                  </button>
                </td>
                <td className="px-4 py-3.5 align-middle">
                  <button
                    type="button"
                    onClick={() => confirmPublishToggle(job)}
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold cursor-pointer ${
                      job.isPublished
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-line bg-sheet text-ink-3"
                    }`}
                  >
                    {job.isPublished ? "Published" : "Draft"}
                  </button>
                </td>
                <td className="px-4 py-3.5 align-middle">
                  <div className="flex items-center justify-end gap-1.5">
                    {job.hasPreSelectionTest && (
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/admin/jobs/${job.id}/pre-test`)
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-line bg-sheet px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-paper cursor-pointer"
                      >
                        <ClipboardCheck className="h-3.5 w-3.5 text-accent-ink" />{" "}
                        Pre-Test
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onEdit(job)}
                      className="rounded-xl p-2 text-ink-3 hover:bg-paper hover:text-ink cursor-pointer"
                      title="Edit Job"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => confirmSoftDelete(job)}
                      className="rounded-xl p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Delete Job"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
