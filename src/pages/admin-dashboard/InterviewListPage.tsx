// [FE] src/pages/InterviewListPage.tsx
import { useEffect, useState } from "react";
import { BellRing, CalendarClock, Plus, Search } from "lucide-react";
import type { InterviewFilterParams, InterviewScheduleItem } from "@/types/interview.types";
import { useJobsQuery } from "@/hooks/useJobs";
import {
  useCreateBatchInterviewsMutation,
  useDeleteInterviewMutation,
  useEligibleCandidatesQuery,
  useInterviewsQuery,
  useTriggerH1ReminderMutation,
  useUpdateInterviewMutation,
} from "@/hooks/useInterviews";
import { InterviewTable } from "@/components/tables/InterviewTable";
import { PaginationBar } from "@/components/tables/PaginationBar";
import { ScheduleInterviewModal } from "@/components/modals/ScheduleInterviewModal";

const INITIAL_PARAMS: InterviewFilterParams = {
  page: 1,
  limit: 10,
  jobId: "",
  search: "",
  dateFrom: "",
  dateTo: "",
  sortOrder: "asc",
};

const INPUT_CLS =
  "w-full rounded-xl border border-line bg-sheet px-3.5 py-2 text-xs text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none";

export const InterviewListPage = () => {
  const [params, setParams] = useState<InterviewFilterParams>(INITIAL_PARAMS);
  const [searchInput, setSearchInput] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InterviewScheduleItem | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const { data: interviewsRes, isLoading } = useInterviewsQuery(params);
  const { data: jobsRes } = useJobsQuery({
    page: 1,
    limit: 50,
    search: "",
    category: "",
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const { data: candidates = [] } = useEligibleCandidatesQuery(modalOpen && !editingItem);

  const createBatch = useCreateBatchInterviewsMutation();
  const updateInterview = useUpdateInterviewMutation();
  const deleteInterview = useDeleteInterviewMutation();
  const triggerReminder = useTriggerH1ReminderMutation();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== params.search) setParams((p) => ({ ...p, search: searchInput, page: 1 }));
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput, params.search]);

  const handleRunReminder = async () => {
    const res = await triggerReminder.mutateAsync();
    setFeedback(`H-1 Reminder check completed: ${res.processedCount} interview(s) notified.`);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-r from-ink to-ink-2 p-6 text-white shadow-[var(--shadow-card)] md:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-accent">
              <CalendarClock className="h-3.5 w-3.5" /> Automated H-1 Email Reminders
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight">Interview Scheduling</h1>
            <p className="mt-1 text-sm text-white/80">
              Schedule multiple candidates with distinct time slots and notify them automatically.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={triggerReminder.isPending}
              onClick={handleRunReminder}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer disabled:opacity-50"
            >
              <BellRing className="h-3.5 w-3.5 text-accent" />
              {triggerReminder.isPending ? "Checking..." : "Run H-1 Reminder Now"}
            </button>
            <button
              type="button"
              onClick={() => { setEditingItem(null); setModalOpen(true); }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-ink hover:brightness-95 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Schedule Interviews
            </button>
          </div>
        </div>
      </section>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-700">
          {feedback}
        </div>
      )}

      {/* Search & Filter Bar (Top) */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-sheet p-4 shadow-[var(--shadow-card)] md:grid-cols-12">
        <div className="relative md:col-span-4">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-ink-3" />
          <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search candidate name..." className={`${INPUT_CLS} pl-9`} />
        </div>
        <select value={params.jobId} onChange={(e) => setParams((p) => ({ ...p, jobId: e.target.value, page: 1 }))} className={`${INPUT_CLS} cursor-pointer md:col-span-4`}>
          <option value="">All Job Postings</option>
          {(jobsRes?.data ?? []).map((job) => (
            <option key={job.id} value={job.id}>{job.jobTitle}</option>
          ))}
        </select>
        <input type="date" value={params.dateFrom} onChange={(e) => setParams((p) => ({ ...p, dateFrom: e.target.value, page: 1 }))} className={`${INPUT_CLS} md:col-span-2`} />
        <input type="date" value={params.dateTo} onChange={(e) => setParams((p) => ({ ...p, dateTo: e.target.value, page: 1 }))} className={`${INPUT_CLS} md:col-span-2`} />
      </div>

      {/* Table (Middle) */}
      <InterviewTable
        interviews={interviewsRes?.data ?? []}
        isLoading={isLoading}
        onEdit={(item) => { setEditingItem(item); setModalOpen(true); }}
        onDelete={(id) => deleteInterview.mutateAsync(id)}
      />

      {/* Pagination Bar (Bottom of Page) */}
      <PaginationBar
        page={params.page}
        totalPages={interviewsRes?.meta.totalPages ?? 1}
        totalItems={interviewsRes?.meta.totalItems ?? 0}
        itemLabel="interviews"
        onPageChange={(page) => setParams((p) => ({ ...p, page }))}
      />

      <ScheduleInterviewModal
        open={modalOpen}
        editingItem={editingItem}
        candidates={candidates}
        isSubmitting={createBatch.isPending || updateInterview.isPending}
        onClose={() => setModalOpen(false)}
        onCreateBatch={(items) => createBatch.mutateAsync(items)}
        onUpdateSingle={(payload) => updateInterview.mutateAsync(payload)}
      />
    </div>
  );
};