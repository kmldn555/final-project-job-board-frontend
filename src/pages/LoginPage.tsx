import GoogleLoginButton from "@/components/auth/GoogleLoginButton";
import { useLogin } from "@/hooks/useAuth";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { loginSchema } from "@/schema/auth";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";

export default function LoginPage() {
  useDocumentTitle("Sign In | HireHub");

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const loginMutation = useLogin();
  const googleEnabled = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.id]: e.target.value,
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validation = loginSchema.safeParse(formData);

    if (!validation.success) {
      toast.error(
        validation.error.issues[0]?.message ??
          "Periksa kembali email dan password kamu.",
      );
      return;
    }

    loginMutation.mutate(validation.data);
  };

  return (
    <div className="flex min-h-screen items-stretch bg-white">
      {/* Left Column - Original Style */}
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
              One step closer to your{" "}
              <span className="text-[#f5b301]">dream career</span>.
            </h1>
            <p className="mt-6 text-xl text-slate-300 opacity-80">
              Find the best opportunities and build your future with HireHub.
            </p>
          </div>
        </div>

        <div className="relative z-10 mt-auto">
          <p className="text-sm font-medium text-slate-400">
            © 2026 HireHub Indonesia. Join 10,000+ professionals.
          </p>
        </div>
      </section>

      {/* Right Column - Form */}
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

          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-3xl font-bold tracking-tight text-[#0b1f3a]">
              Sign In
            </h2>
            <p className="mt-2 text-slate-500">
              Welcome back! Please enter your email and password.
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit} noValidate>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-semibold text-[#0b1f3a]"
                >
                  Email Address
                </label>
                <div className="relative">
                  <input
                    id="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-[#0b1f3a] transition-all focus:border-[#f5b301] focus:bg-white focus:ring-4 focus:ring-[#f5b301]/10 outline-none"
                    placeholder="name@email.com"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="password"
                    className="block text-sm font-semibold text-[#0b1f3a]"
                  >
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    disable-nav-check
                    className="text-xs font-bold text-accent-ink hover:text-[#0b1f3a] transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 pr-11 py-3 text-sm text-[#0b1f3a] transition-all focus:border-[#f5b301] focus:bg-white focus:ring-4 focus:ring-[#f5b301]/10 outline-none"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="flex w-full items-center justify-center rounded-xl bg-[#0b1f3a] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#0b1f3a]/10 transition-all hover:bg-[#1b3a5c] active:scale-[0.98] disabled:opacity-70 disabled:active:scale-100"
            >
              {loginMutation.isPending ? "Signing in..." : "Sign In"}
            </button>
          </form>

          {googleEnabled && (
            <>
              <div className="my-6 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  or
                </span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              <GoogleLoginButton disabled={loginMutation.isPending} />
            </>
          )}

          <div className="mt-10 text-center">
            <p className="text-sm text-slate-500">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-bold text-accent-ink hover:text-[#0b1f3a] transition-colors underline underline-offset-4 decoration-[#f5b301]/30"
              >
                Register now
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
