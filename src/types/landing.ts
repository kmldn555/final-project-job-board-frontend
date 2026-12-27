import type { LucideIcon } from "lucide-react";
import type {
  EmploymentType,
  JobCategoryId,
  WorkMode,
} from "../constants/jobAttributes";

export type { EmploymentType, WorkMode };

export interface JobCategory {
  id: JobCategoryId;
  name: string;
  description: string;
  icon: LucideIcon;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  /** Label lokasi untuk ditampilkan, mis. "Jakarta, Indonesia". */
  location: string;
  /** Nama kota/kabupaten untuk filter lokasi. */
  city?: string;
  province?: string;
  /** Koordinat lowongan, dipakai untuk perhitungan jarak. */
  latitude?: number | null;
  longitude?: number | null;
  categoryId: string;
  employmentType: EmploymentType;
  workMode: WorkMode;
  salary: string;
  postedAt: string;
  logoText: string;
  logoClass: string;
  isFeatured?: boolean;
  /** Ringkasan pekerjaan, dipakai di halaman detail. */
  description: string;
  responsibilities: string[];
  qualifications: string[];
  requirements: string[];
  companyProfile: {
    description: string;
    industry: string;
    size: string;
  };
}

export interface JobSearchQuery {
  keyword: string;
  location: string;
  categoryId: string;
}

export interface HowItWorksStep {
  number: string;
  title: string;
  description: string;
}

export interface SalaryInsight {
  role: string;
  range: string;
  note: string;
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}
