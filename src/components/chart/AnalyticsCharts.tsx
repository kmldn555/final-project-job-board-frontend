import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    XAxis,
    YAxis,
} from "recharts";
import {
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart";
import {
    GENDER_FILLS,
    THEME_CHART_COLORS,
    categoryChartConfig,
    demographicsChartConfig,
    funnelChartConfig,
    salaryChartConfig,
} from "@/data/mockAnalytics";

import type { ApplicantInterestItem, DemographicsData, FunnelStageItem, SalaryTrendsData } from "@/types/analytics.types";
import { DemographicsExtras } from "./DemographicsExtras";

const CARD_SURFACE =
    "rounded-2xl border border-line bg-sheet p-6 shadow-[var(--shadow-card)] transition hover:border-accent";
const AXIS_TICK = { fill: THEME_CHART_COLORS.ink3, fontSize: 11 };

export const FunnelAreaCard = ({ data }: { data: FunnelStageItem[] }) => (
    <div className={CARD_SURFACE}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
                <h3 className="text-base font-bold text-ink">Alur Seleksi Kandidat (Pipeline Funnel)</h3>
                <p className="mt-1 text-xs text-ink-3">
                    Perjalanan kandidat dari lamaran masuk hingga keputusan akhir
                </p>
            </div>
            <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-bold text-accent-ink">
                5 Tahap Rekrutmen
            </span>
        </div>
        <ChartContainer config={funnelChartConfig} className="h-64 w-full">
            <AreaChart data={data} margin={{ left: 4, right: 12, top: 8 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke={THEME_CHART_COLORS.line} />
                <XAxis dataKey="stage" tickLine={false} axisLine={false} tickMargin={8} tick={AXIS_TICK} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={AXIS_TICK} />
                <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
                <Area
                    type="monotone"
                    dataKey="total"
                    stroke={THEME_CHART_COLORS.ink}
                    strokeWidth={2.5}
                    fill={THEME_CHART_COLORS.accentSoft}
                    fillOpacity={0.95}
                />
            </AreaChart>
        </ChartContainer>
    </div>
);

export const SalaryComparisonGrid = ({ data }: { data: SalaryTrendsData }) => (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className={CARD_SURFACE}>
            <h3 className="text-base font-bold text-ink">Kisaran Gaji per Bidang (IDR)</h3>
            <p className="mt-1 mb-4 text-xs text-ink-3">
                Rata-rata ekspektasi pelamar dibanding penawaran perusahaan
            </p>
            <ChartContainer config={salaryChartConfig} className="h-64 w-full">
                <BarChart data={data.byCategory}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke={THEME_CHART_COLORS.line} />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} tick={AXIS_TICK} />
                    <YAxis tickFormatter={(v) => `${v}Jt`} tickLine={false} axisLine={false} tick={AXIS_TICK} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <ChartLegend content={<ChartLegendContent />} />
                    <Bar dataKey="expected" fill={THEME_CHART_COLORS.accent} radius={[6, 6, 0, 0]} />
                    <Bar dataKey="offered" fill={THEME_CHART_COLORS.ink} radius={[6, 6, 0, 0]} />
                </BarChart>
            </ChartContainer>
        </div>

        <div className={CARD_SURFACE}>
            <h3 className="text-base font-bold text-ink">Kisaran Gaji per Kota (IDR)</h3>
            <p className="mt-1 mb-4 text-xs text-ink-3">
                Perbandingan patokan gaji regional berdasarkan lokasi penempatan
            </p>
            <ChartContainer config={salaryChartConfig} className="h-64 w-full">
                <BarChart data={data.byCity}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke={THEME_CHART_COLORS.line} />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} tick={AXIS_TICK} />
                    <YAxis tickFormatter={(v) => `${v}Jt`} tickLine={false} axisLine={false} tick={AXIS_TICK} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <ChartLegend content={<ChartLegendContent />} />
                    <Bar dataKey="expected" fill={THEME_CHART_COLORS.accent} radius={[6, 6, 0, 0]} />
                    <Bar dataKey="offered" fill={THEME_CHART_COLORS.ink2} radius={[6, 6, 0, 0]} />
                </BarChart>
            </ChartContainer>
        </div>
    </div>
);

interface ExtraTabChartsProps {
    demographics: DemographicsData;
    interests: ApplicantInterestItem[];
}

export const ExtraTabCharts = ({ demographics, interests }: ExtraTabChartsProps) => (
    <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className={CARD_SURFACE}>
                <h3 className="text-base font-bold text-ink">Demografi Gender Pelamar</h3>
                <p className="mt-1 mb-4 text-xs text-ink-3">
                    Proporsi kandidat terdaftar berdasarkan jenis kelamin
                </p>
                <ChartContainer config={demographicsChartConfig} className="h-64 w-full">
                    <PieChart>
                        <ChartTooltip content={<ChartTooltipContent nameKey="label" />} />
                        <Pie
                            data={demographics.genderBreakdown}
                            dataKey="count"
                            nameKey="label"
                            innerRadius={52}
                            outerRadius={84}
                            paddingAngle={4}
                        >
                            {demographics.genderBreakdown.map((entry, idx) => (
                                <Cell key={entry.gender} fill={GENDER_FILLS[idx % GENDER_FILLS.length]} />
                            ))}
                        </Pie>
                        <ChartLegend content={<ChartLegendContent nameKey="gender" />} />
                    </PieChart>
                </ChartContainer>
            </div>

            <div className={CARD_SURFACE}>
                <h3 className="text-base font-bold text-ink">Minat Bidang Pekerjaan</h3>
                <p className="mt-1 mb-4 text-xs text-ink-3">
                    Kategori lowongan dengan jumlah pelamar terbanyak
                </p>
                <ChartContainer config={categoryChartConfig} className="h-64 w-full">
                    <BarChart data={interests} layout="vertical" margin={{ left: 12 }}>
                        <CartesianGrid horizontal={false} strokeDasharray="3 3" stroke={THEME_CHART_COLORS.line} />
                        <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} tick={AXIS_TICK} />
                        <YAxis type="category" dataKey="category" width={115} tickLine={false} axisLine={false} tick={AXIS_TICK} />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Bar dataKey="applicants" fill={THEME_CHART_COLORS.ink2} radius={[0, 6, 6, 0]} />
                    </BarChart>
                </ChartContainer>
            </div>
        </div>

        <DemographicsExtras ageGroups={demographics.ageGroups} topCities={demographics.topCities} />
    </div>
);