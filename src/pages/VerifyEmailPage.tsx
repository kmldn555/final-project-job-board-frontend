import { useResendVerification, useVerifyEmail } from "@/hooks/useAuth";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { CheckCircle, LoaderCircle, Mail, XCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router";

export default function VerifyEmailPage() {
  useDocumentTitle("Verify Email | HireHub");

  const [searchParams] = useSearchParams();

  const location = useLocation();

  const token = searchParams.get("token");
  const emailFromQuery = searchParams.get("email") ?? "";
  const locationState = location.state as {
    email?: string;
    verificationEmailSent?: boolean;
  } | null;

  const [email, setEmail] = useState(
    locationState?.email ?? emailFromQuery,
  );
  const hasVerified = useRef(false);

  const verifyMutation = useVerifyEmail();
  const resendMutation = useResendVerification();

  useEffect(() => {
    if (!token || hasVerified.current) return;

    hasVerified.current = true;
    verifyMutation.mutate({ token });
  }, [token, verifyMutation.mutate]);

  const verifyErrorCode = verifyMutation.error?.response?.data?.code;
  const verifyErrorMessage = verifyMutation.error?.response?.data?.message;
  const alreadyVerified = verifyErrorCode === "EMAIL_ALREADY_VERIFIED";
  const resendErrorMessage = resendMutation.error?.response?.data?.message;

  const handleResend = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    resendMutation.mutate({
      email: email.trim().toLowerCase(),
    });
  };

  const renderResendForm = () => (
    <div className="border-t border-slate-200 pt-6 text-left">
      <h2 className="mb-2 text-center font-semibold text-[#0b1f3a]">
        Didn't receive the email or link expired?
      </h2>

      <p className="mb-4 text-center text-sm text-slate-500">
        Enter your registered email address to request a new verification
        email. The link is valid for 1 hour and can only be used once.
      </p>

      {resendMutation.isSuccess ? (
        <p
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
        >
          {resendMutation.data?.message ||
            "Jika akun belum terverifikasi, email verifikasi baru telah dikirim. Periksa inbox atau folder spam kamu."}
        </p>
      ) : (
        <form onSubmit={handleResend} className="space-y-3" noValidate>
          <input
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              resendMutation.reset();
            }}
            placeholder="Enter your email address"
            aria-label="Email address"
            required
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#0b1f3a] focus:ring-2 focus:ring-[#0b1f3a]/10"
          />

          {resendErrorMessage && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
            >
              {resendErrorMessage}
            </p>
          )}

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
      )}
    </div>
  );

  const renderLoginCta = (label = "Login Sekarang") => (
    <Link
      to="/login"
      replace
      className="inline-block w-full rounded-lg bg-[#0b1f3a] px-6 py-3 text-center font-semibold text-white transition hover:bg-[#16365f]"
    >
      {label}
    </Link>
  );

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
                folder. The link is valid for 1 hour, and after verifying you
                will be asked to log in again.
              </p>
            )}
            <Mail className="mx-auto mb-5 h-16 w-16 text-[#f5b301]" />

            <div className="mb-6">{renderLoginCta("Go to Login")}</div>

            {renderResendForm()}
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
              Email kamu berhasil diverifikasi. Silakan login kembali untuk
              melanjutkan dan menggunakan fitur utama HireHub.
            </p>

            {renderLoginCta()}
          </>
        ) : verifyMutation.isError && alreadyVerified ? (
          <>
            <CheckCircle className="mx-auto mb-5 h-16 w-16 text-green-500" />

            <h1 className="mb-3 text-2xl font-bold text-[#0b1f3a]">
              Email Already Verified
            </h1>

            <p className="mb-6 leading-relaxed text-slate-600">
              {verifyErrorMessage ||
                "Email sudah diverifikasi. Silakan login kembali."}
            </p>

            {renderLoginCta()}
          </>
        ) : verifyMutation.isError ? (
          <>
            <XCircle className="mx-auto mb-5 h-16 w-16 text-red-500" />

            <h1 className="mb-3 text-2xl font-bold text-[#0b1f3a]">
              Verification Failed
            </h1>

            <p className="mb-2 leading-relaxed text-slate-600">
              {verifyErrorMessage ||
                "We couldn't verify your email. The link may be invalid, already used, or expired."}
            </p>

            <p className="mb-6 text-sm text-slate-500">
              Link verifikasi berlaku maksimal 1 jam dan hanya dapat digunakan
              satu kali. Minta link baru di bawah ini, lalu login kembali
              setelah verifikasi berhasil.
            </p>

            {renderResendForm()}

            <div className="mt-6">{renderLoginCta("Go to Login")}</div>
          </>
        ) : (
          <>
            <LoaderCircle className="mx-auto mb-5 h-16 w-16 animate-spin text-[#0b1f3a]" />

            <p className="text-slate-600">Please wait...</p>
          </>
        )}
      </div>
    </div>
  );
}
