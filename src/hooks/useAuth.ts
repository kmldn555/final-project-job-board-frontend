import { useMutation } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { axiosInstance } from "../lib/axios";
import type { RegisterInput } from "../schema/auth";
import type { LoginResponse, RegisterResponse } from "@/types/auth";
import { useAuthStore } from "@/stores/authStore";

export const useRegister = () => {
  return useMutation<
    RegisterResponse,
    AxiosError<{ message: string }>,
    RegisterInput
  >({
    mutationFn: async (data) => {
      const response = await axiosInstance.post<RegisterResponse>(
        "/auth/register",
        data,
      );

      return response.data;
    },
  });
};
type VerifyEmailResponse = {
  message: string;
};

type VerifyEmailInput = {
  token: string;
};

export const useVerifyEmail = () => {
  return useMutation<
    VerifyEmailResponse,
    AxiosError<{ message: string }>,
    VerifyEmailInput
  >({
    mutationFn: async (data) => {
      const response = await axiosInstance.post<VerifyEmailResponse>(
        "/auth/verify-email",
        data,
      );

      return response.data;
    },
  });
};

type ResendVerificationInput = {
  email: string;
};

type ResendVerificationResponse = {
  message: string;
};

export const useResendVerification = () => {
  return useMutation<
    ResendVerificationResponse,
    AxiosError<{ message: string }>,
    ResendVerificationInput
  >({
    mutationFn: async (data) => {
      const response = await axiosInstance.post<ResendVerificationResponse>(
        "/auth/resend-verification",
        data,
      );

      return response.data;
    },
  });
};

type LoginInput = {
  email: string;
  password: string;
};

type LoginError = {
  message: string;
};

export const useLogin = () => {
  const setAuth = useAuthStore((state) => state.setAuth);

  return useMutation<LoginResponse, AxiosError<LoginError>, LoginInput>({
    mutationFn: async (data) => {
      const response = await axiosInstance.post<LoginResponse>(
        "/auth/login",
        data,
      );

      return response.data;
    },

    onSuccess: (data) => {
      setAuth(data.accessToken, data.user);
    },
  });
};

type LogoutResponse = {
  message: string;
};

export const useLogout = () => {
  const clearAuth = useAuthStore((state) => state.clearAuth);

  return useMutation<LogoutResponse, AxiosError<{ message: string }>>({
    mutationFn: async () => {
      const response = await axiosInstance.post<LogoutResponse>("/auth/logout");

      return response.data;
    },

    onSettled: () => {
      clearAuth();
    },
  });
};

type RefreshError = {
  message: string;
};

export const useRefreshSession = () => {
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const setInitialized = useAuthStore((state) => state.setInitialized);

  return useMutation<LoginResponse, AxiosError<RefreshError>>({
    mutationFn: async () => {
      const response = await axiosInstance.post<LoginResponse>("/auth/refresh");

      return response.data;
    },

    onSuccess: (data) => {
      setAuth(data.accessToken, data.user);
    },

    onError: () => {
      clearAuth();
    },

    onSettled: () => {
      setInitialized();
    },
  });
};
