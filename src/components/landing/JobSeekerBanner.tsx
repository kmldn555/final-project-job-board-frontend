import { Link } from "react-router";
import { ArrowRight } from "lucide-react";

export default function JobSeekerBanner() {
  return (
    <article
      id="jobseekers"
      className="scroll-mt-28 flex h-full flex-col rounded-2xl border border-line bg-accent-soft px-6 py-8 shadow-card sm:px-8"
    >
      <span className="self-start rounded-full bg-ink px-3 py-1 text-xs font-bold text-accent">
        Untuk pencari kerja
      </span>

      <h2 className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        Cari kerja tanpa ribet.
      </h2>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-2">
        Isi profil sekali, lalu lamar dari mana saja. Gaji dan sistem kerja
        sudah terlihat sejak awal.
      </p>

      <div className="mt-auto pt-8">
        <Link
          to="/register"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Buat akun pencari kerja
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <a
          href="#latest-jobs"
          className="mt-4 block w-fit text-sm font-semibold text-ink-2 underline underline-offset-4 transition hover:text-accent-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Lihat lowongan dulu
        </a>
      </div>
    </article>
  );
}
