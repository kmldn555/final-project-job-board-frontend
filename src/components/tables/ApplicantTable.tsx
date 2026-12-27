// [FE] src/components/tables/ApplicantTable.tsx
import { Crown, Eye, FileText, SlidersHorizontal } from "lucide-react";
import {
  STATUS_LABELS,
  calculateAgeFromBirthDate,
  formatIdr,
  type ApplicationStatus,
  type JobApplicationItem,
} from "@/types/applicant.types";

interface ApplicantTableProps {
  applicants: JobApplicationItem[];
  isLoading: boolean;
  onPreviewCv: (app: JobApplicationItem) => void;
  onViewDetail: (app: JobApplicationItem) => void;
  onChangeStatus: (app: JobApplicationItem) => void;
}

const STATUS_BADGE_CLS: Record<ApplicationStatus, string> = {
  PENDING_TEST: "border-amber-200 bg-amber-50 text-amber-700",
  PENDING: "border-line bg-paper text-ink-3",
  PROCESSED: "border-sky-200 bg-sky-50 text-sky-700",
  INTERVIEW: "border-amber-200 bg-amber-50 text-amber-700",
  ACCEPTED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  REJECTED: "border-rose-200 bg-rose-50 text-rose-700",
  WITHDRAWN: "border-line bg-paper text-ink-3",
};

const getInitial = (name?: string | null, email?: string) =>
  (name?.trim()?.[0] || email?.[0] || "U").toUpperCase();

export const ApplicantTable = ({
  applicants,
  isLoading,
  onPreviewCv,
  onViewDetail,
  onChangeStatus,
}: ApplicantTableProps) => {
  if (isLoading) {
    return <div className="rounded-2xl border border-line bg-sheet p-10 text-center text-sm text-ink-3">Loading applicants...</div>;
  }
  if (applicants.length === 0) {
    return <div className="rounded-2xl border border-line bg-sheet p-10 text-center text-sm text-ink-3">No applicants match your current filters.</div>;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-sheet shadow-[var(--shadow-card)]">
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-line bg-paper text-xs font-bold uppercase tracking-wider text-ink-3">
            <tr>
              <th className="px-4 py-3.5">Applicant</th>
              <th className="px-4 py-3.5">Age & Education</th>
              <th className="px-4 py-3.5">Expected Salary</th>
              <th className="px-4 py-3.5">Pre-Test Score</th>
              <th className="px-4 py-3.5">Applied Date</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line bg-sheet">
            {applicants.map((app) => {
              const profile = app.user.userProfile;
              const age = calculateAgeFromBirthDate(profile?.birthDate);
              const fullName = app.user.fullName || app.user.email;
              return (
                <tr key={app.id} className="transition-colors hover:bg-paper/60">
                  <td className="px-4 py-3.5 align-middle">
                    <div className="flex items-center gap-3">
                      {app.user.profilePic ? (
                        <img src={app.user.profilePic} alt={fullName} className="h-9 w-9 shrink-0 rounded-full border border-line object-cover" />
                      ) : (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-accent">
                          {getInitial(app.user.fullName, app.user.email)}
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="font-bold text-ink">{fullName}</p>
                          {app.isPriority && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold text-accent-ink">
                              <Crown className="h-3 w-3" /> Priority
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-ink-3">{profile?.city || app.user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 align-middle text-xs">
                    <p className="font-semibold text-ink">{age !== null ? `${age} yrs` : "N/A"}</p>
                    <p className="text-ink-3">{profile?.educationLevel || "-"}</p>
                  </td>
                  <td className="px-4 py-3.5 align-middle text-xs font-semibold text-ink">
                    {formatIdr(app.expectedSalary)}
                  </td>
                  <td className="px-4 py-3.5 align-middle">
                    {app.testScore != null ? (
                      <span className="inline-flex rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-bold text-accent-ink">
                        {app.testScore} / 100
                      </span>
                    ) : (
                      <span className="text-xs text-ink-3">N/A</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 align-middle text-xs text-ink-3">
                    {new Date(app.createdAt).toLocaleDateString("en-US", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-3.5 align-middle">
                    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE_CLS[app.status]}`}>
                      {STATUS_LABELS[app.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 align-middle">
                    <div className="flex items-center justify-end gap-1.5">
                      <button type="button" onClick={() => onPreviewCv(app)} className="inline-flex items-center gap-1 rounded-xl border border-line bg-sheet px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-paper cursor-pointer">
                        <FileText className="h-3.5 w-3.5" /> CV
                      </button>
                      <button type="button" onClick={() => onViewDetail(app)} className="inline-flex items-center gap-1 rounded-xl border border-line bg-sheet px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-paper cursor-pointer">
                        <Eye className="h-3.5 w-3.5" /> Detail
                      </button>
                      <button type="button" onClick={() => onChangeStatus(app)} className="inline-flex items-center gap-1 rounded-xl bg-ink px-2.5 py-1.5 text-xs font-medium text-white hover:bg-ink-2 cursor-pointer">
                        <SlidersHorizontal className="h-3.5 w-3.5 text-accent" /> Status
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};