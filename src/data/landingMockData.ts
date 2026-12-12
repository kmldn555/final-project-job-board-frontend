import {
  BriefcaseBusiness,
  CodeXml,
  GraduationCap,
  Headphones,
  Megaphone,
  Palette,
  Stethoscope,
  Wallet,
} from "lucide-react";
import type {
  FaqItem,
  HowItWorksStep,
  Job,
  JobCategory,
  SalaryInsight,
  SiteStat,
  Testimonial,
} from "../types/landing";

export const jobCategories: JobCategory[] = [
  {
    id: "technology",
    name: "Technology",
    description: "Software, data, and IT infrastructure",
    openPositions: 3240,
    icon: CodeXml,
  },
  {
    id: "marketing",
    name: "Marketing",
    description: "Digital, content, and brand growth",
    openPositions: 1860,
    icon: Megaphone,
  },
  {
    id: "design",
    name: "Design",
    description: "UI/UX, graphics, and creative",
    openPositions: 940,
    icon: Palette,
  },
  {
    id: "sales",
    name: "Sales",
    description: "Business development and accounts",
    openPositions: 2120,
    icon: BriefcaseBusiness,
  },
  {
    id: "finance",
    name: "Finance",
    description: "Accounting, audit, and analysis",
    openPositions: 1180,
    icon: Wallet,
  },
  {
    id: "education",
    name: "Education",
    description: "Teachers, lecturers, and training",
    openPositions: 760,
    icon: GraduationCap,
  },
  {
    id: "healthcare",
    name: "Healthcare",
    description: "Medical, care, and pharmacy",
    openPositions: 1320,
    icon: Stethoscope,
  },
  {
    id: "customer-service",
    name: "Customer Service",
    description: "Support, CS, and customer success",
    openPositions: 1540,
    icon: Headphones,
  },
];

export const popularSearches: string[] = [
  "Frontend Developer",
  "Data Analyst",
  "Product Designer",
  "Marketing",
];

export const hiringCompanies: string[] = [
  "Nusantara Digital",
  "Fintra Indonesia",
  "Kopi Nusantara",
  "Kreatif Studio",
  "Sehat Bersama",
  "Layanan Prima",
];

export const siteStats: SiteStat[] = [
  { value: "12,480", label: "active jobs" },
  { value: "1,940", label: "companies" },
  { value: "38", label: "cities" },
];

export const latestJobs: Job[] = [
  {
    id: "job-1",
    title: "Senior Frontend Engineer",
    company: "Nusantara Digital",
    location: "Jakarta, Indonesia",
    city: "Jakarta Selatan",
    province: "DKI Jakarta",
    latitude: -6.2615,
    longitude: 106.8106,
    categoryId: "technology",
    employmentType: "Full-time",
    workMode: "Hybrid",
    salary: "Rp 18–28 million",
    postedAt: "2 hours ago",
    logoText: "ND",
    logoClass: "bg-blue-50 text-ink",
    isFeatured: true,
    description:
      "We are looking for a Senior Frontend Engineer to lead the build of our customer-facing web apps. You will work closely with product and design to ship fast, accessible interfaces used by thousands of people every day.",
    responsibilities: [
      "Lead the architecture and delivery of our React-based web applications",
      "Review code and mentor mid-level frontend engineers",
      "Partner with designers to turn Figma files into production-ready UI",
      "Improve performance, accessibility, and testing across the frontend",
    ],
    qualifications: [
      "5+ years of experience building production web applications",
      "Deep knowledge of React, TypeScript, and modern CSS",
      "A track record of shipping accessible, responsive interfaces",
    ],
    requirements: [
      "Based in or willing to work hybrid from Jakarta",
      "Strong communication skills in Bahasa Indonesia and English",
      "Able to join within one month",
    ],
    companyProfile: {
      description:
        "A digital product studio helping Indonesian brands build and scale their online services.",
      industry: "Digital product & technology",
      size: "120–200 employees",
    },
  },
  {
    id: "job-2",
    title: "Product Designer",
    company: "Kreatif Studio",
    location: "Bandung, Indonesia",
    city: "Bandung",
    province: "Jawa Barat",
    latitude: -6.9175,
    longitude: 107.6191,
    categoryId: "design",
    employmentType: "Full-time",
    workMode: "Remote",
    salary: "Rp 12–20 million",
    postedAt: "5 hours ago",
    logoText: "KS",
    logoClass: "bg-accent-soft text-ink",
    description:
      "As a Product Designer at Kreatif Studio you will shape end-to-end experiences for clients across fintech, retail, and health. You will own research, flows, and polished UI from concept to handoff.",
    responsibilities: [
      "Run discovery sessions and turn findings into user flows",
      "Design wireframes, prototypes, and high-fidelity screens in Figma",
      "Maintain and extend our design system",
      "Work with engineers to review and ship the final build",
    ],
    qualifications: [
      "3+ years designing digital products",
      "A portfolio showing end-to-end product work",
      "Strong grasp of layout, typography, and interaction design",
    ],
    requirements: [
      "Comfortable working remotely with async communication",
      "Figma expertise",
      "Available for occasional on-site workshops in Bandung",
    ],
    companyProfile: {
      description:
        "A creative studio in Bandung crafting brand and product experiences for growing companies.",
      industry: "Design & creative services",
      size: "25–50 employees",
    },
  },
  {
    id: "job-3",
    title: "Digital Marketing Specialist",
    company: "Kopi Nusantara",
    location: "Yogyakarta, Indonesia",
    city: "Yogyakarta",
    province: "Daerah Istimewa Yogyakarta",
    latitude: -7.7971,
    longitude: 110.3705,
    categoryId: "marketing",
    employmentType: "Full-time",
    workMode: "On-site",
    salary: "Rp 9–14 million",
    postedAt: "1 day ago",
    logoText: "KN",
    logoClass: "bg-blue-50 text-ink",
    description:
      "Kopi Nusantara is growing its online presence and needs a Digital Marketing Specialist to plan and run campaigns that bring our coffee to more homes.",
    responsibilities: [
      "Plan and execute social media and paid campaigns",
      "Write copy for campaigns, landing pages, and email",
      "Track performance and report on what works",
      "Coordinate with the in-house creative team",
    ],
    qualifications: [
      "2+ years in digital marketing",
      "Hands-on experience with Meta Ads and Google Ads",
      "Comfortable with analytics tools",
    ],
    requirements: [
      "Willing to work on-site in Yogyakarta",
      "Able to manage several campaigns at once",
      "Interest in coffee and local brands is a plus",
    ],
    companyProfile: {
      description:
        "A specialty coffee brand from Yogyakarta roasting and delivering Indonesian beans nationwide.",
      industry: "Food & beverage",
      size: "50–100 employees",
    },
  },
  {
    id: "job-4",
    title: "Data Analyst",
    company: "Fintra Indonesia",
    location: "Jakarta, Indonesia",
    city: "Jakarta Pusat",
    province: "DKI Jakarta",
    latitude: -6.1805,
    longitude: 106.8284,
    categoryId: "technology",
    employmentType: "Full-time",
    workMode: "Hybrid",
    salary: "Rp 15–24 million",
    postedAt: "1 day ago",
    logoText: "FI",
    logoClass: "bg-slate-100 text-ink-2",
    isFeatured: true,
    description:
      "Fintra Indonesia is looking for a Data Analyst to turn raw product and transaction data into decisions. You will build dashboards, run analyses, and work directly with product and risk teams.",
    responsibilities: [
      "Build and maintain dashboards for product and operations",
      "Write SQL queries to explore and validate data",
      "Present findings and recommendations to stakeholders",
      "Help define metrics and data quality checks",
    ],
    qualifications: [
      "2+ years as a data analyst",
      "Strong SQL and spreadsheet skills",
      "Experience with a BI tool such as Looker or Metabase",
    ],
    requirements: [
      "Hybrid availability in Jakarta",
      "Able to explain technical findings to non-technical teams",
      "Attention to detail with numbers",
    ],
    companyProfile: {
      description:
        "A financial technology company building payment and lending products for small businesses.",
      industry: "Financial technology",
      size: "200–500 employees",
    },
  },
  {
    id: "job-5",
    title: "Customer Success Manager",
    company: "Layanan Prima",
    location: "Surabaya, Indonesia",
    city: "Surabaya",
    province: "Jawa Timur",
    latitude: -7.2575,
    longitude: 112.7521,
    categoryId: "customer-service",
    employmentType: "Full-time",
    workMode: "On-site",
    salary: "Rp 10–16 million",
    postedAt: "2 days ago",
    logoText: "LP",
    logoClass: "bg-blue-50 text-ink",
    description:
      "As a Customer Success Manager you will be the main contact for our business clients, helping them get value from our services and stay with us for the long term.",
    responsibilities: [
      "Onboard new business clients and run regular check-ins",
      "Track account health and flag risks early",
      "Work with support and product to resolve issues",
      "Prepare reports and renewal plans",
    ],
    qualifications: [
      "2+ years in customer success or account management",
      "Excellent written and verbal communication",
      "Comfortable with CRM tools",
    ],
    requirements: [
      "On-site in Surabaya",
      "Able to handle several accounts at once",
      "Friendly, patient, and solution-oriented",
    ],
    companyProfile: {
      description:
        "A business services company providing operational support to SMEs across East Java.",
      industry: "Business services",
      size: "100–250 employees",
    },
  },
  {
    id: "job-6",
    title: "Sales Executive",
    company: "Maju Bersama",
    location: "Jakarta, Indonesia",
    city: "Jakarta Barat",
    province: "DKI Jakarta",
    latitude: -6.1683,
    longitude: 106.7588,
    categoryId: "sales",
    employmentType: "Full-time",
    workMode: "On-site",
    salary: "Rp 8–15 million",
    postedAt: "2 days ago",
    logoText: "MB",
    logoClass: "bg-blue-50 text-ink",
    description:
      "Join Maju Bersama as a Sales Executive and help new businesses discover our distribution services. You will own the full sales cycle from prospecting to closing.",
    responsibilities: [
      "Prospect and qualify new business leads",
      "Run product demos and negotiate contracts",
      "Keep the pipeline updated in the CRM",
      "Hit monthly and quarterly targets",
    ],
    qualifications: [
      "1+ years in B2B sales",
      "Confident presentation and negotiation skills",
      "Discipline in tracking leads and follow-ups",
    ],
    requirements: [
      "On-site in Jakarta",
      "Own transport is a plus",
      "Target-driven and comfortable with fieldwork",
    ],
    companyProfile: {
      description:
        "A distribution company connecting consumer brands with retailers across Greater Jakarta.",
      industry: "Distribution & retail",
      size: "250–500 employees",
    },
  },
  {
    id: "job-7",
    title: "Financial Analyst",
    company: "Sumber Dana",
    location: "Jakarta, Indonesia",
    city: "Jakarta Selatan",
    province: "DKI Jakarta",
    latitude: -6.2443,
    longitude: 106.8006,
    categoryId: "finance",
    employmentType: "Full-time",
    workMode: "Hybrid",
    salary: "Rp 14–22 million",
    postedAt: "3 days ago",
    logoText: "SD",
    logoClass: "bg-blue-50 text-ink",
    description:
      "Sumber Dana is hiring a Financial Analyst to support planning, budgeting, and investment decisions with clear, reliable numbers.",
    responsibilities: [
      "Build financial models and monthly forecasts",
      "Analyse variances against budget",
      "Prepare reports for management and investors",
      "Support audit and compliance requests",
    ],
    qualifications: [
      "2+ years in finance, accounting, or FP&A",
      "Advanced Excel and financial modelling skills",
      "Understanding of Indonesian accounting standards",
    ],
    requirements: [
      "Hybrid availability in Jakarta",
      "Degree in finance, accounting, or a related field",
      "Detail-oriented and able to meet deadlines",
    ],
    companyProfile: {
      description:
        "An investment and financing firm supporting growing businesses in Indonesia.",
      industry: "Financial services",
      size: "50–100 employees",
    },
  },
  {
    id: "job-8",
    title: "Content Creator",
    company: "Cerita Media",
    location: "Remote",
    city: "Remote",
    categoryId: "marketing",
    employmentType: "Contract",
    workMode: "Remote",
    salary: "Rp 6–10 million",
    postedAt: "3 days ago",
    logoText: "CM",
    logoClass: "bg-blue-50 text-ink",
    description:
      "Cerita Media tells stories for brands that want to feel human. We need a Content Creator who can write, shoot, and edit short-form content that people actually watch.",
    responsibilities: [
      "Plan and produce short-form video and social content",
      "Write captions and scripts in Indonesian and English",
      "Edit video and basic graphics",
      "Track performance and iterate on what works",
    ],
    qualifications: [
      "1+ years creating content for brands or media",
      "Comfortable on camera and with editing tools",
      "A portfolio of published content",
    ],
    requirements: [
      "Able to work fully remote",
      "Own a phone or camera for shooting",
      "Able to deliver on tight weekly deadlines",
    ],
    companyProfile: {
      description:
        "A content studio producing social-first stories for brands across Indonesia.",
      industry: "Media & content",
      size: "10–25 employees",
    },
  },
  {
    id: "job-9",
    title: "Frontend Developer (Internship)",
    company: "Teknologi Masa Depan",
    location: "Bandung, Indonesia",
    city: "Bandung",
    province: "Jawa Barat",
    latitude: -6.9034,
    longitude: 107.6181,
    categoryId: "technology",
    employmentType: "Internship",
    workMode: "On-site",
    salary: "Rp 4–6 million",
    postedAt: "4 days ago",
    logoText: "TM",
    logoClass: "bg-blue-50 text-ink",
    description:
      "A six-month internship for students and fresh graduates who want to build real product features with an experienced frontend team.",
    responsibilities: [
      "Build UI components under the guidance of senior engineers",
      "Fix bugs and improve existing pages",
      "Write tests for the features you build",
      "Join code reviews and team rituals",
    ],
    qualifications: [
      "Familiar with HTML, CSS, JavaScript, and React",
      "Basic understanding of Git",
      "Eager to learn and ask questions",
    ],
    requirements: [
      "Final-year student or fresh graduate",
      "Available for six months on-site in Bandung",
      "Able to commit 40 hours per week",
    ],
    companyProfile: {
      description:
        "A software house in Bandung building web and mobile products for clients.",
      industry: "Software development",
      size: "25–50 employees",
    },
  },
  {
    id: "job-10",
    title: "Clinic Nurse",
    company: "Sehat Bersama",
    location: "Semarang, Indonesia",
    city: "Semarang",
    province: "Jawa Tengah",
    latitude: -6.9932,
    longitude: 110.4203,
    categoryId: "healthcare",
    employmentType: "Full-time",
    workMode: "On-site",
    salary: "Rp 7–11 million",
    postedAt: "4 days ago",
    logoText: "SB",
    logoClass: "bg-blue-50 text-ink",
    description:
      "Sehat Bersama is looking for a Clinic Nurse to provide day-to-day care for patients at our Semarang clinic.",
    responsibilities: [
      "Assist doctors during examinations and procedures",
      "Record patient data and vital signs",
      "Give medication and wound care as prescribed",
      "Educate patients and families on follow-up care",
    ],
    qualifications: [
      "Valid nursing license (STR)",
      "1+ years of clinical experience",
      "Calm and empathetic with patients",
    ],
    requirements: [
      "Willing to work shifts on-site in Semarang",
      "Able to start immediately",
      "Good teamwork and communication",
    ],
    companyProfile: {
      description:
        "A network of family clinics providing affordable primary care in Central Java.",
      industry: "Healthcare",
      size: "100–250 employees",
    },
  },
];

export const howItWorksSteps: HowItWorksStep[] = [
  {
    number: "01",
    title: "Fill in your profile once",
    description:
      "Add your experience, skills, and the city you can work in. The same details are reused for every application.",
  },
  {
    number: "02",
    title: "Save it, then apply",
    description:
      "Save the jobs that catch your eye. When you are ready, send your application from that job page.",
  },
  {
    number: "03",
    title: "Track the updates",
    description:
      "See your application status and when a company reads your message, all in one place.",
  },
];

export const salaryInsights: SalaryInsight[] = [
  {
    role: "Senior Frontend Engineer",
    range: "Rp 18–28 million",
    note: "Jakarta · Hybrid",
  },
  {
    role: "Data Analyst",
    range: "Rp 15–24 million",
    note: "Jakarta · Hybrid",
  },
  {
    role: "Product Designer",
    range: "Rp 12–20 million",
    note: "Remote",
  },
  {
    role: "Customer Success Manager",
    range: "Rp 10–16 million",
    note: "Surabaya · On-site",
  },
];

export const testimonials: Testimonial[] = [
  {
    quote:
      "I used to open five job sites every morning. Now one is enough, and the city filter actually works.",
    name: "Rani Pramesti",
    role: "Frontend developer, Bandung",
  },
  {
    quote:
      "Our opening was filled within a week. The candidates who applied already knew the salary range from the start.",
    name: "Dimas Ardian",
    role: "HR, Nusantara Digital",
  },
];

export const faqs: FaqItem[] = [
  {
    question: "Can I browse jobs without an account?",
    answer:
      "Yes. Every job and category is open to visitors. You only need an account when you want to save a job or send an application.",
  },
  {
    question: "Does HireHub charge job seekers?",
    answer:
      "No. Searching, saving, and applying for jobs is completely free.",
  },
  {
    question: "Can I filter the search by city?",
    answer:
      "Yes. Type a city name or 'remote' in the location field. Pick a category in the search bar or click a popular category card. You can combine both with a keyword.",
  },
  {
    question: "How often are jobs updated?",
    answer:
      "New jobs are added every day. The Latest Jobs section shows the five newest positions.",
  },
];
