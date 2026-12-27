import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { toast } from "sonner";
import { axiosInstance } from "@/lib/axios";
import { useAuthStore } from "@/stores/authStore";
import type {
  CompanyLogoResponse,
  CompanyProfileResponse,
  UpdateCompanyProfilePayload,
  UpdateCompanyProfileResponse,
} from "@/types/company";

type ApiError = AxiosError<{ message?: string }>;

const getErrorMessage = (error: ApiError, fallback: string) =>
  error.response?.data?.message || fallback;

const COMPANY_QUERY_KEY = ["company", "me"] as const;

export const useMyCompanyProfile = () => {
  return useQuery<CompanyProfileResponse, ApiError>({
    queryKey: COMPANY_QUERY_KEY,
    queryFn: async () => {
      const response =
        await axiosInstance.get<CompanyProfileResponse>("/company/profile");

      return response.data;
    },
    staleTime: 30_000,
  });
};

export const useUpdateCompanyProfile = () => {
  const queryClient = useQueryClient();
  const updateUser = useAuthStore((state) => state.updateUser);

  return useMutation<
    UpdateCompanyProfileResponse,
    ApiError,
    UpdateCompanyProfilePayload
  >({
    mutationFn: async (payload) => {
      const response = await axiosInstance.patch<UpdateCompanyProfileResponse>(
        "/company/profile",
        payload,
      );

      return response.data;
    },

    onSuccess: (data) => {
      queryClient.setQueryData<CompanyProfileResponse>(COMPANY_QUERY_KEY, {
        company: data.company,
      });

      // ADMIN = company: email perusahaan adalah email login admin. Saat email
      // berubah, backend menandai akun belum terverifikasi; sinkronkan store
      // agar banner verifikasi & kirim ulang memakai email baru.
      if (data.requiresEmailVerification) {
        updateUser({
          email: data.company.email,
          isEmailVerified: false,
        });
      }

      toast.success(data.message || "Company profile berhasil diperbarui.");
    },

    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          "Gagal memperbarui company profile. Silakan coba lagi.",
        ),
      );
    },
  });
};

export const useUploadCompanyLogo = () => {
  const queryClient = useQueryClient();

  return useMutation<CompanyLogoResponse, ApiError, File>({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append("logo", file);

      const response = await axiosInstance.post<CompanyLogoResponse>(
        "/company/profile/logo",
        formData,
      );

      return response.data;
    },

    onSuccess: (data) => {
      queryClient.setQueryData<CompanyProfileResponse>(
        COMPANY_QUERY_KEY,
        (previous) =>
          previous
            ? { ...previous, company: { ...previous.company, logo: data.logo } }
            : previous,
      );

      toast.success(data.message || "Logo perusahaan berhasil diperbarui.");
    },

    onError: (error) => {
      toast.error(getErrorMessage(error, "Gagal mengunggah logo perusahaan."));
    },
  });
};

export const useRemoveCompanyLogo = () => {
  const queryClient = useQueryClient();

  return useMutation<CompanyLogoResponse, ApiError, void>({
    mutationFn: async () => {
      const response =
        await axiosInstance.delete<CompanyLogoResponse>("/company/profile/logo");

      return response.data;
    },

    onSuccess: (data) => {
      queryClient.setQueryData<CompanyProfileResponse>(
        COMPANY_QUERY_KEY,
        (previous) =>
          previous
            ? { ...previous, company: { ...previous.company, logo: data.logo } }
            : previous,
      );

      toast.success(data.message || "Logo perusahaan berhasil dihapus.");
    },

    onError: (error) => {
      toast.error(getErrorMessage(error, "Gagal menghapus logo perusahaan."));
    },
  });
};
