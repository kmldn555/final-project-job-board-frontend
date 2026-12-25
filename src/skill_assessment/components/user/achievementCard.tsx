import { useUserCertificates } from "@/skill_assessment/hooks/user/useCertificate";
import { Award, Download, RotateCcw } from "lucide-react";

const MAX_ACHIEVEMENTS = 4;

const formatDate = (date: string) => {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
};

export default function AchievementsCard() {
  const { data, isPending, isError, error, refetch } = useUserCertificates();

  const certificates = data?.data ?? [];
  const displayedCertificates = certificates.slice(0, MAX_ACHIEVEMENTS);

  return (
    <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-ink">Achievements</h2>

          <p className="mt-1 text-xs text-ink-3">Your learning milestones</p>
        </div>

        <span className="rounded-full bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent-ink">
          {certificates.length} Earned
        </span>
      </div>

      <div className="mt-5">
        {isPending ? (
          <div className="py-10 text-center">
            <p className="text-sm text-ink-3">Loading achievements...</p>
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center py-10 text-center">
            <p className="text-sm font-semibold text-ink">
              Failed to Load Achievements
            </p>

            <p className="mt-2 text-sm text-ink-3">
              {error instanceof Error
                ? error.message
                : "An error occurred while retrieving achievements."}
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-accent/90"
            >
              <RotateCcw size={15} />
              Try Again
            </button>
          </div>
        ) : certificates.length === 0 ? (
          <div className="flex flex-col items-center py-10 text-center">
            <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-accent-soft">
              <Award size={28} className="text-accent-ink" />
            </div>

            <h3 className="text-sm font-bold text-ink">No Achievements Yet</h3>

            <p className="mt-2 max-w-sm text-xs leading-relaxed text-ink-3">
              Complete a Skill Assessment and pass it to earn your first
              certificate.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-line">
            {displayedCertificates.map((certificate) => (
              <div
                key={certificate.id}
                className="flex items-center gap-3 py-4 first:pt-0 last:pb-0"
              >
                {/* BADGE */}
                <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-accent-soft">
                  {certificate.badgeIconUrl ? (
                    <img
                      src={certificate.badgeIconUrl}
                      alt={`${certificate.assessmentName} badge`}
                      className="size-full object-contain"
                    />
                  ) : (
                    <Award size={25} className="text-accent-ink" />
                  )}
                </div>

                {/* CERTIFICATE INFORMATION */}
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-bold text-ink">
                    {certificate.assessmentName}
                  </h3>

                  <p className="mt-1 text-xs text-ink-3">
                    Passed · {formatDate(certificate.passDate)}
                  </p>

                  <p className="mt-1 truncate text-xs text-ink-3">
                    {certificate.certificateCode}
                  </p>
                </div>

                {/* DOWNLOAD */}
                {certificate.certificateUrl ? (
                  <a
                    href={certificate.certificateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Download ${certificate.assessmentName} certificate`}
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-line text-ink-2 transition-colors hover:border-accent hover:bg-accent-soft hover:text-accent-ink"
                  >
                    <Download size={17} />
                  </a>
                ) : (
                  <span className="shrink-0 text-right text-xs text-ink-3">
                    PDF unavailable
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
