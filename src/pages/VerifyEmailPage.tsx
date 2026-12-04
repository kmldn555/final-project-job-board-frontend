import { useResendVerification, useVerifyEmail } from "@/hooks/useAuth";
import { CheckCircle, LoaderCircle, Mail, XCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router";

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();

  const location = useLocation();

  const token = searchParams.get("token");
  const locationState = location.state as {
    email?: string;
    verificationEmailSent?: boolean;
  } | null;

  const [email, setEmail] = useState(locationState?.email ?? "");
  const hasVerified = useRef(false);

  const verifyMutation = useVerifyEmail();
  const resendMutation = useResendVerification();

  useEffect(() => {
    if (!token || hasVerified.current) return;

    hasVerified.current = true;
    verifyMutation.mutate({ token });
  }, [token, verifyMutation.mutate]);

  const handleResend = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    resendMutation.mutate({
      email: email.trim().toLowerCase(),
    });
  };

  const errorMessage =
    verifyMutation.error?.response?.data?.message ||
    "Terjadi kesalahan saat memverifikasi email.";

  const resendError =
    resendMutation.error?.response?.data?.message ||
    "Gagal mengirim permintaan. Silakan coba lagi nanti.";

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
        {!token ? (
          <>
            {locationState?.verificationEmailSent === false ? (
              <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
                Your account was registered successfully, but we couldn't send
                the verification email. Please use the resend button below.
              </p>
            ) : (
              <p className="mb-6 leading-relaxed text-slate-600">
                Thank you for registering! Verification instructions have been
                sent to your email address. Please check your inbox and spam
                folder.
              </p>
            )}
            <Mail className="mx-auto mb-5 h-16 w-16 text-[#f5b301]" />

            <Link
              to="/login"
              className="mb-6 inline-block w-full rounded-lg bg-[#0b1f3a] px-6 py-3 font-semibold text-white transition hover:bg-[#16365f]"
            >
              Go to Login
            </Link>

            <div className="border-t border-slate-200 pt-6">
              <h2 className="mb-2 font-semibold text-[#0b1f3a]">
                Didn't receive the email?
              </h2>

              <p className="mb-4 text-sm text-slate-500">
                Enter your registered email address to request another
                verification email.
              </p>

              <form onSubmit={handleResend} className="space-y-3">
                <input
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    resendMutation.reset();
                  }}
                  placeholder="Enter your email address"
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#0b1f3a] focus:ring-2 focus:ring-[#0b1f3a]/10"
                />

                <button
                  type="submit"
                  disabled={resendMutation.isPending || !email.trim()}
                  className="w-full rounded-lg border border-[#0b1f3a] px-6 py-3 font-semibold text-[#0b1f3a] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {resendMutation.isPending
                    ? "Sending..."
                    : "Resend Verification Email"}
                </button>
              </form>

              {resendMutation.isSuccess && (
                <p className="mt-4 text-sm leading-relaxed text-green-700">
                  If the account requires verification, a verification email
                  will be sent. Please check your inbox and spam folder.
                </p>
              )}

              {resendMutation.isError && (
                <p className="mt-4 text-sm text-red-600">{resendError}</p>
              )}
            </div>
          </>
        ) : verifyMutation.isPending ? (
          <>
            <LoaderCircle className="mx-auto mb-5 h-16 w-16 animate-spin text-[#0b1f3a]" />

            <h1 className="mb-2 text-2xl font-bold text-[#0b1f3a]">
              Verifying Your Email
            </h1>

            <p className="text-slate-600">
              Please wait while we verify your email address.
            </p>
          </>
        ) : verifyMutation.isSuccess ? (
          <>
            <CheckCircle className="mx-auto mb-5 h-16 w-16 text-green-500" />

            <h1 className="mb-3 text-2xl font-bold text-[#0b1f3a]">
              Email Verified Successfully!
            </h1>

            <p className="mb-6 leading-relaxed text-slate-600">
              Your email address has been successfully verified. You can now
              return to the previous page and continue to the login process.
            </p>

            <Link
              to="/verify-email"
              replace
              className="inline-block w-full rounded-lg bg-[#0b1f3a] px-6 py-3 font-semibold text-white transition hover:bg-[#16365f]"
            >
              Back to Check Email Page
            </Link>
          </>
        ) : verifyMutation.isError ? (
          <>
            <XCircle className="mx-auto mb-5 h-16 w-16 text-red-500" />

            <h1 className="mb-3 text-2xl font-bold text-[#0b1f3a]">
              Verification Failed
            </h1>

            <p className="mb-6 leading-relaxed text-slate-600">
              {errorMessage}
            </p>

            <Link
              to="/login"
              className="inline-block w-full rounded-lg bg-[#0b1f3a] px-6 py-3 font-semibold text-white transition hover:bg-[#16365f]"
            >
              Go to Login
            </Link>
          </>
        ) : null}
      </div>
    </div>
  );
}
