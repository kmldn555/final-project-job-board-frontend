// [FE] src/hooks/useDocumentTitle.ts
import { useEffect } from "react";

export const DEFAULT_PAGE_TITLE = "HireHub — Find your next job";

/** Pasang judul tab browser untuk halaman aktif, lalu pulihkan saat unmount. */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title;

    return () => {
      document.title = DEFAULT_PAGE_TITLE;
    };
  }, [title]);
}
