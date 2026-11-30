export interface DemographicsData {
    ageGroups: { range: string; count: number }[];
    genderBreakdown: { gender: string; label: string; count: number }[];
    topCities: { city: string; count: number }[];
}

export interface SalaryTrendItem {
    label: string;
    offered: number;
    expected: number;
}

export interface SalaryTrendsData {
    byCategory: SalaryTrendItem[];
    byCity: SalaryTrendItem[];
}

export interface ApplicantInterestItem {
    category: string;
    applicants: number;
}

export interface FunnelStageItem {
    status: string;
    stage: string;
    total: number;
}

export interface OtherMetricsData {
    summary: {
        totalActiveJobs: number;
        totalJobs: number;
        totalApplicants: number;
        avgTestScore: number;
        totalInterviews: number;
        acceptanceRate: number;
    };
    funnel: FunnelStageItem[];
    testScoresByJob: { jobTitle: string; avgScore: number }[];
}

export interface WebsiteAnalyticsResponse {
    demographics: DemographicsData;
    salaryTrends: SalaryTrendsData;
    applicantInterests: ApplicantInterestItem[];
    otherMetrics: OtherMetricsData;
}