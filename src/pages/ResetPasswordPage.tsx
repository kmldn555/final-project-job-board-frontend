import { useResetPassword } from "@/hooks/useAuth";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { resetPasswordSchema } from "@/schema/auth";
import { Eye, EyeOff, KeyRound, XCircle } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { toast } from "sonner";

export default function ResetPasswordPage() {
  useDocumentTitle("Reset Password | HireHub");

  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [formData, setFormData] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const resetPasswordMutation = useResetPassword();

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { id, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [id]: value,
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    resetPasswordMutation.reset();

    const validation = resetPasswordSchema.safeParse({
      token: token ?? "",
      ...formData,
    });

    if (!validation.success) {
      toast.error(
        validation.error.issues[0]?.message ??
          "Periksa kembali data password kamu.",
      );
      return;
    }

    resetPasswordMutation.mutate(validation.data);
  };

  return (
    <div className="flex min-h-screen items-stretch bg-white">
      {/* Left Column */}
      <section className="relative hidden w-1/2 flex-col bg-[#0b1f3a] p-16 lg:flex">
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

          <div className="mt-32">
            <h1 className="text-5xl font-extrabold leading-tight tracking-tight text-white">
              Create a new <span className="text-[#f5b301]">password</span>.
            </h1>
            <p className="mt-6 text-xl text-slate-300 opacity-80">
              Choose a strong password to keep your HireHub account secure.
            </p>
          </div>
        </div>

        <div className="relative z-10 mt-auto">
          <p className="text-sm font-medium text-slate-400">
            © 2026 HireHub Indonesia. Join 10,000+ professionals.
          </p>
        </div>
      </section>

      {/* Right Column */}
      <section className="flex w-full flex-col items-center justify-center px-6 py-12 lg:w-1/2 lg:px-20">
        <div className="w-full max-w-100">
          <div className="mb-10 text-left">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[#0b1f3a]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f5b301] text-[#0b1f3a]">
                H
              </div>
              HireHub
            </Link>
          </div>

          {!token ? (
            <div className="text-center">
              <XCircle className="mx-auto mb-5 h-16 w-16 text-red-500" />

              <h2 className="text-3xl font-bold tracking-tight text-[#0b1f3a]">
                Invalid Reset Link
              </h2>
              <p className="mt-3 leading-relaxed text-slate-500">
                This password reset link is missing or invalid. Please request a
                new link to continue.
              </p>

              <Link
                to="/forgot-password"
                className="mt-8 inline-flex w-full items-center justify-center rounded-xl bg-[#0b1f3a] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#0b1f3a]/10 transition-all hover:bg-[#1b3a5c] active:scale-[0.98]"
              >
                Request New Link
              </Link>

              <Link
                to="/login"
                className="mt-4 inline-block text-sm font-bold text-accent-ink transition-colors hover:text-[#0b1f3a]"
              >
                Back to Sign In
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-10 text-center lg:text-left">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent-ink lg:mx-0">
                  <KeyRound className="h-6 w-6" />
                </div>
                <h2 className="text-3xl font-bold tracking-tight text-[#0b1f3a]">
                  Reset Password
                </h2>
                <p className="mt-2 text-slate-500">
                  Enter your new password below to regain access to your
                  account.
                </p>
              </div>

              <form className="space-y-5" onSubmit={handleSubmit} noValidate>
                <div>
                  <label
                    htmlFor="newPassword"
                    className="mb-1.5 block text-sm font-semibold text-[#0b1f3a]"
                  >
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      id="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      required
                      autoComplete="new-password"
                      value={formData.newPassword}
                      onChange={handleChange}
                      className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-11 text-sm text-[#0b1f3a] transition-all outline-none focus:border-[#f5b301] focus:bg-white focus:ring-4 focus:ring-[#f5b301]/10"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      {showNewPassword ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-1.5 block text-sm font-semibold text-[#0b1f3a]"
                  >
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      autoComplete="new-password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-11 text-sm text-[#0b1f3a] transition-all outline-none focus:border-[#f5b301] focus:bg-white focus:ring-4 focus:ring-[#f5b301]/10"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </button>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-slate-500">
                  Password minimal 8 karakter dan harus mengandung huruf besar,
                  huruf kecil, angka, serta karakter spesial.
                </p>

                <button
                  type="submit"
                  disabled={resetPasswordMutation.isPending}
                  className="flex w-full items-center justify-center rounded-xl bg-[#0b1f3a] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#0b1f3a]/10 transition-all hover:bg-[#1b3a5c] active:scale-[0.98] disabled:opacity-70 disabled:active:scale-100"
                >
                  {resetPasswordMutation.isPending
                    ? "Updating password..."
                    : "Reset Password"}
                </button>
              </form>

              <div className="mt-10 text-center">
                <p className="text-sm text-slate-500">
                  Remember your password?{" "}
                  <Link
                    to="/login"
                    className="font-bold text-accent-ink underline decoration-[#f5b301]/30 underline-offset-4 transition-colors hover:text-[#0b1f3a]"
                  >
                    Sign in
                  </Link>
                </p>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
