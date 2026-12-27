import { BriefcaseBusiness, MapPin, Star } from "lucide-react";
import { Link } from "react-router";
import { companyInitials } from "@/lib/jobViewModel";
import type { PublicCompanyCard } from "@/types/publicCompany";

interface CompanyCardProps {
  company: PublicCompanyCard;
}

const ratingLabel = (average: number | null, reviewCount: number): string => {
  if (average === null || reviewCount === 0) return "Belum ada review";

  return `${average.toFixed(1)} · ${reviewCount} review`;
};

export default function CompanyCard({ company }: CompanyCardProps) {
  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-line bg-sheet p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-accent hover:shadow-lg sm:p-6">
      <div className="flex items-start gap-4">
        {company.logo ? (
          <img
            src={company.logo}
            alt=""
            loading="lazy"
            className="h-12 w-12 shrink-0 rounded-xl border border-line object-cover"
          />
        ) : (
          <span
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-sm font-bold text-ink"
            aria-hidden="true"
          >
            {companyInitials(company.name)}
          </span>
        )}

        <div className="min-w-0 flex-1">
          <h3 className="font-semibold leading-snug text-ink transition group-hover:text-accent-ink">
            {company.name}
          </h3>
          <p className="mt-1 text-sm text-ink-3">
            {company.industry ?? "Industri belum diisi"}
          </p>
        </div>
      </div>

      <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-ink-2">
        {company.descriptionExcerpt ?? "Profil perusahaan belum diisi."}
      </p>

      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 text-xs">
        <div>
          <dt className="flex items-center gap-1.5 font-semibold tracking-wide text-ink-3 uppercase">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            Lokasi
          </dt>
          <dd className="mt-1 text-sm font-medium text-ink">
            {company.city ?? "—"}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-1.5 font-semibold tracking-wide text-ink-3 uppercase">
            <BriefcaseBusiness className="h-3.5 w-3.5" aria-hidden="true" />
            Lowongan
          </dt>
          <dd className="mt-1 text-sm font-medium text-ink">
            {company.activeJobCount} aktif
          </dd>
        </div>
      </dl>

      <div className="mt-auto flex items-center justify-between pt-5">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-2">
          <Star className="h-4 w-4 text-accent" aria-hidden="true" />
          {ratingLabel(company.rating.average, company.rating.reviewCount)}
        </span>
        <span className="text-xs font-semibold text-accent-ink">
          Lihat profil →
        </span>
      </div>

      <Link
        to={`/companies/${company.slug}`}
        aria-label={`Lihat profil perusahaan ${company.name}`}
        className="absolute inset-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      />
    </article>
  );
}
