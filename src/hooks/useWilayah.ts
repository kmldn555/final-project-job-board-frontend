// [FE] src/hooks/useWilayah.ts
import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios";

export interface WilayahItem {
  code: string;
  name: string;
}

export const useProvincesQuery = () =>
  useQuery({
    queryKey: ["wilayah-provinces"],
    staleTime: 24 * 60 * 60 * 1000,
    retry: 1,
    queryFn: async () => {
      const { data } = await axiosInstance.get<{ data: WilayahItem[] }>("/wilayah/provinces");
      return data.data;
    },
  });

export const useRegenciesQuery = (provinceCode: string) =>
  useQuery({
    queryKey: ["wilayah-regencies", provinceCode],
    enabled: Boolean(provinceCode),
    staleTime: 24 * 60 * 60 * 1000,
    retry: 1,
    queryFn: async () => {
      const { data } = await axiosInstance.get<{ data: WilayahItem[] }>(
        `/wilayah/regencies/${provinceCode}`
      );
      return data.data;
    },
  });