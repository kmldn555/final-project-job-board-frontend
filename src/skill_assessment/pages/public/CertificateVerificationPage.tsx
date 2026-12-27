import { useVerifyCertificate } from "@/skill_assessment/hooks/user/useCertificate";
import type { AxiosError } from "axios";
import {
  BadgeCheck,
  BriefcaseBusiness,
  CalendarDays,
  FileBadge,
  LoaderCircle,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useState } from "react";

const CERTIFICATE_CODE_REGEX = /^JB-CERT-\d{10}$/;

export default function CertificateVerificationPage() {
  const [certificateCode, setCertificateCode] = useState("");
  const [validationError, setValidationError] = useState("");

  const {
    mutate: verifyCertificateMutation,
    data: verificationResponse,
    isPending,
    isError,
    error,
    isSuccess,
    reset,
  } = useVerifyCertificate();

  const certificate = verificationResponse?.data;

  const isValid = certificate?.isValid === true;

  const isNotFound = isError && (error as AxiosError).response?.status === 404;

  const hasInvalidResult = (isSuccess && !isValid) || isNotFound;

  const handleVerify = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedCode = certificateCode.trim().toUpperCase();

    if (!normalizedCode) {
      setValidationError("Please enter a certificate ID.");
      return;
    }

    if (!CERTIFICATE_CODE_REGEX.test(normalizedCode)) {
      setValidationError("Invalid format. Use JB-CERT- followed by 10 digits.");
      return;
    }

    setValidationError("");
    setCertificateCode(normalizedCode);

    reset();
    verifyCertificateMutation(normalizedCode);
  };

  const formattedDate = certificate?.passDate
    ? new Date(certificate.passDate).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <main className="min-h-screen bg-paper px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-250 space-y-8">
        {/* Application Header */}
        <header className="flex items-center justify-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-ink">
            <BriefcaseBusiness size={23} />
          </div>

          <span className="text-xl font-bold tracking-tight text-ink">
            Job Board
          </span>
        </header>

        {/* Page Heading */}
        <section className="space-y-2 text-center">
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">
            Certificate Verification
          </h1>

          <p className="mx-auto max-w-xl text-sm leading-relaxed text-ink-3 sm:text-base">
            Verify the authenticity of a skill assessment certificate issued by
            Job Board.
          </p>
        </section>

        {/* Certificate ID Form */}
        <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-8">
          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <label
                htmlFor="certificateCode"
                className="mb-2 block text-sm font-semibold text-ink"
              >
                Certificate ID
              </label>

              <input
                id="certificateCode"
                type="text"
                value={certificateCode}
                onChange={(event) => {
                  setCertificateCode(event.target.value.toUpperCase());
                  setValidationError("");
                  reset();
                }}
                placeholder="JB-CERT-1234567890"
                className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-ink-2 focus:ring-2 focus:ring-ink-2/10"
              />

              {validationError && (
                <p className="mt-2 text-xs font-medium text-red-600">
                  {validationError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-ink-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  <Search size={17} />
                  Verify Certificate
                </>
              )}
            </button>
          </form>
        </section>

        {/* Verification Error */}
        {isError && !isNotFound && (
          <section className="rounded-2xl border border-line bg-sheet px-5 py-10 text-center shadow-card sm:px-8">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-50">
              <XCircle size={36} className="text-amber-600" />
            </div>

            <h2 className="text-xl font-bold text-ink">Verification Failed</h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-3">
              We could not verify this certificate due to a technical error.
              Please try again.
            </p>
          </section>
        )}

        {/* Valid Certificate */}
        {isSuccess && isValid && certificate && (
          <section className="overflow-hidden rounded-2xl border border-line bg-sheet shadow-card">
            {/* Verification Status */}
            <div className="border-b border-line px-5 py-8 text-center sm:px-8">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
                <ShieldCheck
                  size={36}
                  className="text-emerald-600"
                  strokeWidth={1.8}
                />
              </div>

              <h2 className="text-xl font-bold text-ink sm:text-2xl">
                Certificate Verified
              </h2>

              <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-xs font-bold tracking-wide text-emerald-700">
                <BadgeCheck size={15} />
                VALID CERTIFICATE
              </div>

              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-3">
                This certificate is authentic and has been successfully verified
                in our system.
              </p>
            </div>

            {/* Recipient Name */}
            <div className="border-b border-line px-5 py-8 text-center sm:px-8">
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-ink-3">
                This certificate is awarded to
              </p>

              <h3 className="text-2xl font-bold text-ink sm:text-3xl">
                {certificate.recipientName}
              </h3>
            </div>

            {/* Certificate Information */}
            <div className="space-y-6 p-5 sm:p-8">
              <div>
                <h3 className="text-lg font-bold text-ink">
                  Certificate Information
                </h3>

                <p className="mt-1 text-sm text-ink-3">
                  Details of the verified certificate.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Assessment Name */}
                <div className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-ink">
                    <FileBadge size={20} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-medium text-ink-3">
                      Assessment Name
                    </p>

                    <p className="mt-1 font-semibold text-ink">
                      {certificate.assessmentName}
                    </p>
                  </div>
                </div>

                {/* Pass Date */}
                <div className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-ink">
                    <CalendarDays size={20} />
                  </div>

                  <div>
                    <p className="text-xs font-medium text-ink-3">Pass Date</p>

                    <p className="mt-1 font-semibold text-ink">
                      {formattedDate}
                    </p>
                  </div>
                </div>

                {/* Certificate ID */}
                <div className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-ink">
                    <FileBadge size={20} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-medium text-ink-3">
                      Certificate ID
                    </p>

                    <p className="mt-1 break-all font-semibold text-ink">
                      {certificate.certificateCode}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Invalid Certificate */}
        {hasInvalidResult && (
          <section className="rounded-2xl border border-line bg-sheet px-5 py-12 text-center shadow-card sm:px-8">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
              <XCircle size={36} className="text-red-600" strokeWidth={1.8} />
            </div>

            <h2 className="text-xl font-bold text-ink sm:text-2xl">
              Certificate Not Found
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-3">
              We could not find a certificate matching the provided certificate
              ID. Please check the ID and try again.
            </p>

            <div className="mx-auto mt-6 inline-flex max-w-full items-center gap-2 rounded-lg border border-line bg-paper px-4 py-2">
              <span className="text-xs text-ink-3">Certificate ID:</span>

              <span className="break-all text-sm font-semibold text-ink">
                {certificateCode}
              </span>
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="pt-2 text-center">
          <p className="text-xs text-ink-3">
            © {new Date().getFullYear()} Job Board. All rights reserved.
          </p>
        </footer>
      </div>
    </main>
  );
}
