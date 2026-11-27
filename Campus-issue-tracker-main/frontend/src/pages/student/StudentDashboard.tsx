
import { Link } from "react-router-dom";
import {
  Plus,
  ClipboardList,
  Clock3,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Inbox,
} from "lucide-react";

import { useFetch } from "../../hooks/useFetch";
import { getMyIssues } from "../../api/issueApi";

import DashboardLayout from "../../components/layout/DashboardLayout";
import Loader from "../../components/common/Loader";

export default function StudentDashboard() {
  const { data: issues, loading } = useFetch(getMyIssues);

  const open =
    issues?.filter((i) => i.status === "OPEN").length ?? 0;

  const inProgress =
    issues?.filter((i) => i.status === "IN_PROGRESS").length ?? 0;

  const resolved =
    issues?.filter((i) => i.status === "RESOLVED").length ?? 0;

  const total = issues?.length ?? 0;

  const resolutionRate =
    total > 0 ? Math.round((resolved / total) * 100) : 0;

  const other = total - open - inProgress - resolved;

  const stats = [
    {
      title: "Total issues",
      value: total,
      icon: ClipboardList,
      color: "var(--ct-muted)",
      description: "All submitted requests",
    },
    {
      title: "Open issues",
      value: open,
      icon: AlertCircle,
      color: "var(--ct-info)",
      description: "Awaiting action",
    },
    {
      title: "In progress",
      value: inProgress,
      icon: Clock3,
      color: "var(--ct-warning)",
      description: "Currently being handled",
    },
    {
      title: "Resolved",
      value: resolved,
      icon: CheckCircle2,
      color: "var(--ct-success)",
      description: "Successfully completed",
    },
  ];

  const distribution = [
    {
      label: "Open",
      value: open,
      color: "var(--ct-info)",
    },
    {
      label: "In progress",
      value: inProgress,
      color: "var(--ct-warning)",
    },
    {
      label: "Resolved",
      value: resolved,
      color: "var(--ct-success)",
    },
    ...(other > 0
      ? [
          {
            label: "Other",
            value: other,
            color: "var(--ct-muted)",
          },
        ]
      : []),
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "OPEN":
        return "var(--ct-info)";
      case "IN_PROGRESS":
        return "var(--ct-warning)";
      case "RESOLVED":
        return "var(--ct-success)";
      default:
        return "var(--ct-muted)";
    }
  };

  const formatStatus = (status: string) => {
    const text = status.replace(/_/g, " ").toLowerCase();

    return text.charAt(0).toUpperCase() + text.slice(1);
  };

  return (
    <DashboardLayout>
      <div
        className="space-y-6"
        style={{ color: "var(--ct-text)" }}
      >
        {/* =====================================
            PAGE HEADER
        ===================================== */}

        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="ct-muted mb-2 flex items-center gap-2 text-xs">
              <span>Workspace</span>
              <span>/</span>
              <span style={{ color: "var(--ct-text)" }}>
                Overview
              </span>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight">
              Overview
            </h1>

            <p className="ct-muted mt-1 text-sm">
              Monitor and manage your campus service requests.
            </p>
          </div>

          <Link
            to="/raise-issue"
            className="ct-primary-button"
          >
            <Plus size={16} strokeWidth={2} />
            New issue
          </Link>
        </header>

        {loading ? (
          <Loader text="Loading dashboard..." />
        ) : !issues ? (
          <section className="ct-surface p-8 text-center">
            <AlertCircle
              size={24}
              className="mx-auto mb-3 ct-muted"
            />

            <h2 className="font-medium">
              Unable to load issues
            </h2>

            <p className="ct-muted mt-2 text-sm">
              Please refresh the page and try again.
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="ct-primary-button mt-4"
            >
              Refresh page
            </button>
          </section>
        ) : (
          <>
            {/* =====================================
                STATISTICS
            ===================================== */}

            <section aria-label="Issue statistics">
              <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.title}
                      className="ct-surface p-4 md:p-5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="ct-muted text-xs font-medium">
                          {stat.title}
                        </p>

                        <Icon
                          size={17}
                          strokeWidth={1.7}
                          style={{ color: stat.color }}
                        />
                      </div>

                      <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
                        {stat.value}
                      </p>

                      <p className="ct-muted mt-2 text-xs">
                        {stat.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* =====================================
                ANALYTICS
            ===================================== */}

            <div className="grid gap-4 lg:grid-cols-3">

              {/* Issue distribution */}

              <section className="ct-surface p-5 lg:col-span-2">
                <div className="mb-6">
                  <h2 className="text-sm font-semibold">
                    Issue distribution
                  </h2>

                  <p className="ct-muted mt-1 text-xs">
                    Breakdown of your requests by status.
                  </p>
                </div>

                <div className="space-y-5">
                  {distribution.map((item) => {
                    const percentage =
                      total > 0
                        ? Math.round(
                            (item.value / total) * 100
                          )
                        : 0;

                    return (
                      <div key={item.label}>
                        <div className="mb-2 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{
                                background: item.color,
                              }}
                            />

                            <span className="ct-muted text-xs font-medium">
                              {item.label}
                            </span>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-xs font-medium tabular-nums">
                              {item.value}
                            </span>

                            <span className="ct-muted w-9 text-right text-xs tabular-nums">
                              {percentage}%
                            </span>
                          </div>
                        </div>

                        <div
                          className="h-2 overflow-hidden rounded-full"
                          style={{
                            background: "var(--ct-active)",
                          }}
                        >
                          <div
                            className="h-full rounded-full transition-[width] duration-300"
                            style={{
                              width: `${percentage}%`,
                              background: item.color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Resolution rate */}

              <section className="ct-surface p-5">
                <h2 className="text-sm font-semibold">
                  Resolution rate
                </h2>

                <p className="ct-muted mt-1 text-xs">
                  Overall request completion.
                </p>

                <div className="relative mx-auto my-4 flex h-32 w-32 items-center justify-center">
                  <svg
                    viewBox="0 0 120 120"
                    className="absolute inset-0 h-full w-full -rotate-90"
                    aria-hidden="true"
                  >
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      fill="none"
                      stroke="var(--ct-active)"
                      strokeWidth="8"
                    />

                    {resolutionRate > 0 && (
                      <circle
                        cx="60"
                        cy="60"
                        r="50"
                        fill="none"
                        stroke="var(--ct-success)"
                        strokeWidth="8"
                        strokeLinecap="round"
                        pathLength="100"
                        strokeDasharray={`${resolutionRate} 100`}
                        className="transition-all duration-300"
                      />
                    )}
                  </svg>

                  <div className="text-center">
                    <p className="text-2xl font-semibold tabular-nums">
                      {total > 0 ? `${resolutionRate}%` : "—"}
                    </p>

                    <p className="ct-muted mt-1 text-xs">
                      Resolved
                    </p>
                  </div>
                </div>

                <p className="ct-muted text-center text-xs">
                  {resolved} of {total} issues resolved
                </p>
              </section>
            </div>

            {/* =====================================
                RECENT ISSUES TABLE
            ===================================== */}

            <section className="ct-surface overflow-hidden">
              <div
                className="flex flex-wrap items-center justify-between gap-3 border-b p-4 md:px-5"
                style={{
                  borderColor: "var(--ct-border)",
                }}
              >
                <div>
                  <h2 className="text-sm font-semibold">
                    Recent issues
                  </h2>

                  <p className="ct-muted mt-1 text-xs">
                    Track your submitted campus requests.
                  </p>
                </div>

                <Link
                  to="/my-issues"
                  className="ct-muted inline-flex items-center gap-2 text-xs font-medium hover:underline"
                >
                  View all issues
                  <ArrowRight size={14} />
                </Link>
              </div>

              {total === 0 ? (
                <div className="flex flex-col items-center px-5 py-12 text-center">
                  <div
                    className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg border"
                    style={{
                      background: "var(--ct-surface-hover)",
                      borderColor: "var(--ct-border)",
                      color: "var(--ct-muted)",
                    }}
                  >
                    <Inbox size={22} strokeWidth={1.6} />
                  </div>

                  <h3 className="text-sm font-medium">
                    No issues reported yet
                  </h3>

                  <p className="ct-muted mt-2 max-w-xs text-xs leading-relaxed">
                    Your campus service requests will appear
                    here once you submit an issue.
                  </p>

                  <Link
                    to="/raise-issue"
                    className="ct-primary-button mt-5"
                  >
                    <Plus size={15} />
                    Report an issue
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[420px] border-collapse text-left">
                    <thead
                      style={{
                        background: "var(--ct-surface-hover)",
                      }}
                    >
                      <tr
                        className="border-b"
                        style={{
                          borderColor: "var(--ct-border)",
                        }}
                      >
                        <th className="ct-muted w-16 px-5 py-3 text-xs font-medium">
                          No.
                        </th>

                        <th className="ct-muted px-4 py-3 text-xs font-medium">
                          Issue title
                        </th>

                        <th className="ct-muted w-40 px-4 py-3 text-xs font-medium">
                          Status
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {issues.slice(0, 5).map((issue, index) => (
                        <tr
                          key={index}
                          className="border-b last:border-b-0 transition-colors hover:bg-[var(--ct-surface-hover)]"
                          style={{
                            borderColor: "var(--ct-border)",
                          }}
                        >
                          <td className="ct-muted px-5 py-4 text-xs tabular-nums">
                            {String(index + 1).padStart(2, "0")}
                          </td>

                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              <ClipboardList
                                size={16}
                                strokeWidth={1.7}
                                className="ct-muted shrink-0"
                              />

                              <span className="text-sm font-medium">
                                {issue.title}
                              </span>
                            </div>
                          </td>

                          <td className="px-4 py-4">
                            <span
                              className="inline-flex items-center gap-2 whitespace-nowrap text-xs font-medium"
                              style={{
                                color: getStatusColor(
                                  issue.status
                                ),
                              }}
                            >
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{
                                  background: getStatusColor(
                                    issue.status
                                  ),
                                }}
                              />

                              {formatStatus(issue.status)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div
                className="flex items-center justify-between border-t px-5 py-3"
                style={{
                  borderColor: "var(--ct-border)",
                }}
              >
                <p className="ct-muted text-xs">
                  Showing {Math.min(total, 5)} of {total} issues
                </p>

                <Link
                  to="/my-issues"
                  className="ct-muted text-xs hover:underline"
                >
                  Manage issues
                </Link>
              </div>
            </section>

            {/* =====================================
                FOOTER
            ===================================== */}

            <footer className="flex flex-wrap items-center justify-between gap-2 pb-2">
              <p className="ct-muted text-xs">
                CampusTrack · Campus Service Management
              </p>

              <p className="ct-muted text-xs">
                Student workspace
              </p>
            </footer>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
