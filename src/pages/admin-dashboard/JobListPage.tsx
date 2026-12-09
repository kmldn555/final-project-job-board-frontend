// [FE] src/pages/JobListPage.tsx
import { useState, useCallback } from "react";
import { Plus, Briefcase } from "lucide-react";

import type { JobListParams, JobPosting } from "@/types/job.types";
import { JobFormModal } from "@/components/modals/JobFormModal";
import { JobTable } from "@/components/tables/JobTable";
import { useCreateJobMutation, useDeleteJobMutation, useJobsQuery, useTogglePublishMutation, useUpdateJobMutation } from "@/hooks/useJobs";
import { JobFilterBar } from "@/components/filters/JobFilterBar";
import type { JobFormValues } from "@/lib/job.validator";

const INITIAL_PARAMS: JobListParams = {
  page: 1,
  limit: 10,
  search: "",
  category: "",
  sortBy: "createdAt",
  sortOrder: "desc",
};

export const JobListPage = () => {
  const [params, setParams] = useState<JobListParams>(INITIAL_PARAMS);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<JobPosting | null>(null);

  const { data, isLoading } = useJobsQuery(params);
  const createMutation = useCreateJobMutation();
  const updateMutation = useUpdateJobMutation();
  const togglePublishMutation = useTogglePublishMutation();
  const deleteMutation = useDeleteJobMutation();

  const handleChangeParams = useCallback((next: Partial<JobListParams>) => {
    setParams((prev) => ({ ...prev, ...next }));
  }, []);

const handleSubmitForm = async (values: JobFormValues, file: File | null) => {
  try {
    if (editingJob) await updateMutation.mutateAsync({ id: editingJob.id, values, file });
    else await createMutation.mutateAsync({ values, file });
    setModalOpen(false);
  } catch {
    // Error is exposed via createMutation.error / updateMutation.error
  }
};

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-r from-ink to-ink-2 p-6 text-white shadow-[var(--shadow-card)] md:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-accent">
              <Briefcase className="h-3.5 w-3.5" /> Company Recruitment Portal
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight">Job Posting Management</h1>
            <p className="mt-1 text-sm text-white/80">
              Publish vacancies, configure 25-question pre-selection tests, and monitor incoming applicants in real time.
            </p>
          </div>
          <button
            type="button"
            onClick={() => { setEditingJob(null); setModalOpen(true); }}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-ink transition hover:brightness-95 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Create New Job
          </button>
        </div>
      </section>

      <JobFilterBar
        params={params}
        totalPages={data?.meta.totalPages ?? 1}
        totalItems={data?.meta.totalItems ?? 0}
        onChangeParams={handleChangeParams}
      />

      <JobTable
        jobs={data?.data ?? []}
        isLoading={isLoading}
        onEdit={(job) => { setEditingJob(job); setModalOpen(true); }}
        onTogglePublish={(id) => togglePublishMutation.mutateAsync(id)}
        onDelete={(id) => deleteMutation.mutateAsync(id)}
      />

      <JobFormModal
        open={modalOpen}
        editingJob={editingJob}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        onClose={() => setModalOpen(false)}
        onSubmitForm={handleSubmitForm}
      />
    </div>
  );
};