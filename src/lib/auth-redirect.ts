import type { AuthUser } from "@/types/auth";

const ROLE_HOME: Record<AuthUser["role"], string> = {
  ADMIN: "/admin/analytics",
  DEVELOPER: "/developer-dashboard",
  USER: "/user-dashboard",
};

const ROLE_ALLOWED_PREFIXES: Record<AuthUser["role"], string[]> = {
  // Profil admin = company profile yang berada di bawah /admin.
  ADMIN: ["/admin"],
  DEVELOPER: [
    "/developer-dashboard",
    "/create-assessment",
    "/list-assessment",
    "/edit-assessment",
    "/developer/transactions",
    "/developer/user-subscriptions",
  ],
  USER: [
    "/user-dashboard",
    "/profile",
    "/jobs",
    "/companies",
    "/applications",
    "/saved-jobs",
    "/form-review",
    "/user-list-assessment",
    "/assessment-history",
    "/assessment-detail",
    "/assessment-result",
    "/assessment-workspace",
  ],
};

export const getRoleHomePath = (role: AuthUser["role"]) => ROLE_HOME[role];

export const getPostLoginPath = (
  role: AuthUser["role"],
  from?: string | null,
) => {
  // Hanya izinkan path internal (bukan URL absolut / protocol-relative).
  if (!from || !from.startsWith("/") || from.startsWith("//")) {
    return ROLE_HOME[role];
  }

  const [pathname] = from.split(/[?#]/);

  const isAllowed = ROLE_ALLOWED_PREFIXES[role].some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  return isAllowed ? from : ROLE_HOME[role];
};
