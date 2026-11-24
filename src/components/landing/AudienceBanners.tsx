import EmployerBanner from "./EmployerBanner";
import JobSeekerBanner from "./JobSeekerBanner";

export default function AudienceBanners() {
  return (
    <section
      aria-label="Pilihan berdasarkan peran"
      className="scroll-mt-28 bg-sheet px-4 py-16"
    >
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-2">
        <JobSeekerBanner />
        <EmployerBanner />
      </div>
    </section>
  );
}
