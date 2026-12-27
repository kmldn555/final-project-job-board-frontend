import { useForgotPassword } from "@/hooks/useAuth";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { forgotPasswordSchema } from "@/schema/auth";
import { Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  useDocumentTitle("Forgot Password | HireHub");

  const [email, setEmail] = useState("");

  const forgotPasswordMutation = useForgotPassword();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    forgotPasswordMutation.reset();

    const validation = forgotPasswordSchema.safeParse({
      email: email.trim(),
    });

    if (!validation.success) {
      toast.error(
        validation.error.issues[0]?.message ?? "Format email tidak valid",
      );
      return;
    }

    forgotPasswordMutation.mutate(validation.data);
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
              Forgot your{" "}
              <span className="text-[#f5b301]">password</span>?
            </h1>
            <p className="mt-6 text-xl text-slate-300 opacity-80">
              Don't worry, we'll help you get back to your account in no time.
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

          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-3xl font-bold tracking-tight text-[#0b1f3a]">
              Forgot Password
            </h2>
            <p className="mt-2 text-slate-500">
              Enter your registered email address and we'll send you a link to
              reset your password.
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit} noValidate>
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-semibold text-[#0b1f3a]"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="block w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 text-sm text-[#0b1f3a] transition-all outline-none focus:border-[#f5b301] focus:bg-white focus:ring-4 focus:ring-[#f5b301]/10"
                  placeholder="name@email.com"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={forgotPasswordMutation.isPending}
              className="flex w-full items-center justify-center rounded-xl bg-[#0b1f3a] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#0b1f3a]/10 transition-all hover:bg-[#1b3a5c] active:scale-[0.98] disabled:opacity-70 disabled:active:scale-100"
            >
              {forgotPasswordMutation.isPending
                ? "Sending..."
                : "Send Reset Link"}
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
        </div>
      </section>
    </div>
  );
}
