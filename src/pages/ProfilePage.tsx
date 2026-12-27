import { zodResolver } from "@hookform/resolvers/zod";
import {
  Camera,
  CheckCircle2,
  LoaderCircle,
  MailCheck,
  MapPin,
  Save,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react";
import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import { toast } from "sonner";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import { UserLayout } from "@/components/layout/UserLayout";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { getRoleHomePath } from "@/lib/auth-redirect";
import type { Coordinates } from "@/lib/geo";

const LocationMap = lazy(() => import("@/components/location/LocationMap"));
import { useAuthStore } from "@/stores/authStore";
import { useResendVerification, useChangePassword } from "@/hooks/useAuth";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useGeolocation } from "@/hooks/useGeolocation";
import {
  useDeleteMyAccount,
  useMyProfile,
  useRemoveProfilePhoto,
  useUpdateMyProfile,
  useUploadProfilePhoto,
} from "@/hooks/useProfile";
import { validateImageFile } from "@/lib/image-validation";
import {
  changePasswordFormSchema,
  EDUCATION_LEVEL_OPTIONS,
  type ChangePasswordFormValues,
  type EducationLevel,
  PROFILE_FIELD_LABELS,
  profileFormSchema,
  type ProfileFormValues,
} from "@/schema/profile";
import type { UpdateProfilePayload } from "@/types/profile";

const inputClass =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20";
const labelClass = "mb-1.5 block text-xs font-semibold text-ink-2";

const emptyProfileValues: ProfileFormValues = {
  fullName: "",
  email: "",
  phone: "",
  birthPlace: "",
  birthDate: "",
  gender: "",
  educationLevel: "",
  address: "",
  city: "",
  latitude: "",
  longitude: "",
  markAsComplete: false,
};

const toPayload = (values: ProfileFormValues): UpdateProfilePayload => ({
  fullName: values.fullName.trim(),
  email: values.email.trim().toLowerCase(),
  phone: values.phone.trim() === "" ? null : values.phone.trim(),
  birthPlace: values.birthPlace.trim() === "" ? null : values.birthPlace.trim(),
  birthDate: values.birthDate === "" ? null : values.birthDate,
  gender: values.gender === "" ? null : values.gender,
  educationLevel: values.educationLevel === "" ? null : values.educationLevel,
  address: values.address.trim() === "" ? null : values.address.trim(),
  city: values.city.trim() === "" ? null : values.city.trim(),
  latitude: values.latitude === "" ? null : Number(values.latitude),
  longitude: values.longitude === "" ? null : Number(values.longitude),
  markAsComplete: values.markAsComplete,
});

export default function ProfilePage() {
  useDocumentTitle("Profil Saya | HireHub");

  const profileQuery = useMyProfile();
  const updateProfile = useUpdateMyProfile();
  const uploadPhoto = useUploadProfilePhoto();
  const removePhoto = useRemoveProfilePhoto();
  const deleteAccount = useDeleteMyAccount();
  const resendVerification = useResendVerification();
  const changePassword = useChangePassword();
  const {
    location,
    error: geoError,
    loading: geoLoading,
    requestLocation,
    clearLocation,
  } = useGeolocation();
  const role = useAuthStore((state) => state.user?.role) ?? "USER";

  const [isRemovePhotoOpen, setIsRemovePhotoOpen] = useState(false);
  const [isDeleteAccountOpen, setIsDeleteAccountOpen] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const data = profileQuery.data;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: emptyProfileValues,
  });

  const passwordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (!data) return;

    reset({
      fullName: data.user.fullName ?? "",
      email: data.user.email,
      phone: data.user.phone ?? "",
      birthPlace: data.profile?.birthPlace ?? "",
      birthDate: data.profile?.birthDate ?? "",
      gender: data.profile?.gender ?? "",
      educationLevel:
        (data.profile?.educationLevel as EducationLevel | null) ?? "",
      address: data.profile?.address ?? "",
      city: data.profile?.city ?? "",
      latitude:
        data.profile?.latitude !== null && data.profile?.latitude !== undefined
          ? String(data.profile.latitude)
          : "",
      longitude:
        data.profile?.longitude !== null &&
        data.profile?.longitude !== undefined
          ? String(data.profile.longitude)
          : "",
      markAsComplete: data.isProfileComplete,
    });
  }, [data, reset]);

  // Sync geolocation result to form fields
  useEffect(() => {
    if (location) {
      setValue("latitude", String(location.latitude), { shouldDirty: true });
      setValue("longitude", String(location.longitude), { shouldDirty: true });
    }
  }, [location, setValue]);

  const markAsComplete = watch("markAsComplete");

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

  const withRoleLayout = (content: ReactNode) =>
    role === "USER" ? (
      <UserLayout>{content}</UserLayout>
    ) : (
      <div className="flex min-h-screen flex-col bg-paper">
        <Navbar />
        <main className="flex-1">{content}</main>
        <Footer />
      </div>
    );

  if (profileQuery.isLoading) {
    return withRoleLayout(
      <div className="flex items-center justify-center px-4 py-16">
        <span className="flex items-center gap-2 text-sm text-ink-3">
          <LoaderCircle className="h-4 w-4 animate-spin" />
          Memuat profil...
        </span>
      </div>,
    );
  }

  if (profileQuery.isError || !data) {
    return withRoleLayout(
      <div className="mx-auto w-full max-w-3xl px-4 py-16">
        <div className="rounded-2xl border border-line bg-sheet p-6 text-sm text-ink-2">
          Gagal memuat profil.{" "}
          <button
            type="button"
            onClick={() => profileQuery.refetch()}
            className="font-semibold text-accent-ink underline"
          >
            Coba lagi
          </button>
        </div>
      </div>,
    );
  }

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    const validationError = validateImageFile(file);

    if (validationError) {
      toast.error(validationError);
      return;
    }

    uploadPhoto.mutate(file);
  };

  const initials =
    data.user.fullName
      ?.split(" ")
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || data.user.email[0].toUpperCase();

  const missingLabels = data.missingFields.map(
    (field) => PROFILE_FIELD_LABELS[field] ?? field,
  );

  return withRoleLayout(
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-ink-3">
            Pengaturan Akun
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Profil Saya
          </h1>
          <p className="mt-1 text-sm text-ink-3">
            Kelola data personal, foto profil, verifikasi email, dan password.
          </p>
        </div>

        <Link
          to={getRoleHomePath(role)}
          className="rounded-xl border border-line bg-sheet px-4 py-2 text-sm font-semibold text-ink transition hover:bg-paper"
        >
          Kembali ke Dashboard
        </Link>
      </div>

      {/* Completeness banner */}
      <section
        className={`mb-6 rounded-2xl border p-5 ${
          data.isProfileComplete
            ? "border-emerald-200 bg-emerald-50"
            : "border-amber-200 bg-amber-50"
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            {data.isProfileComplete ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600" />
            ) : (
              <ShieldCheck className="mt-0.5 h-5 w-5 text-amber-600" />
            )}
            <div>
              <p
                className={`text-sm font-bold ${
                  data.isProfileComplete ? "text-emerald-800" : "text-amber-800"
                }`}
              >
                {data.isProfileComplete
                  ? "Profil kamu sudah lengkap"
                  : "Profil kamu belum lengkap"}
              </p>
              <p
                className={`mt-0.5 text-xs ${
                  data.isProfileComplete ? "text-emerald-700" : "text-amber-700"
                }`}
              >
                {data.isProfileComplete
                  ? "Kamu sudah bisa melamar pekerjaan."
                  : `Lengkapi: ${missingLabels.join(", ")}. Profil lengkap diperlukan sebelum melamar pekerjaan.`}
              </p>
            </div>
          </div>

          {!data.user.isEmailVerified && (
            <button
              type="button"
              onClick={() =>
                resendVerification.mutate({ email: data.user.email })
              }
              disabled={resendVerification.isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-ink-2 disabled:opacity-60"
            >
              <MailCheck className="h-3.5 w-3.5" />
              {resendVerification.isPending
                ? "Mengirim..."
                : "Verifikasi ulang email"}
            </button>
          )}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* Account / photo */}
        <aside className="space-y-6">
          <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card">
            <div className="flex items-center gap-2 text-ink">
              <UserRound className="h-4 w-4 text-accent-ink" />
              <h2 className="text-sm font-bold">Akun</h2>
            </div>

            <div className="mt-4 flex flex-col items-center text-center">
              <div className="relative h-24 w-24 overflow-hidden rounded-full border-4 border-paper bg-ink">
                {data.user.profilePic ? (
                  <img
                    src={data.user.profilePic}
                    alt={`Foto profil ${data.user.fullName ?? data.user.email}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-2xl font-extrabold text-accent">
                    {initials}
                  </span>
                )}
              </div>

              <p className="mt-3 text-sm font-bold text-ink">
                {data.user.fullName || "Nama belum diisi"}
              </p>
              <p className="text-xs text-ink-3">{data.user.email}</p>

              <span
                className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  data.user.isEmailVerified
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {data.user.isEmailVerified ? (
                  <>
                    <CheckCircle2 className="h-3 w-3" /> Email terverifikasi
                  </>
                ) : (
                  <>
                    <MailCheck className="h-3 w-3" /> Email belum terverifikasi
                  </>
                )}
              </span>

              <div className="mt-4 flex w-full flex-col gap-2">
                <input
                  ref={photoInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  className="hidden"
                  onChange={handlePhotoChange}
                />

                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  disabled={uploadPhoto.isPending}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-3.5 py-2 text-xs font-bold text-ink transition hover:bg-accent-ink hover:text-white disabled:opacity-60"
                >
                  {uploadPhoto.isPending ? (
                    <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Camera className="h-3.5 w-3.5" />
                  )}
                  {uploadPhoto.isPending ? "Mengunggah..." : "Ganti foto"}
                </button>

                {data.user.profilePic && (
                  <button
                    type="button"
                    onClick={() => setIsRemovePhotoOpen(true)}
                    disabled={removePhoto.isPending}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-line px-3.5 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus foto
                  </button>
                )}

                <p className="text-[11px] text-ink-3">
                  JPG/JPEG/PNG, maksimal 1 MB.
                </p>
              </div>
            </div>
          </section>

          {/* Password */}
          <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card">
            <div className="flex items-center gap-2 text-ink">
              <ShieldCheck className="h-4 w-4 text-accent-ink" />
              <h2 className="text-sm font-bold">Ganti Password</h2>
            </div>
            <p className="mt-1 text-xs text-ink-3">
              Kosongkan password saat ini jika akunmu dibuat lewat Google.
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
                <label className={labelClass} htmlFor="currentPassword">
                  Password saat ini
                </label>
                <input
                  id="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  className={inputClass}
                  {...passwordForm.register("currentPassword")}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="newPassword">
                  Password baru
                </label>
                <input
                  id="newPassword"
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
                <label className={labelClass} htmlFor="confirmPassword">
                  Konfirmasi password baru
                </label>
                <input
                  id="confirmPassword"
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

        {/* Main form */}
        <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-6">
          <form
            className="space-y-6"
            onSubmit={handleSubmit((values) =>
              updateProfile.mutate(toPayload(values)),
            )}
            noValidate
          >
            <div>
              <h2 className="text-sm font-bold text-ink">Data Akun</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelClass} htmlFor="fullName">
                    Nama lengkap
                  </label>
                  <input
                    id="fullName"
                    className={inputClass}
                    {...register("fullName")}
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.fullName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass} htmlFor="email">
                    Email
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
                    Mengubah email mengharuskan verifikasi ulang.
                  </p>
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
              </div>
            </div>

            <div className="border-t border-line pt-6">
              <h2 className="text-sm font-bold text-ink">Data Personal</h2>
              <p className="mt-1 text-xs text-ink-3">
                Informasi ini wajib dilengkapi sebelum melamar pekerjaan.
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass} htmlFor="birthPlace">
                    Tempat lahir
                  </label>
                  <input
                    id="birthPlace"
                    className={inputClass}
                    {...register("birthPlace")}
                  />
                  {errors.birthPlace && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.birthPlace.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass} htmlFor="birthDate">
                    Tanggal lahir
                  </label>
                  <input
                    id="birthDate"
                    type="date"
                    max={new Date().toISOString().slice(0, 10)}
                    className={inputClass}
                    {...register("birthDate")}
                  />
                  {errors.birthDate && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.birthDate.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass} htmlFor="gender">
                    Jenis kelamin
                  </label>
                  <select
                    id="gender"
                    className={inputClass}
                    {...register("gender")}
                  >
                    <option value="">Pilih jenis kelamin</option>
                    <option value="MALE">Laki-laki</option>
                    <option value="FEMALE">Perempuan</option>
                  </select>
                  {errors.gender && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.gender.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass} htmlFor="educationLevel">
                    Pendidikan terakhir
                  </label>
                  <select
                    id="educationLevel"
                    className={inputClass}
                    {...register("educationLevel")}
                  >
                    <option value="">Pilih pendidikan terakhir</option>
                    {EDUCATION_LEVEL_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {errors.educationLevel && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.educationLevel.message}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass} htmlFor="address">
                    Alamat domisili
                  </label>
                  <input
                    id="address"
                    className={inputClass}
                    {...register("address")}
                  />
                  {errors.address && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.address.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass} htmlFor="city">
                    Kota domisili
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
                    Klik peta atau geser pin untuk memperbaiki titik. Lokasi
                    digunakan untuk menampilkan pekerjaan terdekat dan tidak
                    menggantikan alamat domisili.
                  </p>

                  <input type="hidden" {...register("latitude")} />
                  <input type="hidden" {...register("longitude")} />
                </div>
              </div>
            </div>

            <label className="flex items-start gap-3 rounded-xl border border-line bg-paper px-4 py-3">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border-line text-accent"
                {...register("markAsComplete")}
              />
              <span className="text-xs text-ink-2">
                <span className="block font-semibold text-ink">
                  Tandai profil sebagai lengkap
                </span>
                Semua informasi wajib harus terisi. Profil lengkap dicek sebelum
                melamar pekerjaan.
              </span>
            </label>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-5">
              <button
                type="submit"
                disabled={updateProfile.isPending || isSubmitting}
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-accent-ink hover:text-white disabled:opacity-60"
              >
                {updateProfile.isPending ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Simpan Profil
              </button>
              {markAsComplete && !data.isProfileComplete && (
                <span className="text-xs text-amber-700">
                  Lengkapi semua field wajib sebelum menyimpan.
                </span>
              )}
            </div>
          </form>
        </section>
      </div>

      {/* Hapus akun  */}
      <section className="mt-6 rounded-2xl border border-red-200 bg-red-50/60 p-5 shadow-card sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-red-700">Hapus Akun</h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-ink-2">
                Akun kamu akan dinonaktifkan dan tidak dapat digunakan untuk
                login kembali. Data profil dan riwayat lamaran tetap tersimpan
                di sistem. Tindakan ini tidak dapat dibatalkan dari halaman ini.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsDeleteAccountOpen(true)}
            disabled={deleteAccount.isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-red-700 disabled:opacity-60"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Hapus Akun
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={isRemovePhotoOpen}
        title="Hapus foto profil?"
        description="Foto profil akan dihapus dari akun dan penyimpanan."
        confirmLabel="Ya, hapus"
        cancelLabel="Batal"
        tone="danger"
        isPending={removePhoto.isPending}
        onConfirm={() => {
          removePhoto.mutate(undefined, {
            onSettled: () => setIsRemovePhotoOpen(false),
          });
        }}
        onCancel={() => setIsRemovePhotoOpen(false)}
      />

      <ConfirmDialog
        open={isDeleteAccountOpen}
        title="Hapus akun kamu?"
        description="Akun akan dinonaktifkan (status INACTIVE) dan kamu akan keluar dari sesi ini. Data profil dan lamaran tetap tersimpan, tetapi kamu tidak dapat login kembali dengan akun ini."
        confirmLabel="Ya, hapus akun"
        cancelLabel="Batal"
        tone="danger"
        isPending={deleteAccount.isPending}
        onConfirm={() => {
          deleteAccount.mutate(undefined, {
            onSettled: () => setIsDeleteAccountOpen(false),
          });
        }}
        onCancel={() => setIsDeleteAccountOpen(false)}
      />
    </div>,
  );
}
