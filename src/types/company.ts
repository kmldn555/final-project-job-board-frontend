export type CompanyProfile = {
  id: string;
  name: string;
  slug: string;
  phone: string;
  email: string;
  logo: string | null;
  description: string | null;
  industry: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  website: string | null;
};

export type CompanyProfileResponse = {
  company: CompanyProfile;
};

export type UpdateCompanyProfileResponse = CompanyProfileResponse & {
  message: string;
  requiresEmailVerification?: boolean;
  emailVerificationSent?: boolean;
};

export type UpdateCompanyProfilePayload = {
  name?: string;
  phone?: string;
  email?: string;
  industry?: string | null;
  city?: string | null;
  website?: string | null;
  description?: string | null;
  latitude?: number | null;
  longitude?: number | null;
};

export type CompanyLogoResponse = {
  message: string;
  logo: string | null;
};
