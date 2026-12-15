import { Link } from "react-router";
import { ArrowRight, MapPinned, Navigation } from "lucide-react";
import { useMemo } from "react";
import LocationPicker from "../location/LocationPicker";
import JobCard from "./JobCard";
import SectionHeader from "./SectionHeader";
import { jobCategories, latestJobs } from "../../data/landingMockData";
import {
  DEFAULT_JOB_LISTING_FILTERS,
  filterAndSortJobs,
  isRemoteJob,
  jobDistanceKm,
} from "../../lib/jobListing";
import { DEFAULT_RADIUS_KM, cityDisplayName, findCityByCode } from "../../lib/geo";
import {
  useLocationBootstrap,
  useLocationStore,
} from "../../stores/locationStore";

const MAX_NEARBY_JOBS = 4;

const baseFilters = { ...DEFAULT_JOB_LISTING_FILTERS };

export default function JobsNearYou() {
  useLocationBootstrap();

  const cityName = useLocationStore((state) => state.cityName);
  const cityCode = useLocationStore((state) => state.cityCode);
  const coords = useLocationStore((state) => state.coords);
  const source = useLocationStore((state) => state.source);

  const cityRecord = findCityByCode(cityCode);
  const displayCity = cityRecord ? cityDisplayName(cityRecord) : cityName;

  const nearbyJobs = useMemo(() => {
    if (!coords || !cityName) return [];

    const location = {
      mode: "nearby" as const,
      coords,
      cityName,
      radiusKm: DEFAULT_RADIUS_KM,
    };

    const withinRadius = filterAndSortJobs(
      latestJobs,
      { ...baseFilters, radiusKm: DEFAULT_RADIUS_KM },
      "distance",
      jobCategories,
      location,
    );

    if (withinRadius.length > 0) return withinRadius.slice(0, MAX_NEARBY_JOBS);

    // Hasil kosong: tampilkan lowongan terdekat tanpa batas radius.
    return filterAndSortJobs(
      latestJobs,
      { ...baseFilters, radiusKm: 0 },
      "distance",
      jobCategories,
      { ...location, radiusKm: 0 },
    ).slice(0, MAX_NEARBY_JOBS);
  }, [coords, cityName]);

  const withinRadiusCount = useMemo(() => {
    if (!coords || !cityName) return 0;

    return latestJobs.filter((job) => {
      if (isRemoteJob(job)) return false;
      const distance = jobDistanceKm(job, coords);
      return distance !== null && distance <= DEFAULT_RADIUS_KM;
    }).length;
  }, [coords, cityName]);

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
            {nearbyJobs.length > 0 ? (
              <div className="mt-8 grid gap-4 lg:grid-cols-2 lg:gap-5">
                {nearbyJobs.map((job, index) => {
                  const distanceKm =
                    source === "gps" ? jobDistanceKm(job, coords) : null;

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
                <MapPinned className="h-10 w-10 text-ink-3" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-semibold text-ink">
                  Belum ada lowongan di sekitar {displayCity}
                </h3>
                <p className="mt-2 max-w-sm text-sm text-ink-3">
                  Coba pilih kota lain atau lihat seluruh lowongan yang
                  tersedia.
                </p>
                <Link
                  to="/jobs"
                  className="mt-5 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent hover:text-ink"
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
                  ? `Lihat ${withinRadiusCount} lowongan dalam ${DEFAULT_RADIUS_KM} km`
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
              to="/jobs"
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
