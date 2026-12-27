import {
  getUserCertificates,
  uploadCertificate,
  verifyCertificate,
} from "@/skill_assessment/API/user/certificateAPI";
import { useMutation, useQuery } from "@tanstack/react-query";

import type { AxiosError } from "axios";
import { toast } from "sonner";

// Get User Certificates
export const useUserCertificates = () => {
  return useQuery({
    queryKey: ["user-certificates"],
    queryFn: getUserCertificates,
  });
};

// Upload Certificate PDF
export const useUploadCertificate = () => {
  return useMutation({
    mutationFn: ({
      certificateId,
      file,
    }: {
      certificateId: string;
      file: File;
    }) => uploadCertificate(certificateId, file),

    onSuccess: () => {
      toast.success("Certificate uploaded successfully.");
    },

    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(
        error.response?.data.message || "Failed to upload certificate.",
      );
    },
  });
};

// Verify Certificate
export const useVerifyCertificate = () => {
  return useMutation({
    mutationFn: verifyCertificate,
    retry: false,
  });
};
