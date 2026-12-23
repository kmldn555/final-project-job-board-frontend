import JobListingPage from "../../pages/JobListingPage";

/**
 * Halaman daftar lowongan. State filter/sort/pagination hidup di URL,
 * jadi tidak perlu me-remount halaman saat query berubah.
 */
export default function JobsRoute() {
  return <JobListingPage />;
}
