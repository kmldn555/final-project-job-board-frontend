// [FE] src/data/mockAnalytics.ts
import type { ChartConfig } from "@/components/ui/chart";
import type { WebsiteAnalyticsResponse } from "@/types/analytics.types";

// ==============================
// THEME
// ==============================

export const THEME_CHART_COLORS = {
    ink: "#0b1f3a",
    ink2: "#1b3a5c",
    ink3: "#526a85",
    line: "#dbe4ee",
    accent: "#f5b301",
    accentSoft: "#fff5d6",
} as const;

export const GENDER_FILLS = ["#0b1f3a", "#f5b301", "#1b3a5c"];

// ==============================
// CHART CONFIG
// ==============================

export const funnelChartConfig = {
    total: { label: "Jumlah Kandidat", color: "#0b1f3a" },
} satisfies ChartConfig;

export const salaryChartConfig = {
    expected: { label: "Ekspektasi Pelamar (Jt)", color: "#f5b301" },
    offered: { label: "Penawaran Perusahaan (Jt)", color: "#0b1f3a" },
} satisfies ChartConfig;

export const demographicsChartConfig = {
    MALE: { label: "Laki-laki", color: "#0b1f3a" },
    FEMALE: { label: "Perempuan", color: "#f5b301" },
    count: { label: "Jumlah Pelamar", color: "#1b3a5c" },
} satisfies ChartConfig;

export const categoryChartConfig = {
    applicants: { label: "Total Pelamar", color: "#1b3a5c" },
    avgScore: { label: "Rata-rata Skor", color: "#f5b301" },
} satisfies ChartConfig;

// ==============================
// MOCK ANALYTICS DATA
// ==============================

export const mockAnalyticsData: WebsiteAnalyticsResponse = {
    // ------------------------------
    // DEMOGRAPHICS
    // ------------------------------
    demographics: {
        ageGroups: [
            { range: "18-24", count: 180 },
            { range: "25-29", count: 320 },
            { range: "30-34", count: 210 },
            { range: "35-39", count: 95 },
            { range: "40+", count: 45 },
        ],

        genderBreakdown: [
            { gender: "MALE", label: "Laki-laki", count: 480 },
            { gender: "FEMALE", label: "Perempuan", count: 370 },
        ],

        topCities: [
            { city: "Jakarta", count: 320 },
            { city: "Bandung", count: 180 },
            { city: "Surabaya", count: 120 },
            { city: "Yogyakarta", count: 95 },
            { city: "Semarang", count: 75 },
        ],
    },

    // ------------------------------
    // SALARY TRENDS
    // ------------------------------
    salaryTrends: {
        byCategory: [
            { label: "IT", expected: 8, offered: 7 },
            { label: "Finance", expected: 6, offered: 5.5 },
            { label: "Marketing", expected: 5, offered: 4.5 },
            { label: "HR", expected: 4.5, offered: 4 },
            { label: "Engineering", expected: 10, offered: 9 },
        ],

        byCity: [
            { label: "Jakarta", expected: 8.5, offered: 7.5 },
            { label: "Bandung", expected: 6.5, offered: 6 },
            { label: "Surabaya", expected: 6, offered: 5.5 },
            { label: "Yogyakarta", expected: 5, offered: 4.5 },
            { label: "Semarang", expected: 5.5, offered: 5 },
        ],
    },

    // ------------------------------
    // APPLICANT INTERESTS
    // ------------------------------
    applicantInterests: [
        { category: "IT & Software", applicants: 320 },
        { category: "Finance", applicants: 180 },
        { category: "Marketing", applicants: 150 },
        { category: "Human Resources", applicants: 100 },
        { category: "Engineering", applicants: 100 },
    ],

    // ------------------------------
    // OTHER METRICS
    // ------------------------------
    otherMetrics: {
        summary: {
            totalActiveJobs: 120,
            totalJobs: 150,
            totalApplicants: 850,
            avgTestScore: 78.5,
            totalInterviews: 310,
            acceptanceRate: 12.5,
        },

        funnel: [
            { status: "APPLIED", stage: "Applied", total: 850 },
            { status: "SCREENING", stage: "Screening", total: 620 },
            { status: "TEST", stage: "Assessment", total: 450 },
            { status: "INTERVIEW", stage: "Interview", total: 310 },
            { status: "OFFER", stage: "Offer", total: 120 },
            { status: "ACCEPTED", stage: "Accepted", total: 95 },
        ],

        testScoresByJob: [
            { jobTitle: "Frontend Developer", avgScore: 85 },
            { jobTitle: "Backend Developer", avgScore: 82 },
            { jobTitle: "UI/UX Designer", avgScore: 78 },
            { jobTitle: "Product Manager", avgScore: 80 },
            { jobTitle: "Data Analyst", avgScore: 76 },
        ],
    },
};