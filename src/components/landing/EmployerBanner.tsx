import { Link } from "react-router";
import { ArrowRight } from "lucide-react";

export default function EmployerBanner() {
  return (
    <article
      id="employers"
      className="scroll-mt-28 flex h-full flex-col rounded-2xl bg-linear-to-r from-ink to-ink-2 px-6 py-8 shadow-xl shadow-ink/20 sm:px-8"
    >
      <span className="self-start rounded-full bg-accent px-3 py-1 text-xs font-bold text-ink">
        Untuk perusahaan
      </span>

      <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
        Butuh orang? Posting lowongannya.
      </h2>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-blue-100">
        Satu lowongan, satu halaman, dan kandidat yang sudah menyaring
        berdasarkan kota serta kisaran gaji sebelum mengirim lamaran.
      </p>

      <div className="mt-auto pt-8">
        <Link
          to="/register"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-sm font-bold text-ink shadow-sm transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Buat akun perusahaan
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
