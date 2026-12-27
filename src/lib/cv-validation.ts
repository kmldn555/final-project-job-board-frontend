export const CV_MAX_SIZE = 5 * 1024 * 1024; // 5 MB
export const CV_ACCEPT = ".pdf,.doc,.docx";

const MIME_BY_EXTENSION: Record<string, string[]> = {
  pdf: ["application/pdf", "application/octet-stream"],
  doc: ["application/msword", "application/octet-stream"],
  docx: [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/octet-stream",
  ],
};

export function validateCvFile(file: File): string | null {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";

  if (!["pdf", "doc", "docx"].includes(extension)) {
    return "Format CV harus PDF, DOC, atau DOCX.";
  }

  const allowedMime = MIME_BY_EXTENSION[extension];
  if (
    file.type &&
    allowedMime &&
    !allowedMime.includes(file.type.toLowerCase())
  ) {
    return "Tipe file CV tidak sesuai dengan formatnya.";
  }

  if (file.size <= 0) {
    return "File CV kosong atau tidak valid.";
  }

  if (file.size > CV_MAX_SIZE) {
    return "Ukuran CV maksimal 5 MB.";
  }

  return null;
}
