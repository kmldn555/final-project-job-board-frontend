import { axiosInstance } from "@/lib/axios";
import type {
  GetUserCertificatesResponse,
  VerifyCertificateResponse,
} from "@/skill_assessment/types/user/certificateTypes";
import type { UploadCertificateResponse } from "@/skill_assessment/types/user/skillAssessmentTypes";

// Get User Certificates
export const getUserCertificates =
  async (): Promise<GetUserCertificatesResponse> => {
    const response = await axiosInstance.get<GetUserCertificatesResponse>(
      "/api/user/certificates",
    );

    return response.data;
  };

// Upload Certificate PDF
export const uploadCertificate = async (
  certificateId: string,
  file: File,
): Promise<UploadCertificateResponse> => {
  const formData = new FormData();

  formData.append("certificate", file);

  const response = await axiosInstance.post<UploadCertificateResponse>(
    `/api/user/certificates/${certificateId}/upload`,
    formData,
  );

  return response.data;
};

// Verify Certificate
export const verifyCertificate = async (
  certificateCode: string,
): Promise<VerifyCertificateResponse> => {
  const response = await axiosInstance.get<VerifyCertificateResponse>(
    `/api/certificates/verify/${certificateCode}`,
  );

  return response.data;
};

