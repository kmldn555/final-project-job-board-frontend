import { MailCheck } from "lucide-react";
import { Link } from "react-router";

interface EmailVerificationRequiredProps {
  title: string;
  description: string;
}

export default function EmailVerificationRequired({
  title,
  description,
}: EmailVerificationRequiredProps) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-amber-200 bg-amber-50 px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
        <MailCheck className="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-bold text-amber-900">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-amber-800">
        {description}
      </p>
      <Link
        to="/profile"
        className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <MailCheck className="h-4 w-4" aria-hidden="true" />
        Verifikasi Email di Profil
      </Link>
    </div>
  );
}
