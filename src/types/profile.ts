export type Profile = {
  birthPlace: string | null;
  birthDate: string | null;
  gender: "MALE" | "FEMALE" | null;
  educationLevel: string | null;
  address: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
};

export type ProfileUser = {
  id: string;
  fullName: string | null;
  email: string;
  phone: string | null;
  profilePic: string | null;
  role: "USER" | "ADMIN" | "DEVELOPER";
  isEmailVerified: boolean;
};

export type ProfileResponse = {
  user: ProfileUser;
  profile: Profile | null;
  isProfileComplete: boolean;
  missingFields: string[];
};

export type UpdateProfileResponse = ProfileResponse & {
  message: string;
  emailVerificationSent?: boolean;
};

export type UpdateProfilePayload = {
  fullName?: string;
  email?: string;
  phone?: string | null;
  birthPlace?: string | null;
  birthDate?: string | null;
  gender?: "MALE" | "FEMALE" | null;
  educationLevel?: string | null;
  address?: string | null;
  city?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  markAsComplete?: boolean;
};

export type ProfilePhotoResponse = {
  message: string;
  profilePic: string | null;
};
