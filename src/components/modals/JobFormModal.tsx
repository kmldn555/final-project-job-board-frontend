import { useEffect, useState, type ChangeEvent} from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus } from "lucide-react";
import { JOB_CATEGORIES, type JobPosting } from "@/types/job.types";
import { jobFormSchema, validateBannerFile, type JobFormValues } from "@/lib/job.validator";

interface JobFormModalProps {
  open: boolean;
  editingJob: JobPosting | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmitForm: (values: JobFormValues, file: File | null) => Promise<void>;
}

const INPUT_CLS =
  "w-full rounded-xl border border-line bg-sheet px-3.5 py-2 text-sm text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none";

const getInitialValues = (job: JobPosting | null): JobFormValues => ({
  jobTitle: job?.jobTitle ?? "",
  category: job?.category ?? JOB_CATEGORIES[0],
  city: job?.city ?? "",
  province: job?.province ?? "",
  deadline: job?.deadline ? job.deadline.slice(0, 10) : "",
  salaryMin: job?.salaryMin ? String(job.salaryMin) : "",
  salaryMax: job?.salaryMax ? String(job.salaryMax) : "",
  tagsInput: job?.tags?.join(", ") ?? "",
  description: job?.description ?? "",
  isPublished: job?.isPublished ?? true,
  hasPreSelectionTest: job?.hasPreSelectionTest ?? false,
});

export const JobFormModal = ({
  open,
  editingJob,
  isSubmitting,
  onClose,
  onSubmitForm,
}: JobFormModalProps) => {
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<JobFormValues>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: getInitialValues(editingJob),
  });

  useEffect(() => {
    reset(getInitialValues(editingJob));
    setBannerFile(null);
    setBannerPreview(editingJob?.bannerUrl ?? null);
    setBannerError(null);
  }, [editingJob, open, reset]);

  if (!open) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    const err = validateBannerFile(file);
    setBannerError(err);
    if (err || !file) return setBannerFile(null);
    setBannerFile(file);
    setBannerPreview(URL.createObjectURL(file));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div onClick={() => !isSubmitting && onClose()} className="fixed inset-0 bg-ink/50 backdrop-blur-xs" />
      <div className="relative z-10 max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-line bg-sheet p-6 shadow-xl">
        <h2 className="text-lg font-bold text-ink">
          {editingJob ? "Edit Lowongan Kerja" : "Buat Lowongan Kerja Baru"}
        </h2>
        <p className="mt-1 text-sm text-ink-3">
          Lengkapi detail posisi, kisaran gaji, dan opsi tes pra-seleksi 25 soal.
        </p>

        <form onSubmit={handleSubmit((v) => !bannerError && onSubmitForm(v, bannerFile))} className="mt-4 space-y-3.5 text-sm">
          <div>
            <label className="mb-1 block font-semibold text-ink">Judul Lowongan</label>
            <input {...register("jobTitle")} placeholder="Contoh: Senior Frontend React Engineer" className={INPUT_CLS} />
            {errors.jobTitle && <p className="mt-1 text-xs text-rose-600">{errors.jobTitle.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold text-ink">Kategori</label>
              <select {...register("category")} className={`${INPUT_CLS} cursor-pointer`}>
                {JOB_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-ink">Batas Akhir Lamaran</label>
              <input type="date" {...register("deadline")} className={INPUT_CLS} />
              {errors.deadline && <p className="mt-1 text-xs text-rose-600">{errors.deadline.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold text-ink">Kota Penempatan</label>
              <input {...register("city")} placeholder="Jakarta" className={INPUT_CLS} />
              {errors.city && <p className="mt-1 text-xs text-rose-600">{errors.city.message}</p>}
            </div>
            <div>
              <label className="mb-1 block font-semibold text-ink">Provinsi (Opsional)</label>
              <input {...register("province")} placeholder="DKI Jakarta" className={INPUT_CLS} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold text-ink">Gaji Minimal (Rp)</label>
              <input type="number" {...register("salaryMin")} placeholder="10000000" className={INPUT_CLS} />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-ink">Gaji Maksimal (Rp)</label>
              <input type="number" {...register("salaryMax")} placeholder="18000000" className={INPUT_CLS} />
              {errors.salaryMax && <p className="mt-1 text-xs text-rose-600">{errors.salaryMax.message}</p>}
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-ink">Tag Keahlian (Pisahkan dengan koma)</label>
            <input {...register("tagsInput")} placeholder="React, TypeScript, Tailwind CSS" className={INPUT_CLS} />
            {errors.tagsInput && <p className="mt-1 text-xs text-rose-600">{errors.tagsInput.message}</p>}
          </div>

          <div>
            <label className="mb-1 block font-semibold text-ink">Deskripsi Pekerjaan</label>
            <textarea rows={3} {...register("description")} placeholder="Jelaskan tanggung jawab utama dan kualifikasi kandidat..." className={INPUT_CLS} />
            {errors.description && <p className="mt-1 text-xs text-rose-600">{errors.description.message}</p>}
          </div>

          <div>
            <label className="mb-1 block font-semibold text-ink">Banner Lowongan (.jpg/.png, Maks 1MB)</label>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-line bg-paper px-3.5 py-2.5 text-xs font-medium text-ink-3 hover:border-ink">
              <ImagePlus className="h-4 w-4 text-ink" />
              <span>{bannerFile ? bannerFile.name : "Pilih gambar banner lowongan"}</span>
              <input type="file" accept=".jpg,.jpeg,.png" onChange={handleFileChange} className="hidden" />
            </label>
            {bannerError && <p className="mt-1 text-xs text-rose-600">{bannerError}</p>}
            {bannerPreview && (
              <img src={bannerPreview} alt="Pratinjau Banner" className="mt-2 h-24 w-full rounded-xl border border-line object-cover" />
            )}
          </div>

          <div className="flex flex-wrap gap-4 pt-1">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
              <input type="checkbox" {...register("isPublished")} className="rounded accent-ink" />
              Langsung Tayangkan Lowongan
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
              <input type="checkbox" {...register("hasPreSelectionTest")} className="rounded accent-ink" />
              Wajibkan Tes Pra-Seleksi (25 Soal)
            </label>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2.5">
            <button type="button" disabled={isSubmitting} onClick={onClose} className="rounded-xl border border-line bg-sheet px-4 py-2 text-sm font-medium text-ink hover:bg-paper cursor-pointer disabled:opacity-50">
              Batal
            </button>
            <button type="submit" disabled={isSubmitting} className="rounded-xl bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink-2 cursor-pointer disabled:opacity-50">
              {isSubmitting ? "Menyimpan..." : editingJob ? "Simpan Perubahan" : "Buat Lowongan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};