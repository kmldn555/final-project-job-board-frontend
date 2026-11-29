import { createBrowserRouter } from "react-router";
import Home from "./pages/HomePage";
import CompanyReviewPage from "./pages/CompanyReviewPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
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
    path: "/admin-dashboard",
    element: <AdminDashboardPage/>,
   },
  { 
    path: "/form-review",
    element: <FormReview />,
  },
]);
