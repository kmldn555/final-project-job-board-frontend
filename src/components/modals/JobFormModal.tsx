// [FE] src/components/modals/JobFormModal.tsx
import { useEffect, useState, type ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus } from "lucide-react";
import { JOB_CATEGORIES, type JobPosting } from "../../types/job.types";
import { useProvincesQuery, useRegenciesQuery, type WilayahItem } from "../../hooks/useWilayah";
import { LeafletLocationPicker } from "./LeafletLocationPicker";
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

const EMPTY_WILAYAH: WilayahItem[] = [];

const getInitialValues = (job: JobPosting | null): JobFormValues => ({
  jobTitle: job?.jobTitle ?? "",
  category: job?.category ?? JOB_CATEGORIES[0].id,
  province: job?.province ?? "",
  city: job?.city ?? "",
  latitude: job?.latitude ?? undefined,
  longitude: job?.longitude ?? undefined,
  deadline: job?.deadline ? job.deadline.slice(0, 10) : "",
  salaryMin: job?.salaryMin ? String(job.salaryMin) : "",
  salaryMax: job?.salaryMax ? String(job.salaryMax) : "",
  tagsInput: job?.tags?.join(", ") ?? "",
  description: job?.description ?? "",
  employmentType: (job?.employmentType as JobFormValues["employmentType"]) ?? "Full-time",
  workMode: (job?.workMode as JobFormValues["workMode"]) ?? "On-site",
  isPublished: job?.isPublished ?? true,
  hasPreSelectionTest: job?.hasPreSelectionTest ?? false,
  isFeatured: job?.isFeatured ?? false,
});

export const JobFormModal = ({
  open,
  editingJob,
  isSubmitting,
  onClose,
  onSubmitForm,
}: JobFormModalProps) => {
  const [provinceCode, setProvinceCode] = useState("");
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);

  const { data: provinces = EMPTY_WILAYAH } = useProvincesQuery();
  const { data: regencies = EMPTY_WILAYAH } = useRegenciesQuery(provinceCode);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<JobFormValues>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: getInitialValues(editingJob),
  });

  useEffect(() => {
    if (!open) return;
    reset(getInitialValues(editingJob));
    setBannerFile(null);
    setBannerPreview(editingJob?.bannerUrl ?? null);
    setBannerError(null);
    if (!editingJob?.province) setProvinceCode("");
  }, [editingJob, open, reset]);

  useEffect(() => {
    if (!open || !editingJob?.province || provinces.length === 0) return;
    const matched = provinces.find((p) => p.name === editingJob.province);
    if (matched) setProvinceCode(matched.code);
  }, [open, editingJob, provinces]);

  if (!open) return null;

  const handleProvinceChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const selectedName = e.target.value;
    const found = provinces.find((p) => p.name === selectedName);
    setProvinceCode(found?.code ?? "");
    setValue("province", selectedName, { shouldValidate: true });
    setValue("city", "", { shouldValidate: true });
  };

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
      <div className="relative z-10 max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-line bg-sheet p-6 shadow-xl">
        <h2 className="text-lg font-bold text-ink">
          {editingJob ? "Edit Job Posting" : "Create New Job Posting"}
        </h2>
        <p className="mt-1 text-sm text-ink-3">
          Fill in position details, select location via Wilayah.id, and pin coordinates on the map.
        </p>

        <form onSubmit={handleSubmit((v) => !bannerError && onSubmitForm(v, bannerFile))} className="mt-4 space-y-3.5 text-sm">
          <div>
            <label className="mb-1 block font-semibold text-ink">Job Title</label>
            <input {...register("jobTitle")} placeholder="e.g. Senior Frontend React Engineer" className={INPUT_CLS} />
            {errors.jobTitle && <p className="mt-1 text-xs text-rose-600">{errors.jobTitle.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold text-ink">Category</label>
              <select {...register("category")} className={`${INPUT_CLS} cursor-pointer`}>
                {JOB_CATEGORIES.map((cat) => <option key={cat.id} value={cat.id}>{cat.label}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-ink">Application Deadline</label>
              <input type="date" {...register("deadline")} className={INPUT_CLS} />
              {errors.deadline && <p className="mt-1 text-xs text-rose-600">{errors.deadline.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold text-ink">Employment Type</label>
              <select {...register("employmentType")} className={`${INPUT_CLS} cursor-pointer`}>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>
              {errors.employmentType && <p className="mt-1 text-xs text-rose-600">{errors.employmentType.message}</p>}
            </div>
            <div>
              <label className="mb-1 block font-semibold text-ink">Work Mode</label>
              <select {...register("workMode")} className={`${INPUT_CLS} cursor-pointer`}>
                <option value="On-site">On-site</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
              </select>
              {errors.workMode && <p className="mt-1 text-xs text-rose-600">{errors.workMode.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold text-ink">Province (Wilayah.id)</label>
              <select value={watch("province")} onChange={handleProvinceChange} className={`${INPUT_CLS} cursor-pointer`}>
                <option value="">Select Province</option>
                {provinces.map((p) => <option key={p.code} value={p.name}>{p.name}</option>)}
              </select>
              {errors.province && <p className="mt-1 text-xs text-rose-600">{errors.province.message}</p>}
            </div>
            <div>
              <label className="mb-1 block font-semibold text-ink">City / Regency</label>
              <select {...register("city")} disabled={!provinceCode} className={`${INPUT_CLS} cursor-pointer disabled:opacity-50`}>
                <option value="">Select City</option>
                {regencies.map((r) => <option key={r.code} value={r.name}>{r.name}</option>)}
              </select>
              {errors.city && <p className="mt-1 text-xs text-rose-600">{errors.city.message}</p>}
            </div>
          </div>

          <LeafletLocationPicker
            latitude={watch("latitude")}
            longitude={watch("longitude")}
            onPickLocation={(lat, lng) => {
              setValue("latitude", lat);
              setValue("longitude", lng);
            }}
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold text-ink">Min Salary (IDR)</label>
              <input type="number" {...register("salaryMin")} placeholder="10000000" className={INPUT_CLS} />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-ink">Max Salary (IDR)</label>
              <input type="number" {...register("salaryMax")} placeholder="18000000" className={INPUT_CLS} />
              {errors.salaryMax && <p className="mt-1 text-xs text-rose-600">{errors.salaryMax.message}</p>}
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-ink">Skill Tags (Comma-separated)</label>
            <input {...register("tagsInput")} placeholder="React, TypeScript, Tailwind CSS" className={INPUT_CLS} />
            {errors.tagsInput && <p className="mt-1 text-xs text-rose-600">{errors.tagsInput.message}</p>}
          </div>

          <div>
            <label className="mb-1 block font-semibold text-ink">Job Description</label>
            <textarea rows={3} {...register("description")} placeholder="Describe responsibilities and qualifications..." className={INPUT_CLS} />
            {errors.description && <p className="mt-1 text-xs text-rose-600">{errors.description.message}</p>}
          </div>

          <div>
            <label className="mb-1 block font-semibold text-ink">Job Banner (.jpg/.png, Max 1MB — Cloudinary)</label>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-line bg-paper px-3.5 py-2.5 text-xs font-medium text-ink-3 hover:border-ink">
              <ImagePlus className="h-4 w-4 text-ink" />
              <span>{bannerFile ? bannerFile.name : "Choose banner image"}</span>
              <input type="file" accept=".jpg,.jpeg,.png" onChange={handleFileChange} className="hidden" />
            </label>
            {bannerError && <p className="mt-1 text-xs text-rose-600">{bannerError}</p>}
            {bannerPreview && (
              <img src={bannerPreview} alt="Banner Preview" className="mt-2 h-24 w-full rounded-xl border border-line object-cover" />
            )}
          </div>

          <div className="flex flex-wrap gap-4 pt-1">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
              <input type="checkbox" {...register("isPublished")} className="rounded accent-ink" />
              Publish Immediately
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
              <input type="checkbox" {...register("hasPreSelectionTest")} className="rounded accent-ink" />
              Require Pre-Selection Test (25 Questions)
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
              <input type="checkbox" {...register("isFeatured")} className="rounded accent-ink" />
              Tampilkan sebagai Featured
            </label>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2.5">
            <button type="button" disabled={isSubmitting} onClick={onClose} className="rounded-xl border border-line bg-sheet px-4 py-2 text-sm font-medium text-ink hover:bg-paper cursor-pointer disabled:opacity-50">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="rounded-xl bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink-2 cursor-pointer disabled:opacity-50">
              {isSubmitting ? "Saving..." : editingJob ? "Save Changes" : "Create Job"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};