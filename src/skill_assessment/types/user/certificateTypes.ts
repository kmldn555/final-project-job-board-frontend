export interface UserCertificate {
  id: string;
  certificateCode: string;
  recipientName: string;
  assessmentName: string;
  badgeIconUrl: string | null;
  certificateUrl: string | null;
  issuedAt: string;
  passDate: string;
}

export interface GetUserCertificatesResponse {
  message: string;
  data: UserCertificate[];
}

export interface IssuedCertificate {
  id: string;
  certificateCode: string;
  attemptId: string;
  userId: string;
  assessmentId: string;
  recipientName: string;
  assessmentName: string;
  certificateUrl: string | null;
  issuedAt: string;
}

// Verify Certificate
export interface VerifyCertificateResponse {
  message: string;
  data: {
    isValid: boolean;
    certificateCode: string;
    recipientName: string;
    assessmentName: string;
    passDate: string;
  };
}
