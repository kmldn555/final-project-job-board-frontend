import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AxiosError } from "axios";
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

export const useMyProfile = () => {
  return useQuery<ProfileResponse, ApiError>({
    queryKey: PROFILE_QUERY_KEY,
    queryFn: async () => {
      const response = await axiosInstance.get<ProfileResponse>("/profile");
      return response.data;
    },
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

      updateUser({
        fullName: data.user.fullName,
        email: data.user.email,
        profilePic: data.user.profilePic,
        isEmailVerified: data.user.isEmailVerified,
      });

      toast.success(data.message || "Profil berhasil diperbarui.");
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
