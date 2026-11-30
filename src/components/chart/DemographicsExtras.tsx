import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { THEME_CHART_COLORS, demographicsChartConfig } from "@/data/mockAnalytics";

const CARD_STYLE =
    "rounded-2xl border border-line bg-sheet p-6 shadow-[var(--shadow-card)] transition hover:border-accent";
const AXIS_TICK = { fill: THEME_CHART_COLORS.ink3, fontSize: 11 };

interface DemographicsExtrasProps {
    ageGroups: { range: string; count: number }[];
    topCities: { city: string; count: number }[];
}

export const DemographicsExtras = ({ ageGroups, topCities }: DemographicsExtrasProps) => (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className={CARD_STYLE}>
            <h3 className="text-base font-bold text-ink">Distribusi Kelompok Usia</h3>
            <p className="mt-1 mb-4 text-xs text-ink-3">
                Dihitung otomatis dari tanggal lahir profil pelamar
            </p>
            <ChartContainer config={demographicsChartConfig} className="h-64 w-full">
                <BarChart data={ageGroups}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke={THEME_CHART_COLORS.line} />
                    <XAxis dataKey="range" tickLine={false} axisLine={false} tick={AXIS_TICK} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={AXIS_TICK} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="count" fill={THEME_CHART_COLORS.ink} radius={[6, 6, 0, 0]} />
                </BarChart>
            </ChartContainer>
        </div>

        <div className={CARD_STYLE}>
            <h3 className="text-base font-bold text-ink">5 Kota Domisili Terbanyak</h3>
            <p className="mt-1 mb-4 text-xs text-ink-3">
                Sebaran wilayah domisili kandidat pelamar aktif
            </p>
            <ChartContainer config={demographicsChartConfig} className="h-64 w-full">
                <BarChart data={topCities}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke={THEME_CHART_COLORS.line} />
                    <XAxis dataKey="city" tickLine={false} axisLine={false} tick={AXIS_TICK} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={AXIS_TICK} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="count" fill={THEME_CHART_COLORS.accent} radius={[6, 6, 0, 0]} />
                </BarChart>
            </ChartContainer>
        </div>
    </div>
);