import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { axiosInstance } from "@/lib/axios";
import { useAuthStore } from "@/stores/authStore";
import type {
  ProfilePhotoResponse,
  ProfileResponse,
  UpdateProfilePayload,
  UpdateProfileResponse,
} from "@/types/profile";

type ApiError = AxiosError<{ message?: string }>;

const getErrorMessage = (error: ApiError, fallback: string) =>
  error.response?.data?.message || fallback;

const PROFILE_QUERY_KEY = ["profile", "me"] as const;

// Cache data alur lamaran kandidat yang hanya boleh diakses setelah email
// terverifikasi. Dihapus saat email berubah agar data milik email lama tidak
// tampil dari cache selama akun belum diverifikasi ulang. Lowongan tersimpan
// tidak termasuk karena tetap boleh diakses tanpa verifikasi.
const CANDIDATE_VERIFIED_QUERY_KEYS = [
  ["my-applications"],
  ["my-application"],
  ["my-application-for-job"],
  ["applicant-pretest"],
] as const;

export const useMyProfile = (options: { enabled?: boolean } = {}) => {
  return useQuery<ProfileResponse, ApiError>({
    queryKey: PROFILE_QUERY_KEY,
    queryFn: async () => {
      const response = await axiosInstance.get<ProfileResponse>("/profile");
      return response.data;
    },
    enabled: options.enabled ?? true,
    staleTime: 30_000,
  });
};

export const useUpdateMyProfile = () => {
  const queryClient = useQueryClient();
  const updateUser = useAuthStore((state) => state.updateUser);

  return useMutation<UpdateProfileResponse, ApiError, UpdateProfilePayload>({
    mutationFn: async (payload) => {
      const response = await axiosInstance.patch<UpdateProfileResponse>(
        "/profile",
        payload,
      );

      return response.data;
    },

    onSuccess: (data) => {
      queryClient.setQueryData<ProfileResponse>(PROFILE_QUERY_KEY, {
        user: data.user,
        profile: data.profile,
        isProfileComplete: data.isProfileComplete,
        missingFields: data.missingFields,
      });

      const previousUser = useAuthStore.getState().user;
      const emailChanged = previousUser?.email !== data.user.email;

      updateUser({
        fullName: data.user.fullName,
        email: data.user.email,
        profilePic: data.user.profilePic,
        isEmailVerified: data.user.isEmailVerified,
      });

      if (emailChanged) {
        for (const queryKey of CANDIDATE_VERIFIED_QUERY_KEYS) {
          queryClient.removeQueries({ queryKey });
        }
      }

      const fallbackMessage =
        data.emailVerificationSent === true
          ? "Profil berhasil diperbarui. Email berhasil diubah; cek inbox email baru untuk verifikasi."
          : data.emailVerificationSent === false
            ? "Profil berhasil diperbarui, tetapi email verifikasi gagal dikirim. Gunakan tombol kirim ulang di banner verifikasi."
            : "Profil berhasil diperbarui.";

      toast.success(data.message || fallbackMessage);
    },

    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Gagal memperbarui profil. Silakan coba lagi."),
      );
    },
  });
};

export const useUploadProfilePhoto = () => {
  const queryClient = useQueryClient();
  const updateUser = useAuthStore((state) => state.updateUser);

  return useMutation<ProfilePhotoResponse, ApiError, File>({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append("photo", file);

      const response = await axiosInstance.post<ProfilePhotoResponse>(
        "/profile/photo",
        formData,
      );

      return response.data;
    },

    onSuccess: (data) => {
      queryClient.setQueryData<ProfileResponse>(
        PROFILE_QUERY_KEY,
        (previous) =>
          previous
            ? {
                ...previous,
                user: { ...previous.user, profilePic: data.profilePic },
              }
            : previous,
      );

      updateUser({ profilePic: data.profilePic });

      toast.success(data.message || "Foto profil berhasil diperbarui.");
    },

    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Gagal mengunggah foto profil."),
      );
    },
  });
};

export const useRemoveProfilePhoto = () => {
  const queryClient = useQueryClient();
  const updateUser = useAuthStore((state) => state.updateUser);

  return useMutation<ProfilePhotoResponse, ApiError, void>({
    mutationFn: async () => {
      const response =
        await axiosInstance.delete<ProfilePhotoResponse>("/profile/photo");

      return response.data;
    },

    onSuccess: (data) => {
      queryClient.setQueryData<ProfileResponse>(
        PROFILE_QUERY_KEY,
        (previous) =>
          previous
            ? {
                ...previous,
                user: { ...previous.user, profilePic: data.profilePic },
              }
            : previous,
      );

      updateUser({ profilePic: data.profilePic });

      toast.success(data.message || "Foto profil berhasil dihapus.");
    },

    onError: (error) => {
      toast.error(getErrorMessage(error, "Gagal menghapus foto profil."));
    },
  });
};

export const useDeleteMyAccount = () => {
  const queryClient = useQueryClient();
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const navigate = useNavigate();

  return useMutation<{ message: string }, ApiError, void>({
    mutationFn: async () => {
      const response = await axiosInstance.delete<{ message: string }>(
        "/profile",
      );

      return response.data;
    },

    onSuccess: (data) => {
      // Akun sudah di-soft delete dan seluruh token dicabut server; bersihkan
      // sesi lokal lalu arahkan pengguna ke halaman login.
      clearAuth();
      queryClient.clear();
      navigate("/login", { replace: true });
      toast.success(
        data.message || "Akun berhasil dihapus. Kamu telah keluar dari sesi ini.",
      );
    },

    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Gagal menghapus akun. Silakan coba lagi."),
      );
    },
  });
};
