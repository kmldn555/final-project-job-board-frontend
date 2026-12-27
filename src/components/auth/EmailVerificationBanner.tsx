import { MailCheck, ShieldAlert } from "lucide-react";
import { useResendVerification } from "@/hooks/useAuth";
import { useAuthStore } from "@/stores/authStore";

export default function EmailVerificationBanner() {
  const user = useAuthStore((state) => state.user);
  const resendMutation = useResendVerification();

  if (!user || user.isEmailVerified) return null;

  const errorMessage = resendMutation.error?.response?.data?.message;

  return (
    <div className="border-b border-amber-200 bg-amber-50">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-2.5 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6 lg:px-8">
        <div className="flex items-start gap-2 sm:items-center">
          <ShieldAlert
            className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0"
            aria-hidden="true"
          />
          <p>
            <span className="font-semibold">Email belum diverifikasi.</span>{" "}
            Verifikasi email kamu untuk memakai fitur utama seperti melamar
            pekerjaan. Link verifikasi berlaku maksimal 1 jam.
          </p>
        </div>

        {resendMutation.isSuccess ? (
          <p
            role="status"
            className="shrink-0 text-xs font-medium text-emerald-700"
          >
            {resendMutation.data?.message ||
              "Email verifikasi baru telah dikirim. Periksa inbox atau folder spam kamu."}
          </p>
        ) : (
          <div className="flex flex-col items-start gap-1 sm:items-end">
            <button
              type="button"
              onClick={() => resendMutation.mutate({ email: user.email })}
              disabled={resendMutation.isPending}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-amber-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <MailCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {resendMutation.isPending
                ? "Mengirim..."
                : "Kirim Ulang Email Verifikasi"}
            </button>
            {errorMessage && (
              <p role="alert" className="text-xs text-red-600">
                {errorMessage}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
