// [FE] src/components/modals/ConfirmActionModal.tsx

import { useConfirmStore } from "../stores/useConfirmStore";

export const ConfirmActionModal = () => {
  const { isOpen, isLoading, payload, closeConfirm, setLoading } = useConfirmStore();

  if (!isOpen || !payload) return null;

  const handleConfirm = async () => {
    try {
      setLoading(true);
      await payload.onConfirm();
      closeConfirm();
    } finally {
      setLoading(false);
    }
  };

  const confirmBtnClass =
    payload.variant === "danger"
      ? "bg-rose-600 text-white hover:bg-rose-700"
      : "bg-ink text-white hover:bg-ink-2";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={() => !isLoading && closeConfirm()}
        className="fixed inset-0 bg-ink/50 backdrop-blur-xs"
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-line bg-sheet p-6 shadow-xl">
        <h2 className="text-lg font-bold text-ink">{payload.title || "Confirm Action"}</h2>
        <p className="mt-1.5 text-sm text-ink-3">{payload.description}</p>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={isLoading}
            onClick={closeConfirm}
            className="rounded-xl border border-line bg-sheet px-4 py-2 text-sm font-medium text-ink transition hover:bg-paper cursor-pointer disabled:opacity-50"
          >
            {payload.cancelLabel || "Cancel"}
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={handleConfirm}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition cursor-pointer disabled:opacity-50 ${confirmBtnClass}`}
          >
            {isLoading ? "Processing..." : payload.confirmLabel || "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
};