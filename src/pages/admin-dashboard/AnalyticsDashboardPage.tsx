import { useState } from "react";
import { Link } from "react-router";
import {
  Award,
  BriefcaseBusiness,
  CalendarClock,
  DollarSign,
  Layers,
  Plus,
  TrendingUp,
  Users,
} from "lucide-react";
import { useAnalyticsQuery, type AnalyticsScope } from "@/hooks/useAnalytics";
import {
  ExtraTabCharts,
  FunnelAreaCard,
  SalaryComparisonGrid,
} from "@/components/chart/AnalyticsCharts";

const FILTER_TABS = [
  { id: "overview", label: "Overview", icon: TrendingUp },
  { id: "demographics", label: "Demographics", icon: Users },
  { id: "salary", label: "Salary Trends", icon: DollarSign },
  { id: "categories", label: "Job Categories", icon: Layers },
] as const;

interface AnalyticsDashboardPageProps {
  scope?: AnalyticsScope;
}

export const AnalyticsDashboardPage = ({ scope = "admin" }: AnalyticsDashboardPageProps) => {
  const [activeTab, setActiveTab] = useState<string>("overview");
  const { data, isLoading } = useAnalyticsQuery(scope);
  const isDeveloper = scope === "developer";

  if (isLoading || !data) {
    return (
      <div className="rounded-2xl border border-line bg-sheet p-12 text-center text-sm text-ink-3 shadow-[var(--shadow-card)]">
        Loading {isDeveloper ? "platform-wide website" : "recruitment"} analytics...
      </div>
    );
  }

  const { summary } = data.otherMetrics;
  const kpiCards = [
    {
      id: "jobs",
      title: "Active Jobs",
      value: String(summary.totalActiveJobs),
      subtitle: `Out of ${summary.totalJobs} total postings`,
      icon: BriefcaseBusiness,
    },
    {
      id: "applicants",
      title: "Total Applicants",
      value: String(summary.totalApplicants),
      subtitle: `${summary.acceptanceRate}% acceptance rate`,
      icon: Users,
    },
    {
      id: "interviews",
      title: "Scheduled Interviews",
      value: String(summary.totalInterviews),
      subtitle: "Active interview sessions",
      icon: CalendarClock,
    },
    {
      id: "score",
      title: "Avg. Pre-Test Score",
      value: `${summary.avgTestScore}/100`,
      subtitle: "Pre-selection test average",
      icon: Award,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-7 text-white shadow-xl shadow-ink/15 sm:px-8">
        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-ink">
              {isDeveloper ? "Platform-Wide" : "For Employers"}
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              {isDeveloper ? "Overall Website Analytics" : "Recruitment Overview & Analytics"}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-blue-100">
              {isDeveloper
                ? "Monitor overall job board activity, user demographics, market salary trends, and hiring conversion across all companies."
                : "Monitor active job performance, applicant demographics, market salary benchmarks, and candidate pipeline progress in one place."}
            </p>
          </div>
          {!isDeveloper && (
            <Link
              to="/admin/jobs"
              className="inline-flex items-center self-start rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-ink shadow-sm transition hover:bg-white lg:self-center"
            >
              <Plus className="mr-1.5 h-4 w-4" /> Post a Job
            </Link>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {FILTER_TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                isActive
                  ? "border-ink bg-ink text-white shadow-xs"
                  : "border-line bg-sheet text-ink-3 hover:border-accent hover:bg-accent-soft/50 hover:text-ink"
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${isActive ? "text-accent" : "text-ink-3"}`} />
              {label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map(({ id, title, value, subtitle, icon: Icon }) => (
          <div
            key={id}
            className="group rounded-2xl border border-line border-l-4 border-l-accent bg-sheet p-5 shadow-[var(--shadow-card)] transition duration-200 hover:-translate-y-0.5 hover:border-accent"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-ink text-accent shadow-xs">
                <Icon className="h-5 w-5" />
              </span>
              <span className="rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-bold text-accent-ink">
                Live
              </span>
            </div>
            <div className="mt-4 text-3xl font-bold tracking-tight text-ink">{value}</div>
            <div className="mt-1 text-sm font-semibold text-ink">{title}</div>
            <div className="mt-0.5 text-xs text-ink-3">{subtitle}</div>
          </div>
        ))}
      </div>

      {activeTab === "overview" && (
        <div className="space-y-6">
          <FunnelAreaCard data={data.otherMetrics.funnel} />
          <SalaryComparisonGrid data={data.salaryTrends} />
        </div>
      )}
      {activeTab === "salary" && <SalaryComparisonGrid data={data.salaryTrends} />}
      {(activeTab === "demographics" || activeTab === "categories") && (
        <ExtraTabCharts
          demographics={data.demographics}
          interests={data.applicantInterests}
        />
      )}
    </div>
  );
};
