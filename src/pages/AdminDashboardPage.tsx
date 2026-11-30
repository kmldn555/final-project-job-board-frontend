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
import { useAnalyticsQuery } from "@/hooks/useAnalytics";
import { ExtraTabCharts, FunnelAreaCard, SalaryComparisonGrid } from "@/components/chart/AnalyticsCharts";


const FILTER_TABS = [
    { id: "overview", label: "Ringkasan", icon: TrendingUp },
    { id: "demographics", label: "Demografi", icon: Users },
    { id: "salary", label: "Panduan Gaji", icon: DollarSign },
    { id: "categories", label: "Bidang Kerja", icon: Layers },
] as const;

export const AdminDashboardPage = () => {
    const [activeTab, setActiveTab] = useState<string>("overview");
    const { data, isLoading } = useAnalyticsQuery();

    if (isLoading || !data) {
        return (
            <div className="rounded-2xl border border-line bg-sheet p-12 text-center text-sm text-ink-3 shadow-[var(--shadow-card)]">
                Memuat ringkasan analitik & metrik rekrutmen...
            </div>
        );
    }

    const { summary } = data.otherMetrics;
    const kpiCards = [
        { id: "jobs", title: "Lowongan Aktif", value: String(summary.totalActiveJobs), subtitle: `Dari ${summary.totalJobs} total lowongan`, icon: BriefcaseBusiness },
        { id: "applicants", title: "Total Pelamar", value: String(summary.totalApplicants), subtitle: `Tingkat penerimaan ${summary.acceptanceRate}%`, icon: Users },
        { id: "interviews", title: "Jadwal Interview", value: String(summary.totalInterviews), subtitle: "Sesi wawancara terdaftar", icon: CalendarClock },
        { id: "score", title: "Rata-rata Pre-Test", value: `${summary.avgTestScore}/100`, subtitle: "Nilai evaluasi 25 soal", icon: Award },
    ];

    return (
        <div className="space-y-6">
            <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-ink to-ink-2 px-6 py-7 text-white shadow-xl shadow-ink/15 sm:px-8">
                <div className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-accent/20 blur-2xl" />
                <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                    <div>
                        <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-ink">
                            Untuk perusahaan
                        </span>
                        <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                            Ringkasan Rekrutmen & Analitik
                        </h1>
                        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-blue-100">
                            Pantau performa lowongan aktif, demografi pelamar, patokan gaji pasar, dan progres seleksi kandidat dalam satu halaman.
                        </p>
                    </div>
                    <Link
                        to="/admin/jobs"
                        className="inline-flex items-center self-start rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-ink shadow-sm transition hover:bg-white lg:self-center"
                    >
                        <Plus className="mr-1.5 h-4 w-4" /> Posting Lowongan
                    </Link>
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
                            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${isActive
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
                                Aktif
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
                <ExtraTabCharts demographics={data.demographics} interests={data.applicantInterests} />
            )}
        </div>
    );
};