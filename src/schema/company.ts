import { z } from "zod";

const coordinateIssue = (
  value: string,
  min: number,
  max: number,
  field: "latitude" | "longitude",
  label: string,
  ctx: z.RefinementCtx,
) => {
  const parsed = Number(value);

  if (Number.isNaN(parsed)) {
    ctx.addIssue({
      code: "custom",
      message: `${label} harus berupa angka`,
      path: [field],
    });
    return;
  }

  if (parsed < min || parsed > max) {
    ctx.addIssue({
      code: "custom",
      message: `${label} harus berada di antara ${min} dan ${max}`,
      path: [field],
    });
  }
};

export const companyProfileFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Nama perusahaan minimal 2 karakter")
      .max(100, "Nama perusahaan maksimal 100 karakter"),
    phone: z
      .string()
      .trim()
      .min(8, "Nomor telepon minimal 8 karakter")
      .max(20, "Nomor telepon maksimal 20 karakter")
      .regex(/^\+?[0-9\s()-]+$/, "Format nomor telepon tidak valid"),
    email: z.email("Format email tidak valid"),
    industry: z.string().trim().max(100, "Industri maksimal 100 karakter"),
    city: z.string().trim().max(100, "Kota maksimal 100 karakter"),
    website: z
      .string()
      .trim()
      .max(255, "Website maksimal 255 karakter")
      .refine(
        (value) => value === "" || /^https?:\/\//i.test(value),
        "Website harus diawali http:// atau https://",
      ),
    description: z
      .string()
      .max(50_000, "Deskripsi maksimal 50.000 karakter"),
    latitude: z.string().trim(),
    longitude: z.string().trim(),
  })
  .superRefine((data, ctx) => {
    const hasLatitude = data.latitude !== "";
    const hasLongitude = data.longitude !== "";

    if (hasLatitude !== hasLongitude) {
      ctx.addIssue({
        code: "custom",
        message: "Latitude dan longitude harus diisi berpasangan",
        path: [hasLatitude ? "longitude" : "latitude"],
      });
      return;
    }

    if (hasLatitude && hasLongitude) {
      coordinateIssue(data.latitude, -90, 90, "latitude", "Latitude", ctx);
      coordinateIssue(data.longitude, -180, 180, "longitude", "Longitude", ctx);
    }
  });

export type CompanyProfileFormValues = z.infer<
  typeof companyProfileFormSchema
>;
