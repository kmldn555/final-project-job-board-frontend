import {
  useEffect,
  useId,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import { createPortal } from "react-dom";
import type { AxiosError } from "axios";
import {
  AlertCircle,
  FileText,
  Info,
  LoaderCircle,
  Upload,
  Wallet,
  X,
} from "lucide-react";
import { useApplyJob } from "@/hooks/useApplications";
import {
  CV_ACCEPT,
  CV_MAX_SIZE,
  validateCvFile,
} from "@/lib/cv-validation";
import type { MyApplicationDetail } from "@/types/application";

type ApplyJobTarget = {
  id: string;
  title: string;
  company: { name: string };
  hasPreSelectionTest: boolean;
  salaryMin: number | null;
  salaryMax: number | null;
};

type ApplyJobModalProps = {
  open: boolean;
  job: ApplyJobTarget;
  onClose: () => void;
  onApplied: (application: MyApplicationDetail) => void;
};

const MAX_SALARY = 1_000_000_000;

const formatFileSize = (bytes: number): string => {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
};

const formatRupiah = (value: number): string =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

const getErrorMessage = (error: unknown, fallback: string): string => {
  const axiosError = error as AxiosError<{ message?: string }>;

  return axiosError?.response?.data?.message || fallback;
};

export default function ApplyJobModal({
  open,
  job,
  onClose,
  onApplied,
}: ApplyJobModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const fileInputId = useId();
  const salaryInputId = useId();
  const messageId = useId();

  const applyMutation = useApplyJob(job.id);

  const [cvFile, setCvFile] = useState<File | null>(null);
  const [expectedSalary, setExpectedSalary] = useState(
    job.salaryMin ? String(job.salaryMin) : "",
  );
  const [fileError, setFileError] = useState<string | null>(null);
  const [salaryError, setSalaryError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const isPending = applyMutation.isPending;

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isPending) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, isPending, onClose]);

  if (!open) return null;

  const applyFile = (file: File | null | undefined) => {
    setFormError(null);

    if (!file) return;

    const validationError = validateCvFile(file);
    if (validationError) {
      setCvFile(null);
      setFileError(validationError);
      return;
    }

    setCvFile(file);
    setFileError(null);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    applyFile(file);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    applyFile(event.dataTransfer.files?.[0]);
  };

  const handleSalaryChange = (event: ChangeEvent<HTMLInputElement>) => {
    const digits = event.target.value.replace(/\D/g, "").slice(0, 10);
    setExpectedSalary(digits);
    setSalaryError(null);
    setFormError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    let hasError = false;

    if (!cvFile) {
      setFileError("CV wajib diunggah.");
      hasError = true;
    } else {
      const validationError = validateCvFile(cvFile);
      if (validationError) {
        setFileError(validationError);
        hasError = true;
      }
    }

    const salaryValue = Number(expectedSalary);
    if (!expectedSalary || !Number.isInteger(salaryValue) || salaryValue < 1) {
      setSalaryError("Expected salary wajib diisi dengan angka minimal 1.");
      hasError = true;
    } else if (salaryValue > MAX_SALARY) {
      setSalaryError("Expected salary terlalu besar.");
      hasError = true;
    }

    if (hasError || !cvFile) return;

    try {
      const response = await applyMutation.mutateAsync({
        cv: cvFile,
        expectedSalary: salaryValue,
      });

      onApplied(response.data);
    } catch (error) {
      const errorMessage = getErrorMessage(
        error,
        "Gagal mengirim lamaran. Silakan coba lagi.",
      );

      setFormError(errorMessage);
    }
  };

  const salaryNumber = Number(expectedSalary);
  const salaryPreview =
    expectedSalary && Number.isInteger(salaryNumber) && salaryNumber > 0
      ? formatRupiah(salaryNumber)
      : null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-ink/50 px-4 py-6 backdrop-blur-sm"
      onClick={() => {
        if (!isPending) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="my-auto w-full max-w-lg rounded-2xl border border-line bg-sheet p-5 shadow-xl sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-bold tracking-tight text-ink">
              Lamar Lowongan
            </h2>
            <p id={descriptionId} className="mt-1 text-sm text-ink-3">
              Kirim lamaran untuk{" "}
              <span className="font-semibold text-ink">{job.title}</span> di{" "}
              <span className="font-semibold text-ink">{job.company.name}</span>.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            aria-label="Tutup form lamaran"
            className="rounded-lg p-1.5 text-ink-3 transition hover:bg-paper hover:text-ink disabled:opacity-50 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {job.hasPreSelectionTest && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>
              Lowongan ini memiliki <strong>pre-selection test</strong>. Setelah
              mengirim lamaran, kamu wajib menyelesaikan 25 soal tes terlebih
              dahulu. Lamaran baru diteruskan ke perusahaan setelah tes selesai
              dikerjakan.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-5" noValidate>
          <div>
            <label
              htmlFor={fileInputId}
              className="text-sm font-semibold text-ink"
            >
              CV <span className="text-rose-600">*</span>
            </label>
            <p className="mt-0.5 text-xs text-ink-3">
              Format PDF, DOC, atau DOCX. Maksimal{" "}
              {formatFileSize(CV_MAX_SIZE)}.
            </p>

            {cvFile ? (
              <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-line bg-paper p-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-ink">
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {cvFile.name}
                    </p>
                    <p className="text-xs text-ink-3">
                      {formatFileSize(cvFile.size)}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <label
                    htmlFor={fileInputId}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold text-accent-ink transition hover:bg-accent-soft cursor-pointer ${
                      isPending ? "pointer-events-none opacity-50" : ""
                    }`}
                  >
                    Ganti
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setCvFile(null);
                      setFileError(null);
                    }}
                    disabled={isPending}
                    aria-label="Hapus file CV yang dipilih"
                    className="rounded-lg p-1.5 text-ink-3 transition hover:bg-paper hover:text-rose-600 disabled:opacity-50 cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : (
              <label
                htmlFor={fileInputId}
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`mt-2 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-6 text-center transition ${
                  isDragging
                    ? "border-accent bg-accent-soft"
                    : fileError
                      ? "border-rose-300 bg-rose-50/40 hover:border-rose-400"
                      : "border-line bg-paper hover:border-accent hover:bg-accent-soft/40"
                }`}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sheet text-ink-2 shadow-xs">
                  <Upload className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold text-ink">
                  Pilih file CV atau seret ke sini
                </span>
                <span className="text-xs text-ink-3">
                  PDF, DOC, atau DOCX (maks. 5 MB)
                </span>
              </label>
            )}

            <input
              id={fileInputId}
              type="file"
              accept={CV_ACCEPT}
              onChange={handleFileChange}
              disabled={isPending}
              className="sr-only"
            />

            {fileError && (
              <p
                role="alert"
                className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-600"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {fileError}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={salaryInputId}
              className="text-sm font-semibold text-ink"
            >
              Expected Salary <span className="text-rose-600">*</span>
            </label>
            <p className="mt-0.5 text-xs text-ink-3">
              Gaji bulanan yang kamu harapkan (dalam Rupiah).
            </p>

            <div className="relative mt-2">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm font-semibold text-ink-3">
                Rp
              </span>
              <input
                id={salaryInputId}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={expectedSalary}
                onChange={handleSalaryChange}
                disabled={isPending}
                placeholder="Contoh: 8000000"
                aria-invalid={Boolean(salaryError)}
                aria-describedby={salaryError ? messageId : undefined}
                className={`min-h-11 w-full rounded-xl border bg-sheet py-2.5 pl-10 pr-3 text-sm font-semibold text-ink outline-none transition placeholder:font-normal placeholder:text-ink-3 focus:border-ink disabled:opacity-60 ${
                  salaryError ? "border-rose-300" : "border-line"
                }`}
              />
            </div>

            {salaryError ? (
              <p
                id={messageId}
                role="alert"
                className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-600"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {salaryError}
              </p>
            ) : (
              salaryPreview && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-3">
                  <Wallet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {salaryPreview} / bulan
                </p>
              )
            )}
          </div>

          <div className="rounded-xl border border-line bg-paper p-3.5 text-xs text-ink-3">
            Data CV dan lamaran hanya dapat diakses olehmu dan perusahaan yang
            kamu lamar. Pastikan data pada CV dan profil sudah benar.
          </div>

          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>{formError}</p>
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="min-h-11 rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-ink-2 transition hover:bg-paper hover:text-ink disabled:opacity-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-ink shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {isPending ? (
                <>
                  <LoaderCircle
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  Mengirim lamaran...
                </>
              ) : (
                "Kirim Lamaran"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
