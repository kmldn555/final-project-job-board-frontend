import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Link2, Share2, X } from "lucide-react";
import { toast } from "sonner";

const siteConfig = {
  url:
    (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "") ||
    (typeof window !== "undefined" ? window.location.origin : ""),
};

const MAX_MESSAGE_LENGTH = 200;

type ShareJobModalProps = {
  open: boolean;
  job: {
    id: string;
    title: string;
    company: { name: string };
  };
  onClose: () => void;
};

const FacebookIcon = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.026 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971H15.83c-1.491 0-1.956.93-1.956 1.886v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
  </svg>
);

const LinkedInIcon = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z" />
  </svg>
);

const WhatsAppIcon = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
  </svg>
);

const XIcon = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

async function copyToClipboard(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  const succeeded = document.execCommand("copy");
  document.body.removeChild(textarea);

  if (!succeeded) {
    throw new Error("Copy failed");
  }
}

export default function ShareJobModal({
  open,
  job,
  onClose,
}: ShareJobModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const messageInputId = useId();
  const shareUrl = `${siteConfig.url}/jobs/${job.id}`;
  const defaultMessage = `Lihat lowongan ${job.title} di ${job.company.name}`;
  const [message, setMessage] = useState(defaultMessage);
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  useEffect(
    () => () => {
      if (copiedTimer.current) window.clearTimeout(copiedTimer.current);
    },
    [],
  );

  if (!open) return null;

  const trimmedMessage = message.trim().slice(0, MAX_MESSAGE_LENGTH);
  const shareText = trimmedMessage ? `${trimmedMessage} ${shareUrl}` : shareUrl;
  const tweetText = trimmedMessage || defaultMessage;

  const shareLinks = [
    {
      name: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(shareText)}`,
      icon: <WhatsAppIcon />,
      className:
        "hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700",
    },
    {
      name: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
      icon: <LinkedInIcon />,
      className: "hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700",
    },
    {
      name: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
      icon: <FacebookIcon />,
      className: "hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700",
    },
    {
      name: "X",
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}&url=${encodeURIComponent(shareUrl)}`,
      icon: <XIcon />,
      className: "hover:border-ink hover:bg-paper hover:text-ink",
    },
  ];

  const handleCopy = async () => {
    try {
      await copyToClipboard(shareUrl);
      setCopied(true);

      if (copiedTimer.current) window.clearTimeout(copiedTimer.current);
      copiedTimer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Gagal menyalin tautan. Salin URL secara manual.");
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator.share !== "function") return;

    try {
      await navigator.share({
        title: job.title,
        text: trimmedMessage || defaultMessage,
        url: shareUrl,
      });
    } catch (error) {
      if ((error as { name?: string })?.name !== "AbortError") {
        toast.error("Gagal membagikan tautan di perangkat ini.");
      }
    }
  };

  const canNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  return createPortal(
    <div
      className="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto bg-ink/50 px-4 py-6 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="my-auto w-full max-w-lg rounded-2xl border border-line bg-sheet p-5 shadow-xl sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
              <Share2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id={titleId}
                className="text-lg font-bold tracking-tight text-ink"
              >
                Bagikan lowongan ini
              </h2>
              <p
                id={descriptionId}
                className="mt-0.5 truncate text-sm text-ink-3"
              >
                {job.title} · {job.company.name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog bagikan"
            className="rounded-lg p-1.5 text-ink-3 transition hover:bg-paper hover:text-ink cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5">
          <label
            htmlFor={messageInputId}
            className="text-sm font-semibold text-ink"
          >
            Pesan bagikan
          </label>
          <textarea
            id={messageInputId}
            value={message}
            onChange={(event) =>
              setMessage(event.target.value.slice(0, MAX_MESSAGE_LENGTH))
            }
            rows={2}
            maxLength={MAX_MESSAGE_LENGTH}
            placeholder={defaultMessage}
            className="mt-2 w-full resize-none rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink-3 focus:border-ink focus:bg-sheet"
          />
          <div className="mt-1 flex items-start justify-between gap-2 text-xs text-ink-3">
            <span>
              Pesan disertakan pada WhatsApp, X, dan bagikan perangkat. LinkedIn
              dan Facebook hanya membagikan tautan lowongan.
            </span>
            <span className="shrink-0">
              {message.length}/{MAX_MESSAGE_LENGTH}
            </span>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-sm font-semibold text-ink">Bagikan ke</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {shareLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-sheet px-3 py-2.5 text-xs font-semibold text-ink-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${link.className}`}
              >
                {link.icon}
                <span>{link.name}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <p className="text-sm font-semibold text-ink">Atau salin tautan</p>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <div className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-line bg-paper px-3.5 py-2.5 text-xs text-ink-2">
              <Link2
                className="h-4 w-4 shrink-0 text-ink-3"
                aria-hidden="true"
              />
              <span className="truncate" title={shareUrl}>
                {shareUrl}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer ${
                copied
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-line bg-sheet text-ink hover:border-accent hover:bg-accent-soft"
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Tersalin
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Salin tautan
                </>
              )}
            </button>
          </div>
          <p className="sr-only" role="status" aria-live="polite">
            {copied ? "Tautan lowongan berhasil disalin" : ""}
          </p>
        </div>

        {canNativeShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-xs font-semibold text-ink transition hover:border-accent hover:bg-accent-soft cursor-pointer"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            Bagikan lewat perangkat lain
          </button>
        )}

        <p className="mt-4 rounded-xl bg-paper px-3.5 py-3 text-xs leading-relaxed text-ink-3">
          Tautan hanya memuat alamat halaman publik lowongan. Siapa pun dapat
          membukanya tanpa perlu login, dan tidak ada data pribadi yang
          disertakan.
        </p>
      </div>
    </div>,
    document.body,
  );
}
