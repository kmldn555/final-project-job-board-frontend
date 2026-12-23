import { Link } from "react-router";
import { usePublicCompanies } from "../../hooks/usePublicCompanies";

/**
 * Strip perusahaan yang benar-benar sedang hiring. Datanya diambil dari
 * endpoint publik agar tidak ada daftar nama statis yang bisa menyesatkan.
 */
export default function TrustStrip() {
  const { data, isLoading, isError } = usePublicCompanies({
    limit: 6,
    sort: "jobs",
  });

  const companies = data?.data ?? [];

  return (
    <section
      id="companies"
      className="scroll-mt-28 border-y border-line bg-sheet px-4 py-12"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
          <p className="text-sm font-semibold tracking-wide text-ink-3 uppercase">
            Hiring on HireHub
          </p>
          <Link
            to="/companies"
            className="text-sm font-semibold text-accent-ink hover:underline"
          >
            Lihat direktori →
          </Link>
        </div>

        {isLoading ? (
          <ul
            className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
            aria-hidden="true"
          >
            {Array.from({ length: 6 }, (_, index) => (
              <li
                key={index}
                className="h-16 animate-pulse rounded-xl bg-paper"
              />
            ))}
          </ul>
        ) : isError ? (
          <p className="mt-6 text-center text-sm text-ink-3">
            Daftar perusahaan sedang tidak bisa dimuat.{" "}
            <Link to="/companies" className="font-semibold underline">
              Buka direktori perusahaan
            </Link>
            .
          </p>
        ) : companies.length === 0 ? (
          <p className="mt-6 text-center text-sm text-ink-3">
            Belum ada perusahaan yang membuka lowongan.
          </p>
        ) : (
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {companies.map((company) => (
              <li key={company.id}>
                <Link
                  to={`/companies/${company.slug}`}
                  className="flex h-full flex-col items-center justify-center gap-1.5 rounded-xl border border-line bg-paper px-4 py-5 text-center transition hover:border-accent hover:bg-accent-soft"
                  aria-label={`Profil ${company.name}`}
                >
                  <span className="line-clamp-1 text-sm font-semibold text-ink-2">
                    {company.name}
                  </span>
                  <span className="text-xs text-ink-3">
                    {company.activeJobCount} lowongan
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
