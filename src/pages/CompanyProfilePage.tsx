import { zodResolver } from "@hookform/resolvers/zod";
import {
  Building2,
  Camera,
  Globe2,
  LoaderCircle,
  MapPin,
  Save,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import RichTextEditor from "@/components/company/RichTextEditor";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import {
  useMyCompanyProfile,
  useRemoveCompanyLogo,
  useUpdateCompanyProfile,
  useUploadCompanyLogo,
} from "@/hooks/useCompanyProfile";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useChangePassword } from "@/hooks/useAuth";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { validateImageFile } from "@/lib/image-validation";
import type { Coordinates } from "@/lib/geo";
import {
  companyProfileFormSchema,
  type CompanyProfileFormValues,
} from "@/schema/company";

import type { UpdateCompanyProfilePayload } from "@/types/company";
import {
  changePasswordFormSchema,
  type ChangePasswordFormValues,
} from "@/schema/profile";

const inputClass =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20";
const labelClass = "mb-1.5 block text-xs font-semibold text-ink-2";

const LocationMap = lazy(() => import("@/components/location/LocationMap"));

const emptyValues: CompanyProfileFormValues = {
  name: "",
  phone: "",
  email: "",
  industry: "",
  city: "",
  website: "",
  description: "",
  latitude: "",
  longitude: "",
};

const toPayload = (
  values: CompanyProfileFormValues,
): UpdateCompanyProfilePayload => ({
  name: values.name.trim(),
  phone: values.phone.trim(),
  email: values.email.trim().toLowerCase(),
  industry: values.industry.trim() === "" ? null : values.industry.trim(),
  city: values.city.trim() === "" ? null : values.city.trim(),
  website: values.website.trim() === "" ? null : values.website.trim(),
  description: values.description.trim() === "" ? null : values.description,
  latitude: values.latitude === "" ? null : Number(values.latitude),
  longitude: values.longitude === "" ? null : Number(values.longitude),
});

export default function CompanyProfilePage() {
  useDocumentTitle("Company Profile | HireHub");

  const companyQuery = useMyCompanyProfile();
  const updateCompany = useUpdateCompanyProfile();
  const uploadLogo = useUploadCompanyLogo();
  const removeLogo = useRemoveCompanyLogo();
  const changePassword = useChangePassword();
  const {
    location,
    error: geoError,
    loading: geoLoading,
    requestLocation,
    clearLocation,
  } = useGeolocation();

  const logoInputRef = useRef<HTMLInputElement>(null);
  const [isRemoveLogoOpen, setIsRemoveLogoOpen] = useState(false);

  const company = companyQuery.data?.company;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CompanyProfileFormValues>({
    resolver: zodResolver(companyProfileFormSchema),
    defaultValues: emptyValues,
  });

  const passwordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const description = watch("description");

  const latitudeValue = watch("latitude");
  const longitudeValue = watch("longitude");
  const parsedLatitude = Number(latitudeValue);
  const parsedLongitude = Number(longitudeValue);
  const mapValue: Coordinates | null =
    latitudeValue !== "" &&
    longitudeValue !== "" &&
    Number.isFinite(parsedLatitude) &&
    Number.isFinite(parsedLongitude)
      ? { latitude: parsedLatitude, longitude: parsedLongitude }
      : null;

  const handleMapChange = (coords: Coordinates) => {
    setValue("latitude", String(coords.latitude), { shouldDirty: true });
    setValue("longitude", String(coords.longitude), { shouldDirty: true });
  };

  useEffect(() => {
    if (!company) return;

    reset({
      name: company.name,
      phone: company.phone ?? "",
      email: company.email,
      industry: company.industry ?? "",
      city: company.city ?? "",
      website: company.website ?? "",
      description: company.description ?? "",
      latitude:
        company.latitude !== null && company.latitude !== undefined
          ? String(company.latitude)
          : "",
      longitude:
        company.longitude !== null && company.longitude !== undefined
          ? String(company.longitude)
          : "",
    });
  }, [company, reset]);

  // Sync geolocation result to form fields
  useEffect(() => {
    if (location) {
      setValue("latitude", String(location.latitude), { shouldDirty: true });
      setValue("longitude", String(location.longitude), { shouldDirty: true });
    }
  }, [location, setValue]);

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    const validationError = validateImageFile(file);

    if (validationError) {
      toast.error(validationError);
      return;
    }

    uploadLogo.mutate(file);
  };

  if (companyQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-24 text-sm text-ink-3">
        <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
        Memuat company profile...
      </div>
    );
  }

  if (companyQuery.isError || !company) {
    return (
      <div className="rounded-2xl border border-line bg-sheet p-6 text-sm text-ink-2">
        Gagal memuat company profile.{" "}
        <button
          type="button"
          onClick={() => companyQuery.refetch()}
          className="font-semibold text-accent-ink underline"
        >
          Coba lagi
        </button>
      </div>
    );
  }

  const initials = company.name.slice(0, 2).toUpperCase();

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-ink-3">
          Pengaturan Perusahaan
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink">
          Company Profile
        </h1>
        <p className="mt-1 text-sm text-ink-3">
          Kelola informasi perusahaan yang tampil di halaman lowongan.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="space-y-6">
          <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card">
            <div className="flex items-center gap-2 text-ink">
              <Building2 className="h-4 w-4 text-accent-ink" />
              <h2 className="text-sm font-bold">Logo Perusahaan</h2>
            </div>

            <div className="mt-4 flex flex-col items-center text-center">
              <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl border-4 border-paper bg-ink">
                {company.logo ? (
                  <img
                    src={company.logo}
                    alt={`Logo ${company.name}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-2xl font-extrabold text-accent">
                    {initials}
                  </span>
                )}
              </div>

              <p className="mt-3 text-sm font-bold text-ink">{company.name}</p>
              <p className="text-xs text-ink-3">{company.slug}</p>

              <div className="mt-4 flex w-full flex-col gap-2">
                <input
                  ref={logoInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  className="hidden"
                  onChange={handleLogoChange}
                />

                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  disabled={uploadLogo.isPending}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-3.5 py-2 text-xs font-bold text-ink transition hover:bg-accent-ink hover:text-white disabled:opacity-60"
                >
                  {uploadLogo.isPending ? (
                    <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Camera className="h-3.5 w-3.5" />
                  )}
                  {uploadLogo.isPending ? "Mengunggah..." : "Ganti logo"}
                </button>

                {company.logo && (
                  <button
                    type="button"
                    onClick={() => setIsRemoveLogoOpen(true)}
                    disabled={removeLogo.isPending}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-line px-3.5 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus logo
                  </button>
                )}

                <p className="text-[11px] text-ink-3">
                  JPG/JPEG/PNG, maksimal 1 MB.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-sheet p-5 text-xs text-ink-3 shadow-card">
            <p className="flex items-center gap-2 font-bold text-ink">
              <Globe2 className="h-4 w-4 text-accent-ink" />
              Tips profil perusahaan
            </p>
            <p className="mt-2">
              Deskripsi yang jelas membantu kandidat memahami budaya dan fokus
              perusahaan. Gunakan format tebal, daftar, dan heading secukupnya.
            </p>
          </section>

          <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card">
            <div className="flex items-center gap-2 text-ink">
              <ShieldCheck className="h-4 w-4 text-accent-ink" />
              <h2 className="text-sm font-bold">Ganti Password</h2>
            </div>
            <p className="mt-1 text-xs text-ink-3">
              Kosongkan password saat ini jika akun dibuat lewat Google.
            </p>

            <form
              className="mt-4 space-y-3"
              onSubmit={passwordForm.handleSubmit((values) =>
                changePassword.mutate({
                  currentPassword: values.currentPassword || undefined,
                  newPassword: values.newPassword,
                  confirmPassword: values.confirmPassword,
                }),
              )}
            >
              <div>
                <label className={labelClass} htmlFor="company-currentPassword">
                  Password saat ini
                </label>
                <input
                  id="company-currentPassword"
                  type="password"
                  autoComplete="current-password"
                  className={inputClass}
                  {...passwordForm.register("currentPassword")}
                />
                {passwordForm.formState.errors.currentPassword && (
                  <p className="mt-1 text-xs text-red-600">
                    {passwordForm.formState.errors.currentPassword.message}
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass} htmlFor="company-newPassword">
                  Password baru
                </label>
                <input
                  id="company-newPassword"
                  type="password"
                  autoComplete="new-password"
                  className={inputClass}
                  {...passwordForm.register("newPassword")}
                />
                {passwordForm.formState.errors.newPassword && (
                  <p className="mt-1 text-xs text-red-600">
                    {passwordForm.formState.errors.newPassword.message}
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass} htmlFor="company-confirmPassword">
                  Konfirmasi password baru
                </label>
                <input
                  id="company-confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  className={inputClass}
                  {...passwordForm.register("confirmPassword")}
                />
                {passwordForm.formState.errors.confirmPassword && (
                  <p className="mt-1 text-xs text-red-600">
                    {passwordForm.formState.errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={changePassword.isPending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-ink-2 disabled:opacity-60"
              >
                {changePassword.isPending && (
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                )}
                Ubah Password
              </button>
            </form>
          </section>
        </aside>

        <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-6">
          <form
            className="space-y-6"
            onSubmit={handleSubmit((values) =>
              updateCompany.mutate(toPayload(values)),
            )}
            noValidate
          >
            <div>
              <h2 className="text-sm font-bold text-ink">Informasi Dasar</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelClass} htmlFor="name">
                    Nama perusahaan
                  </label>
                  <input
                    id="name"
                    className={inputClass}
                    {...register("name")}
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass} htmlFor="phone">
                    Nomor telepon
                  </label>
                  <input
                    id="phone"
                    className={inputClass}
                    {...register("phone")}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.phone.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass} htmlFor="email">
                    Email perusahaan (sekaligus email login admin)
                  </label>
                  <input
                    id="email"
                    type="email"
                    className={inputClass}
                    {...register("email")}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.email.message}
                    </p>
                  )}
                  <p className="mt-1 text-[11px] text-ink-3">
                    Mengubah email ini juga mengubah email login admin dan
                    mengirim ulang verifikasi ke email baru.
                  </p>
                </div>

                <div>
                  <label className={labelClass} htmlFor="industry">
                    Industri
                  </label>
                  <input
                    id="industry"
                    className={inputClass}
                    {...register("industry")}
                  />
                  {errors.industry && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.industry.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass} htmlFor="city">
                    Kota
                  </label>
                  <input
                    id="city"
                    className={inputClass}
                    {...register("city")}
                  />
                  {errors.city && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.city.message}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass} htmlFor="website">
                    Website
                  </label>
                  <input
                    id="website"
                    placeholder="https://perusahaan.com"
                    className={inputClass}
                    {...register("website")}
                  />
                  {errors.website && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.website.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="border-t border-line pt-6">
              <h2 className="text-sm font-bold text-ink">Lokasi</h2>
              <p className="mt-1 flex items-center gap-1 text-xs text-ink-3">
                <MapPin className="h-3.5 w-3.5" />
                Koordinat opsional, tidak menggantikan alamat atau kota.
              </p>

              <div className="mt-4">
                <label className={labelClass}>Titik lokasi di peta</label>
                <Suspense
                  fallback={
                    <div className="flex h-64 items-center justify-center rounded-xl border border-line bg-paper text-xs text-ink-3">
                      Memuat peta...
                    </div>
                  }
                >
                  <LocationMap value={mapValue} onChange={handleMapChange} />
                </Suspense>

                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={requestLocation}
                    disabled={geoLoading}
                    className="inline-flex items-center gap-2 rounded-xl border border-accent bg-accent-soft px-4 py-2.5 text-xs font-bold text-accent-ink transition hover:bg-accent hover:text-white disabled:opacity-60"
                  >
                    {geoLoading ? (
                      <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <MapPin className="h-3.5 w-3.5" />
                    )}
                    {geoLoading
                      ? "Mendeteksi lokasi..."
                      : "📍 Gunakan lokasi saya"}
                  </button>

                  {mapValue && (
                    <>
                      <span className="rounded-lg bg-paper px-3 py-1.5 text-[11px] font-medium text-ink-2">
                        {mapValue.latitude.toFixed(5)},{" "}
                        {mapValue.longitude.toFixed(5)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          clearLocation();
                          setValue("latitude", "", { shouldDirty: true });
                          setValue("longitude", "", { shouldDirty: true });
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-2.5 text-xs font-semibold text-ink-2 transition hover:border-red-300 hover:text-red-600"
                      >
                        <Trash2 className="h-3 w-3" />
                        Hapus lokasi
                      </button>
                    </>
                  )}
                </div>

                {geoError && (
                  <p className="mt-2 text-xs text-red-600">{geoError}</p>
                )}

                <p className="mt-2 text-[11px] text-ink-3">
                  Klik peta atau geser pin untuk menentukan lokasi kantor.
                  Lokasi ini dipakai untuk menampilkan perusahaan di peta dan
                  pencarian berbasis lokasi.
                </p>

                <input type="hidden" {...register("latitude")} />
                <input type="hidden" {...register("longitude")} />
              </div>
            </div>

            <div className="border-t border-line pt-6">
              <h2 className="text-sm font-bold text-ink">
                Deskripsi Perusahaan
              </h2>
              <p className="mt-1 text-xs text-ink-3">
                Gunakan editor untuk menulis profil perusahaan. HTML akan
                disanitasi di server sebelum disimpan.
              </p>

              <div className="mt-3">
                <RichTextEditor
                  value={description}
                  onChange={(html) =>
                    setValue("description", html, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  disabled={updateCompany.isPending}
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.description.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end border-t border-line pt-5">
              <button
                type="submit"
                disabled={updateCompany.isPending || isSubmitting}
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-accent-ink hover:text-white disabled:opacity-60"
              >
                {updateCompany.isPending ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Simpan Perubahan
              </button>
            </div>
          </form>
        </section>
      </div>

      <ConfirmDialog
        open={isRemoveLogoOpen}
        title="Hapus logo perusahaan?"
        description="Logo akan dihapus dari company profile dan penyimpanan."
        confirmLabel="Ya, hapus"
        cancelLabel="Batal"
        tone="danger"
        isPending={removeLogo.isPending}
        onConfirm={() => {
          removeLogo.mutate(undefined, {
            onSettled: () => setIsRemoveLogoOpen(false),
          });
        }}
        onCancel={() => setIsRemoveLogoOpen(false)}
      />
    </div>
  );
}
