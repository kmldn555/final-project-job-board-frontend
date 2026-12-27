import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { useLocation, useNavigate } from "react-router";
import { toast } from "sonner";
import { axiosInstance } from "../lib/axios";
import { getPostLoginPath } from "@/lib/auth-redirect";
import type {
  ForgotPasswordInput,
  GoogleLoginInput,
  RegisterInput,
  ResetPasswordInput,
} from "../schema/auth";
import type { LoginResponse, RegisterResponse } from "@/types/auth";
import { useAuthStore } from "@/stores/authStore";

type ApiError = AxiosError<{ message?: string; code?: string }>;

const getErrorMessage = (error: ApiError, fallback: string) =>
  error.response?.data?.message || fallback;

const TOAST_IDS = {
  register: "auth-register",
  verifyEmail: "auth-verify-email",
  resendVerification: "auth-resend-verification",
  login: "auth-login",
  googleLogin: "auth-google-login",
  forgotPassword: "auth-forgot-password",
  resetPassword: "auth-reset-password",
  changePassword: "auth-change-password",
  logout: "auth-logout",
} as const;

export const useRegister = () => {
  const navigate = useNavigate();

  return useMutation<RegisterResponse, ApiError, RegisterInput>({
    mutationFn: async (data) => {
      const response = await axiosInstance.post<RegisterResponse>(
        "/auth/register",
        data,
      );

      return response.data;
    },

    onMutate: () => {
      toast.loading("Mendaftarkan akun...", { id: TOAST_IDS.register });
    },

    onSuccess: (data) => {
      toast.success("Registrasi berhasil. Silakan verifikasi email kamu.", {
        id: TOAST_IDS.register,
      });

      navigate("/verify-email", {
        replace: true,
        state: {
          email: data.user.email,
          verificationEmailSent: data.verificationEmailSent,
        },
      });
    },

    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          "Registrasi gagal. Silakan periksa kembali data kamu.",
        ),
        { id: TOAST_IDS.register },
      );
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
  const queryClient = useQueryClient();
  const clearAuth = useAuthStore((state) => state.clearAuth);

  return useMutation<VerifyEmailResponse, ApiError, VerifyEmailInput>({
    mutationFn: async (data) => {
      const response = await axiosInstance.post<VerifyEmailResponse>(
        "/auth/verify-email",
        data,
      );

      return response.data;
    },

    onSuccess: () => {
      // Verifikasi selesai: sesi lama dihapus agar pengguna login kembali.
      clearAuth();
      queryClient.clear();
      toast.success(
        "Email berhasil diverifikasi. Silakan login kembali.",
        {
          id: TOAST_IDS.verifyEmail,
        },
      );
    },

    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Verifikasi email gagal. Silakan coba lagi."),
        { id: TOAST_IDS.verifyEmail },
      );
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
    ApiError,
    ResendVerificationInput
  >({
    mutationFn: async (data) => {
      const response = await axiosInstance.post<ResendVerificationResponse>(
        "/auth/resend-verification",
        data,
      );

      return response.data;
    },

    onMutate: () => {
      toast.loading("Mengirim email verifikasi...", {
        id: TOAST_IDS.resendVerification,
      });
    },

    onSuccess: (data) => {
      toast.success(
        data.message ||
          "Jika akun memerlukan verifikasi, email verifikasi akan dikirim.",
        { id: TOAST_IDS.resendVerification },
      );
    },

    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          "Gagal mengirim email verifikasi. Silakan coba lagi nanti.",
        ),
        { id: TOAST_IDS.resendVerification },
      );
    },
  });
};

type LoginInput = {
  email: string;
  password: string;
};

export const useLogin = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const setAuth = useAuthStore((state) => state.setAuth);

  const from = (location.state as { from?: string } | null)?.from;

  return useMutation<LoginResponse, ApiError, LoginInput>({
    mutationFn: async (data) => {
      const response = await axiosInstance.post<LoginResponse>(
        "/auth/login",
        data,
      );

      return response.data;
    },

    onMutate: () => {
      toast.loading("Memproses login...", { id: TOAST_IDS.login });
    },

    onSuccess: (data) => {
      setAuth(data.accessToken, data.user);

      if (!data.user.isEmailVerified) {
        toast.warning(
          "Login berhasil, tetapi email belum diverifikasi. Verifikasi email untuk memakai fitur utama.",
          { id: TOAST_IDS.login },
        );
      } else {
        toast.success("Login berhasil.", { id: TOAST_IDS.login });
      }

      navigate(getPostLoginPath(data.user.role, from), { replace: true });
    },

    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Login gagal. Periksa email dan password kamu."),
        { id: TOAST_IDS.login },
      );
    },
  });
};

export const useGoogleLogin = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const setAuth = useAuthStore((state) => state.setAuth);

  const from = (location.state as { from?: string } | null)?.from;

  const mutation = useMutation<LoginResponse, ApiError, GoogleLoginInput>({
    mutationFn: async (data) => {
      const response = await axiosInstance.post<LoginResponse>(
        "/auth/google",
        data,
      );

      return response.data;
    },

    onMutate: () => {
      toast.loading("Menghubungkan akun Google...", {
        id: TOAST_IDS.googleLogin,
      });
    },

    onSuccess: (data) => {
      setAuth(data.accessToken, data.user);

      toast.success("Login dengan Google berhasil.", {
        id: TOAST_IDS.googleLogin,
      });

      navigate(getPostLoginPath(data.user.role, from), { replace: true });
    },

    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Login dengan Google gagal. Silakan coba lagi."),
        { id: TOAST_IDS.googleLogin },
      );
    },
  });

  const handleGoogleError = () => {
    toast.error("Login dengan Google gagal. Silakan coba lagi.", {
      id: TOAST_IDS.googleLogin,
    });
  };

  return { ...mutation, handleGoogleError };
};

type ForgotPasswordResponse = {
  message: string;
};

export const useForgotPassword = () => {
  return useMutation<ForgotPasswordResponse, ApiError, ForgotPasswordInput>({
    mutationFn: async (data) => {
      const response = await axiosInstance.post<ForgotPasswordResponse>(
        "/auth/forgot-password",
        data,
      );

      return response.data;
    },

    onMutate: () => {
      toast.loading("Mengirim instruksi reset password...", {
        id: TOAST_IDS.forgotPassword,
      });
    },

    onSuccess: (data) => {
      toast.success(
        data.message ||
          "Jika email terdaftar, instruksi reset password akan dikirim.",
        { id: TOAST_IDS.forgotPassword },
      );
    },

    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          "Gagal mengirim instruksi reset password. Silakan coba lagi.",
        ),
        { id: TOAST_IDS.forgotPassword },
      );
    },
  });
};

type ResetPasswordResponse = {
  message: string;
};

export const useResetPassword = () => {
  const navigate = useNavigate();

  return useMutation<ResetPasswordResponse, ApiError, ResetPasswordInput>({
    mutationFn: async (data) => {
      const response = await axiosInstance.post<ResetPasswordResponse>(
        "/auth/reset-password",
        data,
      );

      return response.data;
    },

    onMutate: () => {
      toast.loading("Mengubah password...", {
        id: TOAST_IDS.resetPassword,
      });
    },

    onSuccess: (data) => {
      toast.success(
        data.message || "Password berhasil diubah. Silakan login kembali.",
        { id: TOAST_IDS.resetPassword },
      );

      navigate("/login", { replace: true });
    },

    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Gagal mengubah password. Silakan coba lagi."),
        { id: TOAST_IDS.resetPassword },
      );
    },
  });
};

type LogoutResponse = {
  message: string;
};

export const useLogout = () => {
  const navigate = useNavigate();
  const clearAuth = useAuthStore((state) => state.clearAuth);

  return useMutation<LogoutResponse, ApiError>({
    mutationFn: async () => {
      const response = await axiosInstance.post<LogoutResponse>("/auth/logout");

      return response.data;
    },

    onMutate: () => {
      toast.loading("Keluar dari akun...", { id: TOAST_IDS.logout });
    },

    onSuccess: () => {
      toast.success("Logout berhasil.", { id: TOAST_IDS.logout });
    },

    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Logout gagal. Sesi lokal tetap dihapus."),
        { id: TOAST_IDS.logout },
      );
    },

    onSettled: () => {
      clearAuth();
      navigate("/", { replace: true });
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
      // Jangan hapus session baru jika user berhasil login saat refresh awal
      // masih berjalan.
      if (!useAuthStore.getState().accessToken) {
        clearAuth();
      }
    },

    onSettled: () => {
      setInitialized();
    },
  });
};

type ChangePasswordResponse = {
  message: string;
};

type ChangePasswordPayload = {
  currentPassword?: string;
  newPassword: string;
  confirmPassword: string;
};

export const useChangePassword = () => {
  const navigate = useNavigate();
  const clearAuth = useAuthStore((state) => state.clearAuth);

  return useMutation<ChangePasswordResponse, ApiError, ChangePasswordPayload>({
    mutationFn: async (data) => {
      const response = await axiosInstance.patch<ChangePasswordResponse>(
        "/auth/change-password",
        data,
      );

      return response.data;
    },

    onMutate: () => {
      toast.loading("Mengubah password...", {
        id: TOAST_IDS.changePassword,
      });
    },

    onSuccess: (data) => {
      toast.success(
        data.message ||
          "Password berhasil diubah. Silakan login kembali dengan password baru.",
        { id: TOAST_IDS.changePassword },
      );

      // Backend mencabut semua refresh token, jadi sesi lokal ikut dihapus.
      clearAuth();
      navigate("/login", { replace: true });
    },

    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Gagal mengubah password. Silakan coba lagi."),
        { id: TOAST_IDS.changePassword },
      );
    },
  });
};
