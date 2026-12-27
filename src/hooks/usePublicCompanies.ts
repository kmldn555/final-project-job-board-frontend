// [FE] src/hooks/usePublicCompanies.ts
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios";
import type {
  PublicCompaniesResponse,
  PublicCompanyDetailResponse,
  PublicCompanyQuery,
} from "@/types/publicCompany";

const normalizeQuery = (query: PublicCompanyQuery) =>
  Object.fromEntries(
    Object.entries(query).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );

export const usePublicCompanies = (
  query: PublicCompanyQuery,
  options?: { enabled?: boolean },
) =>
  useQuery<PublicCompaniesResponse>({
    queryKey: ["public-companies", normalizeQuery(query)],
    queryFn: async () => {
      const response = await axiosInstance.get<PublicCompaniesResponse>(
        "/api/companies",
        { params: normalizeQuery(query) },
      );

      return response.data;
    },
    enabled: options?.enabled ?? true,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

export const usePublicCompany = (slug?: string) =>
  useQuery<PublicCompanyDetailResponse>({
    queryKey: ["public-company", slug],
    queryFn: async () => {
      const response = await axiosInstance.get<PublicCompanyDetailResponse>(
        `/api/companies/${slug}`,
      );

      return response.data;
    },
    enabled: Boolean(slug),
    staleTime: 30_000,
  });
