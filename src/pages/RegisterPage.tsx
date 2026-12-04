import { useRegister } from "@/hooks/useAuth";
import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { registerSchema } from "../schema/auth";

type Role = "USER" | "ADMIN";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("USER");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    fullName: "",
    companyName: "",
    phone: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const registerMutation = useRegister();

  useEffect(() => {
    setErrors({});
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [id]: "",
    }));
  };

  const handleRoleChange = (newRole: Role) => {
    setRole(newRole);
    setErrors({});
    registerMutation.reset();
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setErrors({});
    registerMutation.reset();

    const payload =
      role === "USER"
        ? {
            role: "USER" as const,
            fullName: formData.fullName,
            email: formData.email,
            password: formData.password,
            confirmPassword: formData.confirmPassword,
          }
        : {
            role: "ADMIN" as const,
            companyName: formData.companyName,
            email: formData.email,
            phone: formData.phone,
            password: formData.password,
            confirmPassword: formData.confirmPassword,
          };

    const validation = registerSchema.safeParse(payload);

    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};

      validation.error.issues.forEach((issue) => {
        const field = String(issue.path[0]);

        if (!fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      });

      setErrors(fieldErrors);
      return;
    }

    registerMutation.mutate(validation.data, {
      onSuccess: (data) => {
        navigate("/verify-email", {
          replace: true,
          state: {
            email: data.user.email,
            verificationEmailSent: data.verificationEmailSent,
          },
        });

        setFormData({
          email: "",
          password: "",
          confirmPassword: "",
          fullName: "",
          companyName: "",
          phone: "",
        });
      },
    });
  };

  const serverError =
    registerMutation.error?.response?.data?.message ||
    (registerMutation.isError ? "Registration failed. Please try again." : "");

  return (
    <div className="flex min-h-screen w-screen items-stretch overflow-hidden bg-white">
      <section className="relative hidden w-1/2 flex-col justify-between bg-[#0b1f3a] p-12 lg:flex">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 2px 2px, #f5b301 1px, transparent 0)",
            backgroundSize: "40px 40px",
          }}
        ></div>

        <div className="relative z-10">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-white"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f5b301] text-[#0b1f3a]">
              H
            </div>
            HireHub
          </Link>

          <div className="mt-16">
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white">
              Join and find your <span className="text-[#f5b301]">future</span>{" "}
              here.
            </h1>
            <p className="mt-4 text-lg text-slate-300 opacity-80">
              Trusted recruitment platform for job seekers.
            </p>
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-sm text-slate-400">© 2026 HireHub Indonesia.</p>
        </div>
      </section>

      <section className="flex min-h-screen w-full flex-col items-center justify-center overflow-y-auto px-6 py-6 lg:w-1/2 lg:px-16">
        <div className="w-full max-w-100">
          <div className="mb-6 text-left">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xl font-bold tracking-tight text-[#0b1f3a]"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f5b301] text-[#0b1f3a]">
                H
              </div>
              HireHub
            </Link>
          </div>

          <div className="mb-5">
            <h2 className="text-2xl font-bold tracking-tight text-[#0b1f3a]">
              Create Account
            </h2>
          </div>

          {serverError && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-600">
              {serverError}
            </div>
          )}

          <div className="mb-5 flex gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleRoleChange("USER")}
              className={`flex-1 rounded-lg py-2 text-xs font-bold ${
                role === "USER" ? "bg-white shadow-sm" : ""
              }`}
            >
              Job Seeker
            </button>

            <button
              type="button"
              onClick={() => handleRoleChange("ADMIN")}
              className={`flex-1 rounded-lg py-2 text-xs font-bold ${
                role === "ADMIN" ? "bg-white shadow-sm" : ""
              }`}
            >
              Company
            </button>
          </div>

          <form className="space-y-3" onSubmit={handleSubmit}>
            {role === "USER" ? (
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-1 block text-xs font-semibold text-[#0b1f3a]"
                >
                  Full Name
                </label>

                <input
                  id="fullName"
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={handleChange}
                  className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs outline-none focus:border-[#f5b301]"
                  placeholder="Enter name"
                />

                {errors.fullName && (
                  <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
                )}
              </div>
            ) : (
              <>
                <div>
                  <label
                    htmlFor="companyName"
                    className="mb-1 block text-xs font-semibold text-[#0b1f3a]"
                  >
                    Company Name
                  </label>

                  <input
                    id="companyName"
                    type="text"
                    required
                    value={formData.companyName}
                    onChange={handleChange}
                    className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs outline-none focus:border-[#f5b301]"
                    placeholder="Company name"
                  />

                  {errors.companyName && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.companyName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-1 block text-xs font-semibold text-[#0b1f3a]"
                  >
                    Phone Number
                  </label>

                  <input
                    id="phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs outline-none focus:border-[#f5b301]"
                    placeholder="0812..."
                  />

                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                  )}
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="email"
                className="mb-1 block text-xs font-semibold text-[#0b1f3a]"
              >
                Email
              </label>

              <input
                id="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs outline-none focus:border-[#f5b301]"
                placeholder="name@email.com"
              />

              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1 block text-xs font-semibold text-[#0b1f3a]"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs outline-none focus:border-[#f5b301]"
                  placeholder="••••••••"
                />

                <button
                  type="button"
                  className="absolute right-3 top-2.5"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {errors.password && (
                <p className="mt-1 text-xs text-red-600">{errors.password}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1 block text-xs font-semibold text-[#0b1f3a]"
              >
                Confirm Password
              </label>

              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs outline-none focus:border-[#f5b301]"
                  placeholder="••••••••"
                />

                <button
                  type="button"
                  className="absolute right-3 top-2.5"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={16} />
                  ) : (
                    <Eye size={16} />
                  )}
                </button>
              </div>

              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={registerMutation.isPending}
              className="w-full rounded-xl bg-[#0b1f3a] py-3 text-xs font-bold text-white transition hover:bg-[#16365f] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {registerMutation.isPending ? "Registering..." : "Register"}
            </button>
          </form>

          <div className="mt-4 text-center text-xs text-slate-500">
            Already have an account?{" "}
            <Link to="/login" className="font-bold text-accent-ink">
              Sign in
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
