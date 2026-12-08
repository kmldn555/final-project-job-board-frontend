import { useNavigate } from "react-router";
import { Users, ClipboardCheck, Pencil, Trash2, MapPin, Calendar } from "lucide-react";
import type { JobPosting } from "@/types/job.types";
import { useConfirmStore } from "../stores/useConfirmStore";

interface JobTableProps {
  jobs: JobPosting[];
  isLoading: boolean;
  onEdit: (job: JobPosting) => void;
  onTogglePublish: (jobId: string) => Promise<unknown>;
  onDelete: (jobId: string) => Promise<unknown>;
}

const formatTanggal = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });

export const JobTable = ({
  jobs,
  isLoading,
  onEdit,
  onTogglePublish,
  onDelete,
}: JobTableProps) => {
  const navigate = useNavigate();
  const openConfirm = useConfirmStore((s) => s.openConfirm);

  const confirmPublishToggle = (job: JobPosting) => {
    const nextAction = job.isPublished ? "menjadikan Draft" : "menayangkan";
    openConfirm({
      title: job.isPublished ? "Ubah ke Draft?" : "Tayangkan Lowongan?",
      description: `Apakah Anda yakin ingin ${nextAction} lowongan "${job.jobTitle}"?`,
      confirmLabel: job.isPublished ? "Ya, Jadikan Draft" : "Ya, Tayangkan",
      onConfirm: async () => { await onTogglePublish(job.id); },
    });
  };

  const confirmDeleteJob = (job: JobPosting) =>
    openConfirm({
      title: "Hapus Lowongan Kerja?",
      description: `Lowongan "${job.jobTitle}" akan dihapus secara permanen beserta data terkait.`,
      confirmLabel: "Ya, Hapus Lowongan",
      variant: "danger",
      onConfirm: async () => { await onDelete(job.id); },
    });

  if (isLoading) {
    return <div className="rounded-2xl border border-line bg-sheet p-10 text-center text-sm text-ink-3">Memuat daftar lowongan kerja...</div>;
  }

  if (jobs.length === 0) {
    return <div className="rounded-2xl border border-line bg-sheet p-10 text-center text-sm text-ink-3">Belum ada lowongan kerja yang sesuai dengan filter pencarian.</div>;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-sheet shadow-[var(--shadow-card)]">
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-line bg-paper text-xs font-bold uppercase tracking-wider text-ink-3">
            <tr>
              <th className="px-4 py-3.5">Lowongan & Lokasi</th>
              <th className="px-4 py-3.5">Kategori</th>
              <th className="px-4 py-3.5">Batas Waktu</th>
              <th className="px-4 py-3.5">Pelamar</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line bg-sheet">
            {jobs.map((job) => (
              <tr key={job.id} className="transition-colors hover:bg-paper/60">
                <td className="px-4 py-3.5 align-middle">
                  <p className="font-bold text-ink">{job.jobTitle}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-3">
                    <MapPin className="h-3 w-3" /> {job.city}
                  </p>
                </td>
                <td className="px-4 py-3.5 align-middle">
                  <span className="inline-flex items-center rounded-full border border-line bg-sheet px-2.5 py-0.5 text-xs font-semibold text-ink-3">
                    {job.category}
                  </span>
                </td>
                <td className="px-4 py-3.5 align-middle text-xs text-ink-3">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> {formatTanggal(job.deadline)}
                  </span>
                </td>
                <td className="px-4 py-3.5 align-middle">
                  <button
                    type="button"
                    onClick={() => navigate(`/admin/jobs/${job.id}`)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-bold text-accent-ink hover:brightness-95 cursor-pointer"
                  >
                    <Users className="h-3.5 w-3.5" /> {job._count.applications} Pelamar
                  </button>
                </td>
                <td className="px-4 py-3.5 align-middle">
                  <button
                    type="button"
                    onClick={() => confirmPublishToggle(job)}
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold cursor-pointer ${
                      job.isPublished
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-line bg-sheet text-ink-3"
                    }`}
                  >
                    {job.isPublished ? "Tayang" : "Draft"}
                  </button>
                </td>
                <td className="px-4 py-3.5 align-middle">
                  <div className="flex items-center justify-end gap-1.5">
                    {job.hasPreSelectionTest && (
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/jobs/${job.id}/pre-test`)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-sheet px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-paper cursor-pointer"
                      >
                        <ClipboardCheck className="h-3.5 w-3.5 text-accent-ink" /> Pre-Test
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onEdit(job)}
                      className="rounded-xl p-2 text-ink-3 hover:bg-paper hover:text-ink cursor-pointer"
                      title="Edit Lowongan"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => confirmDeleteJob(job)}
                      className="rounded-xl p-2 text-rose-600 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                      title="Hapus Lowongan"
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