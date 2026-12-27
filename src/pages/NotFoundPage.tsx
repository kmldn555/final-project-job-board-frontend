import { BriefcaseBusiness, Compass, Home } from "lucide-react";
import { Link } from "react-router";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export default function NotFoundPage() {
  useDocumentTitle("Halaman Tidak Ditemukan | HireHub");

  return (
    <section className="flex min-h-[65vh] items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
      <div className="w-full max-w-xl rounded-3xl border border-line bg-sheet p-8 text-center shadow-card sm:p-10">
        <p className="text-6xl font-extrabold tracking-tight text-accent-ink sm:text-7xl">
          404
        </p>
        <div className="mx-auto mt-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent-ink">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Halaman tidak ditemukan
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-3">
          Halaman yang kamu cari mungkin sudah dipindahkan, dihapus, atau
          alamatnya salah ketik.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-ink shadow-sm transition hover:bg-accent-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Kembali ke Beranda
          </Link>
          <Link
            to="/jobs"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-sheet px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-accent hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />
            Cari Lowongan
          </Link>
        </div>
      </div>
    </section>
  );
}
