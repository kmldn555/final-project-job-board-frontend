import { useLocation } from "react-router";
import JobListingPage from "../../pages/JobListingPage";

export default function JobsRoute() {
  const location = useLocation();

  return <JobListingPage key={location.search} />;
}
