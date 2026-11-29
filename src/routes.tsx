import { createBrowserRouter } from "react-router";
import Home from "./pages/HomePage";
import CompanyReviewPage from "./pages/CompanyReviewPage";
import FormReview from "./components/company_review/FormReview";
import JobsRoute from "./components/jobs/JobsRoute";
import JobDetailPage from "./pages/JobDetailPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/jobs",
    element: <JobsRoute />,
  },
  {
    path: "/jobs/:id",
    element: <JobDetailPage />,
  },
  {
    path: "/company-review",
    element: <CompanyReviewPage />,
  },
  {
    path: "/form-review",
    element: <FormReview />,
  },
]);
