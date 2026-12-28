import { useNavigate } from "react-router";
import {
  ArrowRight,
  ClipboardList,
  CreditCard,
  PlusCircle,
  Receipt,
  Users,
} from "lucide-react";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useAuthStore } from "@/stores/authStore";

const quickLinks = [
  {
    title: "Manage Assessments",
    description: "View, edit, and manage existing skill assessments.",
    to: "/list-assessment",
    icon: ClipboardList,
  },
  {
    title: "Create Assessment",
    description: "Create a new skill assessment for users.",
    to: "/create-assessment",
    icon: PlusCircle,
  },
  {
    title: "Transactions",
    description: "Monitor and manage user subscription transactions.",
    to: "/developer/transactions",
    icon: Receipt,
  },
  {
    title: "User Subscriptions",
    description: "View and manage users' subscription information.",
    to: "/developer/user-subscriptions",
    icon: Users,
  },
];

export default function DeveloperDashboardPage() {
  useDocumentTitle("Developer Dashboard | HireHub");

  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);

  const displayName = user?.fullName?.split(" ")[0] || "Developer";

  return (
    <div>
      <header className="rounded-2xl border border-line bg-sheet p-6 shadow-card sm:p-8">
        <p className="text-xs font-bold uppercase tracking-wider text-ink-3">
          Developer Dashboard
        </p>

        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Welcome, {displayName}!
        </h1>

        <p className="mt-1 max-w-2xl text-sm text-ink-3">
          Manage skill assessments, monitor subscription transactions, and
          oversee user subscriptions from your developer workspace.
        </p>
      </header>

      <section className="mt-6">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-ink">
            Quick Access
          </h2>
          <p className="text-xs text-ink-3">
            Access your developer management tools.
          </p>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {quickLinks.map(({ title, description, to, icon: Icon }) => (
            <button
              key={to}
              type="button"
              onClick={() => navigate(to)}
              className="group flex flex-col items-start rounded-2xl border border-line bg-sheet p-5 text-left shadow-card transition hover:border-accent"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
                <Icon className="h-5 w-5" />
              </span>

              <span className="mt-3 flex items-center gap-1 text-sm font-bold text-ink">
                {title}
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </span>

              <span className="mt-1 text-xs text-ink-3">{description}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-6">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-accent-ink" />
            <h2 className="text-lg font-extrabold tracking-tight text-ink">
              Assessment Management
            </h2>
          </div>

          <p className="mt-2 text-sm text-ink-3">
            Manage the skill assessment content available on HireHub. You can
            create new assessments, update existing questions, and manage their
            publication status.
          </p>

          <button
            type="button"
            onClick={() => navigate("/list-assessment")}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-xs font-bold text-white transition hover:bg-ink-2"
          >
            View Assessments
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </section>

        <aside className="rounded-2xl border border-line bg-sheet p-5 shadow-card">
          <h2 className="text-sm font-bold text-ink">Developer Workspace</h2>

          <ul className="mt-3 space-y-4 text-xs text-ink-3">
            <li className="flex items-start gap-2">
              <ClipboardList className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong className="text-ink">Assessments</strong>
                <br />
                Manage assessment content and publication.
              </span>
            </li>

            <li className="flex items-start gap-2">
              <CreditCard className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong className="text-ink">Subscriptions</strong>
                <br />
                Monitor subscription plans and user transactions.
              </span>
            </li>

            <li className="flex items-start gap-2">
              <Users className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong className="text-ink">Users</strong>
                <br />
                Review users' subscription information.
              </span>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
