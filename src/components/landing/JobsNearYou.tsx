import {
  useLocationBootstrap,
  useLocationStore,
} from "../../stores/locationStore";

import { usePublicJobs } from "@/hooks/usePublicJobs";
import { toJobCardModel } from "@/lib/jobViewModel";
import SectionHeader from "./SectionHeader";
import LocationPicker from "../location/LocationPicker";
import { cityDisplayName, DEFAULT_RADIUS_KM, findCityByCode } from "@/lib/geo";
import JobCard from "./JobCard";
import { ArrowRight, MapPinned, Navigation } from "lucide-react";
import { Link } from "react-router";
import { MAX_NEARBY_JOBS } from "@/lib/jobListing";

export default function JobsNearYou() {
  useLocationBootstrap();

  const cityName = useLocationStore((state) => state.cityName);
  const cityCode = useLocationStore((state) => state.cityCode);
  const coords = useLocationStore((state) => state.coords);
  const source = useLocationStore((state) => state.source);

  const cityRecord = findCityByCode(cityCode);
  const displayCity = cityRecord ? cityDisplayName(cityRecord) : cityName;

  const enabled = Boolean(coords && cityName);
  const { data, isLoading, isError, refetch } = usePublicJobs({
    page: 1,
    limit: MAX_NEARBY_JOBS,
    sort: "distance",
    latitude: coords?.latitude,
    longitude: coords?.longitude,
    radiusKm: DEFAULT_RADIUS_KM,
  });

  const nearbyJobs = enabled
    ? (data?.data ?? []).map((job) => toJobCardModel(job))
    : [];
  const withinRadiusCount = data?.meta?.totalItems ?? 0;

  const jobsPath = cityName
    ? `/jobs?city=${encodeURIComponent(cityName)}&sort=distance&radius=${DEFAULT_RADIUS_KM}`
    : "/jobs";

  return (
    <section
      id="jobs-near-you"
      className="scroll-mt-28 border-t border-line bg-paper px-4 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          label="Discovery"
          title={
            coords && displayCity
              ? `Lowongan di sekitar ${displayCity}.`
              : "Lowongan di sekitar kamu."
          }
          description={
            coords && displayCity
              ? `Menampilkan lowongan dalam radius ${DEFAULT_RADIUS_KM} km dari lokasi ${displayCity}. Aktifkan lokasi perangkat atau pilih kota lain untuk hasil yang berbeda.`
              : "Izinkan akses lokasi untuk melihat lowongan terdekat, atau pilih kota secara manual. Lokasi hanya dipakai untuk pencarian, tidak disimpan."
          }
        />

        <div className="mt-8">
          <LocationPicker />
        </div>

        {coords && cityName ? (
          <>
            {isLoading ? (
              <div
                className="mt-8 grid gap-4 lg:grid-cols-2 lg:gap-5"
                aria-hidden="true"
              >
                {Array.from({ length: 2 }, (_, index) => (
                  <div
                    key={index}
                    className="animate-pulse rounded-2xl border border-line bg-sheet p-5 shadow-sm sm:p-6"
                  >
                    <div className="flex items-start gap-4">
                      <div className="h-12 w-12 shrink-0 rounded-xl bg-paper" />
                      <div className="flex-1 space-y-3">
                        <div className="h-4 w-2/3 rounded bg-paper" />
                        <div className="h-3 w-1/3 rounded bg-paper" />
                        <div className="mt-4 flex gap-3">
                          <div className="h-3 w-24 rounded bg-paper" />
                          <div className="h-3 w-20 rounded bg-paper" />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : isError ? (
              <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-line bg-sheet px-6 py-12 text-center">
                <MapPinned
                  className="h-10 w-10 text-ink-3"
                  aria-hidden="true"
                />
                <h3 className="mt-4 text-lg font-semibold text-ink">
                  Gagal memuat lowongan di sekitar {displayCity}
                </h3>
                <p className="mt-2 max-w-sm text-sm text-ink-3">
                  Periksa koneksi internetmu lalu coba lagi.
                </p>
                <button
                  type="button"
                  onClick={() => void refetch()}
                  className="mt-5 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:border-accent hover:text-ink"
                >
                  Coba lagi
                </button>
              </div>
            ) : nearbyJobs.length > 0 ? (
              <div className="mt-8 grid gap-4 lg:grid-cols-2 lg:gap-5">
                {nearbyJobs.map((job, index) => {
                  const distanceKm =
                    source === "gps"
                      ? (data?.data?.[index]?.distanceKm ?? null)
                      : null;

                  return (
                    <JobCard
                      key={job.id}
                      job={job}
                      distanceKm={distanceKm}
                      className={
                        index === nearbyJobs.length - 1 &&
                        nearbyJobs.length % 2 === 1
                          ? "lg:col-span-2"
                          : ""
                      }
                    />
                  );
                })}
              </div>
            ) : (
              <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-line bg-sheet px-6 py-12 text-center">
                <MapPinned
                  className="h-10 w-10 text-ink-3"
                  aria-hidden="true"
                />
                <h3 className="mt-4 text-lg font-semibold text-ink">
                  Belum ada lowongan di sekitar {displayCity}
                </h3>
                <p className="mt-2 max-w-sm text-sm text-ink-3">
                  Coba pilih kota lain atau lihat seluruh lowongan yang
                  tersedia.
                </p>
                <Link
                  to={jobsPath}
                  className="mt-5 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:border-accent hover:text-ink"
                >
                  Lihat semua lowongan
                </Link>
              </div>
            )}

            <div className="mt-10 flex flex-col items-center gap-3">
              <Link
                to={jobsPath}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-bold text-ink shadow-sm transition hover:bg-accent-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <Navigation className="h-4 w-4" aria-hidden="true" />
                {withinRadiusCount > 0
                  ? `Lihat ${withinRadiusCount} lowongan terdekat`
                  : "Lihat semua lowongan terdekat"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <p className="text-xs text-ink-3">
                {source === "gps"
                  ? "Diurutkan dari yang paling dekat dengan lokasi perangkatmu."
                  : "Diurutkan dari pusat kota yang kamu pilih."}
              </p>
            </div>
          </>
        ) : (
          <div className="mt-8 flex flex-col items-start gap-3 rounded-2xl border border-dashed border-line bg-sheet px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-semibold text-ink">
                Discovery menunggu lokasi
              </h3>
              <p className="mt-1 max-w-xl text-sm text-ink-3">
                Pilih kota di atas atau gunakan lokasi perangkat untuk
                menampilkan lowongan di sekitar kamu.
              </p>
            </div>
            <Link
              to={jobsPath}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-accent hover:bg-accent-soft"
            >
              Jelajahi semua lowongan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
