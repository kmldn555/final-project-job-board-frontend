export type RegisterUserResponse = {
  id: string;
  email: string;
  role: "USER" | "ADMIN";
  isEmailVerified: boolean;
  createdAt: string;
  fullName?: string | null;
};

export type RegisterCompanyResponse = {
  id: string;
  name: string;
  email: string;
  slug: string;
  phone: string;
};

type RegisterBaseResponse = {
  message: string;
  verificationEmailSent: boolean;
};

export type UserRegisterResponse = RegisterBaseResponse & {
  user: RegisterUserResponse & {
    role: "USER";
    fullName: string;
  };
};

export type AdminRegisterResponse = RegisterBaseResponse & {
  user: RegisterUserResponse & {
    role: "ADMIN";
  };
  company: RegisterCompanyResponse;
};

export type RegisterResponse = UserRegisterResponse | AdminRegisterResponse;

export type AuthUser = {
  id: string;
  email: string;
  role: "USER" | "ADMIN" | "DEVELOPER";
  fullName?: string | null;
  isEmailVerified: boolean;
  profilePic?: string | null;
};

export type LoginResponse = {
  message: string;
  accessToken: string;
  user: AuthUser;
};
