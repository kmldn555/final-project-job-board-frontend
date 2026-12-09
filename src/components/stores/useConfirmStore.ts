// [FE] src/stores/useConfirmStore.ts
import { create } from "zustand";

type ConfirmPayload = {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "primary" | "danger";
  onConfirm: () => void | Promise<void>;
};

type ConfirmState = {
  isOpen: boolean;
  isLoading: boolean;
  payload: ConfirmPayload | null;
  openConfirm: (payload: ConfirmPayload) => void;
  closeConfirm: () => void;
  setLoading: (loading: boolean) => void;
};

export const useConfirmStore = create<ConfirmState>((set) => ({
  isOpen: false,
  isLoading: false,
  payload: null,
  openConfirm: (payload) => set({ isOpen: true, payload, isLoading: false }),
  closeConfirm: () => set({ isOpen: false, payload: null, isLoading: false }),
  setLoading: (isLoading) => set({ isLoading }),
}));