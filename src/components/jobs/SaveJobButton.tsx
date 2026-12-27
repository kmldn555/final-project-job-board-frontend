import { Bookmark } from "lucide-react";
import type { AxiosError } from "axios";
import { useLocation, useNavigate } from "react-router";
import { toast } from "sonner";
import { useSavedJobIds, useToggleSavedJob } from "@/hooks/useSavedJobs";
import { useAuthStore } from "@/stores/authStore";

interface SaveJobButtonProps {
  jobId: string;
  className?: string;
  withLabel?: boolean;
}

export default function SaveJobButton({
  jobId,
  className = "",
  withLabel = false,
}: SaveJobButtonProps) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.user?.role);
  const { ids } = useSavedJobIds();
  const toggleSavedJob = useToggleSavedJob();
  const navigate = useNavigate();
  const location = useLocation();

  const isSaved = ids.has(jobId);
  // Endpoint simpan lowongan hanya untuk USER; ADMIN/DEVELOPER tidak diberi
  // tombol yang pasti gagal.
  const blockedByRole = isAuthenticated && role !== "USER";
  const title = blockedByRole
    ? "Hanya akun pelamar (USER) yang dapat menyimpan lowongan"
    : isSaved
      ? "Hapus dari lowongan tersimpan"
      : "Simpan lowongan";

  const handleClick = () => {
    if (blockedByRole) return;

    if (!isAuthenticated) {
      toast.info("Silakan masuk terlebih dahulu untuk menyimpan lowongan ini.");
      navigate("/login", {
        state: { from: `${location.pathname}${location.search}` },
      });
      return;
    }

    toggleSavedJob.mutate(
      { jobId, saved: !isSaved },
      {
        onSuccess: () =>
          toast.success(
            isSaved
              ? "Lowongan dihapus dari daftar tersimpan."
              : "Lowongan disimpan.",
          ),
        onError: (error) => {
          const message = (error as AxiosError<{ message?: string }> | null)
            ?.response?.data?.message;

          toast.error(
            message || "Gagal memperbarui daftar lowongan tersimpan.",
          );
        },
      },
    );
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={toggleSavedJob.isPending || blockedByRole}
      aria-pressed={isSaved}
      aria-label={title}
      title={title}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-sheet px-3 text-sm font-semibold text-ink-2 transition hover:border-accent hover:bg-accent-soft hover:text-ink disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      <Bookmark
        className={`h-4 w-4 ${isSaved ? "fill-current text-accent-ink" : ""}`}
        aria-hidden="true"
      />
      {withLabel && <span>{isSaved ? "Tersimpan" : "Simpan"}</span>}
    </button>
  );
}
