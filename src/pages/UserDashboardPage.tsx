import { Link, useNavigate } from "react-router";
import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardList,
  FileText,
  LoaderCircle,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import JobCard from "@/components/landing/JobCard";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useMyProfile } from "@/hooks/useProfile";
import { usePublicJobs } from "@/hooks/usePublicJobs";
import { toJobCardModel } from "@/lib/jobViewModel";
import { PROFILE_FIELD_LABELS } from "@/schema/profile";
import { useAuthStore } from "@/stores/authStore";

const MAX_RECOMMENDED_JOBS = 3;

const quickLinks = [
  {
    title: "Cari Lowongan",
    description: "Temukan pekerjaan yang cocok dengan profilmu.",
    to: "/jobs",
    icon: BriefcaseBusiness,
  },
  {
    title: "Lamaran Saya",
    description: "Pantau status lamaran, pre-test, dan jadwal wawancara.",
    to: "/applications",
    icon: FileText,
  },
  {
    title: "Assessment Skill",
    description: "Ikuti tes keterampilan dan dapatkan sertifikat.",
    to: "/user-list-assessment",
    icon: ClipboardList,
  },
  {
    title: "Verifikasi Sertifikat",
    description: "Cek keaslian sertifikat hasil assessment.",
    to: "/verification-certificate",
    icon: ShieldCheck,
  },
];

export default function UserDashboardPage() {
  useDocumentTitle("Dashboard | HireHub");

  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const profileQuery = useMyProfile();

  const profile = profileQuery.data;
  const isProfileComplete = profile?.isProfileComplete ?? false;
  const missingLabels = (profile?.missingFields ?? []).map(
    (field) => PROFILE_FIELD_LABELS[field] ?? field,
  );

  const displayName = user?.fullName?.split(" ")[0] || "User";

  // Rekomendasi diambil dari lowongan nyata di API agar kartu bisa diklik
  // menuju detail lowongan yang valid (bukan data mock).
  const recommendedJobsQuery = usePublicJobs({
    page: 1,
    limit: MAX_RECOMMENDED_JOBS,
  });
  const recommendedJobs = (recommendedJobsQuery.data?.data ?? []).map((job) =>
    toJobCardModel(job),
  );

  return (
    <div>
      <header className="rounded-2xl border border-line bg-sheet p-6 shadow-card sm:p-8">
        <p className="text-xs font-bold uppercase tracking-wider text-ink-3">
          Dashboard User
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Halo, {displayName}!
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-3">
          Siap cari kerja hari ini? Lengkapi profil, temukan lowongan, dan
          tunjukkan kemampuanmu lewat assessment.
        </p>
      </header>

      <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {quickLinks.map(({ title, description, to, icon: Icon }) => (
          <button
            key={to}
            type="button"
            onClick={() => navigate(to)}
            className="group flex flex-col items-start rounded-2xl border border-line bg-sheet p-5 text-left shadow-card transition hover:border-accent"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
              <Icon className="h-5 w-5" />
            </span>
            <span className="mt-3 flex items-center gap-1 text-sm font-bold text-ink">
              {title}
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </span>
            <span className="mt-1 text-xs text-ink-3">{description}</span>
          </button>
        ))}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <section>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-ink">
                Rekomendasi Lowongan
              </h2>
              <p className="text-xs text-ink-3">
                Lowongan terbaru yang mungkin cocok untukmu.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/jobs")}
              className="text-xs font-semibold text-accent-ink underline underline-offset-4 hover:text-ink"
            >
              Lihat semua
            </button>
          </div>

          <div className="mt-4 grid gap-4">
            {recommendedJobsQuery.isLoading ? (
              Array.from({ length: MAX_RECOMMENDED_JOBS }).map((_, index) => (
                <div
                  key={index}
                  className="h-40 animate-pulse rounded-2xl border border-line bg-sheet p-5 shadow-sm sm:p-6"
                  aria-hidden="true"
                />
              ))
            ) : recommendedJobsQuery.isError ? (
              <div
                role="alert"
                className="rounded-2xl border border-dashed border-line bg-sheet px-5 py-8 text-center"
              >
                <p className="text-sm font-semibold text-ink">
                  Gagal memuat rekomendasi lowongan.
                </p>
                <p className="mt-1 text-xs text-ink-3">
                  Periksa koneksi kamu lalu coba lagi.
                </p>
                <button
                  type="button"
                  onClick={() => void recommendedJobsQuery.refetch()}
                  className="mt-4 rounded-xl bg-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-ink-2"
                >
                  Coba Lagi
                </button>
              </div>
            ) : recommendedJobs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line bg-sheet px-5 py-8 text-center">
                <p className="text-sm font-semibold text-ink">
                  Belum ada lowongan tersedia.
                </p>
                <p className="mt-1 text-xs text-ink-3">
                  Cek kembali nanti atau jelajahi semua lowongan.
                </p>
              </div>
            ) : (
              recommendedJobs.map((job) => <JobCard key={job.id} job={job} />)
            )}
          </div>
        </section>

        <aside className="space-y-4">
          <section
            className={`rounded-2xl border p-5 ${
              isProfileComplete
                ? "border-emerald-200 bg-emerald-50"
                : "border-amber-200 bg-amber-50"
            }`}
          >
            <div className="flex items-center gap-2">
              {profileQuery.isLoading ? (
                <LoaderCircle className="h-4 w-4 animate-spin text-ink-3" />
              ) : isProfileComplete ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              ) : (
                <ShieldCheck className="h-4 w-4 text-amber-600" />
              )}
              <h2
                className={`text-sm font-bold ${
                  isProfileComplete ? "text-emerald-800" : "text-amber-800"
                }`}
              >
                Kelengkapan Profil
              </h2>
            </div>

            <p
              className={`mt-2 text-xs ${
                isProfileComplete ? "text-emerald-700" : "text-amber-700"
              }`}
            >
              {profileQuery.isLoading
                ? "Memeriksa kelengkapan profil..."
                : isProfileComplete
                  ? "Profilmu sudah lengkap. Kamu siap melamar pekerjaan."
                  : missingLabels.length > 0
                    ? `Masih kurang: ${missingLabels.join(", ")}.`
                    : "Lengkapi profilmu sebelum melamar pekerjaan."}
            </p>

            <button
              type="button"
              onClick={() => navigate("/profile")}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-ink-2"
            >
              <UserRound className="h-3.5 w-3.5" />
              {isProfileComplete ? "Lihat Profil" : "Lengkapi Profil"}
            </button>
          </section>

          <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card">
            <h2 className="text-sm font-bold text-ink">Aktivitas</h2>
            <ul className="mt-3 space-y-3 text-xs text-ink-3">
              <li className="flex items-start gap-2">
                <ClipboardList className="mt-0.5 h-4 w-4 shrink-0 text-ink-3" />
                Riwayat assessment dan sertifikatmu bisa dilihat di halaman
                Assessment History.
              </li>
              <li className="flex items-start gap-2">
                <BriefcaseBusiness className="mt-0.5 h-4 w-4 shrink-0 text-ink-3" />
                <span>
                  Status lamaran, jadwal wawancara, dan hasil pre-test dapat
                  dilihat di halaman{" "}
                  <Link
                    to="/applications"
                    className="font-semibold text-accent-ink underline underline-offset-2 hover:text-ink"
                  >
                    Lamaran Saya
                  </Link>
                  .
                </span>
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
