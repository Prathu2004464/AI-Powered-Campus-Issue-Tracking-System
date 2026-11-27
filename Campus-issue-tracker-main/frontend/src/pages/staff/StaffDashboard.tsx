
import { Link } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";
import { useFetch } from "../../hooks/useFetch";
import { getAssignedIssues } from "../../api/issueApi";

import DashboardLayout from "../../components/layout/DashboardLayout";

import {
  ClipboardList,
  Clock3,
  CheckCircle2,
  Wrench,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  ListChecks,
  Activity,
  Loader2,
  CircleAlert,
  UserRound,
  CalendarDays,
} from "lucide-react";

/* ========================================
   SHARED STYLES
======================================== */

const cardClass =
  "min-w-0 rounded-lg border border-[var(--ct-border)] bg-[var(--ct-surface)]";

const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-md bg-[var(--ct-text)] px-4 py-2.5 text-xs font-medium text-[var(--ct-background)] transition-opacity hover:opacity-80";

/* ========================================
   STATUS CONFIGURATION
======================================== */

const STATUS_CONFIG: Record<
  string,
  {
    label: string;
    color: string;
    dot: string;
    badge: string;
  }
> = {
  OPEN: {
    label: "Pending",
    color: "#60a5fa",
    dot: "bg-blue-500",
    badge:
      "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },

  IN_PROGRESS: {
    label: "In progress",
    color: "#eab308",
    dot: "bg-amber-500",
    badge:
      "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },

  RESOLVED: {
    label: "Resolved",
    color: "#22c55e",
    dot: "bg-emerald-500",
    badge:
      "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
};

/* ========================================
   STATUS BADGE
======================================== */

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const config = STATUS_CONFIG[status] || {
    label: status.replace(/_/g, " "),
    dot: "bg-zinc-500",
    badge:
      "border-[var(--ct-border)] bg-[var(--ct-active)] text-[var(--ct-muted)]",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-1 text-[11px] font-medium ${config.badge}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${config.dot}`}
      />

      {config.label}
    </span>
  );
}

/* ========================================
   MAIN COMPONENT
======================================== */

export default function StaffDashboard() {
  const { user } = useAuth();

  const { data: issues, loading } =
    useFetch(getAssignedIssues);

  /* ========================================
     ISSUE STATISTICS
  ======================================== */

  const assignedIssues = issues ?? [];

  const total = assignedIssues.length;

  const open = assignedIssues.filter(
    (issue) => issue.status === "OPEN"
  ).length;

  const inProgress = assignedIssues.filter(
    (issue) => issue.status === "IN_PROGRESS"
  ).length;

  const resolved = assignedIssues.filter(
    (issue) => issue.status === "RESOLVED"
  ).length;

  const remaining = total - resolved;

  const resolutionRate =
    total > 0
      ? Math.round((resolved / total) * 100)
      : 0;

  const getPercentage = (value: number) =>
    total > 0
      ? Math.round((value / total) * 100)
      : 0;

  /* ========================================
     STATISTIC CARDS
  ======================================== */

  const statistics = [
    {
      title: "Total assigned",
      value: total,
      description: "All assigned campus issues",
      icon: ClipboardList,
      color: "text-[var(--ct-muted)]",
      background: "bg-[var(--ct-active)]",
    },

    {
      title: "Pending",
      value: open,
      description: `${getPercentage(open)}% of assigned issues`,
      icon: Clock3,
      color:
        "text-blue-600 dark:text-blue-400",
      background: "bg-blue-500/10",
    },

    {
      title: "In progress",
      value: inProgress,
      description: `${getPercentage(inProgress)}% of assigned issues`,
      icon: Wrench,
      color:
        "text-amber-600 dark:text-amber-400",
      background: "bg-amber-500/10",
    },

    {
      title: "Resolved",
      value: resolved,
      description: `${getPercentage(resolved)}% of assigned issues`,
      icon: CheckCircle2,
      color:
        "text-emerald-600 dark:text-emerald-400",
      background: "bg-emerald-500/10",
    },
  ];

  /* ========================================
     WORKLOAD DISTRIBUTION
  ======================================== */

  const workload = [
    {
      label: "Pending",
      value: open,
      color: "#60a5fa",
    },

    {
      label: "In progress",
      value: inProgress,
      color: "#eab308",
    },

    {
      label: "Resolved",
      value: resolved,
      color: "#22c55e",
    },
  ];

  /* ========================================
     STAFF RESPONSIBILITIES
  ======================================== */

  const responsibilities = [
    {
      title: "Review assigned issues",
      description:
        "Check newly assigned campus maintenance requests.",
      icon: ClipboardList,
    },

    {
      title: "Update issue status",
      description:
        "Keep students and administrators informed of progress.",
      icon: Activity,
    },

    {
      title: "Document your progress",
      description:
        "Add relevant comments while working on issues.",
      icon: ListChecks,
    },

    {
      title: "Verify and resolve",
      description:
        "Confirm the issue is fixed before marking it resolved.",
      icon: CheckCircle2,
    },
  ];

  /* ========================================
     ASSIGNED ISSUE PREVIEW
  ======================================== */

  const previewIssues = [...assignedIssues]
    .sort((a, b) => {
      const order: Record<string, number> = {
        IN_PROGRESS: 0,
        OPEN: 1,
        RESOLVED: 2,
      };

      return (
        (order[a.status] ?? 3) -
        (order[b.status] ?? 3)
      );
    })
    .slice(0, 5);

  /* ========================================
     PROGRESS RING
  ======================================== */

  const radius = 64;

  const circumference =
    2 * Math.PI * radius;

  const progressOffset =
    circumference -
    (resolutionRate / 100) * circumference;

  /* ========================================
     CURRENT DATE
  ======================================== */

  const currentDate =
    new Date().toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  /* ========================================
     PAGE INTERFACE
  ======================================== */

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-6 text-[var(--ct-text)]">

        {/* ========================================
            PAGE HEADER
        ======================================== */}

        <header>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">

            <p className="text-xs font-medium text-[var(--ct-muted)]">
              Staff Workspace / Overview
            </p>

            <div className="flex items-center gap-2 text-xs text-[var(--ct-muted)]">
              <CalendarDays size={14} />

              {currentDate}
            </div>

          </div>

          <div className="flex flex-wrap items-start justify-between gap-4">

            <div>

              <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                Staff dashboard
              </h1>

              <p className="mt-2 text-sm leading-6 text-[var(--ct-muted)]">
                Welcome back, {user?.name || "Staff"}.
                Here's an overview of your assigned
                campus issues.
              </p>

            </div>

            <Link
              to="/assigned"
              className={primaryButtonClass}
            >
              <ClipboardList size={16} />

              Assigned issues

              <ArrowRight size={14} />
            </Link>

          </div>
        </header>

        {/* ========================================
            STAFF WORKSPACE BANNER
        ======================================== */}

        <section className={`${cardClass} flex flex-wrap items-center justify-between gap-4 p-5`}>

          <div className="flex items-center gap-4">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[var(--ct-border)] bg-[var(--ct-active)] text-[var(--ct-text)]">

              <Wrench
                size={23}
                strokeWidth={1.7}
              />

            </div>

            <div>

              <h2 className="text-sm font-semibold">
                Maintenance workspace
              </h2>

              <p className="mt-1 text-xs leading-5 text-[var(--ct-muted)]">
                Review assignments, update progress
                and resolve campus issues.
              </p>

            </div>

          </div>

          <div className="inline-flex items-center gap-2 rounded-md border border-[var(--ct-border)] bg-[var(--ct-background)] px-3 py-2 text-xs text-[var(--ct-muted)]">

            <UserRound size={14} />

            Staff account

          </div>

        </section>

        {/* ========================================
            LOADING STATE
        ======================================== */}

        {loading ? (

          <section className={`${cardClass} flex min-h-[350px] flex-col items-center justify-center gap-3`}>

            <Loader2
              size={28}
              className="animate-spin text-[var(--ct-muted)]"
            />

            <p className="text-sm text-[var(--ct-muted)]">
              Loading your workspace...
            </p>

          </section>

        ) : issues == null ? (

          <section className={`${cardClass} flex min-h-[250px] flex-col items-center justify-center gap-3 p-6 text-center`}>

            <CircleAlert
              size={28}
              className="text-[var(--ct-muted)]"
            />

            <h2 className="text-sm font-semibold">
              Issue data unavailable
            </h2>

            <p className="text-xs text-[var(--ct-muted)]">
              Unable to display your assigned issues.
              Please refresh the page.
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className={primaryButtonClass}
            >
              Refresh page
            </button>

          </section>

        ) : (

          <>

            {/* ========================================
                STATISTIC CARDS
            ======================================== */}

            <section className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">

              {statistics.map((stat) => {
                const Icon = stat.icon;

                return (
                  <Link
                    key={stat.title}
                    to="/assigned"
                    className={`${cardClass} group p-4 transition-colors hover:border-[var(--ct-muted)] md:p-5`}
                  >

                    <div className="flex items-start justify-between gap-2">

                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-md ${stat.background} ${stat.color}`}
                      >

                        <Icon
                          size={20}
                          strokeWidth={1.8}
                        />

                      </div>

                      <ArrowUpRight
                        size={15}
                        className="text-[var(--ct-muted)] transition-colors group-hover:text-[var(--ct-text)]"
                      />

                    </div>

                    <p className="mt-4 text-xs font-medium text-[var(--ct-muted)] sm:text-sm">
                      {stat.title}
                    </p>

                    <h2 className="mt-1 text-2xl font-semibold tracking-tight tabular-nums md:text-3xl">
                      {stat.value}
                    </h2>

                    <p className="mt-2 hidden text-xs leading-5 text-[var(--ct-muted)] sm:block">
                      {stat.description}
                    </p>

                  </Link>
                );
              })}

            </section>

            {/* ========================================
                ANALYTICS SECTION
            ======================================== */}

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

              {/* ========================================
                  RESOLUTION PROGRESS
              ======================================== */}

              <section className={`${cardClass} overflow-hidden`}>

                <div className="flex items-start gap-3 border-b border-[var(--ct-border)] p-5">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--ct-active)] text-[var(--ct-muted)]">

                    <Activity size={18} />

                  </div>

                  <div>

                    <h2 className="text-sm font-semibold">
                      Resolution progress
                    </h2>

                    <p className="mt-1 text-xs text-[var(--ct-muted)]">
                      Overall issue completion rate
                    </p>

                  </div>

                </div>

                {/* PROGRESS RING */}

                <div className="flex flex-col items-center justify-center px-5 py-6">

                  <div className="relative h-[180px] w-[180px]">

                    <svg
                      viewBox="0 0 160 160"
                      className="h-full w-full -rotate-90"
                      aria-hidden="true"
                    >

                      <circle
                        cx="80"
                        cy="80"
                        r={radius}
                        fill="none"
                        stroke="var(--ct-active)"
                        strokeWidth="12"
                      />

                      <circle
                        cx="80"
                        cy="80"
                        r={radius}
                        fill="none"
                        stroke="#22c55e"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={progressOffset}
                        className="transition-all duration-700"
                      />

                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center">

                      <span className="text-4xl font-semibold tracking-tight tabular-nums">
                        {resolutionRate}%
                      </span>

                      <span className="mt-1 text-xs text-[var(--ct-muted)]">
                        Resolved
                      </span>

                    </div>

                  </div>

                  <p className="mt-4 text-sm font-medium">

                    {resolved} of {total} issues resolved

                  </p>

                  <p className="mt-1 text-xs text-[var(--ct-muted)]">

                    {total === 0
                      ? "No assignments yet"
                      : remaining === 0
                      ? "All assigned issues are resolved"
                      : `${remaining} issues remaining`}

                  </p>

                </div>

                {/* PROGRESS FOOTER */}

                <div className="flex items-center justify-between gap-3 border-t border-[var(--ct-border)] px-5 py-4">

                  <span className="text-xs text-[var(--ct-muted)]">
                    Completion rate
                  </span>

                  <span className="text-xs font-medium tabular-nums text-emerald-600 dark:text-emerald-400">
                    {resolutionRate}%
                  </span>

                </div>

              </section>

              {/* ========================================
                  WORKLOAD DISTRIBUTION
              ======================================== */}

              <section className={`${cardClass} flex flex-col overflow-hidden`}>

                <div className="flex items-start gap-3 border-b border-[var(--ct-border)] p-5">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--ct-active)] text-[var(--ct-muted)]">

                    <ClipboardList size={18} />

                  </div>

                  <div>

                    <h2 className="text-sm font-semibold">
                      Workload distribution
                    </h2>

                    <p className="mt-1 text-xs text-[var(--ct-muted)]">
                      Current assigned issue breakdown
                    </p>

                  </div>

                </div>

                <div className="flex-1 space-y-6 p-5">

                  {workload.map((item) => {

                    const percentage =
                      getPercentage(item.value);

                    return (
                      <div key={item.label}>

                        <div className="mb-3 flex items-center justify-between gap-3">

                          <div className="flex items-center gap-2">

                            <span
                              className="h-2 w-2 rounded-full"
                              style={{
                                backgroundColor:
                                  item.color,
                              }}
                            />

                            <span className="text-sm font-medium">
                              {item.label}
                            </span>

                          </div>

                          <div className="flex items-center gap-3">

                            <span className="text-sm font-semibold tabular-nums">
                              {item.value}
                            </span>

                            <span className="w-9 text-right text-xs tabular-nums text-[var(--ct-muted)]">
                              {percentage}%
                            </span>

                          </div>

                        </div>

                        <div className="h-2 overflow-hidden rounded-sm bg-[var(--ct-active)]">

                          <div
                            className="h-full rounded-sm transition-all duration-500"
                            style={{
                              width: `${percentage}%`,
                              backgroundColor:
                                item.color,
                            }}
                          />

                        </div>

                      </div>
                    );
                  })}

                  {/* REMAINING WORKLOAD */}

                  <div className="flex items-center justify-between gap-3 rounded-md border border-[var(--ct-border)] bg-[var(--ct-background)] p-3">

                    <div className="flex items-center gap-2">

                      <Clock3
                        size={16}
                        className="text-[var(--ct-muted)]"
                      />

                      <span className="text-xs font-medium">
                        Remaining workload
                      </span>

                    </div>

                    <span className="text-sm font-semibold tabular-nums">

                      {remaining}{" "}

                      {remaining === 1
                        ? "issue"
                        : "issues"}

                    </span>

                  </div>

                </div>

                <div className="flex items-center justify-between gap-3 border-t border-[var(--ct-border)] px-5 py-4">

                  <span className="text-xs text-[var(--ct-muted)]">
                    Total assignments
                  </span>

                  <span className="text-xs font-medium tabular-nums">
                    {total} issues
                  </span>

                </div>

              </section>

            </div>

            {/* ========================================
                ASSIGNED ISSUES
            ======================================== */}

            <section className={`${cardClass} overflow-hidden`}>

              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--ct-border)] p-5">

                <div className="flex items-start gap-3">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--ct-active)] text-[var(--ct-muted)]">

                    <ClipboardList size={18} />

                  </div>

                  <div>

                    <h2 className="text-sm font-semibold">
                      Assigned issues
                    </h2>

                    <p className="mt-1 text-xs text-[var(--ct-muted)]">
                      Your current assignments,
                      with active work shown first.
                    </p>

                  </div>

                </div>

                <Link
                  to="/assigned"
                  className="inline-flex items-center gap-2 rounded-md border border-[var(--ct-border)] px-3 py-2 text-xs font-medium transition-colors hover:bg-[var(--ct-surface-hover)]"
                >

                  View all

                  <ArrowRight size={14} />

                </Link>

              </div>

              {previewIssues.length === 0 ? (

                <div className="flex min-h-[230px] flex-col items-center justify-center p-6 text-center">

                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg border border-[var(--ct-border)] bg-[var(--ct-active)] text-[var(--ct-muted)]">

                    <ClipboardList size={24} />

                  </div>

                  <h3 className="text-sm font-semibold">
                    No assigned issues
                  </h3>

                  <p className="mt-2 max-w-xs text-xs leading-6 text-[var(--ct-muted)]">
                    Issues assigned to you by an
                    administrator will appear here.
                  </p>

                </div>

              ) : (

                <div className="divide-y divide-[var(--ct-border)]">

                  {previewIssues.map((issue) => (

                    <Link
                      key={issue.id}
                      to="/assigned"
                      className="group flex items-center gap-3 px-4 py-4 transition-colors hover:bg-[var(--ct-surface-hover)] md:px-5"
                    >

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[var(--ct-border)] bg-[var(--ct-active)] text-[var(--ct-muted)]">

                        {issue.status === "RESOLVED" ? (

                          <CheckCircle2 size={18} />

                        ) : issue.status === "IN_PROGRESS" ? (

                          <Wrench size={18} />

                        ) : (

                          <ClipboardList size={18} />

                        )}

                      </div>

                      <div className="min-w-0 flex-1">

                        <p className="truncate text-sm font-medium">

                          {issue.title}

                        </p>

                        <p className="mt-1 text-xs text-[var(--ct-muted)]">
                          Campus maintenance issue
                        </p>

                      </div>

                      <StatusBadge
                        status={issue.status}
                      />

                      <ChevronRight
                        size={16}
                        className="shrink-0 text-[var(--ct-muted)] transition-transform group-hover:translate-x-0.5"
                      />

                    </Link>

                  ))}

                </div>

              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ct-border)] px-5 py-3 text-xs text-[var(--ct-muted)]">

                <span>

                  Showing {previewIssues.length} of{" "}
                  {total} assigned issues

                </span>

                <Link
                  to="/assigned"
                  className="font-medium hover:text-[var(--ct-text)]"
                >
                  Manage assignments
                </Link>

              </div>

            </section>

          </>

        )}

        {/* ========================================
            STAFF RESPONSIBILITIES
        ======================================== */}

        <section className={`${cardClass} overflow-hidden`}>

          <div className="flex items-start gap-3 border-b border-[var(--ct-border)] p-5">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--ct-active)] text-[var(--ct-muted)]">

              <ListChecks size={18} />

            </div>

            <div>

              <h2 className="text-sm font-semibold">
                Staff responsibilities
              </h2>

              <p className="mt-1 text-xs text-[var(--ct-muted)]">
                Your campus maintenance workflow
              </p>

            </div>

          </div>

          <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2 md:p-5">

            {responsibilities.map((item, index) => {

              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-md border border-[var(--ct-border)] bg-[var(--ct-background)] p-4"
                >

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--ct-active)] text-[var(--ct-muted)]">

                    <Icon
                      size={18}
                      strokeWidth={1.7}
                    />

                  </div>

                  <div className="min-w-0 flex-1">

                    <p className="text-[10px] font-medium uppercase tracking-wider text-[var(--ct-muted)]">

                      Step 0{index + 1}

                    </p>

                    <h3 className="mt-1 text-sm font-medium">

                      {item.title}

                    </h3>

                    <p className="mt-1 text-xs leading-5 text-[var(--ct-muted)]">

                      {item.description}

                    </p>

                  </div>

                </div>
              );
            })}

          </div>

        </section>

        {/* ========================================
            FOOTER
        ======================================== */}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ct-border)] py-4 text-xs text-[var(--ct-muted)]">

          <div className="flex items-center gap-2">

            <Wrench size={14} />

            CampusTrack Staff Workspace

          </div>

          <span>
            Campus Service Management System
          </span>

        </footer>

      </div>
    </DashboardLayout>
  );
}
