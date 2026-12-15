import { z } from "zod";

export const EDUCATION_LEVELS = [
  "SD",
  "SMP",
  "SMA",
  "SMK",
  "D3",
  "S1",
  "S2",
  "S3",
] as const;

export type EducationLevel = (typeof EDUCATION_LEVELS)[number];

export const EDUCATION_LEVEL_OPTIONS: {
  value: EducationLevel;
  label: string;
}[] = [
  { value: "SD", label: "SD" },
  { value: "SMP", label: "SMP" },
  { value: "SMA", label: "SMA" },
  { value: "SMK", label: "SMK" },
  { value: "D3", label: "D3 (Diploma)" },
  { value: "S1", label: "S1 (Sarjana)" },
  { value: "S2", label: "S2 (Magister)" },
  { value: "S3", label: "S3 (Doktor)" },
];

export const PROFILE_FIELD_LABELS: Record<string, string> = {
  birthPlace: "Tempat lahir",
  birthDate: "Tanggal lahir",
  gender: "Jenis kelamin",
  educationLevel: "Pendidikan terakhir",
  address: "Alamat domisili",
  city: "Kota domisili",
};

const coordinateIssue = (
  value: string,
  min: number,
  max: number,
  label: string,
  ctx: z.RefinementCtx,
) => {
  const parsed = Number(value);

  if (Number.isNaN(parsed)) {
    ctx.addIssue({
      code: "custom",
      message: `${label} harus berupa angka`,
      path: [label === "Latitude" ? "latitude" : "longitude"],
    });
    return;
  }

  if (parsed < min || parsed > max) {
    ctx.addIssue({
      code: "custom",
      message: `${label} harus berada di antara ${min} dan ${max}`,
      path: [label === "Latitude" ? "latitude" : "longitude"],
    });
  }
};

export const profileFormSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Nama lengkap minimal 2 karakter")
      .max(100, "Nama lengkap maksimal 100 karakter"),
    email: z.email("Format email tidak valid"),
    phone: z
      .string()
      .trim()
      .max(20, "Nomor telepon maksimal 20 karakter")
      .regex(/^(\+?[0-9\s()-]*)$/, "Format nomor telepon tidak valid"),
    birthPlace: z.string().trim().max(100, "Tempat lahir terlalu panjang"),
    birthDate: z.string(),
    gender: z.union([z.enum(["MALE", "FEMALE"]), z.literal("")]),
    educationLevel: z.union([z.enum(EDUCATION_LEVELS), z.literal("")]),
    address: z.string().trim().max(255, "Alamat maksimal 255 karakter"),
    city: z.string().trim().max(100, "Kota maksimal 100 karakter"),
    latitude: z.string().trim(),
    longitude: z.string().trim(),
    markAsComplete: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.birthDate) {
      const date = new Date(`${data.birthDate}T00:00:00.000Z`);
      const today = new Date().toISOString().slice(0, 10);

      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(data.birthDate) ||
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== data.birthDate
      ) {
        ctx.addIssue({
          code: "custom",
          message: "Tanggal lahir tidak valid",
          path: ["birthDate"],
        });
      } else if (data.birthDate > today) {
        ctx.addIssue({
          code: "custom",
          message: "Tanggal lahir tidak boleh di masa depan",
          path: ["birthDate"],
        });
      }
    }

    const hasLatitude = data.latitude !== "";
    const hasLongitude = data.longitude !== "";

    if (hasLatitude !== hasLongitude) {
      ctx.addIssue({
        code: "custom",
        message: "Latitude dan longitude harus diisi berpasangan",
        path: [hasLatitude ? "longitude" : "latitude"],
      });
    } else if (hasLatitude && hasLongitude) {
      coordinateIssue(data.latitude, -90, 90, "Latitude", ctx);
      coordinateIssue(data.longitude, -180, 180, "Longitude", ctx);
    }

    if (data.markAsComplete) {
      const required: { key: keyof typeof data; label: string }[] = [
        { key: "birthPlace", label: "Tempat lahir" },
        { key: "birthDate", label: "Tanggal lahir" },
        { key: "gender", label: "Jenis kelamin" },
        { key: "educationLevel", label: "Pendidikan terakhir" },
        { key: "address", label: "Alamat domisili" },
        { key: "city", label: "Kota domisili" },
      ];

      for (const { key, label } of required) {
        const value = data[key];

        if (typeof value === "string" && value.trim() === "") {
          ctx.addIssue({
            code: "custom",
            message: `${label} wajib diisi untuk menandai profil lengkap`,
            path: [key],
          });
        }
      }
    }
  });

export type ProfileFormValues = z.infer<typeof profileFormSchema>;

const strongPasswordSchema = z
  .string()
  .min(8, "Password minimal 8 karakter")
  .regex(/[A-Z]/, "Password harus mengandung minimal satu huruf besar")
  .regex(/[a-z]/, "Password harus mengandung minimal satu huruf kecil")
  .regex(/[0-9]/, "Password harus mengandung minimal satu angka")
  .regex(
    /[^A-Za-z0-9]/,
    "Password harus mengandung minimal satu karakter spesial",
  );

export const changePasswordFormSchema = z
  .object({
    currentPassword: z.string(),
    newPassword: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Konfirmasi password tidak cocok",
    path: ["confirmPassword"],
  })
  .refine(
    (data) => !data.currentPassword || data.currentPassword !== data.newPassword,
    {
      message: "Password baru tidak boleh sama dengan password lama",
      path: ["newPassword"],
    },
  );

export type ChangePasswordFormValues = z.infer<
  typeof changePasswordFormSchema
>;
