import type { ChartConfig } from "@/components/ui/chart";

export const THEME_CHART_COLORS = {
  ink: "#0b1f3a",
  ink2: "#1b3a5c",
  ink3: "#526a85",
  line: "#dbe4ee",
  accent: "#f5b301",
  accentSoft: "#fff5d6",
} as const;

export const GENDER_FILLS = ["#0b1f3a", "#f5b301", "#1b3a5c"];

export const funnelChartConfig = {
  total: { label: "Candidates", color: "#0b1f3a" },
} satisfies ChartConfig;

export const salaryChartConfig = {
  expected: { label: "Expected Salary (M)", color: "#f5b301" },
  offered: { label: "Offered Salary (M)", color: "#0b1f3a" },
} satisfies ChartConfig;

export const demographicsChartConfig = {
  MALE: { label: "Male", color: "#0b1f3a" },
  FEMALE: { label: "Female", color: "#f5b301" },
  count: { label: "Applicants", color: "#1b3a5c" },
} satisfies ChartConfig;

export const categoryChartConfig = {
  applicants: { label: "Total Applicants", color: "#1b3a5c" },
  avgScore: { label: "Average Score", color: "#f5b301" },
} satisfies ChartConfig;
